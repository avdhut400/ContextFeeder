
// import mongoose from "mongoose";

// const memorySchema = new mongoose.Schema(
//   {
//     conversationId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Conversation",
//       required: true
//     },

//     type: {
//       type: String,
//       enum: [
//         "summary",
//         "fact",
//         "decision",
//         "task",
//         "preference",
//         "technical"
//       ],
//       default: "fact"
//     },

//     title: {
//       type: String,
//       required: true,
//       trim: true
//     },

//     content: {
//       type: String,
//       required: true
//     },

//     tags: [{
//       type: String,
//       trim: true
//     }],

//     importance: {
//       type: Number,
//       min: 1,
//       max: 5,
//       default: 3
//     },

//     isSelected: {
//       type: Boolean,
//       default: false
//     }
//   },
//   { timestamps: true }
// );

// memorySchema.index({
//   title: "text",
//   content: "text",
//   tags: "text"
// });

// export default mongoose.model("Memory", memorySchema);

import mongoose from "mongoose";

const memorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true
    },

    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true
    },

    type: {
      type: String,
      enum: [
        "summary",
        "fact",
        "decision",
        "task",
        "preference",
        "technical"
      ],
      default: "fact"
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    content: {
      type: String,
      required: true
    },

    tags: [{
      type: String,
      trim: true
    }],

    importance: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },

    isSelected: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

memorySchema.index({
  title: "text",
  content: "text",
  tags: "text"
});

export default mongoose.model("Memory", memorySchema);
