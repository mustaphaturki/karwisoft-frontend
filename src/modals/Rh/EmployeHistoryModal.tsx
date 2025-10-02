import React from "react";
import { PaperClipIcon, DocumentArrowDownIcon, XMarkIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Employe } from "../../types/Employe";
import { EmployeHistory } from "../../types/EmployeHistory";

interface EmployeHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  Employe: Employe | null;
}

const EmployeHistoryModal: React.FC<EmployeHistoryModalProps> = ({ isOpen, onClose, Employe }) => {
  if (!isOpen || !Employe) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center">
              <button
                onClick={onClose}
                className="flex items-center text-blue-500 hover:text-blue-700 mr-4"
              >
                <ArrowLeftIcon className="w-5 h-5 mr-1" />
                Retour
              </button>
              <h3 className="text-xl font-bold text-gray-800">
                Historique professionnel de {Employe.prenom} {Employe.nom}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Poste</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Salaire</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Date de début</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Date de fin</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Documents</th>
                </tr>
              </thead>
              <tbody>
                {Employe.historique.map((item: EmployeHistory, index: number) => (
                  <tr key={index} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{item.poste}</td>
                    <td className="px-4 py-3">{item.salaire}</td>
                    <td className="px-4 py-3">{item.dateDebut}</td>
                    <td className="px-4 py-3">{item.dateFin || 'Actuel'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {item.documents?.map((doc, docIndex) => (
                          <div key={docIndex} className="flex items-center text-xs bg-gray-100 px-2 py-1 rounded">
                            <PaperClipIcon className="w-3 h-3 mr-1" />
                            <span className="truncate max-w-[120px]">{doc}</span>
                            <button 
                              onClick={() => console.log(`Download ${doc}`)}
                              className="ml-1 text-blue-500 hover:text-blue-700"
                            >
                              <DocumentArrowDownIcon className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                        {(!item.documents || item.documents.length === 0) && (
                          <span className="text-gray-400 italic text-xs">Aucun document</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeHistoryModal;