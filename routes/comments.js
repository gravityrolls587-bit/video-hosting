const express = require('express');
const router = express.Router();
const fs = require('fs-extra');
const path = require('path');
const { randomUUID } = require('crypto');

// Получить комментарии к видео
router.get('/:videoId', (req, res) => {
  const comments = fs.readJsonSync(path.join(__dirname, '..', 'data', 'comments.json'));
  const videoComments = comments.filter(c => c.videoId === req.params.videoId);
  res.json(videoComments);
});

// Добавить комментарий
router.post('/', (req, res) => {
  const { videoId, author, text } = req.body;
  if (!videoId || !text) return res.status(400).json({ error: 'Не указан videoId или текст' });

  const newComment = {
    id: randomUUID(),
    videoId,
    author: author || 'Аноним',
    text,
    createdAt: new Date().toISOString()
  };

  const comments = fs.readJsonSync(path.join(__dirname, '..', 'data', 'comments.json'));
  comments.push(newComment);
  fs.writeJsonSync(path.join(__dirname, '..', 'data', 'comments.json'), comments, { spaces: 2 });

  res.status(201).json(newComment);
});

module.exports = router;