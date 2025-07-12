const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');
const { ObjectId } = require('mongodb');
const jwt = require('jsonwebtoken');



require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;
const secret = process.env.ACCESS_TOKEN_SECRET; 


app.use(cors());
app.use(express.json());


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
    // await client.connect();
    // await client.db("admin").command({ ping: 1 });
    // console.log("✅ Connected to MongoDB!");

    const db = client.db("restaurantDB");
    const foodsCollection = db.collection("foods");
    const ordersCollection = db.collection("orders");
    

    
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

app.put('/foods/:id', async (req, res) => {
  const id = req.params.id;
  const updatedFood = req.body;

  try {
    const result = await foodsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updatedFood }
    );

    res.send(result); 
  } catch (error) {
    res.status(500).send({ message: "Failed to update food item", error: error.message });
  }
});


app.get('/orders', async (req, res) => {
  const userEmail = req.query.userEmail;
  if (!userEmail) {
    return res.status(400).send({ message: "Missing userEmail query param" });
  }

  try {
    const orders = await ordersCollection.find({ userEmail }).toArray();
    res.send(orders);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});


app.delete('/orders/:id', async (req, res) => {
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ message: "Invalid order ID" });
  }

  try {
    const result = await ordersCollection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Order not found" });
    }
    res.send({ success: true, message: "Order deleted" });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.post('/foods', async (req, res) => {
  const newFood = req.body;

  if (!newFood.name || !newFood.category || !newFood.price || !newFood.image || !newFood.description || !newFood.userEmail) {
    return res.status(400).send({ message: "Missing required fields" });
  }

  newFood.purchaseCount = newFood.purchaseCount || 0;

  try {
    const result = await foodsCollection.insertOne(newFood);
    res.status(201).send(result);
  } catch (error) {
    res.status(500).send({ message: "Failed to add food", error: error.message });
  }
});

app.delete('/foods/:id', async (req, res) => {
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ message: "Invalid food ID" });
  }

  try {
    const result = await foodsCollection.deleteOne({ _id: new ObjectId(id) });
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Failed to delete food", error: error.message });
  }
});

app.get('/my-foods', async (req, res) => {
  const userEmail = req.query.email;

  if (!userEmail) {
    return res.status(400).send({ message: "Missing email query parameter" });
  }

  try {
    const foods = await foodsCollection.find({ userEmail: userEmail }).toArray(); 
    res.send(foods);
  } catch (error) {
    res.status(500).send({ error: "Failed to fetch user's foods" });
  }
});

app.post('/orders', async (req, res) => {
  const order = req.body;

  if (!order.foodId || !order.foodName || !order.userEmail || !order.userName || !order.quantity || !order.address) {
    return res.status(400).send({ success: false, message: "Missing required order fields" });
  }

  try {
    const result = await ordersCollection.insertOne(order);
    res.send({ success: true, message: "Order placed successfully", result });
  } catch (error) {
    res.status(500).send({ success: false, message: "Failed to place order", error: error.message });
  }
});



app.delete('/foods/:id', async (req, res) => {
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ message: "Invalid food ID" });
  }

  try {
    const result = await foodsCollection.deleteOne({ _id: new ObjectId(id) });
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Failed to delete food", error: error.message });
  }
});

    
    app.get('/', (req, res) => {
      res.send(' Restaurant Backend is running');
    });

  } catch (err) {
    console.error(" Error connecting to MongoDB:", err);
  }
}

run();


app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
