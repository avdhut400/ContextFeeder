
import api from "./api.js";

export const importConversationFromUrl = async (url) => {
  const response = await api.post("/chats/import-url", { url });
  return response.data;
};
