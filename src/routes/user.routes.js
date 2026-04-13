import { Router } from "express";
import { upload } from "../middleware/multer.middleware.js";
import {
    registerUser,
    LoginUser,
    LogoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    UpdateAccountDetails,
    uploadResume,
    updateResume,
    getUserResumes,
    deleteResume
} from "../controllers/user.controller.js";
import verifyJWT from "../middleware/auth.middleware.js";

const router = Router();

//Public routes
router.route("/register").post(registerUser);
router.route("/login").post(LoginUser);
router.route("/refresh-token").post(refreshAccessToken);

// Protected routes
router.route("/logout").post(verifyJWT, LogoutUser);

router.route("/change-password")
    .post(verifyJWT, changeCurrentPassword);

router.route("/current-user")
    .get(verifyJWT, getCurrentUser);

router.route("/update-account")
    .patch(verifyJWT, UpdateAccountDetails);

// Resume Upload
router.route("/upload-resume")
    .post(verifyJWT, upload.single("resume"), uploadResume);

//  Resume Update
router.route("/update-resume/:resumeId")
    .patch(verifyJWT, upload.single("resume"), updateResume);
    // get all resumes
router.route("/my-resumes")
.get(verifyJWT, getUserResumes);

// delete resume
router.route("/delete-resume/:resumeId")
.delete(verifyJWT, deleteResume);

export default router;