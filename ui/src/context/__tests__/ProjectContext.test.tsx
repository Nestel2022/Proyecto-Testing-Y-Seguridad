import React, { ReactNode, useContext } from 'react';
import { renderHook, act } from '@testing-library/react';
import { ProjectProvider } from '../ProjectContext';
import ProjectContext from '../ProjectContext';
import { Project } from '../../model/project';

const wrapper = ({ children }: { children: ReactNode }) => (
  <ProjectProvider>{children}</ProjectProvider>
);

const useProjectContext = () => useContext(ProjectContext);

// Suite de pruebas para el contexto de proyectos
describe('ProjectContext', () => {
  // Datos de prueba para un proyecto
  const mockProject: Project = {
    _id: '1',
    title: 'Test Project',
    description: 'Test Description',
    version: '1.0.0',
    link: 'http://example.com',
    tag: 'test',
    timestamp: 1234567890
  };

  // Prueba el estado inicial del contexto
  it('should have initial state with empty projects and loading false', () => {
    const { result } = renderHook(() => useProjectContext(), { wrapper });

    expect(result.current.projects).toEqual([]);
    expect(result.current.loading).toBe(false);
  });

  // Prueba agregar un proyecto al estado
  it('should add a project', () => {
    const { result } = renderHook(() => useProjectContext(), { wrapper });

    act(() => {
      result.current.addProject(mockProject);
    });

    expect(result.current.projects).toHaveLength(1);
    expect(result.current.projects[0]).toEqual(mockProject);
  });

  // Prueba eliminar un proyecto existente
  it('should delete a project', () => {
    const { result } = renderHook(() => useProjectContext(), { wrapper });

    act(() => {
      result.current.addProject(mockProject);
    });

    expect(result.current.projects).toHaveLength(1);

    act(() => {
      result.current.deleteProject('1');
    });

    expect(result.current.projects).toHaveLength(0);
  });

  // Prueba actualizar un proyecto existente
  it('should update a project', () => {
    const { result } = renderHook(() => useProjectContext(), { wrapper });

    act(() => {
      result.current.addProject(mockProject);
    });

    const updatedData: Partial<Project> = { title: 'Updated Title' };

    act(() => {
      result.current.updateProject('1', updatedData);
    });

    expect(result.current.projects[0].title).toBe('Updated Title');
    expect(result.current.projects[0].description).toBe('Test Description'); // unchanged
  });

  // Prueba manejo de errores al intentar eliminar un proyecto inexistente
  it('should handle deleting a non-existent project without breaking', () => {
    const { result } = renderHook(() => useProjectContext(), { wrapper });

    act(() => {
      result.current.addProject(mockProject);
    });

    expect(result.current.projects).toHaveLength(1);

    act(() => {
      result.current.deleteProject('non-existent');
    });

    // Should not crash, and projects should remain the same
    expect(result.current.projects).toHaveLength(1);
  });
});