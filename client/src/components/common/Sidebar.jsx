
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  Brain,
  Network,
  Download,
  LogOut,
  Sparkles,
  PanelLeftClose
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";

export default function Sidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Conversations",
      path: "/conversations",
      icon: MessageSquare
    },
    {
      name: "Memories",
      path: "/memories",
      icon: Brain
    },
    {
      name: "Context Graph",
      path: "/graphs",
      icon: Network
    },
    {
      name: "Export Context",
      path: "/export",
      icon: Download
    }
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Brain size={25} />
        </div>

        <div>
          <h2>MemoryVault</h2>
          <span>AI Knowledge Space</span>
        </div>
      </div>

      <div className="sidebar-section-label">
        WORKSPACE
      </div>

      <nav className="sidebar-navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="sidebar-user-info">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.email || "MemoryVault account"}</span>
          </div>
        </div>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>

        <div className="sidebar-version">
          <Sparkles size={14} />
          MemoryVault Workspace
        </div>
      </div>
    </aside>
  );
}
