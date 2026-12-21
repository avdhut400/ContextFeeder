
import api from "./api.js";

// Import conversation
export const importConversation = async (data) => {
  const response = await api.post("/chats/import", data);
  return response.data;
};

// Get all conversations
export const getConversations = async () => {
  const response = await api.get("/chats");
  return response.data;
};

// Get conversation by ID
export const getConversationById = async (id) => {
  const response = await api.get(`/chats/${id}`);
  return response.data;
};

// Summarize conversation
export const summarizeConversation = async (id) => {
  const response = await api.post(`/chats/${id}/summarize`);
  return response.data;
};
