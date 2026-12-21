
// import express from "express";

// import {
//   createGraph,
//   getGraphs,
//   getGraphById,
//   updateGraph,
//   deleteGraph,
//   linkConversationToGraph,
//   createIsolatedContext
// } from "../controllers/graphController.js";

// const router = express.Router();

// // Create graph
// router.post("/", createGraph);

// // Get all graphs
// router.get("/", getGraphs);

// // Create isolated context
// router.post("/isolated", createIsolatedContext);

// // Link conversation to selected memory
// router.post("/:id/link-conversation", linkConversationToGraph);

// // Get graph by ID
// router.get("/:id", getGraphById);

// // Update graph
// router.put("/:id", updateGraph);

// // Delete graph
// router.delete("/:id", deleteGraph);

// export default router;



import express from "express";

import {
  createGraph,
  getGraphs,
  getGraphById,
  updateGraph,
  deleteGraph,
  linkConversationToGraph,
  createIsolatedContext
} from "../controllers/graphController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all graph routes
router.use(protect);

// Create graph
router.post("/", createGraph);

// Get all graphs
router.get("/", getGraphs);

// Create isolated context
router.post("/isolated", createIsolatedContext);

// Link conversation to selected memory
router.post("/:id/link-conversation", linkConversationToGraph);

// Get graph by ID
router.get("/:id", getGraphById);

// Update graph
router.put("/:id", updateGraph);

// Delete graph
router.delete("/:id", deleteGraph);

export default router;

