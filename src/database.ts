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
    const collection = db.collection('documents');
    await collection.insertOne({ name: 'test', value: 1, createdAt: new Date() });
    const result = await collection.find({ name: 'test' } ).project({ _id: 0, createdAt: 1 }).toArray();
    console.log('Mongo test result:', result);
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
    const redisValue = { name: 'test', createdAt: new Date().toISOString() };
    await redisClient.lPush('mylist', JSON.stringify(redisValue));
    const values = await redisClient.lRange('mylist', 0, -1).then(items => items.map(item => JSON.parse(item)));
    console.log('Redis test result:', values);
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
    await pgClient.query('CREATE TABLE IF NOT EXISTS test (id SERIAL PRIMARY KEY, name VARCHAR(255), created_at TIMESTAMP WITH TIME ZONE)');
    await pgClient.query('INSERT INTO test (name, created_at) VALUES ($1, $2)', ['test', new Date()]);
    const res = await pgClient.query('SELECT name, created_at FROM test');
    console.log('Postgres test result:', res.rows);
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
