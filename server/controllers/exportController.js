
import mongoose from "mongoose";

import Memory from "../models/Memory.js";
import ContextGraph from "../models/ContextGraph.js";

import {
  generateMarkdown,
  generateJSON
} from "../services/exportService.js";

import { generateDOCX } from "../services/docxExportService.js";

// EXPORT CONTEXT
export const exportContext = async (req, res, next) => {
  try {
    const {
      memoryIds = [],
      graphId,
      format = "markdown"
    } = req.body;

    // Validate memoryIds
    if (!Array.isArray(memoryIds)) {
      return res.status(400).json({
        success: false,
        message: "Memory IDs must be an array"
      });
    }

    const normalizedMemoryIds = memoryIds.map((id) =>
      typeof id === "string" ? id.trim().toLowerCase() : id
    );

    if (
      normalizedMemoryIds.some(
        (id) =>
          typeof id !== "string" ||
          !mongoose.isValidObjectId(id)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more memory IDs are invalid"
      });
    }

    // Validate graphId
    if (
      graphId &&
      (
        typeof graphId !== "string" ||
        !mongoose.isValidObjectId(graphId)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid graph ID"
      });
    }

    // Validate format
    if (!["markdown", "json", "docx"].includes(format)) {
      return res.status(400).json({
        success: false,
        message: "Format must be markdown, json or docx"
      });
    }

    const userId = req.user._id;

    // Get graph memories belonging to logged-in user
    let graphMemoryIds = [];

    if (graphId) {
      const graph = await ContextGraph.findOne({
        _id: graphId,
        userId
      });

      if (!graph) {
        return res.status(404).json({
          success: false,
          message: "Graph not found"
        });
      }

      graphMemoryIds = graph.nodes
        .map((node) => node.memoryId?.toString().toLowerCase())
        .filter(Boolean);
    }

    // Combine memory IDs
    const selectedIds = [
      ...normalizedMemoryIds,
      ...graphMemoryIds
    ];

    const uniqueIds = [...new Set(selectedIds)];

    if (uniqueIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Select at least one memory or graph"
      });
    }

    // Fetch memories owned by logged-in user
    const memories = await Memory.find({
      _id: {
        $in: uniqueIds.map(
          (id) => new mongoose.Types.ObjectId(id)
        )
      },
      userId
    }).sort({
      importance: -1,
      createdAt: -1
    });

    // Verify all selected memories were found
    const foundIds = new Set(
      memories.map((memory) =>
        memory._id.toString().toLowerCase()
      )
    );

    const missingIds = uniqueIds.filter(
      (id) => !foundIds.has(id)
    );

    if (missingIds.length > 0) {
      return res.status(404).json({
        success: false,
        message: "One or more memories were not found or do not belong to this user"
      });
    }

    // DOCX EXPORT
    if (format === "docx") {
      const buffer = await generateDOCX(memories);

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="memoryvault-context.docx"'
      );

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );

      res.setHeader("X-Content-Type-Options", "nosniff");

      return res.status(200).send(buffer);
    }

    // JSON EXPORT
    if (format === "json") {
      const content = generateJSON(memories);

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="memoryvault-context.json"'
      );

      res.setHeader(
        "Content-Type",
        "application/json; charset=utf-8"
      );

      res.setHeader("X-Content-Type-Options", "nosniff");

      return res.status(200).send(content);
    }

    // MARKDOWN EXPORT
    const content = generateMarkdown(memories);

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="memoryvault-context.md"'
    );

    res.setHeader(
      "Content-Type",
      "text/markdown; charset=utf-8"
    );

    res.setHeader("X-Content-Type-Options", "nosniff");

    return res.status(200).send(content);

  } catch (error) {
    next(error);
  }
};
