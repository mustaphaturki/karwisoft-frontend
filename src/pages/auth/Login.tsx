import React, { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/az.png';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    setError('');

    try {
      await login({ email, password: motDePasse });
     navigate('/workspace/soumissions');// ✅ Redirection post-login
    } catch (err) {
      console.error(err);
      setError("Identifiants invalides ou erreur serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-screen h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-lg rounded-xl px-8 py-10 w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <img src={logo} alt="Univers Géo" className="h-14" />
        </div>

        <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">Connexion</h2>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-100 border border-red-300 px-4 py-2 rounded-md">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Adresse Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="test@email.com"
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

        <div className="text-right mb-4">
          <Link to="/forgot-password" className="text-sm text-blue-700 hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>

        <button
          onClick={handleLogin}
          disabled={!email || !motDePasse || loading}
          className="w-full bg-blue-900 text-white py-2 rounded-lg hover:bg-blue-800 transition font-semibold"
        >
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </div>
    </div>
  );
};

export default Login;
