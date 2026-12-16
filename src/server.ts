import { app } from "./app.js";
import { config } from "./shared/config.js";
import { sqlite } from "./shared/db/client.js";

const server = app.listen(config.PORT, () => {
  console.log(`API running on http://localhost:${config.PORT}/api (${config.NODE_ENV})`);
});


function shutdown(signal: string) {
  console.log(`${signal} received, shutting down...`);
  server.close(() => {
    sqlite.close();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));