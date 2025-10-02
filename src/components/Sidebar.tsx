import React from "react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

interface SidebarCategory {
  name: string;
  icon: JSX.Element;
  type?: string;
  categories?: SidebarCategory[];
  isSpecial?: boolean; // Marqueur pour les éléments spéciaux
}

interface SidebarProps {
  isMobile: boolean;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeCategory: string;
  categories: SidebarCategory[];
  onCategoryChange: (name: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isMobile,
  sidebarOpen,
  setSidebarOpen,
  activeCategory,
  categories,
  onCategoryChange,
}) => {
  return (
    <>
      {isMobile && (
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed left-4 top-20 z-50 p-2 rounded-md bg-white shadow-md"
        >
          {sidebarOpen ? (
            <XMarkIcon className="w-6 h-6" />
          ) : (
            <Bars3Icon className="w-6 h-6" />
          )}
        </button>
      )}

      <div
        className={`bg-white p-4 space-y-2 shadow-lg rounded-2xl border border-gray-100 transition-all duration-300 ${
          isMobile
            ? `fixed top-24 left-0 z-40 h-[calc(100vh-6rem)] w-64 transform ${
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
              }`
            : "w-[20%]"
        }`}
      >
        {categories.map((item) => {
          // Si module avec sous-catégories
          if (item.type === "module" && item.categories) {
            return (
              <div key={item.name} className="mb-2">
                <div className="flex items-center gap-3 px-4 py-2 text-gray-700">
                  {item.icon}
                  <span className="text-sm font-medium">{item.name}</span>
                </div>
                <div className="ml-6 mt-1 space-y-1">
                  {item.categories.map((subCat) => (
                    <div
                      key={subCat.name}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm ${
                        activeCategory === subCat.name
                          ? "bg-blue-100 text-blue-700 font-medium"
                          : "hover:bg-gray-100 text-gray-600"
                      }`}
                      onClick={() => onCategoryChange(subCat.name)}
                    >
                      {subCat.icon}
                      <span>{subCat.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          // Si élément spécial (comme le bouton "Nouveau Contact")
          if (item.isSpecial) {
            return (
              <div key={item.name} className="mb-3">
                <button
                  onClick={() => onCategoryChange(item.name)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-900 to-blue-700 text-white px-4 py-3 rounded-xl shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-200"
                >
                  {item.icon}
                  <span className="font-semibold text-sm">Nouveau Contact</span>
                </button>
              </div>
            );
          }

          // Si simple catégorie, applique le même style que les sous-catégories
          return (
            <div key={item.name} className="mb-2 ml-3">
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm ${
                  activeCategory === item.name
                    ? "bg-blue-100 text-blue-700 font-medium"
                    : "hover:bg-gray-100 text-gray-600"
                }`}
                onClick={() => onCategoryChange(item.name)}
              >
                {item.icon}
                <span className="capitalize">{item.name}</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Sidebar;
