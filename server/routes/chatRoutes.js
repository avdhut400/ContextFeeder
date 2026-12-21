
// import express from "express";

// import {
//   importChat,
//   summarizeChat,
//   getChats,
//   getChatById
// } from "../controllers/chatController.js";

// const router = express.Router();

// // Import conversation
// router.post("/import", importChat);

// // Get all conversations
// router.get("/", getChats);

// // Get conversation by ID
// router.get("/:id", getChatById);

// // Generate conversation summary
// router.post("/:id/summarize", summarizeChat);

// export default router;


import express from "express";

import {
  importChat,
  summarizeChat,
  getChats,
  getChatById
} from "../controllers/chatController.js";

import {
  importConversationFromUrl
} from "../controllers/urlImportController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all conversation routes
router.use(protect);

// Import conversation using text or file
router.post("/import", importChat);

// Import conversation using shared URL
router.post("/import-url", importConversationFromUrl);

// Get all conversations
router.get("/", getChats);

// Get conversation by ID
router.get("/:id", getChatById);

// Summarize conversation using Gemini
router.post("/:id/summarize", summarizeChat);

export default router;
