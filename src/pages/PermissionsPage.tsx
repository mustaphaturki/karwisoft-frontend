import React, { useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import { RolePermission } from "../types/RolePermission";
import RoleFormModal from "../modals/RoleFormModal";



const PermissionsPage: React.FC = () => {
  const [roles, setRoles] = useState<RolePermission[]>([
    {
      id: 1,
      nom: "Admin",
      modules: {
        workspace: true,
        clients: true,
        materiel: true,
        admin: true,
        compta: true,
      },
    },
    {
      id: 2,
      nom: "Technicien",
      modules: {
        workspace: true,
        clients: true,
        materiel: true,
        admin: false,
        compta: false,
      },
    },
    {
      id: 3,
      nom: "Secrétaire",
      modules: {
        workspace: false,
        clients: true,
        materiel: false,
        admin: false,
        compta: true,
      },
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState<RolePermission | null>(null);

  const togglePermission = (roleId: number, module: keyof RolePermission["modules"]) => {
    setRoles((prev) =>
      prev.map((role) =>
        role.id === roleId
          ? {
              ...role,
              modules: {
                ...role.modules,
                [module]: !role.modules[module],
              },
            }
          : role
      )
    );
  };

  const handleDelete = (id: number) => {
    setRoles((prev) => prev.filter((role) => role.id !== id));
  };

  const handleSave = (role: RolePermission) => {
    if (editingRole) {
      setRoles((prev) => prev.map((r) => (r.id === role.id ? role : r)));
    } else {
      setRoles((prev) => [...prev, { ...role, id: Date.now() }]);
    }
    setShowModal(false);
    setEditingRole(null);
  };

  return (
    <div className="pt-2 px-6 w-full h-full bg-white rounded-xl shadow-sm">
      <h2 className="text-2xl font-bold text-blue-900 mb-6 flex items-center gap-2">
        <LockClosedIcon className="w-6 h-6" />
        Gestion des permissions
      </h2>

      <div className="flex justify-end mb-4">
        <button
          onClick={() => {
            setEditingRole(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg hover:bg-blue-800 text-sm font-medium"
        >
          <PlusIcon className="w-4 h-4" />
          Ajouter un rôle
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm border rounded-xl overflow-hidden">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wider border-b">
            <tr>
              <th className="px-4 py-3 text-left">Rôle</th>
              <th className="px-4 py-3 text-center">Workspace</th>
              <th className="px-4 py-3 text-center">Clients</th>
              <th className="px-4 py-3 text-center">Matériel</th>
              <th className="px-4 py-3 text-center">Admin</th>
              <th className="px-4 py-3 text-center">Compta</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{role.nom}</td>
                {Object.entries(role.modules).map(([module, value]) => (
                  <td key={module} className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={() => togglePermission(role.id, module as keyof RolePermission["modules"])}
                      className="w-4 h-4 accent-blue-900"
                    />
                  </td>
                ))}
                <td className="px-4 py-3 text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => {
                        setEditingRole(role);
                        setShowModal(true);
                      }}
                      className="text-yellow-600 hover:text-yellow-500"
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(role.id)}
                      className="text-red-600 hover:text-red-500"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {roles.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-4 text-sm text-gray-500">
                  Aucun rôle défini pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <RoleFormModal
          initialData={editingRole || undefined}
          onClose={() => {
            setShowModal(false);
            setEditingRole(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default PermissionsPage;
