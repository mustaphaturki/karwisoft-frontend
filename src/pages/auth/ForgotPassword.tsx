import React, { useState } from 'react';
import { requestPasswordReset } from '../../services/authPasswordService';
import logo from '../../assets/az.png';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await requestPasswordReset(email);
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="w-screen h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-lg rounded-xl px-8 py-10 w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <img src={logo} alt="Univers Géo" className="h-14" />
        </div>
        <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">Mot de passe oublié</h2>
        {submitted ? (
          <div className="text-sm text-green-700 bg-green-100 border-green-300 px-4 py-3 rounded">
            Si un compte existe pour cet email, un lien de réinitialisation a été envoyé.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-md border border-gray-300 bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="vous@example.com"
                required
              />
            </div>
            <button
              type="submit"
              disabled={!email || loading}
              className="w-full bg-blue-900 text-white py-2 rounded-lg hover:bg-blue-800 transition font-semibold"
            >
              {loading ? 'Envoi...' : 'Envoyer le lien'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
