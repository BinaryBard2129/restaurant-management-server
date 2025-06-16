const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');
const { ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB setup
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@binarybard.9ppt338.mongodb.net/?retryWrites=true&w=majority&appName=BinaryBard`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB!");

    const db = client.db("restaurantDB");
    const foodsCollection = db.collection("foods");

    // Example route to get top foods
    app.get('/foods', async (req, res) => {
  try {
    const foods = await foodsCollection.find().toArray();
    res.send(foods);
  } catch (error) {
    res.status(500).send({ error: 'Failed to fetch foods' });
  }
});

app.get('/foods/:id', async (req, res) => {
  const id = req.params.id;

  // Validate ObjectId format
  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ message: "Invalid food ID" });
  }

  try {
    const food = await foodsCollection.findOne({ _id: new ObjectId(id) });
    if (!food) {
      return res.status(404).send({ message: "Food not found" });
    }
    res.send(food);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

    // Root
    app.get('/', (req, res) => {
      res.send('🍽️ Restaurant Backend is running');
    });

  } catch (err) {
    console.error("❌ Error connecting to MongoDB:", err);
  }
}

run();

// Start server
app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
});
