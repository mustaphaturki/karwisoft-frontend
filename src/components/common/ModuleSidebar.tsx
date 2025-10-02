import React from "react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

interface SidebarItem {
  name: string;
  icon: JSX.Element;
  type?: string;
  categories?: SidebarItem[];
  onClick?: () => void;
}

interface ModuleSidebarProps {
  title: string;
  items: SidebarItem[];
  isMobile: boolean;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeItem?: string;
  className?: string;
  children?: React.ReactNode;
}

const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  title,
  items,
  isMobile,
  sidebarOpen,
  setSidebarOpen,
  activeItem,
  className = "",
  children
}) => {
  return (
    <>
      {isMobile && (
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed left-4 top-20 z-50 p-2 rounded-md bg-white shadow-md border border-gray-200"
        >
          {sidebarOpen ? (
            <XMarkIcon className="w-6 h-6 text-gray-600" />
          ) : (
            <Bars3Icon className="w-6 h-6 text-gray-600" />
          )}
        </button>
      )}

      <div
        className={`bg-white p-6 space-y-4 shadow-lg rounded-2xl border border-gray-100 transition-all duration-300 ${className} ${
          isMobile
            ? `fixed top-24 left-0 z-40 h-[calc(100vh-6rem)] w-80 transform ${
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
              }`
            : "w-80"
        }`}
      >
        {/* Header de la sidebar */}
        <div className="border-b border-gray-100 pb-4">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>

        {/* Items de la sidebar */}
        <div className="space-y-2">
          {items.map((item) => {
            // Si module avec sous-catégories
            if (item.type === "module" && item.categories) {
              return (
                <div key={item.name} className="mb-4">
                  <div className="flex items-center gap-3 px-4 py-2 text-gray-700">
                    {item.icon}
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  <div className="ml-6 mt-2 space-y-1">
                    {item.categories.map((subCat) => (
                      <div
                        key={subCat.name}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm transition-all duration-200 ${
                          activeItem === subCat.name
                            ? "bg-blue-100 text-blue-700 font-medium"
                            : "hover:bg-gray-100 text-gray-600 hover:text-gray-800"
                        }`}
                        onClick={subCat.onClick}
                      >
                        {subCat.icon}
                        <span>{subCat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            // Si simple item
            return (
              <div key={item.name} className="ml-3">
                <div
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm transition-all duration-200 ${
                    activeItem === item.name
                      ? "bg-blue-100 text-blue-700 font-medium"
                      : "hover:bg-gray-100 text-gray-600 hover:text-gray-800"
                  }`}
                  onClick={item.onClick}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Children content */}
        {children}
      </div>
    </>
  );
};

export default ModuleSidebar; 