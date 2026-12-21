
import mongoose from "mongoose";

import Memory from "../models/Memory.js";
import ContextGraph from "../models/ContextGraph.js";

// GET SELECTED MEMORIES OR COMPLETE GRAPH CONTEXT
export const getSelectedContext = async (
  memoryIds,
  graphId = null,
  userId
) => {
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Valid user ID is required");
  }

  let uniqueIds = [];

  // Validate selected memory IDs
  if (memoryIds !== undefined) {
    if (!Array.isArray(memoryIds)) {
      throw new Error("Memory IDs must be an array");
    }

    for (const id of memoryIds) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid memory ID");
      }
    }

    uniqueIds = memoryIds.map(String);
  }

  // Include memories from selected graph
  if (graphId) {
    if (!mongoose.Types.ObjectId.isValid(graphId)) {
      throw new Error("Invalid graph ID");
    }

    const graph = await ContextGraph.findOne({
      _id: graphId,
      userId
    });

    if (!graph) {
      throw new Error("Graph not found");
    }

    const graphMemoryIds = graph.nodes
      .map((node) => node.memoryId?.toString())
      .filter(Boolean);

    uniqueIds.push(...graphMemoryIds);
  }

  // Remove duplicate IDs
  uniqueIds = [...new Set(uniqueIds)];

  if (uniqueIds.length === 0) {
    throw new Error("Select at least one memory or graph");
  }

  // Fetch only the current user's memories
  const memories = await Memory.find({
    _id: { $in: uniqueIds },
    userId
  }).sort({
    importance: -1,
    createdAt: -1
  });

  // Check whether all memories belong to the user
  if (memories.length !== uniqueIds.length) {
    throw new Error("One or more memories were not found");
  }

  return memories;
};

// BUILD ORGANIZED CONTEXT
export const buildContext = (memories) => {
  if (!Array.isArray(memories)) {
    throw new Error("Memories must be an array");
  }

  // Remove duplicate content
  const uniqueFacts = new Map();

  memories.forEach((memory) => {
    const content = memory.content?.trim();

    if (!content) return;

    const key = content.toLowerCase();

    if (!uniqueFacts.has(key)) {
      uniqueFacts.set(key, memory);
    }
  });

  const uniqueMemories = [...uniqueFacts.values()];

  // Organize memories by type
  const sections = {
    summary: [],
    fact: [],
    technical: [],
    decision: [],
    task: [],
    preference: []
  };

  uniqueMemories.forEach((memory) => {
    if (sections[memory.type]) {
      sections[memory.type].push(memory);
    }
  });

  return {
    totalMemories: uniqueMemories.length,
    sections
  };
};
