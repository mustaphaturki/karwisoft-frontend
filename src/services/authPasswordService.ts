import api from './axios';

export const requestPasswordReset = async (email: string): Promise<void> => {
  await api.post('/v1/auth/forgot-password', { email });
};


export const resetPassword = async (token: string, password: string): Promise<void> => {
  await api.post('/v1/auth/reset-password', { token, newPassword: password });
};
