
import api from "./api.js";

// Export selected memories in the requested format
export const exportMemories = (memoryIds, format) => {
  return api.post(
    "/export",
    {
      memoryIds,
      format
    },
    {
      responseType: "blob"
    }
  );
};

// Download exported file
export const downloadExport = (blob, format) => {
  const mimeTypes = {
    md: "text/markdown",
    json: "application/json",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  };

  const fileBlob = new Blob([blob], {
    type: mimeTypes[format] || "application/octet-stream"
  });

  const url = window.URL.createObjectURL(fileBlob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `memoryvault-export.${format}`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
};
