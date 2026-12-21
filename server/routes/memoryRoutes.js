
import express from "express";

import {
  getMemories,
  createMemory,
  updateMemory,
  deleteMemory
} from "../controllers/memoryController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all memory routes
router.use(protect);

// Get all memories
router.get("/", getMemories);

// Create memory
router.post("/", createMemory);

// Update memory
router.put("/:id", updateMemory);

// Delete memory
router.delete("/:id", deleteMemory);

export default router;
