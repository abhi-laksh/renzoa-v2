export type AuthProvider = "google";

export interface AuthUser {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  user: AuthUser;
  session: {
    id: string;
    expiresAt: string;
    token?: string | null;
    createdAt?: string;
    updatedAt?: string;
    ipAddress?: string | null;
    userAgent?: string | null;
  };
}
