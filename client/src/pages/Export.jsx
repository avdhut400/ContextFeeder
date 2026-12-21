
import { useEffect, useState } from "react";
import {
  Download,
  FileJson,
  FileText,
  FileType,
  CheckCircle2,
  Brain
} from "lucide-react";

import { getMemories } from "../services/memoryService.js";
import {
  exportMemories,
  downloadExport
} from "../services/exportService.js";

export default function Export() {
  const [memories, setMemories] = useState([]);
  const [selected, setSelected] = useState([]);
  const [format, setFormat] = useState("md");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMemories();
        setMemories(data.memories || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load memories.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const toggleMemory = (id) => {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const handleExport = async () => {
    if (selected.length === 0) {
      setError("Please select at least one memory.");
      return;
    }

    try {
      setError("");
      setSuccess("");
      setExporting(true);

      const response = await exportMemories(selected, format);
      downloadExport(response.data, format);

      setSuccess(`${format.toUpperCase()} export downloaded successfully.`);
    } catch (err) {
      setError(err.response?.data?.message || "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <main className="export-page">Loading memories...</main>;
  }

  const formats = [
    { id: "md", name: "Markdown", description: "Readable notes", icon: FileText },
    { id: "json", name: "JSON", description: "Structured data", icon: FileJson },
    { id: "docx", name: "DOCX", description: "Word document", icon: FileType }
  ];

  return (
    <main className="export-page">
      <header className="page-heading">
        <div className="heading-icon">
          <Download size={27} />
        </div>
        <div>
          <span className="graph-eyebrow">PORTABLE KNOWLEDGE</span>
          <h1>Export Context</h1>
          <p>Take your selected memories anywhere.</p>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <section className="export-section">
        <h2>Choose memories</h2>
        <p>Select the memories you want to export.</p>

        <div className="export-selection">
          <button
            type="button"
            onClick={() =>
              setSelected(
                selected.length === memories.length
                  ? []
                  : memories.map((memory) => memory._id)
              )
            }
          >
            {selected.length === memories.length
              ? "Deselect all"
              : "Select all"}
          </button>

          <span>{selected.length} selected</span>
        </div>

        {memories.length === 0 ? (
          <div className="memory-empty">
            <Brain size={35} />
            <h2>No memories available</h2>
            <p>Import and summarize a conversation first.</p>
          </div>
        ) : (
          <div className="export-memory-list">
            {memories.map((memory) => (
              <label className="export-memory-item" key={memory._id}>
                <input
                  type="checkbox"
                  checked={selected.includes(memory._id)}
                  onChange={() => toggleMemory(memory._id)}
                />

                <div>
                  <strong>{memory.title}</strong>
                  <p>{memory.content}</p>
                  <span>{memory.type}</span>
                </div>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="export-section">
        <h2>Choose export format</h2>

        <div className="export-format-grid">
          {formats.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.id}
                className={`export-format-card ${
                  format === item.id ? "active" : ""
                }`}
                onClick={() => setFormat(item.id)}
              >
                <Icon size={25} />
                <strong>{item.name}</strong>
                <span>{item.description}</span>
                {format === item.id && <CheckCircle2 size={18} />}
              </button>
            );
          })}
        </div>

        <button
          className="export-download-btn"
          onClick={handleExport}
          disabled={exporting || selected.length === 0}
        >
          <Download size={19} />
          {exporting ? "Exporting..." : `Export ${format.toUpperCase()}`}
        </button>
      </section>
    </main>
  );
}
