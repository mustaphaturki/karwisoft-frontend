import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/axios';
import { AuthenticationResponse } from '../types/Auth/AuthenticationResponse';
import { AuthenticationRequest } from '../types/Auth/AuthenticationRequest';

export interface UserProfile {
	id: number;
	email: string;
	role: string;
	firstName: string;
	lastName: string;
	// add other fields if needed
}

export interface AuthContextType {
	user: UserProfile | null;
	login: (credentials: AuthenticationRequest) => Promise<void>;
	logout: () => void;
	isAuthenticated: boolean;
	isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [user, setUser] = useState<UserProfile | null>(null);
	const [accessToken, setAccessToken] = useState<string | null>(null);
	const [refreshToken, setRefreshToken] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(true);

	const isAuthenticated = !!accessToken;

	const login = async (credentials: AuthenticationRequest) => {
		const response = await api.post<AuthenticationResponse>('/v1/auth/authenticate', credentials);
		const { accessToken: at, refreshToken: rt } = response.data;
		localStorage.setItem('accessToken', at);
		localStorage.setItem('refreshToken', rt);
		setAccessToken(at);
		setRefreshToken(rt);
		// Fetch user profile with role
		const userRes = await api.get('/v1/users/me', {
			headers: { Authorization: `Bearer ${at}` }
		});
		setUser(userRes.data);
	};

	const logout = () => {
		setAccessToken(null);
		setRefreshToken(null);
		setUser(null);
		localStorage.removeItem('accessToken');
		localStorage.removeItem('refreshToken');
		localStorage.removeItem('politique_ack');
		window.location.href = '/login';
	};

	useEffect(() => {
		const token = localStorage.getItem('accessToken');
		const refresh = localStorage.getItem('refreshToken');

		if (
			token && token !== 'undefined' &&
			refresh && refresh !== 'undefined'
		) {
			setAccessToken(token);
			setRefreshToken(refresh);
			// Fetch user profile if token exists
			api.get('/v1/users/me', {
				headers: { Authorization: `Bearer ${token}` }
			})
				.then(res => setUser(res.data))
				.catch(() => setUser(null));
		}

		setIsLoading(false);
	}, []);

	useEffect(() => {
		if (process.env.NODE_ENV === 'development') {
			console.log('AuthContext → accessToken:', accessToken, 'isAuthenticated:', isAuthenticated);
		}
	}, [accessToken, isAuthenticated]);

	useEffect(() => {
		const interceptor = api.interceptors.response.use(
			res => res,
			async error => {
				const originalRequest = error.config;

				if (
					error.response?.status === 401 &&
					!originalRequest._retry &&
					refreshToken
				) {
					originalRequest._retry = true;

					try {
						const res = await api.post<AuthenticationResponse>(
							'/v1/auth/refresh-token',
							null,
							{
								headers: {
									Authorization: `Bearer ${refreshToken}`,
								},
							}
						);

						const newAccessToken = res.data.accessToken;
						localStorage.setItem('accessToken', newAccessToken);
						setAccessToken(newAccessToken);
						originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
						return api(originalRequest);
					} catch {
						logout();
						return Promise.reject(error);
					}
				}

				return Promise.reject(error);
			}
		);

		return () => {
			api.interceptors.response.eject(interceptor);
		};
	}, [refreshToken]);

	return (
		<AuthContext.Provider
			value={{ user, login, logout, isAuthenticated, isLoading }}
		>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) throw new Error('useAuth must be used within AuthProvider');
	return context;
};
