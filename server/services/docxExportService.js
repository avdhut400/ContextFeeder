
import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  Packer
} from "docx";

import { buildContext } from "./contextService.js";

export const generateDOCX = async (memories) => {
  if (!Array.isArray(memories)) {
    throw new Error("Memories must be an array");
  }

  const context = buildContext(memories);
  const sections = context.sections;

  const children = [
    new Paragraph({
      text: "MemoryVault Context Export",
      heading: HeadingLevel.TITLE
    }),

    new Paragraph({
      children: [
        new TextRun({
          text: `Generated: ${new Date().toISOString()}`,
          italics: true
        })
      ]
    }),

    new Paragraph({
      text: `Total Memories: ${context.totalMemories}`
    })
  ];

  const sectionConfig = [
    ["summary", "Conversation Summaries"],
    ["fact", "Important Facts"],
    ["technical", "Technical Information"],
    ["decision", "Previous Decisions"],
    ["task", "Tasks and Progress"],
    ["preference", "Preferences"]
  ];

  sectionConfig.forEach(([key, heading]) => {
    const sectionMemories = sections[key];

    if (!sectionMemories?.length) return;

    children.push(
      new Paragraph({
        text: heading,
        heading: HeadingLevel.HEADING_1
      })
    );

    sectionMemories.forEach((memory) => {
      children.push(
        new Paragraph({
          text: memory.title || "Untitled Memory",
          heading: HeadingLevel.HEADING_2
        })
      );

      children.push(
        new Paragraph({
          text: memory.content || ""
        })
      );

      if (memory.tags?.length) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Tags: ${memory.tags.join(", ")}`,
                italics: true
              })
            ]
          })
        );
      }

      children.push(
        new Paragraph({
          text: `Importance: ${memory.importance ?? 3}/5`
        })
      );
    });
  });

  children.push(
    new Paragraph({
      text: "Instructions for the Next LLM",
      heading: HeadingLevel.HEADING_1
    })
  );

  const instructions = [
    "Use this information as previous conversation context.",
    "Do not assume that pending tasks are completed.",
    "Ask for clarification if important information is missing.",
    "Continue from existing decisions where appropriate."
  ];

  instructions.forEach((instruction) => {
    children.push(
      new Paragraph({
        text: instruction,
        bullet: {
          level: 0
        }
      })
    );
  });

  const document = new Document({
    sections: [
      {
        children
      }
    ]
  });

  return Packer.toBuffer(document);
};

export default generateDOCX;
