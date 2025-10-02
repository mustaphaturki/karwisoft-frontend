import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Inbox, Send, FileText, Trash2 } from "lucide-react";
import Topbar from "../components/Topbar";
import ComposeModal from "../modals/ComposeModal";

const categories = [
  { name: "Boîte de réception", icon: <Inbox size={16} strokeWidth={1.5} />, path: "/emails/inbox" },
  { name: "Envoyés", icon: <Send size={16} strokeWidth={1.5} />, path: "/emails/sent" },
  { name: "Brouillons", icon: <FileText size={16} strokeWidth={1.5} />, path: "/emails/drafts" },
  { name: "Courriers indésirables", icon: <Trash2 size={16} strokeWidth={1.5} />, path: "/emails/spam" },
];

const EmailsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  const getActiveCategory = () => {
    const path = location.pathname;
    if (path.includes("inbox")) return "Boîte de réception";
    if (path.includes("sent")) return "Envoyés";
    if (path.includes("drafts")) return "Brouillons";
    if (path.includes("spam")) return "Courriers indésirables";
    return "Boîte de réception";
  };

  const activeCategory = getActiveCategory();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="h-screen w-screen bg-[#f2f2ee] flex flex-col overflow-hidden">
      <div className="h-16 w-full flex-shrink-0">
        <Topbar />
      </div>

      <div className="flex flex-1 mt-7 ml-5 overflow-hidden">
        {/* Sidebar */}
        <div className={`bg-white rounded-2xl shadow-sm p-4 ${isMobile ? "w-full" : "w-[260px]"}`}>
          {/* Composer Button */}
          <div className="px-1 mb-6">
            <button
              onClick={() => setIsComposeOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-blue-900 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Composer
            </button>
          </div>

          {/* Navigation */}
          <div className="flex flex-col gap-2">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => navigate(cat.path)}
                  className={`flex items-center gap-2 px-4 py-2 text-[15px] rounded-xl font-medium ${
                    isActive
                      ? "bg-blue-100 text-blue-600 border border-black font-semibold"
                      : "text-black hover:text-blue-600"
                  }`}
                >
                  {cat.icon}
                  <span className="text-left">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Email Content */}
        <div
          className={`bg-white p-5 shadow-md rounded-lg overflow-y-auto ${
            isMobile ? "w-full ml-0" : "w-[75%] ml-5"
          }`}
        >
          <Outlet />
        </div>
      </div>

      {isComposeOpen && <ComposeModal onClose={() => setIsComposeOpen(false)} />}
    </div>
  );
};

export default EmailsPage;
