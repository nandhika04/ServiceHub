import { MongoClient } from "mongodb";
import { ENV } from "../config/env.js";

let client;
let db;

export async function connectMongo() {
  if (db) {
    return db;
  }

  client = new MongoClient(ENV.MONGO_URL);

  await client.connect();

  db = client.db(ENV.DB_NAME);

  console.log("MongoDB Connected");

  return db;
}

export function getDb() {
  if (!db) {
    throw new Error("Database not initialized. Call connectMongo() first.");
  }

  return db;
}

export async function closeMongo() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}