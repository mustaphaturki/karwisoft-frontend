// src/components/CalendrierSidebar.tsx
import React, { useState } from "react";
import {
  PlusIcon,
  FilterIcon,
  CheckCircleIcon,
  ClockIcon,
  AlertCircleIcon,
  CalendarIcon,
} from "lucide-react";

interface CalendrierSidebarProps {
  onAddEvent: () => void;
  onFilterChange: (filter: string) => void;
}

const filters = [
  { id: "done",    label: "Déjà fait", icon: CheckCircleIcon, bg: "bg-green-100", text: "text-green-800" },
  { id: "todo",    label: "À faire",   icon: ClockIcon,       bg: "bg-yellow-100", text: "text-yellow-800" },
  { id: "urgent",  label: "Urgent",    icon: AlertCircleIcon, bg: "bg-red-100",   text: "text-red-800" },
  { id: "conges",  label: "Congés",    icon: CalendarIcon, bg: "bg-blue-100",   text: "text-blue-800" },
];

const CalendrierSidebar: React.FC<CalendrierSidebarProps> = ({
  onAddEvent,
  onFilterChange,
}) => {
  const [activeFilter, setActiveFilter] = useState<string>("");

  const handleFilterClick = (filterId: string) => {
    setActiveFilter(filterId);
    onFilterChange(filterId);
  };

  return (
    <aside
      className="
        bg-white rounded-2xl shadow-lg border border-gray-100
        w-full md:w-72 h-[calc(100vh-80px)]
        flex flex-col overflow-hidden 
      "
    >
      {/* Bouton Ajouter */}
      <div className="p-4 border-b">
        <button
          onClick={onAddEvent}
          className="
            flex items-center justify-center w-full h-10
            bg-blue-900 hover:bg-blue-800 text-white
            rounded-md transition
          "
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Ajouter un évènement
        </button>
      </div>

      {/* Titre Filtrer */}
      <div className="p-4 flex items-center gap-2 border-b">
        <FilterIcon className="h-5 w-5 text-blue-900" />
        <span className="text-gray-700 font-semibold">Filtrer</span>
      </div>

      {/* Boutons de filtre */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {filters.map(({ id, label, icon: Icon, bg, text }) => {
          const isActive = activeFilter === id;
          return (
            <button
              key={id}
              onClick={() => handleFilterClick(id)}
              className={`
                flex items-center justify-center gap-2 w-full h-10
                rounded-full text-sm font-semibold transition-transform transform
                hover:scale-105
                ${bg} ${text}
                ${isActive ? "shadow-md" : ""}
              `}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default CalendrierSidebar;
