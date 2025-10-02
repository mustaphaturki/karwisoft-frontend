import api from '../services/axios';
import { Client } from '../types/Client';

const API_URL = '/clients';

export const getClients = () => {
  return api.get<Client[]>(API_URL);
};

export const getClient = (id: number) => {
  return api.get<Client>(`${API_URL}/${id}`);
};

export const addClient = (client: Omit<Client, 'id' | 'dateCreation'>) => {
  const clientWithDate = {
    ...client,
    dateCreation: new Date().toISOString().split('T')[0]
  };
  return api.post<Client>(API_URL, clientWithDate);
};



export const updateClient = (id: number, client: Client) => {
  return api.put<Client>(`${API_URL}/${id}`, client);
};

export const deleteClient = (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};
