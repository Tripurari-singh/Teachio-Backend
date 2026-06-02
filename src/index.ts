import express, { Application, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";

import courseRoutes  from "./Routes/courseRoute";
import profileRoutes from "./Routes/ProfileRoute";
import userRoutes    from "./Routes/userRoute";

import { connect }           from "./config/database";
import { cloudinaryConnect } from "./config/cloudanary";

dotenv.config();

const app: Application = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(fileUpload({ useTempFiles: true, tempFileDir: "/tmp/" }));

app.use("/api/v1/courses",  courseRoutes);
app.use("/api/v1/profile",  profileRoutes);
app.use("/api/v1/auth",     userRoutes);

app.get("/", (_req: Request, res: Response) => res.send("Teachio API running..."));

const PORT = process.env.PORT || 4000;

connect().then(() => {
  cloudinaryConnect();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}).catch(err => {
  console.error("Failed to connect to DB:", err);
  process.exit(1);
});
