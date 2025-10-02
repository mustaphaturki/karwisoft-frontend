import React, { useEffect, useCallback, useState } from "react";
import ReactDOM from "react-dom";
import { XMarkIcon, ArrowsPointingOutIcon } from "@heroicons/react/24/outline";
import { MinusIcon } from "@heroicons/react/20/solid";

interface ModalWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  width?: string;
  icon?: React.ReactNode;
  closeOnOverlayClick?: boolean;
  showMap?: boolean;
  onToggle?: () => void;
  isMapShown?: boolean;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  isOpen,
  onClose,
  title,
  width = "max-w-2xl",
  children,
  icon,
  closeOnOverlayClick = true,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden");
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", handleKeyDown);
      setIsMinimized(false); // Reset minimization state when closing
    }

    return () => {
      document.body.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlayClick && e.target === e.currentTarget && !isMinimized) {
      onClose();
    }
  };

  return ReactDOM.createPortal(
    <>
      {isMinimized ? (
        // Version réduite
        <div 
          className="fixed bottom-4 right-4 z-[99999] bg-white rounded-lg shadow-xl border border-gray-200 w-64 cursor-pointer"
          onClick={toggleMinimize}
        >
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center space-x-2 truncate">
              {icon && <span className="text-gray-500 text-sm">{icon}</span>}
              <h3 className="text-sm font-medium text-gray-700 truncate">{title}</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMinimize();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded hover:bg-gray-100"
                aria-label="Agrandir"
              >
                <ArrowsPointingOutIcon className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded hover:bg-gray-100"
                aria-label="Fermer"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        // Version normale
        <div
          className="fixed inset-0 z-[99999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={handleOverlayClick}
        >
          <div
            className={`bg-white w-full ${width} rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] transition-all duration-200`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white sticky top-0 z-10">
              <div className="flex items-center space-x-2">
                {icon && <span className="text-gray-500">{icon}</span>}
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleMinimize}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                  aria-label="Réduire"
                >
                  <MinusIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                  aria-label="Fermer la modale"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Contenu */}
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </div>
        </div>
      )}
    </>,
    document.body
  );
};

export default ModalWrapper;