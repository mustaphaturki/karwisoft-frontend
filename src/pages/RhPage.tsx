import { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import Sidebar from "../components/Sidebar";
import {
  UsersIcon,
  DocumentTextIcon,
  CalendarIcon,
  ChartBarIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

const categories = [
  {
    name: "Employés",
    icon: <UsersIcon className="w-5 h-5" />,
  },
  {
    name: "Contrats",
    icon: <DocumentTextIcon className="w-5 h-5" />,
  },
  {
    name: "Congés",
    icon: <CalendarIcon className="w-5 h-5" />,
  },
  {
    name: "Évaluations",
    icon: <ChartBarIcon className="w-5 h-5" />,
  },
  {
    name: "Formations",
    icon: <AcademicCapIcon className="w-5 h-5" />,
  },
  
  {
    type: "module",
    name: "Recrutement",
    icon: <BriefcaseIcon className="w-5 h-5 text-blue-900" />,
    categories: [
      { name: "Offres d'emploi", icon: <BriefcaseIcon className="w-4 h-4" /> },
      { name: "Candidats", icon: <UserGroupIcon className="w-4 h-4" /> },
    ],
  },
];

const RhPage = () => {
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
    if (path.includes("employes")) return "Employés";
    if (path.includes("contrats")) return "Contrats";
    if (path.includes("conges")) return "Congés";
    if (path.includes("evaluations")) return "Évaluations";
    if (path.includes("formations")) return "Formations";
    if (path.includes("offres-emploi")) return "Offres d'emploi";
    if (path.includes("candidats")) return "Candidats";
    return "Employés";
  };

  const activeCategory = getActiveCategory();

  const handleCategoryChange = (category: string) => {
    switch (category) {
      case "Employés":
        navigate("/rh/employes");
        break;
      case "Contrats":
        navigate("/rh/contrats");
        break;
      case "Congés":
        navigate("/rh/conges");
        break;
      case "Évaluations":
        navigate("/rh/evaluations");
        break;
      case "Formations":
        navigate("/rh/formations");
        break;
     
      case "Offres d'emploi":
        navigate("/rh/recrutement/offres-emploi");
        break;
      case "Candidats":
        navigate("/rh/recrutement/candidats");
        break;
      default:
        navigate("/rh/employes");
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

export default RhPage;
