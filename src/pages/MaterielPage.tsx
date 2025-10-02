import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Topbar from "../components/Topbar";
import Sidebar from "../components/Sidebar";
import {
  Truck,
  HardDrive,
  Cpu,
  Wrench,
  Share2,
  Building,
  MapPin,
  Package,
} from "lucide-react";

const categories = [
  {
    type: "module",
    name: "Matériel",
    icon: <Package size={20} />,
    categories: [
      { name: "Vehicules", icon: <Truck size={18} /> },
      { name: "Materiel Physique", icon: <HardDrive size={18} /> },
      { name: "Logiciels", icon: <Cpu size={18} /> },
      { name: "Maintenance", icon: <Wrench size={18} /> },
      { name: "Affectations", icon: <Share2 size={18} /> },
      { name: "Fournisseurs", icon: <Building size={18} /> },
      { name: "Deplacements", icon: <MapPin size={18} /> },
    ],
  },
];

const Materiel = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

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
    const flat = categories.flatMap((cat) =>
      cat.categories ? cat.categories : [cat]
    );
    const current = flat.find((item) =>
      location.pathname.includes(item.name.toLowerCase().replace(/\s/g, ""))
    );
    return current?.name ?? "Véhicules";
  };

  const activeCategory = getActiveCategory();

  const handleCategoryChange = (name: string) => {
    const path = "/materiel/" + name.toLowerCase().replace(/\s/g, "");
    navigate(path);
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

export default Materiel;
