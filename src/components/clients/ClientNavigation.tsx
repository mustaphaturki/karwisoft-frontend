import React from "react";
import { Users, UserCheck, UserCog, Building2 } from "lucide-react";

interface ClientNavigationProps {
  activePage: "clients" | "demandeurs" | "intervenants";
  onPageChange: (page: "clients" | "demandeurs" | "intervenants") => void;
}

const ClientNavigation: React.FC<ClientNavigationProps> = ({ activePage, onPageChange }) => {
  const navigationItems = [
    {
      id: "clients" as const,
      label: "Tous les clients",
      icon: Users,
      description: "Vue d'ensemble de tous les clients",
      color: "from-blue-600 to-blue-700",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
      borderColor: "border-blue-200"
    },
    {
      id: "demandeurs" as const,
      label: "Demandeurs",
      icon: UserCheck,
      description: "Professionnels et entreprises",
      color: "from-green-600 to-green-700",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
      borderColor: "border-green-200"
    },
    {
      id: "intervenants" as const,
      label: "Intervenants",
      icon: UserCog,
      description: "Municipalités et notaires",
      color: "from-indigo-600 to-indigo-700",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-700",
      borderColor: "border-indigo-200"
    }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Gestion des clients</h2>
        <p className="text-gray-600">Sélectionnez la catégorie de clients que vous souhaitez gérer</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`relative group p-6 rounded-xl border-2 transition-all duration-300 ${
                isActive 
                  ? `${item.borderColor} ${item.bgColor} ring-4 ring-opacity-20 ring-current` 
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              {/* Indicateur actif */}
              {isActive && (
                <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full ${item.bgColor} border-2 ${item.borderColor} flex items-center justify-center`}>
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${item.color}`} />
                </div>
              )}

              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  isActive ? item.bgColor : "bg-gray-100"
                }`}>
                  <Icon 
                    size={24} 
                    className={isActive ? item.textColor : "text-gray-500"} 
                  />
                </div>
                
                <div className="flex-1 text-left">
                  <h3 className={`font-semibold text-lg mb-1 ${
                    isActive ? item.textColor : "text-gray-900"
                  }`}>
                    {item.label}
                  </h3>
                  <p className={`text-sm ${
                    isActive ? "text-gray-600" : "text-gray-500"
                  }`}>
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Effet de survol */}
              {!isActive && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent to-white opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
              )}
            </button>
          );
        })}
      </div>

      {/* Statistiques rapides */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Vue d'ensemble</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 rounded-lg flex items-center justify-center">
                <Users size={20} className="text-blue-700" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-900">0</div>
                <div className="text-sm text-blue-700">Total clients</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-200 rounded-lg flex items-center justify-center">
                <UserCheck size={20} className="text-green-700" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-900">0</div>
                <div className="text-sm text-green-700">Demandeurs</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl border border-indigo-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-200 rounded-lg flex items-center justify-center">
                <UserCog size={20} className="text-indigo-700" />
              </div>
              <div>
                <div className="text-2xl font-bold text-indigo-900">0</div>
                <div className="text-sm text-indigo-700">Intervenants</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-200 rounded-lg flex items-center justify-center">
                <Building2 size={20} className="text-purple-700" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-900">0</div>
                <div className="text-sm text-purple-700">Entreprises</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientNavigation; 