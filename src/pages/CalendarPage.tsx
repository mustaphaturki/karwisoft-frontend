import React, { useEffect, useState } from "react";
import {
  Calendar,
  dateFnsLocalizer,
  EventPropGetter,
  Messages,
} from "react-big-calendar";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { fr } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";

import Topbar from "../components/Topbar";
import CalendrierSidebar from "../components/CalendrierSidebar";
import AddEventModal from "../modals/AddEventModal";

import { Evenement } from "../types/Evenement";
import { Conge } from "../types/Conge";
import {
  getEvenements,
  addEvenement,
  updateEvenement,
  deleteEvenement,
} from "../services/evenementService";
import {
  getAllConges,
  approuverConge,
  refuserConge,
} from "../services/congeService";

const locales = { fr };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });
const DnDCalendar = withDragAndDrop<CalendarEvent>(Calendar);

type CalendarEvent = {
  id: number;
  title: string;
  start: Date;
  end: Date;
  resource?: {
    category?: string;
    statut?: string;
  };
};

const messages: Messages = {
  allDay: "Toute la journée",
  previous: "Précédent",
  next: "Suivant",
  today: "Aujourd'hui",
  month: "Mois",
  week: "Semaine",
  day: "Jour",
  agenda: "Agenda",
  date: "Date",
  time: "Heure",
  event: "Événement",
  showMore: (total) => `+ ${total} de plus`,
};

