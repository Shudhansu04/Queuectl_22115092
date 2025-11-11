import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

let client;

export async function getDb() {
  if (!client) {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    console.log("Connected to MongoDB");
  }
  return client.db(process.env.DATABASE_NAME);
}

