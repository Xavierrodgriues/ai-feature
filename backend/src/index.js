import "dotenv/config";
import express from "express";
import cors from "cors";
import uploadRoute from "./uploadRoute.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api", uploadRoute);

app.get("/", (_req, res) => {
  res.send("Resume AI backend running");
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});