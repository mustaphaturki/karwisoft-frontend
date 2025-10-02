import React, { useState } from "react";
import Topbar from "../components/Topbar";
import calendarImage from "../assets/calendrier.png";

const PlanningPage: React.FC = () => {
  const [viewType, setViewType] = useState("Mois");

  const handleViewChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setViewType(event.target.value);
  };

  return (
    <div className="relative h-screen w-screen bg-[#f2f2ee] overflow-hidden">
      <Topbar />
      <div className="flex flex-col items-center mt-5">
        
        {/* Barre de sélection du type d'affichage */}
        <div className="w-[60%] bg-white p-3 shadow-md rounded-lg flex justify-between items-center mt-15 mb-4">
          <span className="font-semibold">Afficher par :</span>
          <select
            className="p-2 border rounded-lg bg-gray-100"
            value={viewType}
            onChange={handleViewChange}
          >
            <option value="Année">Année</option>
            <option value="Mois">Mois</option>
            <option value="Semaine">Semaine</option>
            <option value="Jour">Jour</option>
          </select>
        </div>

        {/* Image du planning */}
        <div className="w-[80%]">
          <img src={calendarImage} alt="Planning" className="w-full h-120 shadow-md rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default PlanningPage;