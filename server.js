const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');

const app = express();
const PORT = process.env.PORT || 3000;

// Создаём нужные папки, если их нет
fs.ensureDirSync(path.join(__dirname, 'data'));
fs.ensureDirSync(path.join(__dirname, 'uploads'));
fs.ensureDirSync(path.join(__dirname, 'public'));

// Создаём пустые JSON-файлы, если их нет
const defaultVideos = [];
const defaultComments = [];
const defaultUsers = [];

if (!fs.existsSync(path.join(__dirname, 'data', 'videos.json'))) {
  fs.writeJsonSync(path.join(__dirname, 'data', 'videos.json'), defaultVideos, { spaces: 2 });
}
if (!fs.existsSync(path.join(__dirname, 'data', 'comments.json'))) {
  fs.writeJsonSync(path.join(__dirname, 'data', 'comments.json'), defaultComments, { spaces: 2 });
}
if (!fs.existsSync(path.join(__dirname, 'data', 'users.json'))) {
  fs.writeJsonSync(path.join(__dirname, 'data', 'users.json'), defaultUsers, { spaces: 2 });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Подключаем маршруты
const videosRouter = require('./routes/videos');
const commentsRouter = require('./routes/comments');

app.use('/api/videos', videosRouter);
app.use('/api/comments', commentsRouter);

// Всё, что не API, отдаём index.html (для клиентской навигации)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});