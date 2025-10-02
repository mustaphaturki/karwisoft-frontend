// src/pages/workspace/ArpentagesPage.tsx
import React, { useState } from "react";
import WorkspaceSection from "../../components/workspace/WorkspaceSection";
import { Arpentage } from "../../types/Arpentage";
import AddArpentageModal from "../../modals/workspace/AddArpentageModal";
import EditArpentageModal from "../../modals/workspace/EditArpentageModal";

const ArpentagesPage: React.FC = () => {
  const [data, setData] = useState<Arpentage[]>([
    {
      id: 1,
      intervenant: "Mohamed Moutaouakil",
      type: "Implantation",
      adresse: "test",
      longitude: -73.583679,
      latitude: 45.510197,
      date_creation: "2025-04-01 10:00:00",
      fichiers: ["plan.pdf"],
    },
    {
      id: 2,
      intervenant: "Hani Hicham",
      type: "Piquetage",
      adresse: "22 rue salam",
      longitude: -73.58,
      latitude: 45.508,
      date_creation: "2025-04-03 14:15:00",
      fichiers: [],
    },
    {
      id: 3,
      intervenant: "Karim Boulifa",
      type: "Bornage",
      adresse: "123 Avenue des Pins, Montréal",
      longitude: -73.5772,
      latitude: 45.5059,
      date_creation: "2025-04-05 09:00:00",
      fichiers: [],
    },
    {
      id: 4,
      intervenant: "Sonia Gharbi",
      type: "Localisation",
      adresse: "456 Rue Sherbrooke, Montréal",
      longitude: -73.567,
      latitude: 45.502,
      date_creation: "2025-04-06 11:30:00",
      fichiers: [],
    },
    {
      id: 5,
      intervenant: "Ahmed Dali",
      type: "Autre",
      adresse: "789 Boulevard Saint-Laurent, Montréal",
      longitude: -73.5589,
      latitude: 45.5102,
      date_creation: "2025-04-07 14:45:00",
      fichiers: [],
    },
    {
      id: 6,
      intervenant: "Inès Hammami",
      type: "Implantation",
      adresse: "33 Rue Saint-Denis, Montréal",
      longitude: -73.5601,
      latitude: 45.5093,
      date_creation: "2025-04-08 13:00:00",
      fichiers: [],
    },
    {
      id: 7,
      intervenant: "Omar Ben Amor",
      type: "Piquetage",
      adresse: "66 Rue Saint-Hubert, Montréal",
      longitude: -73.5615,
      latitude: 45.5081,
      date_creation: "2025-04-09 16:20:00",
      fichiers: [],
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<Arpentage | null>(null);

  const handleAdd = (newItem: Arpentage) => {
    setData((prev) => [...prev, newItem]);
  };

  const handleUpdate = (updated: Arpentage) => {
    setData((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDelete = (ids: number[]) => {
    setData((prev) => prev.filter((item) => !ids.includes(item.id)));
  };

  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Intervenant", accessor: "intervenant" },
    { header: "Type", accessor: "type" },
    { header: "Adresse", accessor: "adresse" },
    { header: "Date de création", accessor: "date_creation" },
    {
      header: "Actions",
      accessor: "actions",
    },
  ];

  const markers = data.map((item) => ({
    id: item.id,
    position: [item.latitude, item.longitude] as [number, number],
    label: `${item.type} - ${item.adresse}`,
    type: item.type,
  }));

  return (
    <>
      <WorkspaceSection
        columns={columns}
        data={data}
        markers={markers}
        onAddClick={() => setShowAddModal(true)}
        onEditClick={(item) => setEditItem(item)}
        onDeleteSelected={handleDelete}
        hideMap={showAddModal || !!editItem}
      />

      <AddArpentageModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAdd}
      />

      {editItem && (
        <EditArpentageModal
          isOpen={!!editItem}
          onClose={() => setEditItem(null)}
          arpentage={editItem}
          onUpdate={handleUpdate}
        />
      )}
    </>
  );
};

export default ArpentagesPage;
