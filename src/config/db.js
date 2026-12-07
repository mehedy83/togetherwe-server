
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri);

const db = client.db(process.env.DB_NAME);

const connectDB = async () => {
  try {
    await client.connect();

    await db.collection("eventJoins").createIndex(
  {
    eventId: 1,
    userEmail: 1,
  },
  {
    unique: true,
  }
);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

const getDB = () => {
  return db;
};

export { client, db, connectDB, getDB };
