import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import Topbar from "../components/Topbar";
import Sidebar from "../components/Sidebar";
import { Users, Shield, FileText } from "lucide-react";

// Menu de navigation pour la section admin
const categories = [
  { name: "Utilisateurs", icon: <Users size={18} /> },
  { name: "Permissions", icon: <Shield size={18} /> },
  { name: "CMS", icon: <FileText size={18} /> },
];

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getActiveCategory = () => {
    const path = location.pathname;
    if (path.includes("utilisateurs")) return "Utilisateurs";
    if (path.includes("permissions")) return "Permissions";
    if (path.includes("cms")) return "CMS";
    return "Utilisateurs";
  };

  const activeCategory = getActiveCategory();

  const handleCategoryChange = (name: string) => {
    const path = "/admin/" + name.toLowerCase();
    navigate(path);
    if (isMobile) setSidebarOpen(false);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#f2f2ee]">
      {/* Topbar */}
      <div className="h-16 w-full flex-shrink-0">
        <Topbar />
      </div>

      {/* Content Area */}
      <div className="flex flex-1 overflow-hidden mt-6 px-5 pb-5">
        {/* Sidebar */}
        <Sidebar
          isMobile={isMobile}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeCategory={activeCategory}
          categories={categories}
          onCategoryChange={handleCategoryChange}
        />

        {/* Main Content */}
        <main
          className={`flex-1 min-w-0 overflow-y-auto ${
            isMobile ? "ml-0 mt-4" : "ml-5"
          }`}
          style={{ maxHeight: "calc(100vh - 4rem)" }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
