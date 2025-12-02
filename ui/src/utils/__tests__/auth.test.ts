import {
  setAuthToken,
  removeAuthToken,
  isTokenActive,
  getAccessToken,
  getCurrentUser,  logout,
  setLogoutIfExpiredHandler,
  WrongCredentialsException
} from '../auth';
import { tokenKey } from '../../constants/config';

// Mock jwt_decode
jest.mock('jwt-decode');
import jwt_decode from 'jwt-decode';

const mockedJwtDecode = jwt_decode as jest.MockedFunction<typeof jwt_decode>;

describe('Auth Utilities', () => {
  // Clear localStorage before each test
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    jest.clearAllTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('setAuthToken', () => {
    it('should store token in localStorage with correct structure', () => {
      const mockToken = 'mock.jwt.token';
      const mockPayload = {
        _id: 'user123',
        email: 'test@example.com',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      mockedJwtDecode.mockReturnValue(mockPayload);

      setAuthToken(mockToken);

      const storedToken = localStorage.getItem(tokenKey);
      expect(storedToken).toBeTruthy();

      const parsedToken = JSON.parse(storedToken!);
      expect(parsedToken.accessToken).toBe(mockToken);
      expect(parsedToken.notBeforeTimestampInMillis).toBe(mockPayload.iat * 1000);
      expect(parsedToken.expirationTimestampInMillis).toBe(mockPayload.exp * 1000);
    });

    it('should decode token using jwt_decode', () => {
      const mockToken = 'mock.jwt.token';
      const mockPayload = {
        _id: 'user123',
        email: 'test@example.com',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      mockedJwtDecode.mockReturnValue(mockPayload);

      setAuthToken(mockToken);

      expect(mockedJwtDecode).toHaveBeenCalledWith(mockToken);
      expect(mockedJwtDecode).toHaveBeenCalledTimes(1);
    });

    it('should throw error when token is invalid', () => {
      const invalidToken = 'invalid.token';
      
      mockedJwtDecode.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      expect(() => setAuthToken(invalidToken)).toThrow('Invalid token');
    });

    it('should overwrite existing token', () => {
      const firstToken = 'first.token';
      const secondToken = 'second.token';
      const firstPayload = {
        _id: 'user1',
        email: 'first@example.com',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };
      const secondPayload = {
        _id: 'user2',
        email: 'second@example.com',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 7200
      };

      mockedJwtDecode.mockReturnValueOnce(firstPayload);
      setAuthToken(firstToken);

      mockedJwtDecode.mockReturnValueOnce(secondPayload);
      setAuthToken(secondToken);

      const storedToken = localStorage.getItem(tokenKey);
      const parsedToken = JSON.parse(storedToken!);
      expect(parsedToken.accessToken).toBe(secondToken);
      expect(parsedToken.expirationTimestampInMillis).toBe(secondPayload.exp * 1000);
    });
  });

  describe('removeAuthToken', () => {
    it('should remove token from localStorage', () => {
      localStorage.setItem(tokenKey, JSON.stringify({
        accessToken: 'test.token',
        notBeforeTimestampInMillis: Date.now(),
        expirationTimestampInMillis: Date.now() + 3600000
      }));

      removeAuthToken();

      expect(localStorage.getItem(tokenKey)).toBeNull();
    });

    it('should handle removal when no token exists', () => {
      expect(localStorage.getItem(tokenKey)).toBeNull();
      
      expect(() => removeAuthToken()).not.toThrow();
      
      expect(localStorage.getItem(tokenKey)).toBeNull();
    });

    it('should be idempotent (can be called multiple times)', () => {
      localStorage.setItem(tokenKey, JSON.stringify({
        accessToken: 'test.token',
        notBeforeTimestampInMillis: Date.now(),
        expirationTimestampInMillis: Date.now() + 3600000
      }));

      removeAuthToken();
      removeAuthToken();
      removeAuthToken();

      expect(localStorage.getItem(tokenKey)).toBeNull();
    });
  });

  describe('isTokenActive', () => {
    it('should return true for valid active token', () => {
      const now = Date.now();
      const token = {
        accessToken: 'valid.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      expect(isTokenActive()).toBe(true);
    });

    it('should return false when token is expired', () => {
      const now = Date.now();
      const expiredToken = {
        accessToken: 'expired.token',
        notBeforeTimestampInMillis: now - 7200000,
        expirationTimestampInMillis: now - 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(expiredToken));

      expect(isTokenActive()).toBe(false);
    });

    it('should return false when token is not yet valid (notBefore in future)', () => {
      const now = Date.now();
      const futureToken = {
        accessToken: 'future.token',
        notBeforeTimestampInMillis: now + 3600000,
        expirationTimestampInMillis: now + 7200000
      };

      localStorage.setItem(tokenKey, JSON.stringify(futureToken));

      expect(isTokenActive()).toBe(false);
    });

    it('should return false when no token exists', () => {
      expect(isTokenActive()).toBe(false);
    });

    it('should return false when token is null', () => {
      localStorage.setItem(tokenKey, 'null');

      expect(isTokenActive()).toBe(false);
    });

    it('should return false when token expires exactly at current time', () => {
      const now = Date.now();
      const token = {
        accessToken: 'expiring.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      expect(isTokenActive()).toBe(false);
    });

    it('should return true for token that is valid for 1ms', () => {
      jest.useFakeTimers();
      const now = Date.now();
      const token = {
        accessToken: 'almost.expired.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now + 1
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      expect(isTokenActive()).toBe(true);
      jest.useRealTimers();
    });

    it('should handle malformed token JSON', () => {
      localStorage.setItem(tokenKey, 'invalid-json');

      expect(() => isTokenActive()).toThrow();
    });
  });

  describe('getAccessToken', () => {
    it('should return access token when token exists', () => {
      const mockAccessToken = 'test.access.token';
      const token = {
        accessToken: mockAccessToken,
        notBeforeTimestampInMillis: Date.now(),
        expirationTimestampInMillis: Date.now() + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      expect(getAccessToken()).toBe(mockAccessToken);
    });

    it('should return empty string when no token exists', () => {
      expect(getAccessToken()).toBe('');
    });

    it('should return empty string when localStorage is cleared', () => {
      localStorage.setItem(tokenKey, JSON.stringify({
        accessToken: 'test.token',
        notBeforeTimestampInMillis: Date.now(),
        expirationTimestampInMillis: Date.now() + 3600000
      }));

      localStorage.clear();

      expect(getAccessToken()).toBe('');
    });

    it('should return correct token after token update', () => {
      const firstToken = 'first.token';
      const secondToken = 'second.token';

      localStorage.setItem(tokenKey, JSON.stringify({
        accessToken: firstToken,
        notBeforeTimestampInMillis: Date.now(),
        expirationTimestampInMillis: Date.now() + 3600000
      }));

      expect(getAccessToken()).toBe(firstToken);

      localStorage.setItem(tokenKey, JSON.stringify({
        accessToken: secondToken,
        notBeforeTimestampInMillis: Date.now(),
        expirationTimestampInMillis: Date.now() + 3600000
      }));

      expect(getAccessToken()).toBe(secondToken);
    });
  });

  describe('getCurrentUser', () => {
    it('should return user when token is active', () => {
      const now = Date.now();
      const mockPayload = {
        _id: 'user123',
        email: 'test@example.com',
        iat: Math.floor((now - 1000) / 1000),
        exp: Math.floor((now + 3600000) / 1000)
      };
      const token = {
        accessToken: 'valid.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));
      mockedJwtDecode.mockReturnValue(mockPayload);

      const user = getCurrentUser();

      expect(user).toBeDefined();
      expect(user?._id).toBe('user123');
      expect(user?.email).toBe('test@example.com');
      expect(user?.active).toBe(true);
    });

    it('should return undefined when no token exists', () => {
      const user = getCurrentUser();

      expect(user).toBeUndefined();
    });

    it('should return undefined and logout when token is expired', () => {
      const now = Date.now();
      const expiredToken = {
        accessToken: 'expired.token',
        notBeforeTimestampInMillis: now - 7200000,
        expirationTimestampInMillis: now - 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(expiredToken));

      const user = getCurrentUser();

      expect(user).toBeUndefined();
      expect(localStorage.getItem(tokenKey)).toBeNull();
    });

    it('should decode token to extract user information', () => {
      const now = Date.now();
      const mockPayload = {
        _id: 'user456',
        email: 'another@example.com',
        iat: Math.floor((now - 1000) / 1000),
        exp: Math.floor((now + 3600000) / 1000)
      };
      const token = {
        accessToken: 'valid.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));
      mockedJwtDecode.mockReturnValue(mockPayload);

      getCurrentUser();

      expect(mockedJwtDecode).toHaveBeenCalledWith('valid.token');
    });

    it('should handle token with edge case expiration (just expired)', () => {
      const now = Date.now();
      const justExpiredToken = {
        accessToken: 'just.expired.token',
        notBeforeTimestampInMillis: now - 3600000,
        expirationTimestampInMillis: now - 1
      };

      localStorage.setItem(tokenKey, JSON.stringify(justExpiredToken));

      const user = getCurrentUser();

      expect(user).toBeUndefined();
      expect(localStorage.getItem(tokenKey)).toBeNull();
    });

    it('should return user with all required fields', () => {
      const now = Date.now();
      const mockPayload = {
        _id: 'testuser',
        email: 'user@test.com',
        iat: Math.floor((now - 1000) / 1000),
        exp: Math.floor((now + 3600000) / 1000)
      };
      const token = {
        accessToken: 'valid.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));
      mockedJwtDecode.mockReturnValue(mockPayload);

      const user = getCurrentUser();

      expect(user).toHaveProperty('_id');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('active');
      expect(typeof user?._id).toBe('string');
      expect(typeof user?.email).toBe('string');
      expect(typeof user?.active).toBe('boolean');
    });
  });

  describe('logout', () => {
    it('should remove auth token', () => {
      localStorage.setItem(tokenKey, JSON.stringify({
        accessToken: 'test.token',
        notBeforeTimestampInMillis: Date.now(),
        expirationTimestampInMillis: Date.now() + 3600000
      }));

      logout();

      expect(localStorage.getItem(tokenKey)).toBeNull();
    });

    it('should clear timeout handler', () => {
      jest.useFakeTimers();
      const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout');

      const now = Date.now();
      const mockPayload = {
        _id: 'user123',
        email: 'test@example.com',
        iat: Math.floor((now - 1000) / 1000),
        exp: Math.floor((now + 3600000) / 1000)
      };
      const token = {
        accessToken: 'valid.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));
      mockedJwtDecode.mockReturnValue(mockPayload);

      const mockSetUser = jest.fn();
      setLogoutIfExpiredHandler(mockSetUser);

      logout();

      expect(clearTimeoutSpy).toHaveBeenCalled();
      clearTimeoutSpy.mockRestore();
    });
  });

  describe('setLogoutIfExpiredHandler', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should set timeout to logout when token is active', () => {
      const now = Date.now();
      const expirationTime = now + 3600000;
      const mockPayload = {
        _id: 'user123',
        email: 'test@example.com',
        iat: Math.floor((now - 1000) / 1000),
        exp: Math.floor(expirationTime / 1000)
      };
      const token = {
        accessToken: 'valid.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: expirationTime
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));
      mockedJwtDecode.mockReturnValue(mockPayload);

      const mockSetUser = jest.fn();
      setLogoutIfExpiredHandler(mockSetUser);

      expect(mockSetUser).not.toHaveBeenCalled();

      jest.advanceTimersByTime(3600000);

      expect(mockSetUser).toHaveBeenCalledWith(undefined);
    });

    it('should not set timeout when token is not active', () => {
      const now = Date.now();
      const expiredToken = {
        accessToken: 'expired.token',
        notBeforeTimestampInMillis: now - 7200000,
        expirationTimestampInMillis: now - 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(expiredToken));

      const mockSetUser = jest.fn();
      setLogoutIfExpiredHandler(mockSetUser);

      jest.advanceTimersByTime(10000000);

      expect(mockSetUser).not.toHaveBeenCalled();
    });

    it('should not set timeout when no token exists', () => {
      const mockSetUser = jest.fn();
      setLogoutIfExpiredHandler(mockSetUser);

      jest.advanceTimersByTime(10000000);

      expect(mockSetUser).not.toHaveBeenCalled();
    });

    it('should handle race condition where token is removed between isTokenActive and getToken', () => {
      // Simulate a race condition: token appears active but is removed before setTimeout
      const now = Date.now();
      const token = {
        accessToken: 'race.condition.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: now + 3600000
      };

      // Set token so isTokenActive returns true
      localStorage.setItem(tokenKey, JSON.stringify(token));
      
      // Mock getToken to return null after isTokenActive check passes
      const originalGetItem = Storage.prototype.getItem;
      let callCount = 0;
      Storage.prototype.getItem = jest.fn((key) => {
        callCount++;
        // First call (isTokenActive check) returns token
        if (callCount === 1) {
          return JSON.stringify(token);
        }
        // Second call (getToken in setLogoutIfExpiredHandler) returns null
        return null;
      });

      const mockSetUser = jest.fn();
      const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
      
      setLogoutIfExpiredHandler(mockSetUser);

      // setTimeout should not have been called since token was null
      expect(setTimeoutSpy).not.toHaveBeenCalled();

      Storage.prototype.getItem = originalGetItem;
      setTimeoutSpy.mockRestore();
    });

    it('should handle multiple setLogoutIfExpiredHandler calls', () => {
      const now = Date.now();
      const expirationTime = now + 1000;
      const token = {
        accessToken: 'valid.token',
        notBeforeTimestampInMillis: now - 1000,
        expirationTimestampInMillis: expirationTime
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      const mockSetUser1 = jest.fn();
      const mockSetUser2 = jest.fn();

      setLogoutIfExpiredHandler(mockSetUser1);
      setLogoutIfExpiredHandler(mockSetUser2);

      jest.advanceTimersByTime(1000);

      // Only the last handler should be called
      expect(mockSetUser2).toHaveBeenCalledWith(undefined);
    });
  });

  describe('WrongCredentialsException', () => {
    it('should be instance of Error', () => {
      const exception = new WrongCredentialsException('Invalid credentials');
      
      expect(exception).toBeInstanceOf(Error);
    });

    it('should have correct message', () => {
      const message = 'Invalid username or password';
      const exception = new WrongCredentialsException(message);
      
      expect(exception.message).toBe(message);
    });

    it('should be throwable', () => {
      expect(() => {
        throw new WrongCredentialsException('Test error');
      }).toThrow('Test error');
    });
  });

  describe('Edge Cases and Integration', () => {
    it('should handle localStorage quota exceeded error', () => {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = jest.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const mockToken = 'test.token';
      const mockPayload = {
        _id: 'user123',
        email: 'test@example.com',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      mockedJwtDecode.mockReturnValue(mockPayload);

      expect(() => setAuthToken(mockToken)).toThrow('QuotaExceededError');

      Storage.prototype.setItem = originalSetItem;
    });

    it('should handle complete auth flow: set, get, verify, remove', () => {
      const now = Date.now();
      const mockToken = 'complete.flow.token';
      const mockPayload = {
        _id: 'user789',
        email: 'flow@example.com',
        iat: Math.floor((now - 1000) / 1000),
        exp: Math.floor((now + 3600000) / 1000)
      };

      mockedJwtDecode.mockReturnValue(mockPayload);

      // Set token
      setAuthToken(mockToken);
      expect(getAccessToken()).toBe(mockToken);

      // Verify token is active
      expect(isTokenActive()).toBe(true);

      // Get current user
      const user = getCurrentUser();
      expect(user?._id).toBe('user789');
      expect(user?.email).toBe('flow@example.com');

      // Remove token
      removeAuthToken();
      expect(getAccessToken()).toBe('');
      expect(isTokenActive()).toBe(false);
      expect(getCurrentUser()).toBeUndefined();
    });

    it('should handle token exactly at notBefore timestamp', () => {
      const now = Date.now();
      const token = {
        accessToken: 'edge.token',
        notBeforeTimestampInMillis: now,
        expirationTimestampInMillis: now + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      expect(isTokenActive()).toBe(true);
    });

    it('should handle very large expiration timestamps', () => {
      const now = Date.now();
      const farFuture = now + 365 * 24 * 60 * 60 * 1000; // 1 year
      const token = {
        accessToken: 'long.lived.token',
        notBeforeTimestampInMillis: now,
        expirationTimestampInMillis: farFuture
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      expect(isTokenActive()).toBe(true);
    });

    it('should handle negative timestamps gracefully', () => {
      const token = {
        accessToken: 'negative.token',
        notBeforeTimestampInMillis: -1000,
        expirationTimestampInMillis: Date.now() + 3600000
      };

      localStorage.setItem(tokenKey, JSON.stringify(token));

      expect(isTokenActive()).toBe(true);
    });
  });
});
