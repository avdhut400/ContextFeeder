
import mongoose from "mongoose";

import ContextGraph from "../models/ContextGraph.js";
import Memory from "../models/Memory.js";
import Conversation from "../models/Conversation.js";

// ==========================================
// VALIDATE MEMORY OWNERSHIP
// ==========================================

const validateNodeOwnership = async (nodes, userId) => {
  const memoryIds = nodes
    .map((node) => node.memoryId)
    .filter(Boolean)
    .map(String);

  if (memoryIds.length === 0) return true;

  if (
    memoryIds.some(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    )
  ) {
    return false;
  }

  const uniqueIds = [...new Set(memoryIds)];

  const count = await Memory.countDocuments({
    _id: { $in: uniqueIds },
    userId
  });

  return count === uniqueIds.length;
};

// ==========================================
// BUILD GRAPH NODES
// ==========================================

const buildGraphNodes = (memories) => {
  return memories.map((memory, index) => ({
    id: `memory-${memory._id}`,

    memoryId: memory._id,

    type: memory.type || "fact",

    position: {
      x: 300 + (index % 3) * 250,
      y: 100 + Math.floor(index / 3) * 220
    },

    data: {
      title: memory.title,
      content: memory.content,
      tags: memory.tags || [],
      importance: memory.importance
    }
  }));
};

// ==========================================
// DETECT EXPLICIT SHARED-TAG RELATIONSHIPS
// ==========================================

const normalizeTags = (tags = []) => {
  return [
    ...new Set(
      tags
        .filter((tag) => typeof tag === "string")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    )
  ];
};

const buildGraphEdges = (memories) => {
  const edges = [];

  for (let i = 0; i < memories.length; i++) {
    for (let j = i + 1; j < memories.length; j++) {
      const firstMemory = memories[i];
      const secondMemory = memories[j];

      const firstTags = normalizeTags(
        firstMemory.tags
      );

      const secondTags = normalizeTags(
        secondMemory.tags
      );

      const sharedTags = firstTags.filter(
        (tag) => secondTags.includes(tag)
      );

      // Do not invent relationships.
      // Only connect memories sharing explicit tags.
      if (sharedTags.length === 0) {
        continue;
      }

      const source = `memory-${firstMemory._id}`;
      const target = `memory-${secondMemory._id}`;

      edges.push({
        id: `edge-${firstMemory._id}-${secondMemory._id}`,

        source,
        target,

        label: `Shares topic: ${sharedTags.join(", ")}`
      });
    }
  }

  return edges;
};

// ==========================================
// CREATE GRAPH
// ==========================================

