import HttpApiClient from '../http-api-client';
import {
  BadRequest,
  Unauthorized,
  Forbidden,
  NotFound,
  PreconditionFailed,
  UnprocessableEntity,
  PreconditionRequired,
  GenericError
} from '../api-client';
import { getAccessToken, removeAuthToken } from '../../utils/auth';
import { Project } from '../../model/project';
import { AboutMe } from '../../model/aboutme';

// Mock de auth utils
jest.mock('../../utils/auth');

const mockedGetAccessToken = getAccessToken as jest.MockedFunction<typeof getAccessToken>;
const mockedRemoveAuthToken = removeAuthToken as jest.MockedFunction<typeof removeAuthToken>;

// Mock de fetch global
global.fetch = jest.fn();
const mockedFetch = global.fetch as jest.MockedFunction<typeof fetch>;

// Mock de window.location.replace
delete (window as any).location;
window.location = { replace: jest.fn() } as any;

describe('HttpApiClient', () => {
  let client: HttpApiClient;
  const baseUrl = 'http://localhost:3000/api';

  beforeEach(() => {
    client = new HttpApiClient(baseUrl);
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue('mock-access-token');
  });

  describe('Constructor', () => {
    it('should create instance with baseUrl', () => {
      expect(client.baseUrl).toBe(baseUrl);
    });
  });

  describe('token', () => {
    it('should successfully login and return token', async () => {
      const mockTokenResponse = { token: 'new-token-123' };
      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTokenResponse
      } as Response);

      const result = await client.token('user@example.com', 'password123');
      expect(result).toEqual(mockTokenResponse);
    });

    it('should throw errors on bad status codes', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => 'Bad Request'
      } as Response);

      try {
        await client.token('user@example.com', 'password');
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequest);
      }
    });
  });

  describe('getAboutMe', () => {
    it('should fetch about me data successfully', async () => {
      const mockAboutMe: AboutMe = {
        _id: 'about123',
        name: 'John Doe',
        birthday: Date.now(),
        nationality: 'American',
        job: 'Developer',
        github: 'https://github.com/johndoe'
      };

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAboutMe
      } as Response);

      const result = await client.getAboutMe();
      expect(result).toEqual(mockAboutMe);
    });

    it('should handle errors and redirect on Unauthorized', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: async () => 'Unauthorized'
      } as Response);

      try {
        await client.getAboutMe();
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(Unauthorized);
        expect(mockedRemoveAuthToken).toHaveBeenCalled();
        expect(window.location.replace).toHaveBeenCalledWith('/');
      }
    });
  });

  describe('getProjects', () => {
    it('should fetch projects successfully', async () => {
      const mockProjects: Project[] = [
        {
          _id: 'proj1',
          title: 'Project 1',
          description: 'Description 1',
          version: 'v1.0.0',
          link: 'https://example.com',
          tag: 'React',
          timestamp: Date.now()
        }
      ];

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockProjects
      } as Response);

      const result = await client.getProjects();
      expect(result).toEqual(mockProjects);
    });

    it('should handle different error status codes', async () => {
      // Test NotFound 404
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: async () => 'Not Found'
      } as Response);

      try {
        await client.getProjects();
        fail('Should have thrown NotFound');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFound);
      }

      // Test GenericError 500
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: async () => 'Internal Server Error'
      } as Response);

      try {
        await client.getProjects();
        fail('Should have thrown GenericError');
      } catch (error) {
        expect(error).toBeInstanceOf(GenericError);
      }
    });
  });

  describe('getDashboardInfo', () => {
    it('should fetch dashboard info with aboutMe and projects', async () => {
      const mockAboutMe: AboutMe = {
        _id: 'about123',
        name: 'John',
        birthday: Date.now(),
        nationality: 'US',
        job: 'Dev',
        github: 'https://github.com/john'
      };
      const mockProjects: Project[] = [];

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAboutMe
      } as Response);

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockProjects
      } as Response);

      const result = await client.getDashboardInfo();
      expect(result.aboutMe).toEqual(mockAboutMe);
      expect(result.projects).toEqual(mockProjects);
    });
  });

  describe('postProject', () => {
    const newProject: Project = {
      title: 'New Project',
      description: 'Test Description',
      version: 'v1.0.0',
      link: 'https://test.com',
      tag: 'React',
      timestamp: Date.now()
    };

    it('should create project successfully', async () => {
      const mockResponse = { message: 'Project created' };

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      } as Response);

      const result = await client.postProject(newProject);
      expect(result).toEqual(mockResponse);
    });

    it('should throw error when unauthorized', async () => {
      mockedGetAccessToken.mockReturnValue('');

      try {
        await client.postProject(newProject);
        fail('Should have thrown');
      } catch (error: any) {
        expect(error.message).toContain('Unauthorized');
      }
    });

    it('should handle validation errors', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 422,
        json: async () => ({ detail: 'Invalid project data' }),
        text: async () => JSON.stringify({ detail: 'Invalid project data' })
      } as Response);

      try {
        await client.postProject(newProject);
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(UnprocessableEntity);
      }
    });
  });

  describe('updateProject', () => {
    const existingProject: Project = {
      _id: 'proj123',
      title: 'Existing Project',
      description: 'Description',
      version: 'v1.0.0',
      link: 'https://example.com',
      tag: 'Vue',
      timestamp: Date.now()
    };

    it('should update project successfully', async () => {
      const mockResponse = { message: 'Project updated' };

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      } as Response);

      const result = await client.updateProject(existingProject);
      expect(result).toEqual(mockResponse);
    });

    it('should handle update errors', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 412,
        text: async () => 'Precondition Failed'
      } as Response);

      try {
        await client.updateProject(existingProject);
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(PreconditionFailed);
      }
    });
  });

  describe('createOrUpdateProject', () => {
    it('should call postProject when _id is undefined', async () => {
      const newProject: Project = {
        title: 'Project',
        description: 'Desc',
        version: 'v1.0.0',
        link: 'https://test.com',
        tag: 'Test',
        timestamp: Date.now()
      };

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Created' })
      } as Response);

      const result = await client.createOrUpdateProject(newProject);
      expect(result.message).toBe('Created');
    });

    it('should call updateProject when _id is defined', async () => {
      const existingProject: Project = {
        _id: 'proj123',
        title: 'Project',
        description: 'Desc',
        version: 'v1.0.0',
        link: 'https://test.com',
        tag: 'Test',
        timestamp: Date.now()
      };

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Updated' })
      } as Response);

      const result = await client.createOrUpdateProject(existingProject);
      expect(result.message).toBe('Updated');
    });
  });

  describe('deleteProject', () => {
    const projectId = 'proj123';

    it('should delete project successfully', async () => {
      const mockResponse = { message: 'Deleted' };

      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      } as Response);

      const result = await client.deleteProject(projectId);
      expect(result).toEqual(mockResponse);
    });

    it('should handle delete errors', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        text: async () => 'Forbidden'
      } as Response);

      try {
        await client.deleteProject(projectId);
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(Forbidden);
      }
    });
  });

  describe('Error Handling - createApiError', () => {
    it('should create PreconditionRequired for 428 status', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 428,
        text: async () => 'Precondition Required'
      } as Response);

      try {
        await client.getProjects();
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(PreconditionRequired);
      }
    });

    it('should create UnprocessableEntity for 415 status', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 415,
        json: async () => ({ detail: 'Unsupported media type' }),
        text: async () => JSON.stringify({ detail: 'Unsupported media type' })
      } as Response);

      try {
        await client.getProjects();
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(UnprocessableEntity);
      }
    });

    it('should handle json parse errors in UnprocessableEntity', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 422,
        json: async () => {
          throw new Error('Invalid JSON');
        },
        text: async () => 'Invalid JSON'
      } as Response);

      try {
        await client.getProjects();
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(UnprocessableEntity);
      }
    });

    it('should create GenericError for unknown status codes', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 503,
        text: async () => 'Service Unavailable'
      } as Response);

      try {
        await client.getProjects();
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(GenericError);
      }
    });
  });

  describe('Integration', () => {
    it('should perform CRUD operations', async () => {
      mockedGetAccessToken.mockReturnValue('integration-token');

      // Create
      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Created' })
      } as Response);

      const newProject: Project = {
        title: 'Integration Project',
        description: 'Test',
        version: 'v1.0.0',
        link: 'https://test.com',
        tag: 'Test',
        timestamp: Date.now()
      };

      const created = await client.createOrUpdateProject(newProject);
      expect(created.message).toBe('Created');

      // Update
      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Updated' })
      } as Response);

      const existingProject = { ...newProject, _id: 'proj123' };
      const updated = await client.createOrUpdateProject(existingProject);
      expect(updated.message).toBe('Updated');

      // Delete
      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Deleted' })
      } as Response);

      const deleted = await client.deleteProject('proj123');
      expect(deleted.message).toBe('Deleted');
    });
  });
});
