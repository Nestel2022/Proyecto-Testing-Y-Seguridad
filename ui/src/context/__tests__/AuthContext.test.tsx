import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider } from '../AuthContext';
import AuthContext from '../AuthContext';
import * as auth from '../../utils/auth';
import createApiClient from '../../api/api-client-factory';
import { User } from '../../model/user';

// Mock dependencies
jest.mock('../../utils/auth');
jest.mock('../../api/api-client-factory');

const mockedAuth = auth as jest.Mocked<typeof auth>;
const mockedCreateApiClient = createApiClient as jest.MockedFunction<typeof createApiClient>;

describe('AuthContext', () => {
  const mockUser: User = {
    _id: 'user123',
    email: 'test@example.com',
    active: true
  };

  let mockApiClient: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mocks
    mockApiClient = {
      token: jest.fn()
    };
    mockedCreateApiClient.mockReturnValue(mockApiClient);
    mockedAuth.getCurrentUser.mockReturnValue(undefined);
    mockedAuth.isTokenActive.mockReturnValue(false);
    mockedAuth.setAuthToken.mockImplementation(() => {});
    mockedAuth.logout.mockImplementation(() => {});
    mockedAuth.setLogoutIfExpiredHandler.mockImplementation(() => {});
  });

  describe('Default Context Values', () => {
    it('should have default values accessible', () => {
      // This test verifies the default context values exist
      // In practice, these defaults are never called because useAuth throws if used without Provider
      expect(AuthContext).toBeDefined();
    });

    it('should initialize with undefined user by default', () => {
      // Use context without provider - gets default values
      const { result } = renderHook(() => React.useContext(AuthContext));
      expect(result.current.user).toBeUndefined();
    });

    it('should initialize with isLoading false by default', () => {
      const { result } = renderHook(() => React.useContext(AuthContext));
      expect(result.current.isLoading).toBe(false);
    });

    it('should have default login function that returns promise', async () => {
      const { result } = renderHook(() => React.useContext(AuthContext));
      const loginResult = result.current.login('test', 'test');
      expect(loginResult).toBeInstanceOf(Promise);
      await expect(loginResult).resolves.toBeUndefined();
    });

    it('should have default logout function that returns promise', async () => {
      const { result } = renderHook(() => React.useContext(AuthContext));
      const logoutResult = result.current.logout();
      expect(logoutResult).toBeInstanceOf(Promise);
      await expect(logoutResult).resolves.toBeUndefined();
    });

    it('should have default loadUser function', () => {
      const { result } = renderHook(() => React.useContext(AuthContext));
      expect(() => result.current.loadUser()).not.toThrow();
    });
  });

  describe('Initial State', () => {
    it('should initialize with undefined user when token is not active', () => {
      mockedAuth.isTokenActive.mockReturnValue(false);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(result.current.user).toBeUndefined();
      expect(result.current.isLoading).toBe(false);
    });

    it('should initialize with current user when token is active', () => {
      mockedAuth.isTokenActive.mockReturnValue(true);
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(result.current.user).toEqual(mockUser);
    });

    it('should call setLogoutIfExpiredHandler when token is active', () => {
      mockedAuth.isTokenActive.mockReturnValue(true);
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(mockedAuth.setLogoutIfExpiredHandler).toHaveBeenCalled();
    });

    it('should call logout service when token is not active', () => {
      mockedAuth.isTokenActive.mockReturnValue(false);

      renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(mockedAuth.logout).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const mockToken = 'mock-token-123';
      mockApiClient.token.mockResolvedValue({ token: mockToken });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.login('testuser', 'password123');
      });

      expect(mockApiClient.token).toHaveBeenCalledWith('testuser', 'password123');
      expect(mockedAuth.setAuthToken).toHaveBeenCalledWith(mockToken);
      expect(mockedAuth.setLogoutIfExpiredHandler).toHaveBeenCalled();
      expect(mockedAuth.getCurrentUser).toHaveBeenCalled();
    });

    it('should set isLoading to true during login', async () => {
      let resolveLogin: any;
      const loginPromise = new Promise((resolve) => {
        resolveLogin = resolve;
      });
      mockApiClient.token.mockReturnValue(loginPromise);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      act(() => {
        result.current.login('testuser', 'password123');
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });

      act(() => {
        resolveLogin({ token: 'mock-token' });
      });
    });

    it('should set isLoading to false after successful login', async () => {
      mockApiClient.token.mockResolvedValue({ token: 'mock-token' });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.login('testuser', 'password123');
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('should throw error on login failure', async () => {
      mockApiClient.token.mockRejectedValue(new Error('Invalid credentials'));

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await expect(result.current.login('testuser', 'wrongpassword')).rejects.toThrow();
      });
    });

    it('should set isLoading to false after login failure', async () => {
      mockApiClient.token.mockRejectedValue(new Error('Invalid credentials'));

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        try {
          await result.current.login('testuser', 'wrongpassword');
        } catch (error) {
          // Expected error
        }
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('should update user state after successful login', async () => {
      mockApiClient.token.mockResolvedValue({ token: 'mock-token' });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.login('testuser', 'password123');
      });

      expect(result.current.user).toEqual(mockUser);
    });

    it('should handle empty credentials', async () => {
      mockApiClient.token.mockRejectedValue(new Error('Empty credentials'));

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await expect(result.current.login('', '')).rejects.toThrow();
      });
    });
  });

  describe('logout', () => {
    it('should successfully logout', async () => {
      mockedAuth.isTokenActive.mockReturnValue(true);
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.logout();
      });

      expect(mockedAuth.logout).toHaveBeenCalled();
      expect(result.current.user).toBeUndefined();
    });

    it('should clear user state on logout', async () => {
      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.user).toBeUndefined();
    });

    it('should call logout service', async () => {
      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.logout();
      });

      expect(mockedAuth.logout).toHaveBeenCalledTimes(2); // Once on init (inactive token), once on logout
    });
  });

  describe('loadUser', () => {
    it('should load current user', () => {
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      act(() => {
        result.current.loadUser();
      });

      expect(mockedAuth.getCurrentUser).toHaveBeenCalled();
      expect(result.current.user).toEqual(mockUser);
    });

    it('should set user to undefined when no current user', () => {
      mockedAuth.getCurrentUser.mockReturnValue(undefined);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      act(() => {
        result.current.loadUser();
      });

      expect(result.current.user).toBeUndefined();
    });

    it('should update user state with new user data', () => {
      const newUser: User = {
        _id: 'user456',
        email: 'newuser@example.com',
        active: true
      };

      mockedAuth.isTokenActive.mockReturnValue(true);
      mockedAuth.getCurrentUser
        .mockReturnValueOnce(mockUser) // initial state in useState
        .mockReturnValueOnce(mockUser) // useEffect loadUser
        .mockReturnValueOnce(newUser); // manual loadUser call

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(result.current.user).toEqual(mockUser);

      act(() => {
        result.current.loadUser();
      });

      expect(result.current.user).toEqual(newUser);
    });
  });

  describe('Context Provider', () => {
    it('should provide user value', () => {
      mockedAuth.isTokenActive.mockReturnValue(true);
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(result.current.user).toEqual(mockUser);
    });

    it('should provide isLoading value', () => {
      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('should provide login function', () => {
      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(typeof result.current.login).toBe('function');
    });

    it('should provide logout function', () => {
      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(typeof result.current.logout).toBe('function');
    });

    it('should provide loadUser function', () => {
      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      expect(typeof result.current.loadUser).toBe('function');
    });
  });

  describe('Integration scenarios', () => {
    it('should handle full login-logout cycle', async () => {
      mockApiClient.token.mockResolvedValue({ token: 'mock-token' });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      // Login
      await act(async () => {
        await result.current.login('testuser', 'password123');
      });

      expect(result.current.user).toEqual(mockUser);

      // Logout
      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.user).toBeUndefined();
    });

    it('should handle multiple login attempts', async () => {
      mockApiClient.token.mockResolvedValue({ token: 'mock-token' });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.login('user1', 'pass1');
      });

      expect(mockApiClient.token).toHaveBeenCalledTimes(1);

      await act(async () => {
        await result.current.login('user2', 'pass2');
      });

      expect(mockApiClient.token).toHaveBeenCalledTimes(2);
    });

    it('should call loadUser within login function', async () => {
      mockApiClient.token.mockResolvedValue({ token: 'mock-token' });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      const initialCalls = mockedAuth.getCurrentUser.mock.calls.length;

      await act(async () => {
        await result.current.login('testuser', 'password123');
      });

      // getCurrentUser should be called at least once more during login (via loadUser)
      expect(mockedAuth.getCurrentUser.mock.calls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('Error handling', () => {
    it('should handle API errors gracefully', async () => {
      mockApiClient.token.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await expect(result.current.login('testuser', 'password123')).rejects.toThrow();
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('should handle token errors', async () => {
      mockApiClient.token.mockRejectedValue(new Error('Token error'));

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        try {
          await result.current.login('testuser', 'password123');
        } catch (error) {
          expect(error).toBeDefined();
        }
      });
    });

    it('should maintain state consistency after error', async () => {
      mockApiClient.token.mockRejectedValue(new Error('Server error'));

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      const initialUser = result.current.user;

      await act(async () => {
        try {
          await result.current.login('testuser', 'password123');
        } catch (error) {
          // Expected error
        }
      });

      expect(result.current.user).toBe(initialUser);
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('Edge cases', () => {
    it('should handle undefined token response', async () => {
      mockApiClient.token.mockResolvedValue({ token: undefined as any });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.login('testuser', 'password123');
      });

      expect(mockedAuth.setAuthToken).toHaveBeenCalledWith(undefined);
    });

    it('should handle null user from getCurrentUser', () => {
      mockedAuth.getCurrentUser.mockReturnValue(null as any);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      act(() => {
        result.current.loadUser();
      });

      expect(result.current.user).toBeNull();
    });

    it('should handle rapid login/logout sequences', async () => {
      mockApiClient.token.mockResolvedValue({ token: 'mock-token' });
      mockedAuth.getCurrentUser.mockReturnValue(mockUser);

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        await result.current.login('user', 'pass');
        await result.current.logout();
        await result.current.login('user', 'pass');
        await result.current.logout();
      });

      expect(result.current.user).toBeUndefined();
    });

    it('should handle concurrent login attempts', async () => {
      mockApiClient.token.mockImplementation(() => 
        new Promise((resolve) => setTimeout(() => resolve({ token: 'token' }), 100))
      );

      const { result } = renderHook(() => React.useContext(AuthContext), {
        wrapper: AuthProvider
      });

      await act(async () => {
        const promise1 = result.current.login('user1', 'pass1');
        const promise2 = result.current.login('user2', 'pass2');
        await Promise.all([promise1, promise2]);
      });

      expect(mockApiClient.token).toHaveBeenCalledTimes(2);
    });
  });
});
