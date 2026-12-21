
import api from "./api.js";

// Get all graphs
export const getGraphs = async () => {
  const response = await api.get("/graphs");
  return response.data;
};

// Get graph by ID
export const getGraphById = async (id) => {
  const response = await api.get(`/graphs/${id}`);
  return response.data;
};

// Create graph
export const createGraph = async (data) => {
  const response = await api.post("/graphs", data);
  return response.data;
};

// Update graph
export const updateGraph = async (id, data) => {
  const response = await api.put(`/graphs/${id}`, data);
  return response.data;
};

// Delete graph
export const deleteGraph = async (id) => {
  const response = await api.delete(`/graphs/${id}`);
  return response.data;
};

// Link conversation to graph
export const linkConversationToGraph = async (id, data) => {
  const response = await api.post(
    `/graphs/${id}/link-conversation`,
    data
  );
  return response.data;
};

// Create isolated context
export const createIsolatedContext = async (data) => {
  const response = await api.post("/graphs/isolated", data);
  return response.data;
};
