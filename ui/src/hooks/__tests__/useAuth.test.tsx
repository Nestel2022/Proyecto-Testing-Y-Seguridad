import React from 'react';
import { renderHook, act } from '@testing-library/react';
import useAuth from '../useAuth';
import { AuthProvider } from '../../context/AuthContext';

jest.mock('../../api/api-client-factory', () => {
  return {
    __esModule: true,
    default: () => ({
      token: jest.fn(async (u: string, p: string) => {
        if (u === 'user' && p === 'pass') {
          return { token: 'mock-token' };
        }
        throw new Error('invalid');
      })
    })
  };
});

jest.mock('../../utils/auth', () => {
  const state: { token?: string; user?: any } = {};
  return {
    __esModule: true,
    getCurrentUser: jest.fn(() => (state.token ? { id: '1', username: 'user' } : undefined)),
    isTokenActive: jest.fn(() => Boolean(state.token)),
    setLogoutIfExpiredHandler: jest.fn(() => {}),
    logout: jest.fn(() => { state.token = undefined; state.user = undefined; }),
    setAuthToken: jest.fn((t: string) => { state.token = t; })
  };
});

function wrapper({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe('useAuth hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset token state via mocked logout
    const auth = require('../../utils/auth');
    auth.logout();
  });
  test('puede usarse sin AuthProvider por valor por defecto', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current).toBeDefined();
    expect(result.current.user).toBeUndefined();
    expect(typeof result.current.login).toBe('function');
    expect(typeof result.current.logout).toBe('function');
    expect(typeof result.current.loadUser).toBe('function');
  });

  test('estado inicial: sin usuario y no cargando', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.user).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });

  test('login exitoso establece token y usuario', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.login('user', 'pass');
    });
    expect(result.current.user).toEqual({ id: '1', username: 'user' });
    expect(result.current.isLoading).toBe(false);
  });

  test('login inválido lanza error y mantiene estado', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await expect(act(async () => {
      await result.current.login('user', 'wrong');
    })).rejects.toThrow();
    expect(result.current.user).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });

  test('logout limpia usuario', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.login('user', 'pass');
    });
    expect(result.current.user).toBeDefined();
    await act(async () => {
      await result.current.logout();
    });
    expect(result.current.user).toBeUndefined();
  });
});
