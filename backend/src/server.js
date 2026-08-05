import app from "./app.js";
import { ENV } from "./config/env.js";
import { connectMongo, closeMongo } from "./db/mongo.js";

let server;

async function start() {
  try {
    await connectMongo();

    server = app.listen(ENV.PORT, () => {
      console.log(`Server running on http://localhost:${ENV.PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server", err);
    process.exit(1);
  }
}

async function shutdown() {
  console.log("Shutting down...");

  if (server) {
    server.close();
  }

  await closeMongo();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

start();