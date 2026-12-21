
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  MessageSquare,
  Brain,
  Network,
  Download,
  Sparkles,
  ArrowRight,
  Activity
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

import { getConversations } from "../services/chatService.js";
import { getMemories } from "../services/memoryService.js";
import { getGraphs } from "../services/graphService.js";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState({
    conversations: 0,
    memories: 0,
    graphs: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError("");

        const results = await Promise.allSettled([
          getConversations(),
          getMemories(),
          getGraphs()
        ]);

        const conversations =
          results[0].status === "fulfilled"
            ? results[0].value.data?.conversations ||
              results[0].value.data?.chats || []
            : [];

        const memories =
          results[1].status === "fulfilled"
            ? results[1].value.data?.memories || []
            : [];

        const graphs =
          results[2].status === "fulfilled"
            ? results[2].value.data?.graphs || []
            : [];

        setStats({
          conversations: conversations.length,
          memories: memories.length,
          graphs: graphs.length
        });

        if (results.every((result) => result.status === "rejected")) {
          setError("Unable to load dashboard data. Please try again.");
        }
      } catch {
        setError("Something went wrong while loading dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const features = [
    {
      title: "Conversations",
      description: "Import and organize your AI conversations.",
      icon: MessageSquare,
      path: "/conversations",
      color: "#38bdf8",
      count: stats.conversations
    },
    {
      title: "Memories",
      description: "Explore your extracted knowledge and facts.",
      icon: Brain,
      path: "/memories",
      color: "#a78bfa",
      count: stats.memories
    },
    {
      title: "Context Graph",
      description: "Visualize relationships between your memories.",
      icon: Network,
      path: "/graphs",
      color: "#34d399",
      count: stats.graphs
    },
    {
      title: "Export Context",
      description: "Download knowledge as Markdown, JSON or DOCX.",
      icon: Download,
      path: "/export",
      color: "#fbbf24",
      count: null
    }
  ];

  return (
    <main className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">
            <Sparkles size={15} />
            YOUR KNOWLEDGE SPACE
          </span>

          <h1>
            Welcome back{user?.name ? `, ${user.name}` : ""}!
          </h1>

          <p>
            Your conversations, memories and ideas in one connected space.
          </p>
        </div>

        <div className="welcome-decoration">
          <Brain size={65} />
        </div>
      </section>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <section className="dashboard-stats">
        <div className="stat-card">
          <MessageSquare size={22} />
          <span>Conversations</span>
          <strong>{loading ? "..." : stats.conversations}</strong>
        </div>

        <div className="stat-card">
          <Brain size={22} />
          <span>Memories</span>
          <strong>{loading ? "..." : stats.memories}</strong>
        </div>

        <div className="stat-card">
          <Network size={22} />
          <span>Context Graphs</span>
          <strong>{loading ? "..." : stats.graphs}</strong>
        </div>
      </section>

      <section className="dashboard-features">
        <div className="section-heading">
          <div>
            <span className="dashboard-eyebrow">WORKSPACE</span>
            <h2>Explore MemoryVault</h2>
          </div>

          <Activity size={23} />
        </div>

        <div className="feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <button
                type="button"
                className="feature-card"
                key={feature.title}
                onClick={() => navigate(feature.path)}
                style={{ "--feature-color": feature.color }}
              >
                <div className="feature-card-top">
                  <div className="feature-icon">
                    <Icon size={25} />
                  </div>

                  <ArrowRight
                    size={20}
                    className="feature-arrow"
                  />
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                {feature.count !== null && (
                  <span className="feature-count">
                    {loading
                      ? "Loading..."
                      : `${feature.count} available`}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <footer className="dashboard-footer">
        <Sparkles size={15} />
        MemoryVault — Keep your AI knowledge connected.
      </footer>
    </main>
  );
}
