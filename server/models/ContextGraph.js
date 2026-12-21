
import mongoose from "mongoose";

const contextGraphSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true
    },

    // Conversation associated with this graph
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      index: true,
      default: null
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    nodes: [
      {
        id: {
          type: String,
          required: true,
          trim: true
        },

        memoryId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Memory"
        },

        type: {
          type: String,
          default: "default"
        },

        position: {
          x: {
            type: Number,
            default: 0
          },
          y: {
            type: Number,
            default: 0
          }
        },

        data: {
          type: mongoose.Schema.Types.Mixed,
          default: {}
        }
      }
    ],

    edges: [
      {
        id: {
          type: String,
          required: true
        },

        source: {
          type: String,
          required: true
        },

        target: {
          type: String,
          required: true
        },

        label: {
          type: String,
          default: "related"
        }
      }
    ]
  },
  { timestamps: true }
);

// GRAPH VALIDATION
contextGraphSchema.pre("validate", function () {
  const nodes = this.nodes || [];
  const edges = this.edges || [];

  // Check duplicate node IDs
  const nodeIds = nodes.map((node) => node.id);

  if (new Set(nodeIds).size !== nodeIds.length) {
    this.invalidate(
      "nodes",
      "Duplicate node IDs are not allowed"
    );
  }

  // Check duplicate edge IDs
  const edgeIds = edges.map((edge) => edge.id);

  if (new Set(edgeIds).size !== edgeIds.length) {
    this.invalidate(
      "edges",
      "Duplicate edge IDs are not allowed"
    );
  }

  // Check edge connections
  const validNodeIds = new Set(nodeIds);

  for (const edge of edges) {
    if (
      !validNodeIds.has(edge.source) ||
      !validNodeIds.has(edge.target)
    ) {
      this.invalidate(
        "edges",
        `Invalid edge connection: ${edge.id}`
      );
    }
  }

  // Check duplicate connections
  const connections = edges.map(
    (edge) => `${edge.source}->${edge.target}`
  );

  if (new Set(connections).size !== connections.length) {
    this.invalidate(
      "edges",
      "Duplicate connections are not allowed"
    );
  }
});

export default mongoose.model(
  "ContextGraph",
  contextGraphSchema
);