export const createGraph = async (req, res, next) => {
  try {
    const { name, nodes, edges, conversationId } = req.body;

    if (
      !name ||
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid graph name is required"
      });
    }

    if (
      nodes !== undefined &&
      !Array.isArray(nodes)
    ) {
      return res.status(400).json({
        success: false,
        message: "Nodes must be an array"
      });
    }

    if (
      edges !== undefined &&
      !Array.isArray(edges)
    ) {
      return res.status(400).json({
        success: false,
        message: "Edges must be an array"
      });
    }

    if (
      conversationId &&
      !mongoose.Types.ObjectId.isValid(conversationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    if (conversationId) {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        userId: req.user._id
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found"
        });
      }
    }

    const graphNodes = nodes ?? [];

    const validOwnership = await validateNodeOwnership(
      graphNodes,
      req.user._id
    );

    if (!validOwnership) {
      return res.status(403).json({
        success: false,
        message: "One or more memories do not belong to you"
      });
    }

    const graph = await ContextGraph.create({
      userId: req.user._id,
      conversationId: conversationId || null,
      name: name.trim(),
      nodes: graphNodes,
      edges: edges ?? []
    });

    return res.status(201).json({
      success: true,
      message: "Graph created successfully",
      graph
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET ALL GRAPHS
// ==========================================

export const getGraphs = async (req, res, next) => {
  try {
    const graphs = await ContextGraph.find({
      userId: req.user._id
    })
      .populate("conversationId", "title")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: graphs.length,
      graphs
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET GRAPH BY ID
// ==========================================

export const getGraphById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid graph ID"
      });
    }

    const graph = await ContextGraph.findOne({
      _id: id,
      userId: req.user._id
    }).populate("conversationId", "title");

    if (!graph) {
      return res.status(404).json({
        success: false,
        message: "Graph not found"
      });
    }

    return res.status(200).json({
      success: true,
      graph
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE GRAPH
// ==========================================

export const updateGraph = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, nodes, edges } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid graph ID"
      });
    }

    if (
      name === undefined &&
      nodes === undefined &&
      edges === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required for update"
      });
    }

    const graph = await ContextGraph.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!graph) {
      return res.status(404).json({
        success: false,
        message: "Graph not found"
      });
    }

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid graph name is required"
        });
      }

      graph.name = name.trim();
    }

    if (nodes !== undefined) {
      if (!Array.isArray(nodes)) {
        return res.status(400).json({
          success: false,
          message: "Nodes must be an array"
        });
      }

      const validOwnership = await validateNodeOwnership(
        nodes,
        req.user._id
      );

      if (!validOwnership) {
        return res.status(403).json({
          success: false,
          message: "One or more memories do not belong to you"
        });
      }

      graph.nodes = nodes;
    }

    if (edges !== undefined) {
      if (!Array.isArray(edges)) {
        return res.status(400).json({
          success: false,
          message: "Edges must be an array"
        });
      }

      graph.edges = edges;
    }

    await graph.save();

    return res.status(200).json({
      success: true,
      message: "Graph updated successfully",
      graph
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// DELETE GRAPH
// ==========================================

export const deleteGraph = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid graph ID"
      });
    }

    const graph = await ContextGraph.findOneAndDelete({
      _id: id,
      userId: req.user._id
    });

    if (!graph) {
      return res.status(404).json({
        success: false,
        message: "Graph not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Graph deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// LINK CONVERSATION TO GRAPH
// ==========================================

export const linkConversationToGraph = async (
  req,
  res,
  next
) => {
  try {
    const { selectedMemoryId, conversationId } = req.body;
    const { id: graphId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(graphId) ||
      !mongoose.Types.ObjectId.isValid(selectedMemoryId) ||
      !mongoose.Types.ObjectId.isValid(conversationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid graphId, selectedMemoryId and conversationId are required"
      });
    }

    const graph = await ContextGraph.findOne({
      _id: graphId,
      userId: req.user._id
    });

    if (!graph) {
      return res.status(404).json({
        success: false,
        message: "Graph not found"
      });
    }

    if (
      graph.conversationId &&
      graph.conversationId.toString() !== conversationId
    ) {
      return res.status(409).json({
        success: false,
        message: "This graph belongs to another conversation"
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const memories = await Memory.find({
      conversationId,
      userId: req.user._id
    }).sort({ createdAt: 1 });

    const selectedMemory = memories.find(
      (memory) =>
        memory._id.toString() === selectedMemoryId
    );

    if (!selectedMemory) {
      return res.status(404).json({
        success: false,
        message: "Selected memory not found in this conversation"
      });
    }

    graph.conversationId = conversation._id;
    graph.name = conversation.title || graph.name;
    graph.nodes = buildGraphNodes(memories);
    graph.edges = buildGraphEdges(memories);

    await graph.save();

    return res.status(200).json({
      success: true,
      message: "Conversation graph updated successfully",
      graphId: graph._id,
      selectedMemory: {
        id: selectedMemory._id,
        title: selectedMemory.title
      },
      conversationId,
      nodeCount: graph.nodes.length,
      edgeCount: graph.edges.length,
      graph
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// CREATE / UPDATE ISOLATED CONVERSATION GRAPH
// ==========================================

export const createIsolatedContext = async (
  req,
  res,
  next
) => {
  try {
    const { conversationId, name } = req.body;

    if (
      typeof conversationId !== "string" ||
      !mongoose.Types.ObjectId.isValid(conversationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid conversationId is required"
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const memories = await Memory.find({
      conversationId,
      userId: req.user._id
    }).sort({ createdAt: 1 });

    if (memories.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No memories found. Summarize the conversation first."
      });
    }

    const nodes = buildGraphNodes(memories);
    const edges = buildGraphEdges(memories);

    const graphName =
      typeof name === "string" && name.trim()
        ? name.trim()
        : conversation.title || "Isolated Context";

    // One graph per conversation.
    let graph = await ContextGraph.findOne({
      userId: req.user._id,
      conversationId: conversation._id
    });

    if (graph) {
      graph.name = graphName;
      graph.nodes = nodes;
      graph.edges = edges;

      await graph.save();
    } else {
      graph = await ContextGraph.create({
        userId: req.user._id,
        conversationId: conversation._id,
        name: graphName,
        nodes,
        edges
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation graph generated successfully",
      conversationId,
      memoryCount: memories.length,
      nodeCount: nodes.length,
      edgeCount: edges.length,
      graph
    });

  } catch (error) {
    next(error);
  }
};
