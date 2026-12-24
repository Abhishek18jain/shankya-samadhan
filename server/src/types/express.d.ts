export interface AuthenticatedAdmin {
  id: string;
  email: string;
  displayName: string;
  role: 'admin';
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

export {};
