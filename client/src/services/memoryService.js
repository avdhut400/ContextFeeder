
import api from "./api.js";

// Get all memories
export const getMemories = async (params = {}) => {
  const response = await api.get("/memories", { params });
  return response.data;
};

// Create memory
export const createMemory = async (data) => {
  const response = await api.post("/memories", data);
  return response.data;
};

// Update memory
export const updateMemory = async (id, data) => {
  const response = await api.put(`/memories/${id}`, data);
  return response.data;
};

// Delete memory
export const deleteMemory = async (id) => {
  const response = await api.delete(`/memories/${id}`);
  return response.data;
};
