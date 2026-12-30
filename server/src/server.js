import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import mongoose from "mongoose";
import { seedDefaults } from "./seed/seed.js";
import { getSettings } from "./modules/settings/settings.service.js";

const start = async () => {
  try {
    await connectDatabase();
    if (env.SEED_DEFAULTS) await seedDefaults();
    await getSettings(); // loads the salon name and time zone
    const server = app.listen(env.PORT, () => {
      console.log(`Salon API running on http://localhost:${env.PORT}`);
    });

    // Close cleanly on Ctrl+C or when the host stops the app
    const shutdown = () => {
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Server failed to start:", error.message);
    process.exit(1);
  }
};

start();
