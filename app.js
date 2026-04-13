import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

// CORS config
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

// JSON data
app.use(express.json({
    limit: "20kb"
}));

// URL encoded data
app.use(express.urlencoded({
    extended: true,
    limit: "20kb"
}));

// Static files (images, pdfs, etc.)
app.use(express.static("public"));

// Cookies
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Routes import
import userRouter from './src/routes/user.routes.js'
import resumeRouter from "./src/routes/resume.routes.js";
// Routes declaration
app.use("/api/v1/resume", resumeRouter);
app.use("/api/v1/users", userRouter);

export { app };