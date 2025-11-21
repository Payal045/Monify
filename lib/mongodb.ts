// lib/mongodb.ts
import { MongoClient as MongoClientClass } from "mongodb";

type MongoClientType = InstanceType<typeof MongoClientClass>;

if (!process.env.MONGO_URI) {
  throw new Error("Please set MONGO_URI in .env.local");
}

const uri = process.env.MONGO_URI;
let client: MongoClientType | undefined;
let clientPromise: Promise<MongoClientType>;

declare global {
  var _mongoClientPromise: Promise<MongoClientType> | undefined;
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClientClass(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise as Promise<MongoClientType>;
} else {
  client = new MongoClientClass(uri);
  clientPromise = client.connect();
}

// default export (existing)
export default clientPromise;

// named helper to get DB instance
export async function getDb() {
  const client = await clientPromise;
  return client.db(); // uses the database from MONGO_URI
}
