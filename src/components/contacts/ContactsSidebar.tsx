import React from "react";
import { 
  Users, 
  DollarSign, 
  AlertTriangle, 
  Phone,
  Plus
} from "lucide-react";
import Sidebar from "../Sidebar";

interface ContactsSidebarProps {
  isMobile: boolean;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
  onAddContact: () => void;
}

const ContactsSidebar: React.FC<ContactsSidebarProps> = ({
  isMobile,
  sidebarOpen,
  setSidebarOpen,
  activeSection,
  onSectionChange,
  onAddContact
}) => {
  const categories = [
    {
      name: "nouveau-contact",
      icon: <Plus className="w-5 h-5" />,
      isSpecial: true, // Marqueur pour le bouton spécial
    },
    {
      name: "tous",
      icon: <Users className="w-5 h-5" />,
    },
    {
      name: "a-facturer",
      icon: <DollarSign className="w-5 h-5" />,
    },
    {
      name: "urgences",
      icon: <AlertTriangle className="w-5 h-5" />,
    },
    {
      name: "a-appeler",
      icon: <Phone className="w-5 h-5" />,
    }
  ];

  const handleCategoryChange = (name: string) => {
    if (name === "nouveau-contact") {
      onAddContact();
    } else {
      onSectionChange(name);
    }
  };

  return (
    <Sidebar
      isMobile={isMobile}
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
      activeCategory={activeSection}
      categories={categories}
      onCategoryChange={handleCategoryChange}
    />
  );
};

export default ContactsSidebar;
