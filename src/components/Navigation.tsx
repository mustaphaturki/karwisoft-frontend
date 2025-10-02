import React, { useState, useEffect } from "react";
import ContactsPage from "../pages/ContactsPage";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { User } from "lucide-react";

type ActivePage = "Contacts";

const Navigation: React.FC = () => {
  const [activePage, setActivePage] = useState<ActivePage>("Contacts");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Gestion du responsive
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

  // Navigation entre les pages
  const handleCategoryChange = (name: string) => {
    if (name === "Contacts") {
      setActivePage(name as ActivePage);
    }
    if (isMobile) setSidebarOpen(false);
  };

  // Configuration des catégories pour le sidebar
  const categories = [
    { name: "Contacts", icon: <User size={18} /> },
  ];

  // Rendu de la page active
  const renderActivePage = () => {
    switch (activePage) {
      case "Contacts":
        return <ContactsPage />;
      default:
        return <ContactsPage />;
    }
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
          activeCategory={activePage}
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
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
};

export default Navigation; 