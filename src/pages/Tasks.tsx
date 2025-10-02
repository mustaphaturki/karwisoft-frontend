import React, { useState } from "react";
import Topbar from "../components/Topbar";


const tasks: Record<string, string[]> = {
  "Tâches à faire": [
    "CERTIFICAT DE LOCALISATION",
    "OPÉRATIONS CADASTRALES",
    "CERTIFICATION DES ESPACES LOCATIFS",
    "AMÉNAGEMENT DU TERRITOIRE",
    "Mettre en place l'authentification OAuth",
    "Tester l'intégration avec la base de données"
  ],
  "Tâches en attente": [
    "Validation des maquettes UI/UX",
    "Attente de réponse du client",
    "Mise à jour du serveur de production"
  ],
  "Tâches finies": [
    "Configuration du projet",
    "Installation des dépendances",
    "Mise en place du CI/CD",
    "Déploiement de la version alpha"
  ]
};

const TachesPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState("Tâches à faire");

  return (
    <div className="relative h-screen w-screen bg-[#f2f2ee] overflow-hidden">
      {/* Top Bar */}
      <div className="h-16">
        <Topbar />
      </div>

      {/* Layout with Sidebar and Task List */}
      <div className="flex h-[calc(100vh-4rem)] mt-7 ml-5">
        {/* Sidebar */}
        <div className="w-[20%] bg-gray-200 p-4 shadow-md rounded-lg">
          {Object.keys(tasks).map((category) => (
            <div
              key={category}
              className={`cursor-pointer p-3 mb-2 rounded-lg ${
                selectedCategory === category ? "bg-blue-500 text-white" : "bg-white text-gray-700"
              } hover:bg-blue-400 hover:text-white`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </div>
          ))}
        </div>

        {/* Task List */}
        <div className="w-[75%] bg-white p-5 shadow-md rounded-lg">
          <h2 className="text-xl font-semibold mb-4">{selectedCategory}</h2>
          <ul className="space-y-3">
            {tasks[selectedCategory].map((task: string, index: number) => (
              <li key={index} className="p-3 border rounded-lg bg-gray-100">
                {task}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TachesPage;