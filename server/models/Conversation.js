
// import mongoose from "mongoose";

// const conversationSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//       trim: true,
//       maxlength: 200
//     },

//     source: {
//       type: String,
//       enum: ["chatgpt", "claude", "gemini", "other"],
//       default: "other"
//     },

//     originalContent: {
//       type: String,
//       required: true
//     },

//     messageCount: {
//       type: Number,
//       default: 0
//     },

//     status: {
//       type: String,
//       enum: ["imported", "processed", "failed"],
//       default: "imported"
//     }
//   },
//   { timestamps: true }
// );

// export default mongoose.model(
//   "Conversation",
//   conversationSchema
// );

import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    source: {
      type: String,
      enum: ["chatgpt", "claude", "gemini", "other"],
      default: "other"
    },

    originalContent: {
      type: String,
      required: true
    },

    messageCount: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ["imported", "processed", "failed"],
      default: "imported"
    }
  },
  { timestamps: true }
);

export default mongoose.model(
  "Conversation",
  conversationSchema
);
