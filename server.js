const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Create videos folder
const videosDir = path.join(__dirname, 'videos');
if (!fs.existsSync(videosDir)) fs.mkdirSync(videosDir);

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'videos/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

// Only accept video mimetypes
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('video/')) cb(null, true);
  else cb(new Error('Only video files are allowed!'));
};

const upload = multer({ 
  storage, 
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter
});

// Serve frontend & videos
app.use(express.static(__dirname));
app.use('/videos', express.static('videos'));

// Upload endpoint
app.post('/upload', (req, res) => {
  upload.single('video')(req, res, err => {
    if (err instanceof multer.MulterError) return res.status(400).json({ error: err.message });
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const url = `${req.protocol}://${req.get('host')}/videos/${req.file.filename}`;
    res.json({ url });
  });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:3000`));
