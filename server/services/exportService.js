
import { buildContext } from "./contextService.js";

// SECTION CONFIGURATION
const sectionConfig = [
  ["summary", "Conversation Summaries"],
  ["fact", "Important Facts"],
  ["technical", "Technical Information"],
  ["decision", "Previous Decisions"],
  ["task", "Tasks and Progress"],
  ["preference", "Preferences"]
];

// GENERATE MARKDOWN EXPORT
export const generateMarkdown = (memories) => {
  if (!Array.isArray(memories)) {
    throw new Error("Memories must be an array");
  }

  const context = buildContext(memories);
  const sections = context.sections;

  let output = "# MemoryVault Context Export\n\n";

  output += `Generated: ${new Date().toISOString()}\n\n`;
  output += `Total Memories: ${context.totalMemories}\n\n`;

  sectionConfig.forEach(([key, heading]) => {
    const sectionMemories = sections[key];

    if (!sectionMemories || sectionMemories.length === 0) {
      return;
    }

    output += `## ${heading}\n\n`;

    sectionMemories.forEach((memory) => {
      output += `### ${memory.title || "Untitled Memory"}\n\n`;

      output += `${memory.content || ""}\n\n`;

      if (memory.tags?.length) {
        output += `**Tags:** ${memory.tags.join(", ")}\n\n`;
      }

      output += `**Importance:** ${memory.importance ?? 3}/5\n\n`;
    });
  });

  output +=
    "## Instructions for the Next LLM\n\n" +
    "- Use this information as previous conversation context.\n" +
    "- Do not assume that pending tasks are completed.\n" +
    "- Ask for clarification if important information is missing.\n" +
    "- Continue from existing decisions where appropriate.\n";

  return output;
};

// GENERATE JSON EXPORT
export const generateJSON = (memories) => {
  if (!Array.isArray(memories)) {
    throw new Error("Memories must be an array");
  }

  const context = buildContext(memories);

  return JSON.stringify(
    {
      application: "MemoryVault",
      exportedAt: new Date().toISOString(),

      memoryCount: context.totalMemories,

      sections: Object.fromEntries(
        sectionConfig.map(([key]) => [
          key,
          context.sections[key].map((memory) => ({
            id: memory._id?.toString(),
            title: memory.title,
            content: memory.content,
            tags: memory.tags || [],
            importance: memory.importance ?? 3,
            isSelected: memory.isSelected ?? false,
            createdAt: memory.createdAt,
            updatedAt: memory.updatedAt
          }))
        ])
      )
    },
    null,
    2
  );
};
