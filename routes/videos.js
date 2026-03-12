const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

// Генератор уникальных ID (встроенный в Node.js)
const { randomUUID } = require('crypto');

// Настройка хранилища для видео
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${randomUUID()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 МБ
  fileFilter: (req, file, cb) => {
    const allowed = ['video/mp4', 'video/webm', 'video/ogg'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Только видео MP4, WebM, OGG'));
    }
  }
});

// Получить все видео
router.get('/', (req, res) => {
  const videos = fs.readJsonSync(path.join(__dirname, '..', 'data', 'videos.json'));
  res.json(videos);
});

// Получить одно видео по ID
router.get('/:id', (req, res) => {
  const videos = fs.readJsonSync(path.join(__dirname, '..', 'data', 'videos.json'));
  const video = videos.find(v => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: 'Видео не найдено' });
  res.json(video);
});

// Загрузить новое видео
router.post('/', upload.single('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Файл не загружен' });

  const { title, description, author } = req.body;
  const videoData = {
    id: randomUUID(),
    title: title || 'Без названия',
    description: description || '',
    author: author || 'Аноним',
    filename: req.file.filename,
    originalName: req.file.originalname,
    path: `/uploads/${req.file.filename}`,
    likes: 0,
    dislikes: 0,
    subscribers: 0,
    createdAt: new Date().toISOString()
  };

  const videos = fs.readJsonSync(path.join(__dirname, '..', 'data', 'videos.json'));
  videos.push(videoData);
  fs.writeJsonSync(path.join(__dirname, '..', 'data', 'videos.json'), videos, { spaces: 2 });

  // Добавляем автора в users.json (если его там нет)
  const users = fs.readJsonSync(path.join(__dirname, '..', 'data', 'users.json'));
  if (!users.find(u => u.name === videoData.author)) {
    users.push({
      id: randomUUID(),
      name: videoData.author,
      subscribedTo: []
    });
    fs.writeJsonSync(path.join(__dirname, '..', 'data', 'users.json'), users, { spaces: 2 });
  }

  res.status(201).json(videoData);
});

// Лайк видео
router.post('/:id/like', (req, res) => {
  const videos = fs.readJsonSync(path.join(__dirname, '..', 'data', 'videos.json'));
  const video = videos.find(v => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: 'Видео не найдено' });

  video.likes += 1;
  fs.writeJsonSync(path.join(__dirname, '..', 'data', 'videos.json'), videos, { spaces: 2 });
  res.json({ likes: video.likes, dislikes: video.dislikes });
});

// Дизлайк видео
router.post('/:id/dislike', (req, res) => {
  const videos = fs.readJsonSync(path.join(__dirname, '..', 'data', 'videos.json'));
  const video = videos.find(v => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: 'Видео не найдено' });

  video.dislikes += 1;
  fs.writeJsonSync(path.join(__dirname, '..', 'data', 'videos.json'), videos, { spaces: 2 });
  res.json({ likes: video.likes, dislikes: video.dislikes });
});

// Подписка на автора видео
router.post('/:id/subscribe', (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'Не указан userId' });

  const videos = fs.readJsonSync(path.join(__dirname, '..', 'data', 'videos.json'));
  const video = videos.find(v => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: 'Видео не найдено' });

  const users = fs.readJsonSync(path.join(__dirname, '..', 'data', 'users.json'));
  const subscriber = users.find(u => u.id === userId);
  if (!subscriber) return res.status(404).json({ error: 'Пользователь не найден' });

  const authorName = video.author;
  const author = users.find(u => u.name === authorName);
  if (!author) return res.status(404).json({ error: 'Автор не найден' });

  if (!subscriber.subscribedTo.includes(author.id)) {
    subscriber.subscribedTo.push(author.id);
    video.subscribers += 1;
  }

  fs.writeJsonSync(path.join(__dirname, '..', 'data', 'users.json'), users, { spaces: 2 });
  fs.writeJsonSync(path.join(__dirname, '..', 'data', 'videos.json'), videos, { spaces: 2 });

  res.json({ message: 'Подписка оформлена', subscribers: video.subscribers });
});

module.exports = router;