const CalendarPage: React.FC = () => {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [conges, setConges] = useState<Conge[]>([]);
  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Evenement | null>(null);
  const [selectedConge, setSelectedConge] = useState<Conge | null>(null);
  const [filter, setFilter] = useState<string>("");
  const [view, setView] = useState<"month" | "week" | "day" | "agenda">("month");


  useEffect(() => {
    const fetchData = async () => {
      const [resEvents, resConges] = await Promise.all([
        getEvenements(),
        getAllConges(),
      ]);
      setEvenements(resEvents.data);
      setConges(resConges.data);

      const mapped: CalendarEvent[] = [
        ...resEvents.data.map((e) => ({
          id: e.id,
          title: e.title,
          start: new Date(e.dateDebut),
          end: new Date(e.dateFin),
          resource: { category: e.category },
        })),
        ...resConges.data.map((c) => ({
          id: 10000 + c.id,
          title: `Congé de ${c.employe?.prenom || "Employé"}`,
          start: new Date(c.dateDebut),
          end: new Date(c.dateFin),
          resource: { category: "conges", statut: c.etat },
        })),
      ];

      setAllEvents(mapped);
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (filter === "conges") {
      setView("agenda");
      const now = new Date();
      const prochains = allEvents
        .filter((e) => e.resource?.category === "conges" && e.start >= now)
        .sort((a, b) => a.start.getTime() - b.start.getTime());

      if (prochains.length > 0) {
        const dateStr = prochains[0].start.toISOString().split("T")[0];
        setTimeout(() => {
          const cell = document.querySelector(`[data-date="${dateStr}"]`);
          cell?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 300);
      }
    }
  }, [filter, allEvents]);

  const handleAddEvent = async (event: Omit<Evenement, "id" | "documentPath">, document?: File) => {
    const res = await addEvenement(event, document);
    setEvenements((prev) => [...prev, res.data]);
    setAllEvents((prev) => [
      ...prev,
      {
        id: res.data.id,
        title: res.data.title,
        start: new Date(res.data.dateDebut),
        end: new Date(res.data.dateFin),
        resource: { category: res.data.category },
      },
    ]);
  };

  const handleUpdateEvent = async (event: Evenement, document?: File) => {
    const res = await updateEvenement(event.id, event, document);
    setEvenements((prev) => prev.map((e) => (e.id === event.id ? res.data : e)));
    setAllEvents((prev) =>
      prev.map((e) =>
        e.id === event.id
          ? {
              id: res.data.id,
              title: res.data.title,
              start: new Date(res.data.dateDebut),
              end: new Date(res.data.dateFin),
              resource: { category: res.data.category },
            }
          : e
      )
    );
  };

  const handleDeleteEvent = async (id: number) => {
    if (confirm("Supprimer cet événement ?")) {
      await deleteEvenement(id);
      setEvenements((prev) => prev.filter((e) => e.id !== id));
      setAllEvents((prev) => prev.filter((e) => e.id !== id));
    }
  };

  const handleEventDrop = ({ event, start, end }: any) => {
    const updatedEvent = evenements.find((e) => e.id === event.id);
    if (updatedEvent) {
      handleUpdateEvent({
        ...updatedEvent,
        dateDebut: start.toISOString(),
        dateFin: end.toISOString(),
      });
    }
  };

  const filteredEvents = allEvents.filter(
    (e) => !filter || e.resource?.category?.toLowerCase() === filter.toLowerCase()
  );

  const eventStyleGetter: EventPropGetter<CalendarEvent> = (event) => ({
    style: {
      backgroundColor:
        event.resource?.category === "conges"
          ? event.resource?.statut === "ACCEPTE"
            ? "#16a34a"
            : event.resource?.statut === "REFUSE"
            ? "#dc2626"
            : "#f59e0b"
          : "#2563eb",
      color: "white",
      borderRadius: "8px",
      padding: "6px 10px",
      fontWeight: 600,
      display: "flex",
      justifyContent: "center",
    },
  });

  return (
    <div className="h-screen w-screen bg-gray-100 flex flex-col">
      <Topbar />
      <div className="flex flex-1 pt-[80px] px-6 gap-6 overflow-hidden">
        <CalendrierSidebar
          onAddEvent={() => setModalOpen(true)}
          onFilterChange={setFilter}
        />
        <div className="flex-1 bg-white rounded-2xl shadow border p-4 flex flex-col">
        
          <DnDCalendar
            localizer={localizer}
            events={filteredEvents}
            view={view}
            onView={(v) => setView(v as typeof view)}
            popup
            culture="fr"
            onEventDrop={handleEventDrop}
            onSelectEvent={(event) => {
              const isConge = event.id >= 10000;
              if (isConge) {
                const realId = event.id - 10000;
                const conge = conges.find((c) => c.id === realId);
                if (conge) setSelectedConge(conge);
              } else {
                const selected = evenements.find((e) => e.id === event.id);
                if (selected) {
                  setSelectedEvent(selected);
                  setModalOpen(true);
                }
              }
            }}
            eventPropGetter={eventStyleGetter}
            messages={messages}
            style={{ height: "100%" }}
          />
        </div>
      </div>

            {modalOpen && (
            <AddEventModal
              initialData={selectedEvent || undefined}
              onSave={(data) => {
                if (selectedEvent) {
                  handleUpdateEvent({ ...selectedEvent, ...data });
                } else {
                  handleAddEvent(data);
                }
              }}
              onDelete={(eventId) => selectedEvent && handleDeleteEvent(eventId)}
              onClose={() => {
                setModalOpen(false);
                setSelectedEvent(null);
              }}
            />
          )}

      {selectedConge && (
        <div className="fixed bottom-4 right-4 bg-white p-4 rounded-xl shadow-xl border w-80 space-y-4">
          <h3 className="text-lg font-semibold">
            Demande de congé de {selectedConge.employe.prenom} ({selectedConge.type})
          </h3>
          <p>
            Du <strong>{selectedConge.dateDebut}</strong> au <strong>{selectedConge.dateFin}</strong><br />
            Statut : <span className="font-medium text-blue-700">{selectedConge.etat}</span>
          </p>
          <div className="flex justify-end gap-2">
            {selectedConge.etat === "DEMANDE" && (
              <>
                <button
                  className="px-3 py-1 bg-green-600 text-white rounded"
                  onClick={async () => {
                    await approuverConge(selectedConge.id);
                    setSelectedConge(null);
                    window.location.reload();
                  }}
                >
                  Approuver
                </button>
                <button
                  className="px-3 py-1 bg-red-600 text-white rounded"
                  onClick={async () => {
                    await refuserConge(selectedConge.id);
                    setSelectedConge(null);
                    window.location.reload();
                  }}
                >
                  Refuser
                </button>
              </>
            )}
            <button
              className="px-3 py-1 bg-gray-200 rounded"
              onClick={() => setSelectedConge(null)}
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
