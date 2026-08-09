import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { ENV } from "./config/env.js";
import authRoutes from "./routes/auth.js";
import jobsRoutes from "./routes/jobs.js";
import bidsRoutes from "./routes/bids.js";
import providersRoutes from "./routes/providers.js";
import categoriesRoutes from "./routes/categories.js";
import reviewRoutes from "./routes/reviews.js";
import aiRoutes from "./routes/ai.js";


const app = express();

app.use(
  cors({
    origin: ENV.CORS_ORIGINS,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "ServiceHub Backend Running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/bids", bidsRoutes);
app.use("/api/providers", providersRoutes);
app.use("/api", categoriesRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/ai", aiRoutes);

export default app;