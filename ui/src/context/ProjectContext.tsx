import { createContext, ReactNode, useCallback, useState } from 'react';
import { Project } from '../model/project';

type ProjectcontextType = {
  projects: Project[];
  loading: boolean;
  addProject: (newProject: Project) => void;
  deleteProject: (id: string) => void;
  updateProject: (id: string, updatedProject: Partial<Project>) => void;
};

const ProjectContext = createContext<ProjectcontextType>({
  projects: [],
  loading: false,
  addProject: () => {},
  deleteProject: (id: string) => {},
  updateProject: (id: string, updatedProject: Partial<Project>) => {}
});

interface Props {
  children: ReactNode;
}

export function ProjectProvider({ children }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const addProject = useCallback(
    (newProject: Project) => {
      setProjects(prev => [...prev, newProject]);
    },
    []
  );

  const deleteProject = useCallback(
    (id: string) => {
      setProjects(prev => prev.filter(p => p._id !== id));
    },
    []
  );

  const updateProject = useCallback(
    (id: string, updatedProject: Partial<Project>) => {
      setProjects(prev => prev.map(p => p._id === id ? { ...p, ...updatedProject } : p));
    },
    []
  );

  return (
    <ProjectContext.Provider value={{ projects, loading, addProject, deleteProject, updateProject }}>
      {children}
    </ProjectContext.Provider>
  );
}

export default ProjectContext;
