require('dotenv').config();

const path = require('path');
const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();

const PORT = Number(process.env.PORT || 3000);
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'blog';
const COLLECTION_NAME = process.env.COLLECTION_NAME || 'posts';

let postsCollection = null;

app.use(express.json());

// servírování frontendu z /public
app.use(express.static(path.join(__dirname, 'public')));

// API: vrátí JSON příspěvků
app.get('/api/posts', async (req, res) => {
  try {
    if (!postsCollection) {
      return res.status(503).json({ error: 'DB not ready yet' });
    }

    const posts = await postsCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.json(posts);
  } catch (err) {
    console.error('API /api/posts error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// fallback: když někdo otevře /něco, vrať index.html (pokud existuje)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function start() {
  try {
    const client = new MongoClient(MONGO_URI);
    await client.connect();
    console.log('✅ MongoDB connected:', MONGO_URI);

    const db = client.db(DB_NAME);
    postsCollection = db.collection(COLLECTION_NAME);
    console.log(`✅ Using DB="${DB_NAME}" collection="${COLLECTION_NAME}"`);

    app.listen(PORT, () => {
      console.log(`🚀 Server běží na portu ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Startup error:', err);
    process.exit(1);
  }
}

start();
