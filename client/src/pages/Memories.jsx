
import { useEffect, useState } from "react";
import {
  Brain,
  Search,
  Trash2,
  Sparkles
} from "lucide-react";

import {
  getMemories,
  deleteMemory
} from "../services/memoryService.js";

const typeColors = {
  summary: "#8b5cf6",
  fact: "#06b6d4",
  technical: "#3b82f6",
  decision: "#f59e0b",
  task: "#10b981",
  preference: "#ec4899"
};

export default function Memories() {
  const [memories, setMemories] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMemories = async () => {
    try {
      setError("");
      const data = await getMemories();
      setMemories(data.memories || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load memories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMemories();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this memory permanently?")) return;

    try {
      await deleteMemory(id);
      setMemories((previous) =>
        previous.filter((memory) => memory._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete memory."
      );
    }
  };

  const filteredMemories = memories.filter((memory) => {
    const matchesSearch =
      `${memory.title} ${memory.content} ${(memory.tags || []).join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType =
      filter === "all" || memory.type === filter;

    return matchesSearch && matchesType;
  });

  if (loading) {
    return (
      <main className="memories-page">
        <p>Loading your memories...</p>
      </main>
    );
  }

  return (
    <main className="memories-page">
      <header className="page-heading">
        <div className="heading-icon">
          <Brain size={28} />
        </div>

        <div>
          <span className="graph-eyebrow">YOUR AI KNOWLEDGE</span>
          <h1>Memory Universe</h1>
          <p>Every useful thought, organized in one place.</p>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <section className="memory-overview">
        <div>
          <Sparkles size={22} />
          <span>Total Memories</span>
          <strong>{memories.length}</strong>
        </div>

        <div>
          <Brain size={22} />
          <span>Visible Memories</span>
          <strong>{filteredMemories.length}</strong>
        </div>
      </section>

      <section className="memory-toolbar">
        <div className="memory-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search memories, tags or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="summary">Summary</option>
          <option value="fact">Facts</option>
          <option value="technical">Technical</option>
          <option value="decision">Decisions</option>
          <option value="task">Tasks</option>
          <option value="preference">Preferences</option>
        </select>
      </section>

      {filteredMemories.length === 0 ? (
        <div className="memory-empty">
          <Brain size={38} />
          <h2>No memories found</h2>
          <p>Import conversations or change your search filter.</p>
        </div>
      ) : (
        <section className="memory-grid">
          {filteredMemories.map((memory) => {
            const color = typeColors[memory.type] || "#6366f1";

            return (
              <article
                className="memory-card"
                key={memory._id}
                style={{ "--memory-color": color }}
              >
                <div className="memory-card-top">
                  <span className="memory-category">
                    {memory.type}
                  </span>

                  <button
                    className="memory-delete"
                    onClick={() => handleDelete(memory._id)}
                    aria-label="Delete memory"
                    title="Delete memory"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <h3>{memory.title}</h3>
                <p className="memory-content">{memory.content}</p>

                <div className="memory-tags">
                  {(memory.tags || []).map((tag, index) => (
                    <span key={`${tag}-${index}`}>#{tag}</span>
                  ))}
                </div>

                <div className="memory-card-footer">
                  <span>Importance</span>
                  <strong>{memory.importance}/5</strong>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
