import 'dotenv/config';
import mongoose from 'mongoose';

async function testConnection() {
    console.log('Testing connection to:', process.env.MONGODB_URI);
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log('SUCCESS: Connected to database:', conn.connection.name);
        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('FAILURE: Could not connect to MongoDB:', err.message);
        process.exit(1);
    }
}

testConnection();
