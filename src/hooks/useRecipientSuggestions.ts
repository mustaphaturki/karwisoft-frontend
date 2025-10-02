import { useEffect, useState } from 'react';
import api from '../services/axios';

export default function useRecipientSuggestions() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api.get('/v1/emails/recipients')
      .then(res => setSuggestions(res.data))
      .catch(e => setError(e.response?.data?.message || 'Erreur lors du chargement'))
      .finally(() => setLoading(false));
  }, []);

  return { suggestions, loading, error };
}
