import { Router } from "express";
import { analyzeResume } from "../controllers/resume.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import verifyJWT from "../middleware/auth.middleware.js";

const router = Router();

router.route("/analyze").post(
    verifyJWT,
    upload.single("resume"),
    analyzeResume
);

export default router;