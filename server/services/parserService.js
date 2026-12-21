
export const parseConversation = (input) => {
  if (
    input === null ||
    input === undefined ||
    (typeof input === "string" && !input.trim())
  ) {
    throw new Error("Conversation content is required");
  }

  let data = input;

  // Parse JSON string if possible
  if (typeof input === "string") {
    try {
      data = JSON.parse(input);
    } catch {
      return [{
        role: "user",
        content: input.trim()
      }];
    }
  }

  // Validate parsed input
  if (typeof data !== "object" || data === null) {
    throw new Error("Invalid conversation format");
  }

  let messages = [];

  if (Array.isArray(data)) {
    messages = data;
  } else if (Array.isArray(data.messages)) {
    messages = data.messages;
  } else if (
    data.mapping &&
    typeof data.mapping === "object" &&
    !Array.isArray(data.mapping)
  ) {
    messages = Object.values(data.mapping);
  } else {
    messages = [data];
  }

  const normalized = messages
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const message = item.message || item;

      if (!message || typeof message !== "object") {
        return null;
      }

      const role =
        message.author?.role ||
        message.role ||
        "unknown";

      const rawContent = message.content;

      let content = "";

      if (typeof rawContent === "string") {
        content = rawContent;
      } else if (Array.isArray(rawContent?.parts)) {
        content = rawContent.parts
          .filter((part) => typeof part === "string")
          .join("\n");
      } else if (typeof rawContent?.text === "string") {
        content = rawContent.text;
      } else if (typeof message.text === "string") {
        content = message.text;
      }

      return {
        role: String(role),
        content: content.trim()
      };
    })
    .filter((item) => item && item.content);

  if (!normalized.length) {
    throw new Error("No readable messages found");
  }

  return normalized;
};

// FORMAT CONVERSATION
export const formatConversation = (messages) => {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("Valid messages array is required");
  }

  return messages
    .filter(
      (message) =>
        message &&
        typeof message.role === "string" &&
        typeof message.content === "string" &&
        message.content.trim()
    )
    .map(({ role, content }) => {
      return `${role.toUpperCase()}:\n${content.trim()}`;
    })
    .join("\n\n");
};
