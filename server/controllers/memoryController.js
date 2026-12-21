
import mongoose from "mongoose";
import Memory from "../models/Memory.js";
import Conversation from "../models/Conversation.js";

// Get logged-in user's memories
export const getMemories = async (req, res, next) => {
  try {
    const { type, search } = req.query;

    const filter = {
      userId: req.user._id
    };

    if (type) filter.type = type;

    if (search) {
      filter.$text = { $search: search };
    }

    const memories = await Memory.find(filter)
      .sort({ importance: -1, createdAt: -1 });

    res.json({
      success: true,
      count: memories.length,
      memories
    });
  } catch (error) {
    next(error);
  }
};

// Create memory
export const createMemory = async (req, res, next) => {
  try {
    const {
      conversationId,
      type,
      title,
      content,
      tags,
      importance
    } = req.body;

    if (
      !conversationId ||
      !mongoose.Types.ObjectId.isValid(conversationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid conversation ID is required"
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

    const memory = await Memory.create({
      userId: req.user._id,
      conversationId,
      type,
      title,
      content,
      tags,
      importance
    });

    res.status(201).json({
      success: true,
      memory
    });
  } catch (error) {
    next(error);
  }
};

// Update memory
export const updateMemory = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid memory ID"
      });
    }

    const allowedFields = [
      "type",
      "title",
      "content",
      "tags",
      "importance",
      "isSelected"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const memory = await Memory.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: "Memory not found"
      });
    }

    res.json({
      success: true,
      memory
    });
  } catch (error) {
    next(error);
  }
};

// Delete memory
export const deleteMemory = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid memory ID"
      });
    }

    const memory = await Memory.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: "Memory not found"
      });
    }

    res.json({
      success: true,
      message: "Memory deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
