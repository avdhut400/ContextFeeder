
import express from "express";

import {
  exportContext
} from "../controllers/exportController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all export routes
router.use(protect);

// Export selected context
router.post("/", exportContext);

export default router;
