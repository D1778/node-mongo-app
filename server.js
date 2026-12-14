const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017";
const client = new MongoClient(MONGO_URL);
let visits;

async function connectWithRetry() {
  for (let i = 1; i <= 20; i++) {
    try {
      await client.connect();
      visits = client.db("visitsdb").collection("counter");
      console.log("Connected to MongoDB");
      return;
    } catch (err) {
      console.log("MongoDB not ready, retry " + i);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error("Could not connect to MongoDB");
}

app.get("/", async (req, res) => {
  await visits.updateOne({ _id: "home" }, { $inc: { count: 1 } }, { upsert: true });
  const doc = await visits.findOne({ _id: "home" });
  res.json({ message: "Hello from Node.js + MongoDB", visits: doc.count });
});

app.get("/about", (req, res) => res.json({ app: "node-mongo-app", feature: "about route" }));

app.get("/health", (req, res) => res.send("OK"));

connectWithRetry().then(() => {
  app.listen(3000, () => console.log("App listening on port 3000"));
});