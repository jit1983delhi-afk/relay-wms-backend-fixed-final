import express from "express";
import { changePassword } from "../controllers/changePasswordController.js";

const router = express.Router();

// Route: POST /api/users/change-password
router.post("/change-password", changePassword);

export default router;
