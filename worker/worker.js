require('dotenv').config();
const mongoose = require('mongoose');
const Redis = require('ioredis');
const Link = require('./models/Link');

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Worker: Mongo connected'))
  .catch(err => console.error(err));

async function processClicks() {
  console.log('Worker started, waiting for clicks...');

  while (true) {
    // BRPOP blocks until an item is available — no polling loop needed
    const result = await redis.brpop('clicks', 0);
    const code = result[1];

    await Link.updateOne({ code }, { $inc: { clicks: 1 } });
    console.log(`Processed click for ${code}`);
  }
}

processClicks();