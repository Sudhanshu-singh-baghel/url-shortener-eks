require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { nanoid } = require('nanoid');
const Redis = require('ioredis');
const cors = require('cors');
const Link = require('./models/Link');

const app = express();
app.use(cors());
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Mongo connected'))
  .catch(err => console.error(err));

// Create short link
app.post('/links', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'url required' });

  const code = nanoid(7);
  const link = await Link.create({ code, originalUrl: url });
  res.status(201).json(link);
});

// List all links
app.get('/links', async (req, res) => {
  const links = await Link.find().sort({ createdAt: -1 });
  res.json(links);
});

// Redirect + fire click event
app.get('/:code', async (req, res) => {
  const link = await Link.findOne({ code: req.params.code });
  if (!link) return res.status(404).json({ error: 'not found' });

  await redis.lpush('clicks', link.code); // push the click event, don't wait on DB
  res.redirect(link.originalUrl);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on ${PORT}`));