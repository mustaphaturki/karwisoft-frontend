import { AuthenticationRequest } from './AuthenticationRequest';
import { User } from './User';

export interface AuthContextType {
  user: User | null;
  login: (credentials: AuthenticationRequest) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}