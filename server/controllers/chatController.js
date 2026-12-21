// import Conversation from "../models/Conversation.js";
// import Memory from "../models/Memory.js";
// import { parseConversation, formatConversation } from "../services/parserService.js";
// import extractContext from "../services/extractionService.js";

// export const importChat = async (req, res, next) => {
//   try {
//     const { title, content, source } = req.body;

//     if (!content) {
//       return res.status(400).json({
//         success: false,
//         message: "Conversation content is required"
//       });
//     }

//     const messages = parseConversation(content);
//     const formatted = formatConversation(messages);

//     const conversation = await Conversation.create({
//       title: title || "Imported Conversation",
//       source: source || "other",
//       originalContent: formatted,
//       messageCount: messages.length
//     });

//     res.status(201).json({
//       success: true,
//       message: "Conversation imported successfully",
//       conversation
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// export const summarizeChat = async (req, res, next) => {
//   try {
//     const conversation = await Conversation.findById(req.params.id);

//     if (!conversation) {
//       return res.status(404).json({
//         success: false,
//         message: "Conversation not found"
//       });
//     }

//     const extracted = await extractContext(conversation.originalContent);

//     await Memory.deleteMany({ conversationId: conversation._id });

//     const memories = [
//       {
//         type: "summary",
//         title: extracted.title || "Conversation Summary",
//         content: extracted.summary,
//         importance: 5
//       },
//       ...(extracted.memories || []),
//       ...(extracted.decisions || []).map(item => ({
//         type: "decision",
//         title: "Previous Decision",
//         content: String(item)
//       })),
//       ...(extracted.tasks || []).map(item => ({
//         type: "task",
//         title: "Task",
//         content: String(item)
//       }))
//     ].filter(item => item.content?.trim());

//     const savedMemories = await Memory.insertMany(
//       memories.map(memory => ({
//         ...memory,
//         conversationId: conversation._id
//       }))
//     );

//     conversation.status = "processed";
//     await conversation.save();

//     res.json({
//       success: true,
//       message: "Conversation processed successfully",
//       summary: extracted.summary,
//       memories: savedMemories,
//       keyPoints: extracted.keyPoints || []
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// export const getChats = async (req, res, next) => {
//   try {
//     const conversations = await Conversation.find().sort({ createdAt: -1 });

//     res.json({
//       success: true,
//       conversations
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// export const getChatById = async (req, res, next) => {
//   try {
//     const conversation = await Conversation.findById(req.params.id);

//     if (!conversation) {
//       return res.status(404).json({
//         success: false,
//         message: "Conversation not found"
//       });
//     }

//     res.json({
//       success: true,
//       conversation
//     });
//   } catch (error) {
//     next(error);
//   }
// };




import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Memory from "../models/Memory.js";
import {
  parseConversation,
  formatConversation
} from "../services/parserService.js";
import extractContext from "../services/extractionService.js";

// Import conversation
export const importChat = async (req, res, next) => {
  try {
    const { title, content, source } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Conversation content is required"
      });
    }

    const messages = parseConversation(content);
    const formatted = formatConversation(messages);

    const conversation = await Conversation.create({
      userId: req.user._id,
      title: title || "Imported Conversation",
      source: source || "other",
      originalContent: formatted,
      messageCount: messages.length
    });

    res.status(201).json({
      success: true,
      message: "Conversation imported successfully",
      conversation
    });
  } catch (error) {
    next(error);
  }
};

// Summarize conversation
export const summarizeChat = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const extracted = await extractContext(
      conversation.originalContent
    );

    await Memory.deleteMany({
      conversationId: conversation._id,
      userId: req.user._id
    });

    const memories = [
      {
        type: "summary",
        title: extracted.title || "Conversation Summary",
        content: extracted.summary,
        importance: 5
      },
      ...(extracted.memories || []),
      ...(extracted.decisions || []).map((item) => ({
        type: "decision",
        title: "Previous Decision",
        content: String(item)
      })),
      ...(extracted.tasks || []).map((item) => ({
        type: "task",
        title: "Task",
        content: String(item)
      }))
    ].filter((item) => item.content?.trim());

    const savedMemories = await Memory.insertMany(
      memories.map((memory) => ({
        ...memory,
        conversationId: conversation._id,
        userId: req.user._id
      }))
    );

    conversation.status = "processed";
    await conversation.save();

    res.json({
      success: true,
      message: "Conversation processed successfully",
      summary: extracted.summary,
      memories: savedMemories,
      keyPoints: extracted.keyPoints || []
    });
  } catch (error) {
    next(error);
  }
};

// Get all conversations of logged-in user
export const getChats = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      conversations
    });
  } catch (error) {
    next(error);
  }
};

// Get single conversation
export const getChatById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    res.json({
      success: true,
      conversation
    });
  } catch (error) {
    next(error);
  }
};

