
import { useEffect, useState } from "react";

import {
  MessageSquare,
  Upload,
  Sparkles,
  FileText,
  Bot,
  CheckCircle2,
  Clock3,
  Layers3,
  Link,
  Network,
  GitBranch
} from "lucide-react";

import {
  importConversation,
  getConversations,
  summarizeConversation
} from "../services/chatService.js";

import {
  importConversationFromUrl
} from "../services/urlImportService.js";

import {
  getGraphs,
  linkConversationToGraph,
  createIsolatedContext
} from "../services/graphService.js";

import { getMemories } from "../services/memoryService.js";

export default function Conversations() {
  const [conversations, setConversations] = useState([]);
  const [graphs, setGraphs] = useState([]);
  const [memories, setMemories] = useState([]);

  const [form, setForm] = useState({
    title: "",
    content: "",
    source: "chatgpt"
  });

  const [url, setUrl] = useState("");
  const [contextMode, setContextMode] = useState("related");
  const [selectedGraph, setSelectedGraph] = useState("");
  const [selectedMemory, setSelectedMemory] = useState("");

  const [loading, setLoading] = useState(false);
  const [urlLoading, setUrlLoading] = useState(false);
  const [summarizingId, setSummarizingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadConversations = async () => {
    try {
      const data = await getConversations();
      setConversations(data.conversations || data.chats || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load conversations."
      );
    }
  };

  const loadContextOptions = async () => {
    try {
      const [graphData, memoryData] = await Promise.all([
        getGraphs(),
        getMemories()
      ]);

      const graphList = graphData.graphs || [];
      const memoryList = memoryData.memories || [];

      setGraphs(graphList);
      setMemories(memoryList);

      if (graphList.length > 0) {
        setSelectedGraph(graphList[0]._id);
      }

      if (memoryList.length > 0) {
        setSelectedMemory(memoryList[0]._id);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load existing context."
      );
    }
  };

  useEffect(() => {
    loadConversations();
    loadContextOptions();
  }, []);

  // TEXT IMPORT
  const handleImport = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await importConversation(form);

      setMessage("Conversation imported successfully!");

      setForm({
        title: "",
        content: "",
        source: "chatgpt"
      });

      await loadConversations();
    } catch (err) {
      setError(
        err.response?.data?.message || "Import failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // URL IMPORT + CONTEXT ORGANIZATION
  const handleUrlImport = async (e) => {
    e.preventDefault();

    setUrlLoading(true);
    setError("");
    setMessage("");

    let importedConversationId = null;

    try {
      if (
        contextMode === "related" &&
        (!selectedGraph || !selectedMemory)
      ) {
        throw new Error(
          "Select an existing graph and memory for Related Context."
        );
      }

      // Step 1: Import conversation from shared URL
      const result = await importConversationFromUrl(url.trim());

      const conversation = result.conversation;

      if (!conversation?._id) {
        throw new Error(
          "Conversation imported, but its ID was not returned."
        );
      }

      importedConversationId = conversation._id;

      // Step 2: Extract memories using Gemini
      await summarizeConversation(conversation._id);

      // Step 3: Organize context
      if (contextMode === "related") {
        await linkConversationToGraph(selectedGraph, {
          selectedMemoryId: selectedMemory,
          conversationId: conversation._id
        });

        setMessage(
          "URL imported, memories extracted and connected to your existing context!"
        );
      } else {
        await createIsolatedContext({
          conversationId: conversation._id,
          name: conversation.title || "Isolated Context"
        });

        setMessage(
          "URL imported and a new isolated context graph was created!"
        );
      }

      setUrl("");

      await Promise.all([
        loadConversations(),
        loadContextOptions()
      ]);

    } catch (err) {
      if (importedConversationId) {
        setError(
          err.response?.data?.message ||
          "Conversation was imported, but context organization failed. You can retry summarization or organization."
        );
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "URL import failed."
        );
      }

      await loadConversations();
    } finally {
      setUrlLoading(false);
    }
  };

  // SUMMARIZE EXISTING CONVERSATION
  const handleSummarize = async (id) => {
    setSummarizingId(id);
    setError("");
    setMessage("");

    try {
      await summarizeConversation(id);

      setMessage("AI memories generated successfully!");

      await Promise.all([
        loadConversations(),
        loadContextOptions()
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Summarization failed."
      );
    } finally {
      setSummarizingId(null);
    }
  };

  const processedCount = conversations.filter(
    (item) => item.status === "processed"
  ).length;

  return (
    <main className="conversation-page">

      {/* PAGE HEADER */}
      <header className="page-heading">
        <div className="heading-icon">
          <MessageSquare size={28} />
        </div>

        <div>
          <span className="graph-eyebrow">
            YOUR KNOWLEDGE SOURCE
          </span>

          <h1>Conversations</h1>

          <p>
            Transform AI conversations into reusable knowledge.
          </p>
        </div>
      </header>

      {/* STATISTICS */}
      <section className="conversation-stats">

        <div className="conversation-stat">
          <div className="conversation-stat-icon blue">
            <MessageSquare size={21} />
          </div>

          <div>
            <span>Total Conversations</span>
            <strong>{conversations.length}</strong>
          </div>
        </div>

        <div className="conversation-stat">
          <div className="conversation-stat-icon purple">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Processed</span>
            <strong>{processedCount}</strong>
          </div>
        </div>

        <div className="conversation-stat">
          <div className="conversation-stat-icon green">
            <Clock3 size={21} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{conversations.length - processedCount}</strong>
          </div>
        </div>

      </section>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {/* SHARED URL IMPORT */}
      <section className="import-card url-import-card">

        <div className="import-card-heading">
          <div>
            <span className="graph-eyebrow">
              SMART IMPORT
            </span>

            <h2>Import from Shared URL</h2>

            <p>
              Paste your ChatGPT shared conversation link.
            </p>
          </div>

          <div className="import-icon">
            <Link size={24} />
          </div>
        </div>

        <form onSubmit={handleUrlImport}>

          <label>Conversation Shared URL</label>

          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://chatgpt.com/share/..."
            required
          />

          <div className="context-selection">

            <label>Choose Context Type</label>

            {/* RELATED CONTEXT */}
            <label className="context-option">
              <input
                type="radio"
                name="contextMode"
                value="related"
                checked={contextMode === "related"}
                onChange={() => setContextMode("related")}
              />

              <div>
                <strong>
                  <Network size={17} />
                  Related Context
                </strong>

                <p>
                  Connect this conversation to an existing
                  graph and selected memory.
                </p>
              </div>
            </label>

            {/* ISOLATED CONTEXT */}
            <label className="context-option">
              <input
                type="radio"
                name="contextMode"
                value="isolated"
                checked={contextMode === "isolated"}
                onChange={() => setContextMode("isolated")}
              />

              <div>
                <strong>
                  <GitBranch size={17} />
                  Isolated Context
                </strong>

                <p>
                  Create a separate graph without connecting
                  it to previous memories.
                </p>
              </div>
            </label>

          </div>

          {/* RELATED CONTEXT SELECTION */}
          {contextMode === "related" && (
            <div className="related-context-fields">

              <label>Select Existing Graph</label>

              <select
                value={selectedGraph}
                onChange={(e) =>
                  setSelectedGraph(e.target.value)
                }
                required
              >
                <option value="">
                  Choose a graph
                </option>

                {graphs.map((graph) => (
                  <option
                    key={graph._id}
                    value={graph._id}
                  >
                    {graph.name}
                  </option>
                ))}
              </select>

              <label>Select Related Memory</label>

              <select
                value={selectedMemory}
                onChange={(e) =>
                  setSelectedMemory(e.target.value)
                }
                required
              >
                <option value="">
                  Choose a memory
                </option>

                {memories.map((memory) => (
                  <option
                    key={memory._id}
                    value={memory._id}
                  >
                    {memory.title || memory.content?.slice(0, 70)}
                  </option>
                ))}
              </select>

              {graphs.length === 0 && (
                <p className="context-warning">
                  No existing graph found. Create a graph first
                  or select Isolated Context.
                </p>
              )}

              {memories.length === 0 && (
                <p className="context-warning">
                  No existing memories found. Import and
                  summarize a conversation first.
                </p>
              )}

            </div>
          )}

          <button
            className="primary-action"
            type="submit"
            disabled={
              urlLoading ||
              (contextMode === "related" &&
                (!selectedGraph || !selectedMemory))
            }
          >
            <Upload size={18} />

            {urlLoading
              ? "Importing and organizing..."
              : "Import URL & Organize Context"}
          </button>

        </form>

      </section>

      {/* TEXT IMPORT + INFORMATION PANEL */}
      <section className="import-layout">

        <form
          className="import-card"
          onSubmit={handleImport}
        >

          <div className="import-card-heading">
            <div>
              <span className="graph-eyebrow">
                TEXT IMPORT
              </span>

              <h2>Import Conversation</h2>
            </div>

            <div className="import-icon">
              <Upload size={24} />
            </div>
          </div>

          <label>Conversation title</label>

          <input
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value
              })
            }
            required
            maxLength={200}
            placeholder="Give your conversation a name"
          />

          <label>AI Platform</label>

          <select
            value={form.source}
            onChange={(e) =>
              setForm({
                ...form,
                source: e.target.value
              })
            }
          >
            <option value="chatgpt">ChatGPT</option>
            <option value="claude">Claude</option>
            <option value="gemini">Gemini</option>
            <option value="other">Other</option>
          </select>

          <label>Conversation Content</label>

          <textarea
            value={form.content}
            onChange={(e) =>
              setForm({
                ...form,
                content: e.target.value
              })
            }
            required
            rows={9}
            placeholder="Paste your AI conversation here..."
          />

          <div className="import-form-footer">
            <span>
              <FileText size={15} />
              Text conversation
            </span>

            <span>
              {form.content.length} characters
            </span>
          </div>

          <button
            className="primary-action"
            type="submit"
            disabled={loading}
          >
            <Upload size={18} />

            {loading
              ? "Importing..."
              : "Import Conversation"}
          </button>

        </form>

        {/* INFORMATION PANEL */}
        <aside className="import-info-card">

          <div className="info-glow">
            <Sparkles size={30} />
          </div>

          <span className="graph-eyebrow">
            HOW IT WORKS
          </span>

          <h2>From conversation to memory</h2>

          <p>
            MemoryVault extracts useful knowledge from your
            conversations and organizes it for future use.
          </p>

          <div className="process-step">
            <span>01</span>

            <div>
              <strong>Import</strong>
              <p>Add your AI conversation.</p>
            </div>
          </div>

          <div className="process-step">
            <span>02</span>

            <div>
              <strong>Extract</strong>
              <p>Generate summaries and useful facts.</p>
            </div>
          </div>

          <div className="process-step">
            <span>03</span>

            <div>
              <strong>Organize</strong>
              <p>Explore connected memories.</p>
            </div>
          </div>

          <div className="import-info-footer">
            <Bot size={19} />
            Powered by AI extraction
          </div>

        </aside>

      </section>

      {/* CONVERSATION LIST */}
      <section className="conversation-list-section">

        <div className="section-title">

          <div>
            <span className="graph-eyebrow">
              YOUR COLLECTION
            </span>

            <h2>Imported Conversations</h2>

            <p>
              Manage and summarize your imported conversations.
            </p>
          </div>

          <div className="conversation-total">
            <Layers3 size={18} />
            {conversations.length} Total
          </div>

        </div>

        {conversations.length === 0 ? (

          <div className="empty-conversations">
            <FileText size={38} />

            <h3>No conversations yet</h3>

            <p>
              Import your first conversation to get started.
            </p>
          </div>

        ) : (

          <div className="conversation-grid">

            {conversations.map((conversation) => (

              <article
                className="conversation-card"
                key={conversation._id}
              >

                <div className="conversation-card-top">

                  <div className="conversation-icon">
                    <MessageSquare size={21} />
                  </div>

                  <span
                    className={`status-pill ${conversation.status}`}
                  >
                    {conversation.status || "pending"}
                  </span>

                </div>

                <h3>{conversation.title}</h3>

                <p className="conversation-source">
                  Source: {conversation.source}
                </p>

                <button
                  className="secondary-action"
                  disabled={
                    conversation.status === "processed" ||
                    summarizingId === conversation._id
                  }
                  onClick={() =>
                    handleSummarize(conversation._id)
                  }
                >
                  <Sparkles size={16} />

                  {summarizingId === conversation._id
                    ? "Processing..."
                    : conversation.status === "processed"
                    ? "Already Processed"
                    : "Summarize with AI"}
                </button>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}
