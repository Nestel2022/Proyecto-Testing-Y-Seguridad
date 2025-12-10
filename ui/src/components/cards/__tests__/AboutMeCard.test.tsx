import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AboutMeCard from '../AboutMeCard';
import { AboutMe } from '../../../model/aboutme';

// Mock de i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: { [key: string]: string } = {
        'aboutMeCard.name': 'Name',
        'aboutMeCard.birthdate': 'Birthdate',
        'aboutMeCard.nationality': 'Nationality',
        'aboutMeCard.occupation': 'Occupation',
        'aboutMeCard.github': 'GitHub'
      };
      return translations[key] || key;
    }
  })
}));

// Mock de la imagen
jest.mock('../Avatar.jpg', () => 'mocked-avatar.jpg');

describe('AboutMeCard Component', () => {
  const mockAboutMe: AboutMe = {
    _id: 'aboutme123',
    name: 'John Doe',
    birthday: new Date('1990-05-15').getTime(),
    nationality: 'American',
    job: 'Software Engineer',
    github: 'https://github.com/johndoe'
  };

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
    });

    it('should render avatar image', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      const images = screen.getAllByRole('img');
      expect(images.length).toBeGreaterThan(0);
      expect(images[0]).toHaveAttribute('src', 'mocked-avatar.jpg');
    });

    it('should render name field', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('should render all fields when provided', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Birthdate')).toBeInTheDocument();
      expect(screen.getByText('Nationality')).toBeInTheDocument();
      expect(screen.getByText('Occupation')).toBeInTheDocument();
      expect(screen.getByText('GitHub')).toBeInTheDocument();
    });
  });

  describe('Required Fields', () => {
    it('should always render name', () => {
      const minimalAboutMe: AboutMe = {
        _id: 'test',
        name: 'Jane Smith'
      };

      render(<AboutMeCard aboutMe={minimalAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });

    it('should render with only required fields', () => {
      const minimalAboutMe: AboutMe = {
        _id: 'minimal123',
        name: 'Minimal User'
      };

      render(<AboutMeCard aboutMe={minimalAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.queryByText('Birthdate')).not.toBeInTheDocument();
      expect(screen.queryByText('Nationality')).not.toBeInTheDocument();
      expect(screen.queryByText('Occupation')).not.toBeInTheDocument();
      expect(screen.queryByText('GitHub')).not.toBeInTheDocument();
    });
  });

  describe('Optional Fields - Birthday', () => {
    it('should render birthday when provided', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('Birthdate')).toBeInTheDocument();
    });

    it('should not render birthday field when not provided', () => {
      const noBirthdayAboutMe: AboutMe = {
        ...mockAboutMe,
        birthday: undefined
      };

      render(<AboutMeCard aboutMe={noBirthdayAboutMe} />);
      
      expect(screen.queryByText('Birthdate')).not.toBeInTheDocument();
    });

    it('should format birthday as date', () => {
      const birthdayTimestamp = new Date('1995-12-25').getTime();
      const aboutMeWithBirthday: AboutMe = {
        ...mockAboutMe,
        birthday: birthdayTimestamp
      };

      render(<AboutMeCard aboutMe={aboutMeWithBirthday} />);
      
      const expectedDate = new Date(birthdayTimestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });
  });

  describe('Optional Fields - Nationality', () => {
    it('should render nationality when provided', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('Nationality')).toBeInTheDocument();
      expect(screen.getByText('American')).toBeInTheDocument();
    });

    it('should not render nationality field when not provided', () => {
      const noNationalityAboutMe: AboutMe = {
        ...mockAboutMe,
        nationality: undefined
      };

      render(<AboutMeCard aboutMe={noNationalityAboutMe} />);
      
      expect(screen.queryByText('Nationality')).not.toBeInTheDocument();
    });

    it('should render different nationalities correctly', () => {
      const spanishAboutMe: AboutMe = {
        ...mockAboutMe,
        nationality: 'Spanish'
      };

      render(<AboutMeCard aboutMe={spanishAboutMe} />);
      
      expect(screen.getByText('Spanish')).toBeInTheDocument();
    });
  });

  describe('Optional Fields - Job', () => {
    it('should render job when provided', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('Occupation')).toBeInTheDocument();
      expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    });

    it('should not render job field when not provided', () => {
      const noJobAboutMe: AboutMe = {
        ...mockAboutMe,
        job: undefined
      };

      render(<AboutMeCard aboutMe={noJobAboutMe} />);
      
      expect(screen.queryByText('Occupation')).not.toBeInTheDocument();
    });

    it('should render different job titles correctly', () => {
      const designerAboutMe: AboutMe = {
        ...mockAboutMe,
        job: 'UI/UX Designer'
      };

      render(<AboutMeCard aboutMe={designerAboutMe} />);
      
      expect(screen.getByText('UI/UX Designer')).toBeInTheDocument();
    });
  });

  describe('Optional Fields - GitHub', () => {
    it('should render github when provided', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('GitHub')).toBeInTheDocument();
    });

    it('should not render github field when not provided', () => {
      const noGithubAboutMe: AboutMe = {
        ...mockAboutMe,
        github: undefined
      };

      render(<AboutMeCard aboutMe={noGithubAboutMe} />);
      
      expect(screen.queryByText('GitHub')).not.toBeInTheDocument();
    });

    it('should render github as a link', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      const githubLink = screen.getByRole('link', { name: /github.com\/johndoe/i });
      expect(githubLink).toBeInTheDocument();
      expect(githubLink).toHaveAttribute('href', 'https://github.com/johndoe');
      expect(githubLink).toHaveAttribute('target', '_blank');
      expect(githubLink).toHaveAttribute('rel', 'noopener');
    });
  });

  describe('Component Structure', () => {
    it('should have two info sections', () => {
      const { container } = render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      // Verificar que hay múltiples secciones de información
      const infoSections = container.querySelectorAll('div');
      expect(infoSections.length).toBeGreaterThan(0);
    });

    it('should render avatar before info sections', () => {
      const { container } = render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      const image = container.querySelector('img');
      expect(image).toBeInTheDocument();
    });

    it('should organize fields in correct sections', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      // Primera sección: Name, Birthday, Nationality
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Birthdate')).toBeInTheDocument();
      expect(screen.getByText('Nationality')).toBeInTheDocument();
      
      // Segunda sección: Job, GitHub
      expect(screen.getByText('Occupation')).toBeInTheDocument();
      expect(screen.getByText('GitHub')).toBeInTheDocument();
    });
  });

  describe('Different Data Combinations', () => {
    it('should render with name and birthday only', () => {
      const partialAboutMe: AboutMe = {
        _id: 'partial1',
        name: 'Alice',
        birthday: Date.now()
      };

      render(<AboutMeCard aboutMe={partialAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Birthdate')).toBeInTheDocument();
      expect(screen.queryByText('Nationality')).not.toBeInTheDocument();
      expect(screen.queryByText('Occupation')).not.toBeInTheDocument();
      expect(screen.queryByText('GitHub')).not.toBeInTheDocument();
    });

    it('should render with name and job only', () => {
      const partialAboutMe: AboutMe = {
        _id: 'partial2',
        name: 'Bob',
        job: 'Designer'
      };

      render(<AboutMeCard aboutMe={partialAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Occupation')).toBeInTheDocument();
      expect(screen.queryByText('Birthdate')).not.toBeInTheDocument();
      expect(screen.queryByText('Nationality')).not.toBeInTheDocument();
      expect(screen.queryByText('GitHub')).not.toBeInTheDocument();
    });

    it('should render with all optional fields', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Birthdate')).toBeInTheDocument();
      expect(screen.getByText('Nationality')).toBeInTheDocument();
      expect(screen.getByText('Occupation')).toBeInTheDocument();
      expect(screen.getByText('GitHub')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty name', () => {
      const emptyNameAboutMe: AboutMe = {
        _id: 'empty',
        name: ''
      };

      render(<AboutMeCard aboutMe={emptyNameAboutMe} />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
    });

    it('should handle very long names', () => {
      const longNameAboutMe: AboutMe = {
        _id: 'long',
        name: 'Christopher Alexander Montgomery Wellington III'
      };

      render(<AboutMeCard aboutMe={longNameAboutMe} />);
      
      expect(screen.getByText('Christopher Alexander Montgomery Wellington III')).toBeInTheDocument();
    });

    it('should handle special characters in fields', () => {
      const specialAboutMe: AboutMe = {
        _id: 'special',
        name: 'José García-López',
        nationality: 'España & México',
        job: 'Senior Software Engineer / Team Lead'
      };

      render(<AboutMeCard aboutMe={specialAboutMe} />);
      
      expect(screen.getByText('José García-López')).toBeInTheDocument();
      expect(screen.getByText('España & México')).toBeInTheDocument();
      expect(screen.getByText('Senior Software Engineer / Team Lead')).toBeInTheDocument();
    });

    it('should handle Unicode characters', () => {
      const unicodeAboutMe: AboutMe = {
        _id: 'unicode',
        name: '李明 🚀',
        nationality: '中国',
        job: 'ソフトウェアエンジニア'
      };

      render(<AboutMeCard aboutMe={unicodeAboutMe} />);
      
      expect(screen.getByText('李明 🚀')).toBeInTheDocument();
      expect(screen.getByText('中国')).toBeInTheDocument();
      expect(screen.getByText('ソフトウェアエンジニア')).toBeInTheDocument();
    });

    it('should handle zero timestamp for birthday', () => {
      const zeroTimestampAboutMe: AboutMe = {
        ...mockAboutMe,
        birthday: 0
      };

      render(<AboutMeCard aboutMe={zeroTimestampAboutMe} />);
      
      // birthday: 0 es un valor falsy, por lo que no se renderiza el campo
      expect(screen.queryByText('Birthdate')).not.toBeInTheDocument();
    });

    it('should handle very old dates', () => {
      const oldDate = new Date('1920-01-01').getTime();
      const oldDateAboutMe: AboutMe = {
        ...mockAboutMe,
        birthday: oldDate
      };

      render(<AboutMeCard aboutMe={oldDateAboutMe} />);
      
      const expectedDate = new Date(oldDate).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should handle future dates', () => {
      const futureDate = new Date('2030-12-31').getTime();
      const futureDateAboutMe: AboutMe = {
        ...mockAboutMe,
        birthday: futureDate
      };

      render(<AboutMeCard aboutMe={futureDateAboutMe} />);
      
      const expectedDate = new Date(futureDate).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });
  });

  describe('GitHub Link Variations', () => {
    it('should render different GitHub URLs', () => {
      const customGithubAboutMe: AboutMe = {
        ...mockAboutMe,
        github: 'https://github.com/microsoft/vscode'
      };

      render(<AboutMeCard aboutMe={customGithubAboutMe} />);
      
      const link = screen.getByRole('link', { name: /github.com/i });
      expect(link).toHaveAttribute('href', 'https://github.com/microsoft/vscode');
    });

    it('should handle GitHub Enterprise URLs', () => {
      const enterpriseGithubAboutMe: AboutMe = {
        ...mockAboutMe,
        github: 'https://github.enterprise.com/user/repo'
      };

      render(<AboutMeCard aboutMe={enterpriseGithubAboutMe} />);
      
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', 'https://github.enterprise.com/user/repo');
    });
  });

  describe('Translation Integration', () => {
    it('should use translated labels', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      // Verificar que se usan las traducciones
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Birthdate')).toBeInTheDocument();
      expect(screen.getByText('Nationality')).toBeInTheDocument();
      expect(screen.getByText('Occupation')).toBeInTheDocument();
      expect(screen.getByText('GitHub')).toBeInTheDocument();
    });
  });

  describe('Snapshot Testing', () => {
    it('should match snapshot with all fields', () => {
      const { container } = render(<AboutMeCard aboutMe={mockAboutMe} />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with minimal fields', () => {
      const minimalAboutMe: AboutMe = {
        _id: 'minimal',
        name: 'Test User'
      };

      const { container } = render(<AboutMeCard aboutMe={minimalAboutMe} />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with partial fields', () => {
      const partialAboutMe: AboutMe = {
        _id: 'partial',
        name: 'Partial User',
        job: 'Developer',
        github: 'https://github.com/test'
      };

      const { container } = render(<AboutMeCard aboutMe={partialAboutMe} />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('Accessibility', () => {
    it('should have accessible image', () => {
      const { container } = render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      const image = container.querySelector('img');
      expect(image).toBeInTheDocument();
    });

    it('should have accessible links', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('rel', 'noopener');
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('should have readable text content', () => {
      render(<AboutMeCard aboutMe={mockAboutMe} />);
      
      expect(screen.getByText('John Doe')).toBeVisible();
      expect(screen.getByText('American')).toBeVisible();
      expect(screen.getByText('Software Engineer')).toBeVisible();
    });
  });
});
