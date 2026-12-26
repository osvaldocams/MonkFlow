import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error-handler.js";
import router from "./routes/index.js";

const server = express();

server.use(cors({ origin: env.CORS_ORIGIN }));
server.use(express.json({ limit: "100kb" }));
server.use("/api", router);
server.use(errorHandler);

export default server;
