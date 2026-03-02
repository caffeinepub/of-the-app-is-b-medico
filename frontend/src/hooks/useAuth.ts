import { useInternetIdentity } from './useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

export function useAuth() {
  const { login, clear, loginStatus, identity, isLoggingIn, isLoginError, isInitializing } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;

  const logout = useCallback(async () => {
    await clear();
    queryClient.clear();
  }, [clear, queryClient]);

  const handleLogin = useCallback(async () => {
    try {
      await login();
    } catch (error: unknown) {
      const err = error as Error;
      if (err?.message === 'User is already authenticated') {
        await clear();
        setTimeout(() => login(), 300);
      }
    }
  }, [login, clear]);

  return {
    login: handleLogin,
    logout,
    loginStatus,
    isAuthenticated,
    isLoggingIn,
    isLoginError,
    isInitializing,
    identity,
    principalId: identity?.getPrincipal().toString(),
  };
}
