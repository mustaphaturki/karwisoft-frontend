import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Folder, Users, BarChart2, Mail, Calendar, User,
  FileText, Menu, MessageCircle, Shield, Wrench, DollarSign,
  Database, LogOut
} from 'lucide-react';
import logo from '../assets/az.png';
import api from '../services/axios';

const Topbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [imagePath, setImagePath] = useState<string | null>(null);

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const res = await api.get("/v1/users/me");
        const data = res.data;
        if (data.imagePath) {
          setImagePath(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/v1/users/images/${data.imagePath}`);
        }
      } catch (err) {
        console.error("Erreur chargement image profil", err);
      }
    };
    fetchImage();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  const profileIcon = imagePath ? (
    <img
      src={imagePath}
      alt="Profil"
      className="w-6 h-6 md:w-8 md:h-8 rounded-full object-cover border border-blue-300"
    />
  ) : (
    <User size={20} />
  );

  return (
    <div className="flex justify-between items-center w-full h-16 md:h-20 px-4 md:px-8 fixed top-0 left-0 z-50 backdrop-blur-md bg-white/70 shadow-md">
      <button 
        className="md:hidden p-2 rounded-lg"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <Menu size={22} className="text-gray-700" />
      </button>

      {/* Logo + Desktop Nav */}
      <div className="hidden md:flex items-center space-x-6 md:space-x-10">
        <Link to="/" className="flex items-center group">
          <img src={logo} alt="Company Logo" className="h-8 md:h-10 w-auto transition-transform group-hover:scale-110" />
        </Link>
        <div className="flex items-center space-x-4 md:space-x-6 text-gray-700">
          <NavItem to="/workspace/soumissions" icon={<Folder size={20} />} label="Workspace" isActive={location.pathname.startsWith('/workspace/soumissions')} />
          <NavItem to="/contacts" icon={<Users size={20} />} label="Contacts" isActive={location.pathname.startsWith('/contacts')} />
          <NavItem to="/materiel" icon={<Wrench size={20} />} label="Matériel" isActive={location.pathname.startsWith('/materiel')} />
          <NavItem to="/Rh" icon={<BarChart2 size={20} />} label="RH" isActive={location.pathname.startsWith('/Rh')} />
          <NavItem to="/comptabilite" icon={<DollarSign size={20} />} label="Compta" isActive={location.pathname.startsWith('/comptabilite')} />
        </div>
      </div>

      {/* Desktop Right Nav */}
      <div className="hidden md:flex items-center space-x-4 md:space-x-6 text-gray-700">
        <NavItem to="/drive" icon={<Database size={20} />} label="Drive" isActive={location.pathname.startsWith('/drive')} />
        <NavItem to="/emails/inbox" icon={<Mail size={20} />} label="Emails" isActive={location.pathname.startsWith('/emails/inbox')} />
        <NavItem to="/calendrier" icon={<Calendar size={20} />} label="Calendrier" isActive={location.pathname.startsWith('/calendrier')} />
        <NavItem to="/admin" icon={<Shield size={20} />} label="Admin" isActive={location.pathname.startsWith('/admin')} />
        <NavItem to="/chat" icon={<MessageCircle size={20} />} label="Chat" isActive={location.pathname.startsWith('/chat')} />
        <NavItem to="/politique" icon={<FileText size={20} />} label="Politiques" isActive={location.pathname.startsWith('/politique')} />
        <NavItem to="/profile" icon={profileIcon} label="Profil" isActive={location.pathname.startsWith('/profile')} />
        <button
          onClick={handleLogout}
          className="flex items-center text-sm text-red-600 hover:underline transition"
        >
          <LogOut size={18} className="mr-1" />
          Logout
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-white shadow-lg py-2 px-4">
          <div className="grid grid-cols-3 gap-4 text-blue-900 text-sm text-center">
            <MobileNavItem to="/workspace/soumissions" icon={<Folder size={18} />} label="Workspace" />
            <MobileNavItem to="/contacts" icon={<Users size={18} />} label="Contacts" />
            <MobileNavItem to="/materiel" icon={<Wrench size={18} />} label="Matériel" />
            <MobileNavItem to="/Rh" icon={<BarChart2 size={18} />} label="RH" />
            <MobileNavItem to="/comptabilite" icon={<DollarSign size={18} />} label="Compta" />
            <MobileNavItem to="/drive" icon={<Database size={18} />} label="Drive" />
            <MobileNavItem to="/emails/inbox" icon={<Mail size={18} />} label="Emails" />
            <MobileNavItem to="/calendrier" icon={<Calendar size={18} />} label="Calendrier" />
            <MobileNavItem to="/admin" icon={<Shield size={18} />} label="Admin" />
            <MobileNavItem to="/chat" icon={<MessageCircle size={18} />} label="Chat" />
            <MobileNavItem to="/politique" icon={<FileText size={18} />} label="Politiques" />
            <MobileNavItem to="/profile" icon={profileIcon} label="Profil" />
          </div>
          <button
            onClick={handleLogout}
            className="w-full mt-4 text-center text-red-600 text-sm font-semibold"
          >
            <LogOut size={16} className="inline mr-1" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

// NavItem (desktop)
const NavItem = ({ to, icon, label, isActive }: { to: string; icon: React.ReactNode; label: string; isActive?: boolean }) => (
  <Link to={to} className="flex flex-col items-center group">
    <div className={`p-1 md:p-2 rounded-lg transition-all shadow-sm ${isActive ? 'bg-blue-100' : 'bg-white group-hover:bg-blue-100'}`}>
      <div className={`${isActive ? 'text-blue-900' : 'text-blue-900 group-hover:text-blue-900'} transition-colors`}>
        {icon}
      </div>
    </div>
    <span className={`text-[10px] md:text-[11px] font-medium mt-1 transition-colors ${isActive ? 'text-blue-900' : 'text-gray-600 group-hover:text-blue-900'}`}>
      {label}
    </span>
  </Link>
);

// MobileNavItem avec isActive automatique
const MobileNavItem = ({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) => {
  const location = useLocation();
  const isActive = location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'bg-blue-100 text-blue-900' : 'hover:bg-blue-50 text-gray-600'}`}
    >
      <div>{icon}</div>
      <div className="text-[11px] mt-1">{label}</div>
    </Link>
  );
};

export default Topbar;
