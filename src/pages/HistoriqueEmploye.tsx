import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

interface EmployeeHistory {
  poste: string;
  salaire: string;
  dateDebut: string;
  dateFin?: string;
  document?: string; // lien vers document justificatif (ex. PDF, contrat, etc.)
}

interface Employee {
  id: number;
  prenom: string;
  nom: string;
  historique: EmployeeHistory[];
}

interface HistoriqueEmployeProps {
  employes: Employee[];
}

const HistoriqueEmploye: React.FC<HistoriqueEmployeProps> = ({ employes }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const employe = employes.find(e => e.id === Number(id));

  if (!employe) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <p>Employé non trouvé</p>
          <button
            onClick={() => navigate('/employes')}
            className="mt-4 px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <button
            onClick={() => navigate('/employes')}
            className="flex items-center text-blue-500 hover:text-blue-700 mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-1" />
            Retour à la liste
          </button>

          <h2 className="text-2xl font-bold text-gray-800">
            Historique professionnel de {employe.prenom} {employe.nom}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Poste</th>
                <th className="px-4 py-3 text-left">Salaire</th>
                <th className="px-4 py-3 text-left">Date de début</th>
                <th className="px-4 py-3 text-left">Date de fin</th>
                <th className="px-4 py-3 text-left">Document</th>
              </tr>
            </thead>
            <tbody>
              {employe.historique.map((item, index) => (
                <tr key={index} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">{item.poste}</td>
                  <td className="px-4 py-3">{item.salaire}</td>
                  <td className="px-4 py-3">{item.dateDebut}</td>
                  <td className="px-4 py-3">{item.dateFin || 'Actuel'}</td>
                  <td className="px-4 py-3">
                    {item.document ? (
                      <a
                        href={item.document}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Voir document
                      </a>
                    ) : (
                      <span className="text-gray-400 italic">Aucun</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistoriqueEmploye;
