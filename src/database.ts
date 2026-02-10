import { MongoClient } from 'mongodb';
import { createClient } from 'redis';
import { Client } from 'pg';

// --- MongoDB Connection ---
// Make sure to set the MONGODB_URI environment variable
// Example: export MONGODB_URI="mongodb://localhost:27017/mydatabase"
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/test';
const mongoClient = new MongoClient(mongoUri);

async function connectToMongo() {
  try {
    await mongoClient.connect();
    console.log('Connected successfully to MongoDB');
    // You can now interact with your database
    const db = mongoClient.db();
    // Example: await db.collection('documents').insertOne({ a: 1 });
  } catch (err) {
    console.error('Could not connect to MongoDB', err);
    process.exit(1);
  }
}

// --- Redis Connection ---
// Make sure to set the REDIS_URL environment variable
// Example: export REDIS_URL="redis://localhost:6379"
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const redisClient = createClient({ url: redisUrl });

redisClient.on('error', (err) => console.log('Redis Client Error', err));

async function connectToRedis() {
  try {
    await redisClient.connect();
    console.log('Connected successfully to Redis');
    // Example: await redisClient.set('key', 'value');
  } catch (err) {
    console.error('Could not connect to Redis', err);
    process.exit(1);
  }
}

// --- PostgreSQL Connection ---
// Make sure to set the DATABASE_URL environment variable for PostgreSQL
// Example: export DATABASE_URL="postgresql://user:password@localhost:5432/mydatabase"
const pgClient = new Client({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/postgres'
});

async function connectToPostgres() {
  try {
    await pgClient.connect();
    console.log('Connected successfully to PostgreSQL');
    // Example: await pgClient.query('SELECT NOW()');
  } catch (err) {
    console.error('Could not connect to PostgreSQL', err);
    process.exit(1);
  }
}

export default async function connectAll() {
  await connectToMongo();
  await connectToRedis();
  await connectToPostgres();

  // Your application logic goes here

  // Disconnect when the application is shutting down
  process.on('SIGINT', async () => {
    console.log('Disconnecting from databases...');
    await mongoClient.close();
    await redisClient.quit();
    await pgClient.end();
    process.exit(0);
  });
}

// main();
