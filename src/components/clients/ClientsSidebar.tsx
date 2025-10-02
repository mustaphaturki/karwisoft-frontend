import React from "react";
import { 
  Users, 
  UserCheck, 
  UserCog
} from "lucide-react";
import Sidebar from "../Sidebar";

interface ClientsSidebarProps {
  isMobile: boolean;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const ClientsSidebar: React.FC<ClientsSidebarProps> = ({
  isMobile,
  sidebarOpen,
  setSidebarOpen,
  activeSection,
  onSectionChange
}) => {
  const categories = [
    {
      name: "clients",
      icon: <Users className="w-5 h-5" />,
    },
    {
      name: "demandeurs",
      icon: <UserCheck className="w-5 h-5" />,
    },
    {
      name: "intervenants",
      icon: <UserCog className="w-5 h-5" />,
    }
  ];

  return (
    <Sidebar
      isMobile={isMobile}
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
      activeCategory={activeSection}
      categories={categories}
      onCategoryChange={onSectionChange}
    />
  );
};

export default ClientsSidebar; 