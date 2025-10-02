import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './context/PrivateRoute';
import ForgotPassword from "./pages/auth/ForgotPassword";
// Auth & Static
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ResetPassword from "./pages/auth/ResetPassword";
import PolitiquePage from "./pages/PolitquePage";

// Admin
import AdminLayout from "./pages/AdminLayout";
import AdminUsersPage from "./pages/AdminUsersPage";
import CMSPage from "./pages/CMSPage";
import PermissionsPage from "./pages/PermissionsPage";
import ProfilePage from "./pages/ProfilePage";

// RH
import RhLayout from "./pages/RhPage";
import Employes from "./pages/Rh/Employes";
import ContractPage from "./pages/Rh/Contracts";
import CongePage from "./pages/Rh/Conges";
import EvaluationPage from "./pages/Rh/Evaluation";
import OffresEmploiPage from "./pages/Rh/OffreEmploi";
import CandidatsPage from "./pages/Rh/Candidats";
import FormationsPage from "./pages/Rh/Formations";

// Drive
import DrivePage from "./pages/DrivePage";
import FolderDetailPage from "./pages/FolderDetailPage";

// Email
import EmailsPage from "./pages/EmailsPage";
import EmailDetailPage from "./pages/EmailDetailPage";
import Inbox from "./pages/email/Inbox";
import Sent from "./pages/email/Sent";
import SentDetail from "./pages/email/SentDetail";
import Drafts from "./pages/email/Drafts";
import Spam from "./pages/email/Spam";
import InboxDetail from "./pages/email/InboxDetail";
import SpamDetail from "./pages/email/SpamDetail";

// Other Pages
import ContactsPage from "./pages/ContactsPage";
import ContactDetailsPage from "./pages/ContactDetailsPage";

import Planning from "./pages/Planing";
import ChatPage from "./pages/Chat";
import CalendarPage from "./pages/CalendarPage";
import Tasks from "./pages/Tasks";

// Matériel
import MaterielLayout from "./pages/MaterielPage";
import VehiculesPage from "./pages/Materiel/VehiculesPage";
import MaintenancePage from "./pages/Materiel/MaintenancePage";
import LogicielsPage from "./pages/Materiel/LogicielsPage";
import FournisseursPage from "./pages/Materiel/FournisseursPage";
import MaterielPhysiquePage from "./pages/Materiel/MaterielPhysiquePage";
import DeplacementsPage from "./pages/Materiel/DeplacementsPage";
import AffectationsMaterielPage from "./pages/Materiel/AffectationsPage";

// Workspace
import WorkspaceLayout from "./pages/WorkspaceLayout";
import SoumissionsPage from "./pages/workspace/SoumissionsPage";
import SoumissionDetailsPage from "./pages/workspace/SoumissionDetailsPage";
import DossiersPage from "./pages/workspace/DossiersPage";
import ArpentagesPage from "./pages/workspace/ArpentagesPage";
import RegistresPage from "./pages/workspace/RegistresPage";

// Compta
import ComptaPage from "./pages/ComptaPage";
import FichePaiePage from "./pages/Comptabilite/Fichesdepaie";
import FacturesPage from "./pages/Comptabilite/Factures";
import DevisPage from "./pages/Comptabilite/Devis";
import RecusPage from "./pages/Comptabilite/Recus";

const RootRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/" element={
        isAuthenticated
          ? <Navigate to="/workspace/soumissions" replace />
          : <Navigate to="/login" replace />
      } />

  <Route path="/login" element={<Login />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/politique" element={<PolitiquePage />} />
      <Route path="/register" element={<Register />} />

      <Route path="/admin" element={<PrivateRoute><AdminLayout /></PrivateRoute>}>
        <Route path="utilisateurs" element={<AdminUsersPage />} />
        <Route path="permissions" element={<PermissionsPage />} />
        <Route path="cms" element={<CMSPage />} />
      </Route>

      <Route path="/comptabilite" element={<PrivateRoute><ComptaPage /></PrivateRoute>}>
        <Route index element={<FacturesPage />} />
        <Route path="factures" element={<FacturesPage />} />
        <Route path="devis" element={<DevisPage />} />
        <Route path="recus" element={<RecusPage />} />
        <Route path="fiches-paie" element={<FichePaiePage />} />
      </Route>

      <Route path="/drive" element={<PrivateRoute><DrivePage /></PrivateRoute>} />
      <Route path="/drive/:folderName" element={<PrivateRoute><FolderDetailPage /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

      <Route path="/emails" element={<PrivateRoute><EmailsPage /></PrivateRoute>}>
        <Route path="inbox" element={<Inbox />} />
        <Route path="sent" element={<Sent />} />
        <Route path="sent/:id" element={<SentDetail />} />
        <Route path="drafts" element={<Drafts />} />
        <Route path="spam" element={<Spam />} />
        <Route path="inbox/:id" element={<InboxDetail />} />
        <Route path="spam/:id" element={<SpamDetail />} />
      </Route>

      <Route path="/chat" element={<PrivateRoute><ChatPage /></PrivateRoute>} />
      <Route path="/planning" element={<PrivateRoute><Planning /></PrivateRoute>} />
      <Route path="/tasks" element={<PrivateRoute><Tasks /></PrivateRoute>} />
      <Route path="/contacts" element={<PrivateRoute><ContactsPage /></PrivateRoute>} />
      <Route path="/contacts/:id" element={<PrivateRoute><ContactDetailsPage /></PrivateRoute>} />
      <Route path="/calendrier" element={<PrivateRoute><CalendarPage /></PrivateRoute>} />

      <Route path="/rh" element={<PrivateRoute><RhLayout /></PrivateRoute>}>
        <Route index element={<Employes />} />
        <Route path="employes" element={<Employes />} />
        <Route path="contrats" element={<ContractPage />} />
        <Route path="conges" element={<CongePage />} />
        <Route path="evaluations" element={<EvaluationPage />} />
        <Route path="formations" element={<FormationsPage />} />
        <Route path="recrutement/offres-emploi" element={<OffresEmploiPage />} />
        <Route path="recrutement/candidats" element={<CandidatsPage />} />
      </Route>

      <Route path="/materiel" element={<PrivateRoute><MaterielLayout /></PrivateRoute>}>
        <Route path="vehicules" element={<VehiculesPage />} />
        <Route path="materielphysique" element={<MaterielPhysiquePage />} />
        <Route path="fournisseurs" element={<FournisseursPage />} />
        <Route path="affectations" element={<AffectationsMaterielPage />} />
        <Route path="maintenance" element={<MaintenancePage />} />
        <Route path="logiciels" element={<LogicielsPage />} />
        <Route path="deplacements" element={<DeplacementsPage />} />
      </Route>

      <Route path="/workspace" element={<PrivateRoute><WorkspaceLayout /></PrivateRoute>}>
        <Route path="soumissions" element={<SoumissionsPage />} />
        <Route path="soumissions/:id" element={<SoumissionDetailsPage />} />
        <Route path="dossiers" element={<DossiersPage />} />
        <Route path="arpentages" element={<ArpentagesPage />} />
        <Route path="registres" element={<RegistresPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <RootRoutes />
      </Router>
    </AuthProvider>
  );
};

export default App;
