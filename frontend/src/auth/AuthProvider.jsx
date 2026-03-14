import { useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { authApi } from '../lib/api';

function createMockUser(email, role = 'inventory_manager', name = 'Demo User') {
  return {
    user_id: 1,
    name,
    email,
    role,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async ({ email, password }) => {
    setIsLoading(true);

    try {
      const result = await authApi.login({ email, password });
      const nextToken = result?.data?.token ?? null;
      const nextUser = result?.data?.user ?? createMockUser(email);
      setToken(nextToken);
      setUser(nextUser);
      return { mode: 'api', user: nextUser };
    } catch (error) {
      if (!password) {
        setIsLoading(false);
        throw new Error('Password is required');
      }

      const mockUser = createMockUser(email);
      setToken('mock-session-token');
      setUser(mockUser);
      return { mode: 'mock', user: mockUser, error };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async ({ name, email, password, role }) => {
    setIsLoading(true);

    try {
      const result = await authApi.register({ name, email, password, role });
      const registeredUser = result?.data ?? createMockUser(email, role, name);
      setToken('pending-login-session');
      setUser(registeredUser);
      return { mode: 'api', user: registeredUser };
    } catch (error) {
      const mockUser = createMockUser(email, role, name);
      setToken('mock-session-token');
      setUser(mockUser);
      return { mode: 'mock', user: mockUser, error };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [isLoading, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
