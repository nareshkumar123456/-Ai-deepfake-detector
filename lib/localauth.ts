// lib/localAuth.ts

export type LocalUser = {
  name: string;
  email: string;
  password: string; // demo only (not secure)
};

const USER_KEY = 'df_user';
const TOKEN_KEY = 'df_token';

export const saveUser = (user: LocalUser) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = (): LocalUser | null => {
  const data = localStorage.getItem(USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const loginUser = (email: string, password: string): boolean => {
  const user = getUser();
  if (!user) return false;
  if (user.email === email && user.password === password) {
    localStorage.setItem(TOKEN_KEY, 'authenticated');
    return true;
  }
  return false;
};

export const logoutUser = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem(TOKEN_KEY);
};
