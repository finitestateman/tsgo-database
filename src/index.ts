// src/index.ts
// import { MongoClient } from 'mongodb';

import connectAll from "./database.js";

console.log("🚀 Server is starting...");

const connectDB = async () => {
    // 실제 DB 연결 로직 (예시)
    console.log("Typescript is running instantly with tsx!");
    connectAll();
};

connectDB();

