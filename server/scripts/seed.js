// Adds the starter services, staff and content to an empty database.
// Usage: npm run seed
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";
import { seedDefaults } from "../src/seed/seed.js";

await connectDatabase();
await seedDefaults();
console.log("Done");
await mongoose.connection.close();
