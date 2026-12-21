// import { GoogleGenAI } from "@google/genai";
// import dotenv from "dotenv";

// dotenv.config();

// const ai = new GoogleGenAI({
//   apiKey: process.env.GEMINI_API_KEY
// });

// export default ai;

import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load .env before reading the key; override stale system/shell values
dotenv.config({ override: true });

let ai = null;

if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });
}

export default ai;
