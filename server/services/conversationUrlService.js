
import { chromium } from "playwright";

const ALLOWED_HOSTS = new Set([
  "chatgpt.com",
  "www.chatgpt.com",
  "chat.openai.com"
]);

const REQUEST_TIMEOUT = 30000;
const MAX_CONTENT_LENGTH = 2 * 1024 * 1024;

const validateConversationUrl = (input) => {
  if (!input || typeof input !== "string") {
    throw new Error("Conversation URL is required.");
  }

  let url;

  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Invalid conversation URL.");
  }

  if (url.protocol !== "https:") {
    throw new Error("Only HTTPS URLs are allowed.");
  }

  if (!ALLOWED_HOSTS.has(url.hostname.toLowerCase())) {
    throw new Error("Unsupported conversation URL domain.");
  }

  if (url.username || url.password || url.port) {
    throw new Error("Invalid URL configuration.");
  }

  if (!/^\/share\/[a-zA-Z0-9-]+\/?$/.test(url.pathname)) {
    throw new Error("Invalid ChatGPT shared conversation URL.");
  }

  url.hash = "";

  return url.toString();
};

export const fetchConversationFromUrl = async (input) => {
  let browser;

  try {
    const url = validateConversationUrl(input);

    console.log("Opening shared conversation in Chromium...");

    browser = await chromium.launch({
      headless: true
    });

    const page = await browser.newPage();

    page.setDefaultNavigationTimeout(REQUEST_TIMEOUT);

    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: REQUEST_TIMEOUT
    });

    const finalUrl = new URL(page.url());

    if (!ALLOWED_HOSTS.has(finalUrl.hostname.toLowerCase())) {
      throw new Error("Unexpected redirect to an unsupported domain.");
    }

    // Wait for conversation content to render.
    try {
      await page.waitForFunction(() => {
        const text = document.body?.innerText || "";

        return (
          text.length > 150 &&
          !text.includes(
            "Here's a chat someone thought you'd want to see."
          )
        );
      }, { timeout: 20000 });
    } catch {
      console.log("Conversation content wait timed out.");
    }

    await page.waitForTimeout(1500);

    // Extract conversation and inspect available DOM selectors.
    const extracted = await page.evaluate(() => {
      const main = document.querySelector("main");

      const content = (
        main?.innerText ||
        document.body?.innerText ||
        ""
      ).trim();

      const heading =
        document.querySelector("main h1")?.innerText ||
        document.title ||
        "Imported ChatGPT Conversation";

      const userMessages = document.querySelectorAll(
        '[data-message-author-role="user"]'
      ).length;

      const assistantMessages = document.querySelectorAll(
        '[data-message-author-role="assistant"]'
      ).length;

      const conversationTurns = document.querySelectorAll(
        '[data-testid*="conversation-turn"]'
      ).length;

      const articles = document.querySelectorAll("article").length;

      let messageCount = userMessages + assistantMessages;

      if (messageCount === 0) {
        messageCount = conversationTurns;
      }

      if (messageCount === 0) {
        messageCount = articles;
      }

      return {
        title: heading.trim(),
        content,
        messageCount,
        debug: {
          userMessages,
          assistantMessages,
          conversationTurns,
          articles
        }
      };
    });

    // Log DOM selector information in Node.js terminal.
    console.log("DOM DEBUG:", extracted.debug);

    if (
      !extracted.content ||
      extracted.content.length < 100
    ) {
      throw new Error(
        "Actual conversation messages were not found in the rendered page."
      );
    }

    if (extracted.content.length > MAX_CONTENT_LENGTH) {
      throw new Error("Conversation content exceeds the allowed size.");
    }

    console.log("Conversation extracted successfully.");
    console.log("Detected message count:", extracted.messageCount);

    return {
      success: true,
      source: "chatgpt",
      url,
      title: extracted.title,
      content: extracted.content,
      messageCount: extracted.messageCount,
      fetchedAt: new Date().toISOString()
    };

  } catch (error) {
    console.error("Conversation URL Error:", error.message);

    throw new Error(
      `Conversation URL fetch failed: ${error.message}`
    );

  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

export default fetchConversationFromUrl;
