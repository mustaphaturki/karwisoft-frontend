export interface Token {
  id: number;
  token: string;
  tokenType: 'BEARER' | 'REFRESH';
  expired: boolean;
  revoked: boolean;
  userId: number;
}
