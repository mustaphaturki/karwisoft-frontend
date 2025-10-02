import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { resetPassword } from '../../services/authPasswordService';
import logo from '../../assets/az.png';

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { setError('Lien invalide ou expiré.'); return; }
    if (password !== confirm) { setError('Les mots de passe ne correspondent pas.'); return; }
    setLoading(true); setError('');
    try {
      await resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate('/login'), 1800);
    } catch (e) {
      setError('Échec de la réinitialisation. Le lien est peut-être expiré.');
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
        <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">Réinitialiser le mot de passe</h2>
        {error && <div className="mb-4 text-sm text-red-600 bg-red-100 border border-red-300 px-4 py-2 rounded-md">{error}</div>}
        {done ? (
          <div className="text-sm text-green-700 bg-green-100 border border-green-300 px-4 py-3 rounded">Mot de passe mis à jour. Redirection...</div>
        ) : token ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full px-4 py-2 rounded-md border border-gray-300 bg-blue-50 focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer</label>
              <input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} className="w-full px-4 py-2 rounded-md border border-gray-300 bg-blue-50 focus:ring-2 focus:ring-blue-500" required />
            </div>
            <button type="submit" disabled={!password || !confirm || loading} className="w-full bg-blue-900 text-white py-2 rounded-lg hover:bg-blue-800 transition font-semibold">
              {loading ? 'Enregistrement...' : 'Mettre à jour'}
            </button>
          </form>
        ) : (
          <div className="text-sm text-red-700 bg-red-100 border border-red-300 px-4 py-3 rounded">Lien invalide. Demandez un nouveau lien depuis la page "Mot de passe oublié".</div>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
