
import ai from "../config/ai.js";

const generateAIResponse = async (prompt) => {
  if (!ai) {
    throw new Error("Gemini API key is missing.");
  }

  if (!prompt || typeof prompt !== "string") {
    throw new Error("Invalid AI prompt.");
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  console.log("Gemini model:", model);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt
    });

    const text = response.text;

    if (!text) {
      throw new Error("AI returned an empty response.");
    }

    return text;
  } catch (error) {
    console.error("Gemini API Error:", error.message);
    throw new Error(`AI processing failed: ${error.message}`);
  }
};

export default generateAIResponse;
