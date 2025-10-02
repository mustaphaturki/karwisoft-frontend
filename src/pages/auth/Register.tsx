import React, { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/az.png';

const Register: React.FC = () => {
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleRegister = () => {
    if (prenom && nom && email && motDePasse && motDePasse === confirmPassword) {
      // Ici tu peux appeler l'API d'inscription
      navigate('/login');
    }
  };

  return (
    <div className="w-screen h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-lg rounded-xl px-8 py-10 w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <img src={logo} alt="Univers Géo" className="h-14" />
        </div>

        <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">Créer un compte</h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
            <input
              type="text"
              value={prenom}
              onChange={e => setPrenom(e.target.value)}
              className="w-full px-4 py-2 rounded-md border border-gray-300 bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input
              type="text"
              value={nom}
              onChange={e => setNom(e.target.value)}
              className="w-full px-4 py-2 rounded-md border border-gray-300 bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Adresse Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="exemple@email.com"
            className="w-full px-4 py-2 rounded-md border border-gray-300 bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={motDePasse}
              onChange={e => setMotDePasse(e.target.value)}
              className="w-full px-4 py-2 pr-12 rounded-md border border-gray-300 bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              {showPassword ? (
                <EyeSlashIcon className="w-5 h-5 text-gray-600" />
              ) : (
                <EyeIcon className="w-5 h-5 text-gray-600" />
              )}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer mot de passe</label>
          <input
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-2 rounded-md border border-gray-300 bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          onClick={handleRegister}
          disabled={
            !prenom || !nom || !email || !motDePasse || motDePasse !== confirmPassword
          }
          className="w-full bg-blue-900 text-white py-2 rounded-lg hover:bg-blue-800 transition font-semibold"
        >
          S’inscrire
        </button>

        <p className="text-sm text-center text-gray-600 mt-4">
          Vous avez déjà un compte ?{' '}
          <Link to="/login" className="text-blue-700 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
