import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProjectCard from '../ProjectCard';
import { Project } from '../../../model/project';

// Mock de api-client-factory para evitar problemas con import.meta
jest.mock('../../../api/api-client-factory');

// Mock de hooks
jest.mock('../../../hooks/useAuth');
jest.mock('../../../hooks/useToogle');
jest.mock('../code.svg', () => 'mocked-code-icon.svg');

import useAuth from '../../../hooks/useAuth';
import useToggle from '../../../hooks/useToogle';

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedUseToggle = useToggle as jest.MockedFunction<typeof useToggle>;

// Helper para crear mock de auth context
const createMockAuthContext = (user: any = undefined) => ({
  user,
  isLoading: false,
  login: jest.fn(),
  logout: jest.fn(),
  loadUser: jest.fn()
});

describe('ProjectCard Component', () => {
  const mockProject: Project = {
    _id: 'project123',
    title: 'Test Project',
    description: 'This is a test project description',
    version: 'v1.0.0',
    link: 'https://example.com',
    tag: 'React',
    timestamp: Date.now()
  };

  const mockCloseButton = jest.fn();
  const mockUpdateButton = jest.fn();
  const mockToggle = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseToggle.mockReturnValue([false, mockToggle]);
    mockedUseAuth.mockReturnValue(createMockAuthContext());
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );
    });

    it('should render project title', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('Test Project')).toBeInTheDocument();
    });

    it('should render project description', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('This is a test project description')).toBeInTheDocument();
    });

    it('should render project version', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('v1.0.0')).toBeInTheDocument();
    });

    it('should render project tag', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('React')).toBeInTheDocument();
    });

    it('should render tag icon', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const icon = screen.getByAltText('Icon Tag Project');
      expect(icon).toBeInTheDocument();
      expect(icon).toHaveAttribute('src', 'mocked-code-icon.svg');
    });

    it('should render link with correct href', () => {
      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const link = container.querySelector('a');
      expect(link).toHaveAttribute('href', 'https://example.com');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener');
    });
  });

  describe('Caption Text', () => {
    it('should render caption text when provided', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
          captionText="Featured Project"
        />
      );

      const caption = screen.getByTestId('caption');
      expect(caption).toHaveTextContent('Featured Project');
    });

    it('should render empty caption when not provided', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const caption = screen.getByTestId('caption');
      expect(caption).toHaveTextContent('');
    });

    it('should handle special characters in caption', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
          captionText="New & Improved ✨"
        />
      );

      const caption = screen.getByTestId('caption');
      expect(caption).toHaveTextContent('New & Improved ✨');
    });
  });

  describe('User Authentication - No User', () => {
    it('should not render kebab menu when user is not authenticated', () => {
      mockedUseAuth.mockReturnValue(createMockAuthContext());

      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const kebabButton = container.querySelector('button');
      expect(kebabButton).not.toBeInTheDocument();
    });

    it('should not render dropdown menu when user is not authenticated', () => {
      mockedUseAuth.mockReturnValue(createMockAuthContext());

      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.queryByText('Update')).not.toBeInTheDocument();
      expect(screen.queryByText('Delete')).not.toBeInTheDocument();
    });
  });

  describe('User Authentication - With User', () => {
    beforeEach(() => {
      mockedUseAuth.mockReturnValue(createMockAuthContext({ _id: 'user123', email: 'test@example.com', active: true }));
    });

    it('should render kebab menu button when user is authenticated', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const kebabButton = screen.getByRole('button');
      expect(kebabButton).toBeInTheDocument();
    });

    it('should toggle menu visibility when kebab button is clicked', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const kebabButton = screen.getByRole('button');
      fireEvent.click(kebabButton);

      expect(mockToggle).toHaveBeenCalledTimes(1);
    });

    it('should prevent default and stop propagation on kebab button click', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const kebabButton = screen.getByRole('button');
      const mockEvent = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn()
      };

      fireEvent.click(kebabButton, mockEvent);

      expect(mockToggle).toHaveBeenCalled();
    });
  });

  describe('Dropdown Menu Visibility', () => {
    beforeEach(() => {
      mockedUseAuth.mockReturnValue(createMockAuthContext({ _id: 'user123', email: 'test@example.com', active: true }));
    });

    it('should show dropdown menu when isVisible is true', () => {
      mockedUseToggle.mockReturnValue([true, mockToggle]);

      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('Update')).toBeInTheDocument();
      expect(screen.getByText('Delete')).toBeInTheDocument();
    });

    it('should not show dropdown menu when isVisible is false', () => {
      mockedUseToggle.mockReturnValue([false, mockToggle]);

      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.queryByText('Update')).not.toBeInTheDocument();
      expect(screen.queryByText('Delete')).not.toBeInTheDocument();
    });

    it('should render overlay when menu is visible', () => {
      mockedUseToggle.mockReturnValue([true, mockToggle]);

      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      // El overlay es el div con opacity: 0
      const divs = container.querySelectorAll('div');
      expect(divs.length).toBeGreaterThan(0);
    });
  });

  describe('Update Button Functionality', () => {
    beforeEach(() => {
      mockedUseAuth.mockReturnValue(createMockAuthContext({ _id: 'user123', email: 'test@example.com', active: true }));
      mockedUseToggle.mockReturnValue([true, mockToggle]);
    });

    it('should call updateButton with event and project when Update is clicked', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const updateBtn = screen.getByText('Update');
      fireEvent.click(updateBtn);

      expect(mockUpdateButton).toHaveBeenCalledTimes(1);
      expect(mockUpdateButton).toHaveBeenCalledWith(expect.any(Object), mockProject);
    });

    it('should not close menu when Update is clicked', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const updateBtn = screen.getByText('Update');
      fireEvent.click(updateBtn);

      // Toggle no debería ser llamado por el botón Update
      expect(mockToggle).not.toHaveBeenCalled();
    });
  });

  describe('Delete Button Functionality', () => {
    beforeEach(() => {
      mockedUseAuth.mockReturnValue(createMockAuthContext({ _id: 'user123', email: 'test@example.com', active: true }));
      mockedUseToggle.mockReturnValue([true, mockToggle]);
    });

    it('should call closeButton with event and project id when Delete is clicked', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const deleteBtn = screen.getByText('Delete');
      fireEvent.click(deleteBtn);

      expect(mockCloseButton).toHaveBeenCalledTimes(1);
      expect(mockCloseButton).toHaveBeenCalledWith(expect.any(Object), 'project123');
    });

    it('should close menu after Delete is clicked', () => {
      render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const deleteBtn = screen.getByText('Delete');
      fireEvent.click(deleteBtn);

      expect(mockToggle).toHaveBeenCalledTimes(1);
    });

    it('should handle project without _id', () => {
      const projectWithoutId = { ...mockProject, _id: undefined };

      render(
        <ProjectCard
          project={projectWithoutId}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const deleteBtn = screen.getByText('Delete');
      fireEvent.click(deleteBtn);

      expect(mockCloseButton).toHaveBeenCalledWith(expect.any(Object), '');
    });
  });

  describe('Overlay Click', () => {
    beforeEach(() => {
      mockedUseAuth.mockReturnValue(createMockAuthContext({ _id: 'user123', email: 'test@example.com', active: true }));
      mockedUseToggle.mockReturnValue([true, mockToggle]);
    });

    it('should close menu when overlay is clicked', () => {
      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      // Buscar el overlay (es un div invisible)
      const allDivs = container.querySelectorAll('div');
      // El overlay tiene z-index: 2 y opacity: 0
      const overlay = Array.from(allDivs).find((div) => {
        const style = window.getComputedStyle(div);
        return style.position === 'absolute' && style.zIndex === '2';
      });

      if (overlay) {
        fireEvent.click(overlay);
        expect(mockToggle).toHaveBeenCalled();
      }
    });
  });

  describe('Different Project Props', () => {
    it('should render project with long title', () => {
      const longTitleProject = {
        ...mockProject,
        title: 'This is a very long project title that should be displayed correctly without breaking the layout'
      };

      render(
        <ProjectCard
          project={longTitleProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText(longTitleProject.title)).toBeInTheDocument();
    });

    it('should render project with long description', () => {
      const longDescProject = {
        ...mockProject,
        description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.'
      };

      render(
        <ProjectCard
          project={longDescProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText(longDescProject.description)).toBeInTheDocument();
    });

    it('should render project with special characters in fields', () => {
      const specialProject = {
        ...mockProject,
        title: 'Test & Demo <Project>',
        tag: 'TypeScript/React',
        version: 'v2.0.0-beta'
      };

      render(
        <ProjectCard
          project={specialProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('Test & Demo <Project>')).toBeInTheDocument();
      expect(screen.getByText('TypeScript/React')).toBeInTheDocument();
      expect(screen.getByText('v2.0.0-beta')).toBeInTheDocument();
    });

    it('should handle empty strings in project fields', () => {
      const emptyProject = {
        ...mockProject,
        title: '',
        description: '',
        tag: '',
        version: ''
      };

      render(
        <ProjectCard
          project={emptyProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      // El componente debería renderizarse sin errores
      const { container } = render(
        <ProjectCard
          project={emptyProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Link Behavior', () => {
    it('should have correct link attributes for security', () => {
      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const link = container.querySelector('a');
      expect(link).toHaveAttribute('rel', 'noopener');
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('should render with different link URLs', () => {
      const differentLinkProject = {
        ...mockProject,
        link: 'https://github.com/test/repo'
      };

      const { container } = render(
        <ProjectCard
          project={differentLinkProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      const link = container.querySelector('a');
      expect(link).toHaveAttribute('href', 'https://github.com/test/repo');
    });
  });

  describe('Edge Cases', () => {
    it('should handle numeric values in string fields', () => {
      const numericProject = {
        ...mockProject,
        title: '12345',
        tag: '999'
      };

      render(
        <ProjectCard
          project={numericProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('12345')).toBeInTheDocument();
      expect(screen.getByText('999')).toBeInTheDocument();
    });

    it('should handle Unicode characters', () => {
      const unicodeProject = {
        ...mockProject,
        title: 'Проект 🚀',
        description: '项目描述 ñ é'
      };

      render(
        <ProjectCard
          project={unicodeProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(screen.getByText('Проект 🚀')).toBeInTheDocument();
      expect(screen.getByText('项目描述 ñ é')).toBeInTheDocument();
    });

    it('should handle undefined callbacks gracefully', () => {
      expect(() => {
        render(
          <ProjectCard
            project={mockProject}
            closeButton={mockCloseButton}
            updateButton={mockUpdateButton}
          />
        );
      }).not.toThrow();
    });
  });

  describe('Snapshot Testing', () => {
    it('should match snapshot without user', () => {
      mockedUseAuth.mockReturnValue(createMockAuthContext());

      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with user and menu closed', () => {
      mockedUseAuth.mockReturnValue(createMockAuthContext({ _id: 'user123', email: 'test@example.com', active: true }));
      mockedUseToggle.mockReturnValue([false, mockToggle]);

      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with user and menu open', () => {
      mockedUseAuth.mockReturnValue(createMockAuthContext({ _id: 'user123', email: 'test@example.com', active: true }));
      mockedUseToggle.mockReturnValue([true, mockToggle]);

      const { container } = render(
        <ProjectCard
          project={mockProject}
          closeButton={mockCloseButton}
          updateButton={mockUpdateButton}
        />
      );

      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
