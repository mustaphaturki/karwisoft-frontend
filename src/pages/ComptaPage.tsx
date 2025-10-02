import { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import Sidebar from "../components/Sidebar";
import {
  ReceiptRefundIcon,
  ClipboardDocumentListIcon,
  BanknotesIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

const categories = [
  {
    name: "Factures",
    icon: <DocumentTextIcon className="w-5 h-5" />,
  },
  {
    name: "Devis",
    icon: <ClipboardDocumentListIcon className="w-5 h-5" />,
  },
  {
    name: "Reçus",
    icon: <ReceiptRefundIcon className="w-5 h-5" />,
  },
  {
    name: "Fiches de paies",
    icon: <BanknotesIcon className="w-5 h-5" />,
  },
];

const ComptaPage = () => {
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
    if (path.includes("/factures")) return "Factures";
    if (path.includes("/devis")) return "Devis";
    if (path.includes("/recus")) return "Reçus";
    if (path.includes("/fiches-paie")) return "Fiches de paies";
    return "Factures";
  };

  const activeCategory = getActiveCategory();

  const handleCategoryChange = (category: string) => {
    switch (category) {
      case "Factures":
        navigate("/comptabilite/factures");
        break;
      case "Devis":
        navigate("/comptabilite/devis");
        break;
      case "Reçus":
        navigate("/comptabilite/recus");
        break;
      case "Fiches de paies":
        navigate("/comptabilite/fiches-paie");
        break;
      default:
        navigate("/comptabilite/factures");
    }
    if (isMobile) setSidebarOpen(false);
  };

  return (
    <div className="relative h-screen w-screen bg-[#f2f2ee] overflow-hidden">
      <div className="h-16">
        <Topbar />
      </div>

      <div className="flex h-[calc(100vh-4rem)] mt-7 ml-5">
        <Sidebar
          isMobile={isMobile}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeCategory={activeCategory}
          categories={categories}
          onCategoryChange={handleCategoryChange}
        />

        <div
          className={`bg-white p-5 shadow-md rounded-lg overflow-y-auto ${
            isMobile ? "w-full ml-0" : "w-[75%] ml-5"
          }`}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default ComptaPage;
