
import { useEffect, useMemo, useState } from "react";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  MarkerType
} from "@xyflow/react";

import {
  Network,
  Brain,
  GitBranch,
  Layers3,
  Sparkles
} from "lucide-react";

import "@xyflow/react/dist/style.css";

import { getGraphs } from "../services/graphService.js";

const bubbleColors = {
  summary: "#8b5cf6",
  fact: "#06b6d4",
  technical: "#3b82f6",
  decision: "#f59e0b",
  task: "#10b981",
  preference: "#ec4899"
};

function BubbleGraph() {
  const [graphs, setGraphs] = useState([]);
  const [selectedGraph, setSelectedGraph] = useState("");

  const [nodes, setNodes, onNodesChange] =
    useNodesState([]);

  const [edges, setEdges, onEdgesChange] =
    useEdgesState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD GRAPHS
  useEffect(() => {
    const loadGraphs = async () => {
      try {
        setError("");

        const response = await getGraphs();

        console.log("GRAPH API RESPONSE:", response);

        const graphList =
          response.graphs ||
          response.data?.graphs ||
          [];

        console.log("EXTRACTED GRAPH LIST:", graphList);

        setGraphs(graphList);

        if (graphList.length > 0) {
          setSelectedGraph(graphList[0]._id);
        }
      } catch (err) {
        console.error("GRAPH API ERROR:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load graphs."
        );
      } finally {
        setLoading(false);
      }
    };

    loadGraphs();
  }, []);

  // SELECTED CONVERSATION GRAPH
  const activeGraph = useMemo(
    () =>
      graphs.find(
        (graph) => graph._id === selectedGraph
      ),
    [graphs, selectedGraph]
  );

  // GRAPH STATISTICS
  const graphStats = useMemo(() => ({
    nodes: activeGraph?.nodes?.length || 0,
    connections: activeGraph?.edges?.length || 0,
    graphs: graphs.length
  }), [activeGraph, graphs]);

  // CONVERT GRAPH DATA
  useEffect(() => {
    if (!activeGraph) {
      setNodes([]);
      setEdges([]);
      return;
    }

    const validNodeIds = new Set(
      (activeGraph.nodes || []).map((node, index) =>
        String(node.id || node._id || index)
      )
    );

    const graphNodes = (activeGraph.nodes || []).map(
      (node, index) => {
        const memory =
          node.memoryId &&
          typeof node.memoryId === "object"
            ? node.memoryId
            : {};

        const nodeData = node.data || {};

        const type =
          memory.type ||
          node.type ||
          "fact";

        const color =
          bubbleColors[type] || "#6366f1";

        const nodeId = String(
          node.id || node._id || index
        );

        const title =
          memory.title ||
          nodeData.title ||
          node.label ||
          `Memory ${index + 1}`;

        const content =
          memory.content ||
          nodeData.content ||
          node.content ||
          "No description available";

        return {
          id: nodeId,

          position: {
            x: node.position?.x ??
              150 + (index % 3) * 260,

            y: node.position?.y ??
              100 + Math.floor(index / 3) * 230
          },

          data: {
            type,
            label: (
              <div className="memory-bubble">
                <span className="bubble-type">
                  {type}
                </span>

                <strong
                  title={title}
                  style={{
                    display: "block",
                    overflowWrap: "anywhere",
                    lineHeight: 1.3
                  }}
                >
                  {title}
                </strong>

                <p
                  title={content}
                  style={{
                    fontSize: "11px",
                    marginTop: "7px",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden"
                  }}
                >
                  {content}
                </p>
              </div>
            )
          },

          style: {
            width: 190,
            height: 190,
            borderRadius: "50%",
            border: `2px solid ${color}`,
            background: `${color}20`,
            color: "#f8fafc",
            boxShadow: `0 0 28px ${color}40`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            textAlign: "center"
          }
        };
      }
    );

    // ONLY EDGES CONNECTING EXISTING NODES
    const graphEdges = (
      activeGraph.edges || []
    )
      .filter(
        (edge) =>
          validNodeIds.has(String(edge.source)) &&
          validNodeIds.has(String(edge.target))
      )
      .map((edge, index) => ({
        id: String(
          edge.id || edge._id || `edge-${index}`
        ),

        source: String(edge.source),
        target: String(edge.target),

        label: edge.label || "related to",

        type: "smoothstep",

        animated: true,

        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#818cf8"
        },

        labelStyle: {
          fill: "#ffffff",
          fontSize: 11,
          fontWeight: 600
        },

        labelBgStyle: {
          fill: "#1e293b",
          fillOpacity: 0.95
        },

        labelBgPadding: [8, 5],
        labelBgBorderRadius: 6,

        style: {
          stroke: "#818cf8",
          strokeWidth: 2
        }
      }));

    setNodes(graphNodes);
    setEdges(graphEdges);

  }, [activeGraph, setNodes, setEdges]);

  if (loading) {
    return (
      <main className="graph-page">
        <div className="graph-loading">
          <Network size={28} />
          <p>Loading your context universe...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="graph-page">

      {/* HEADER */}
      <header className="graph-heading">

        <div className="graph-title-area">
          <div className="graph-heading-icon">
            <Network size={27} />
          </div>

          <div>
            <span className="graph-eyebrow">
              MEMORY VISUALIZATION
            </span>

            <h1>Context Universe Prototype version underdeveloping</h1>

            <p>
              Explore conversations and their memory relationships.
            </p>
          </div>
        </div>

        {graphs.length > 0 && (
          <select
            value={selectedGraph}
            onChange={(event) =>
              setSelectedGraph(event.target.value)
            }
            aria-label="Select conversation"
          >
            {graphs.map((graph) => (
              <option
                key={graph._id}
                value={graph._id}
              >
                {graph.conversationId?.title ||
                  graph.name ||
                  "Untitled Conversation"}
              </option>
            ))}
          </select>
        )}

      </header>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      {graphs.length > 0 && (
        <section className="graph-stats">

          <div className="graph-stat-card">
            <div className="graph-stat-icon purple">
              <Layers3 size={21} />
            </div>

            <div>
              <span>Conversations</span>
              <strong>{graphStats.graphs}</strong>
            </div>
          </div>

          <div className="graph-stat-card">
            <div className="graph-stat-icon blue">
              <Brain size={21} />
            </div>

            <div>
              <span>Memory Nodes</span>
              <strong>{graphStats.nodes}</strong>
            </div>
          </div>

          <div className="graph-stat-card">
            <div className="graph-stat-icon green">
              <GitBranch size={21} />
            </div>

            <div>
              <span>Relationships</span>
              <strong>{graphStats.connections}</strong>
            </div>
          </div>

        </section>
      )}

      {/* EMPTY STATES */}
      {!graphs.length ? (

        <div className="graph-empty">
          <div className="empty-orbit">
            <Network size={35} />
          </div>

          <h2>Your universe is waiting</h2>

          <p>
            Create a context graph to see your memory bubbles here.
          </p>
        </div>

      ) : !activeGraph ||
        nodes.length === 0 ? (

        <div className="graph-empty">
          <div className="empty-orbit">
            <Sparkles size={35} />
          </div>

          <h2>No memory nodes found</h2>

          <p>
            This conversation does not contain any memory nodes yet.
          </p>
        </div>

      ) : (

        <section className="graph-visualization">

          <div className="graph-canvas-heading">

            <div>
              <h2>
                {activeGraph.conversationId?.title ||
                  activeGraph.name ||
                  "Memory Network"}
              </h2>

              <p>
                Only memories from the selected conversation are shown.
              </p>
            </div>

            <span className="graph-live-status">
              <span />
              Interactive
            </span>

          </div>

          <div className="graph-canvas">

            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              fitView
              fitViewOptions={{
                padding: 0.25
              }}
              minZoom={0.2}
              maxZoom={2}
              proOptions={{
                hideAttribution: true
              }}
            >

              <Background
                color="#334155"
                gap={28}
                size={1}
              />

              <Controls />

              <MiniMap
                nodeColor={(node) => {
                  const type =
                    node.data?.type || "fact";

                  return (
                    bubbleColors[type] ||
                    "#6366f1"
                  );
                }}
                maskColor="rgba(8, 12, 28, 0.7)"
              />

            </ReactFlow>

          </div>

          {/* LEGEND */}
          <div className="graph-legend">

            <span>MEMORY TYPES</span>

            {Object.entries(bubbleColors).map(
              ([type, color]) => (
                <div key={type}>
                  <span
                    className="legend-dot"
                    style={{ background: color }}
                  />

                  {type}
                </div>
              )
            )}

          </div>

        </section>
      )}

    </main>
  );
}

export default function Graphs() {
  return (
    <ReactFlowProvider>
      <BubbleGraph />
    </ReactFlowProvider>
  );
}
