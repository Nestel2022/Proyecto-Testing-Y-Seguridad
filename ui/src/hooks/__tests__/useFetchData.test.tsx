import { renderHook, waitFor } from '@testing-library/react';
import useFetchData from '../useFetchData';

// Mock de la API o error genérico
class MockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MockError';
  }
}

// Suite de pruebas para el hook useFetchData
describe('useFetchData', () => {
  const initialData = { id: 0, name: 'Initial Data' };

  // Estado inicial: data tiene el valor inicial proporcionado, isLoading true, error null
  it('should have initial state with provided initial data, loading true, and no error', () => {
    const mockFetch = jest.fn();
    const { result } = renderHook(() => useFetchData(mockFetch, initialData));

    expect(result.current.data).toEqual(initialData);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  // Fetch exitoso: mockear función que retorna datos
  it('should set data and stop loading on successful fetch', async () => {
    const mockData = { id: 1, name: 'Test Data' };
    const mockFetch = jest.fn().mockResolvedValue(mockData);

    const { result } = renderHook(() => useFetchData(mockFetch, initialData));

    // Esperar a que termine el fetch
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  // Fetch con error: mockear función que lanza error
  it('should set error and stop loading on fetch error', async () => {
    const mockError = new MockError('Fetch failed');
    const mockFetch = jest.fn().mockRejectedValue(mockError);

    const { result } = renderHook(() => useFetchData(mockFetch, initialData));

    // Esperar a que termine el fetch
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(initialData); // mantiene valor inicial
    expect(result.current.error).toEqual(mockError);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  // Refetch: hacer fetch inicial, llamar reload
  it('should refetch data when reload is called', async () => {
    const mockData1 = { id: 1, name: 'First Data' };
    const mockData2 = { id: 2, name: 'Second Data' };
    const mockFetch = jest.fn().mockResolvedValueOnce(mockData1).mockResolvedValueOnce(mockData2);

    const { result } = renderHook(() => useFetchData(mockFetch, initialData));

    // Esperar primer fetch
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.data).toEqual(mockData1);

    // Llamar reload
    result.current.reload();

    // Esperar segundo fetch
    await waitFor(() => {
      expect(result.current.data).toEqual(mockData2);
    });

    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});