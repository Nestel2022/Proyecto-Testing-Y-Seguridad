import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AboutMeCardRow from '../AboutMeCardRow';

describe('AboutMeCardRow Component', () => {
  describe('Rendering - Basic Props', () => {
    it('should render without crashing', () => {
      render(<AboutMeCardRow title="Test" value="Value" />);
    });

    it('should render title', () => {
      render(<AboutMeCardRow title="Name" value="John Doe" />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
    });

    it('should render string value', () => {
      render(<AboutMeCardRow title="Name" value="John Doe" />);
      
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('should render both title and value', () => {
      render(<AboutMeCardRow title="Email" value="test@example.com" />);
      
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });
  });

  describe('String Values', () => {
    it('should render simple string values', () => {
      render(<AboutMeCardRow title="Country" value="United States" />);
      
      expect(screen.getByText('United States')).toBeInTheDocument();
    });

    it('should render empty string', () => {
      render(<AboutMeCardRow title="Field" value="" />);
      
      expect(screen.getByText('Field')).toBeInTheDocument();
      // El valor vacío debería estar en el DOM
      const { container } = render(<AboutMeCardRow title="Field" value="" />);
      expect(container).toBeTruthy();
    });

    it('should render string with spaces', () => {
      render(<AboutMeCardRow title="Location" value="New York City" />);
      
      expect(screen.getByText('New York City')).toBeInTheDocument();
    });

    it('should render string with special characters', () => {
      render(<AboutMeCardRow title="Name" value="José García & López" />);
      
      expect(screen.getByText('José García & López')).toBeInTheDocument();
    });

    it('should render string with HTML entities', () => {
      render(<AboutMeCardRow title="Description" value="This & That <tag>" />);
      
      expect(screen.getByText('This & That <tag>')).toBeInTheDocument();
    });

    it('should render very long strings', () => {
      const longString = 'This is a very long string that contains a lot of text and should be handled properly by the component without breaking the layout or causing any issues';
      
      render(<AboutMeCardRow title="Description" value={longString} />);
      
      expect(screen.getByText(longString)).toBeInTheDocument();
    });

    it('should render Unicode characters', () => {
      render(<AboutMeCardRow title="Name" value="李明 🚀 Müller" />);
      
      expect(screen.getByText('李明 🚀 Müller')).toBeInTheDocument();
    });
  });

  describe('Numeric Values', () => {
    it('should format numeric timestamp as date', () => {
      const timestamp = new Date('2000-06-15').getTime();
      
      render(<AboutMeCardRow title="Date" value={timestamp} />);
      
      const expectedDate = new Date(timestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should handle zero timestamp', () => {
      render(<AboutMeCardRow title="Date" value={0} />);
      
      const expectedDate = new Date(0).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should handle negative timestamp', () => {
      const negativeTimestamp = -86400000; // One day before epoch
      
      render(<AboutMeCardRow title="Date" value={negativeTimestamp} />);
      
      const expectedDate = new Date(negativeTimestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should handle very old dates', () => {
      const oldTimestamp = new Date('1900-01-01').getTime();
      
      render(<AboutMeCardRow title="Date" value={oldTimestamp} />);
      
      const expectedDate = new Date(oldTimestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should handle future dates', () => {
      const futureTimestamp = new Date('2050-12-31').getTime();
      
      render(<AboutMeCardRow title="Date" value={futureTimestamp} />);
      
      const expectedDate = new Date(futureTimestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should handle current date', () => {
      const now = Date.now();
      
      render(<AboutMeCardRow title="Today" value={now} />);
      
      const expectedDate = new Date(now).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should format different timestamps correctly', () => {
      const timestamp1 = new Date('1995-03-20').getTime();
      const timestamp2 = new Date('2010-11-05').getTime();
      
      const { rerender } = render(<AboutMeCardRow title="Date" value={timestamp1} />);
      expect(screen.getByText(new Date(timestamp1).toLocaleDateString())).toBeInTheDocument();
      
      rerender(<AboutMeCardRow title="Date" value={timestamp2} />);
      expect(screen.getByText(new Date(timestamp2).toLocaleDateString())).toBeInTheDocument();
    });
  });

  describe('Link Behavior - isLink prop', () => {
    it('should render value as plain text when isLink is false', () => {
      render(<AboutMeCardRow title="Name" value="John Doe" isLink={false} />);
      
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('should render value as plain text when isLink is undefined', () => {
      render(<AboutMeCardRow title="Name" value="John Doe" />);
      
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('should render value as link when isLink is true', () => {
      render(<AboutMeCardRow title="GitHub" value="https://github.com/user" isLink={true} />);
      
      const link = screen.getByRole('link');
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', 'https://github.com/user');
    });

    it('should have correct link attributes for security', () => {
      render(<AboutMeCardRow title="Website" value="https://example.com" isLink={true} />);
      
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener');
    });

    it('should render link text with formatted value', () => {
      const timestamp = new Date('2024-01-15').getTime();
      
      render(<AboutMeCardRow title="Date Link" value={timestamp} isLink={true} />);
      
      const expectedDate = new Date(timestamp).toLocaleDateString();
      const link = screen.getByRole('link');
      expect(link).toHaveTextContent(expectedDate);
    });

    it('should handle link with numeric timestamp as href', () => {
      const timestamp = new Date('2023-05-20').getTime();
      
      render(<AboutMeCardRow title="Link" value={timestamp} isLink={true} />);
      
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', timestamp.toString());
    });

    it('should render different URLs correctly', () => {
      const urls = [
        'https://github.com/user',
        'https://linkedin.com/in/user',
        'https://twitter.com/user',
        'https://example.com/path/to/page'
      ];

      urls.forEach(url => {
        const { unmount } = render(<AboutMeCardRow title="Link" value={url} isLink={true} />);
        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('href', url);
        unmount();
      });
    });
  });

  describe('Title Variations', () => {
    it('should render different titles', () => {
      const titles = ['Name', 'Email', 'Phone', 'Address', 'Company'];
      
      titles.forEach(title => {
        const { unmount } = render(<AboutMeCardRow title={title} value="test" />);
        expect(screen.getByText(title)).toBeInTheDocument();
        unmount();
      });
    });

    it('should handle empty title', () => {
      render(<AboutMeCardRow title="" value="Value" />);
      
      expect(screen.getByText('Value')).toBeInTheDocument();
    });

    it('should handle long titles', () => {
      const longTitle = 'This is a very long title that should still be displayed correctly';
      
      render(<AboutMeCardRow title={longTitle} value="Value" />);
      
      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });

    it('should handle titles with special characters', () => {
      render(<AboutMeCardRow title="E-mail & Phone #" value="test" />);
      
      expect(screen.getByText('E-mail & Phone #')).toBeInTheDocument();
    });

    it('should handle Unicode in titles', () => {
      render(<AboutMeCardRow title="名前 (Name)" value="test" />);
      
      expect(screen.getByText('名前 (Name)')).toBeInTheDocument();
    });
  });

  describe('Component Structure', () => {
    it('should have correct DOM structure', () => {
      const { container } = render(<AboutMeCardRow title="Title" value="Value" />);
      
      expect(container.firstChild).toBeInstanceOf(HTMLDivElement);
    });

    it('should render title before value', () => {
      const { container } = render(<AboutMeCardRow title="Name" value="John" />);
      
      const text = container.textContent;
      const titleIndex = text?.indexOf('Name');
      const valueIndex = text?.indexOf('John');
      
      expect(titleIndex).toBeLessThan(valueIndex!);
    });

    it('should maintain structure with link', () => {
      const { container } = render(
        <AboutMeCardRow title="GitHub" value="https://github.com/test" isLink={true} />
      );
      
      expect(container.querySelector('a')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle numeric strings', () => {
      render(<AboutMeCardRow title="Number" value="12345" />);
      
      expect(screen.getByText('12345')).toBeInTheDocument();
    });

    it('should handle value with only whitespace', () => {
      render(<AboutMeCardRow title="Field" value="   " />);
      
      expect(screen.getByText('Field')).toBeInTheDocument();
    });

    it('should handle value with newlines', () => {
      render(<AboutMeCardRow title="Text" value="Line 1\nLine 2" />);
      
      // El valor se renderiza y el browser normaliza el whitespace
      const valueElement = screen.getByText(/Line 1.*Line 2/);
      expect(valueElement).toBeInTheDocument();
    });

    it('should handle value with tabs', () => {
      render(<AboutMeCardRow title="Text" value="Column1\tColumn2" />);
      
      // El valor se renderiza y el browser normaliza el whitespace
      const valueElement = screen.getByText(/Column1.*Column2/);
      expect(valueElement).toBeInTheDocument();
    });

    it('should handle very large timestamp', () => {
      const largeTimestamp = 9999999999999; // Far future
      
      render(<AboutMeCardRow title="Date" value={largeTimestamp} />);
      
      const expectedDate = new Date(largeTimestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });

    it('should handle NaN as timestamp gracefully', () => {
      const nanTimestamp = NaN;
      
      render(<AboutMeCardRow title="Date" value={nanTimestamp} />);
      
      // NaN se convierte en fecha inválida, toLocaleDateString retorna "Invalid Date"
      const expectedDate = new Date(nanTimestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });
  });

  describe('Props Updates', () => {
    it('should update when title changes', () => {
      const { rerender } = render(<AboutMeCardRow title="Old Title" value="Value" />);
      expect(screen.getByText('Old Title')).toBeInTheDocument();
      
      rerender(<AboutMeCardRow title="New Title" value="Value" />);
      expect(screen.getByText('New Title')).toBeInTheDocument();
      expect(screen.queryByText('Old Title')).not.toBeInTheDocument();
    });

    it('should update when value changes', () => {
      const { rerender } = render(<AboutMeCardRow title="Name" value="John" />);
      expect(screen.getByText('John')).toBeInTheDocument();
      
      rerender(<AboutMeCardRow title="Name" value="Jane" />);
      expect(screen.getByText('Jane')).toBeInTheDocument();
      expect(screen.queryByText('John')).not.toBeInTheDocument();
    });

    it('should update when isLink changes', () => {
      const { rerender } = render(
        <AboutMeCardRow title="Link" value="https://example.com" isLink={false} />
      );
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
      
      rerender(<AboutMeCardRow title="Link" value="https://example.com" isLink={true} />);
      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('should update from string to number value', () => {
      const timestamp = Date.now();
      
      const { rerender } = render(<AboutMeCardRow title="Field" value="Text Value" />);
      expect(screen.getByText('Text Value')).toBeInTheDocument();
      
      rerender(<AboutMeCardRow title="Field" value={timestamp} />);
      const expectedDate = new Date(timestamp).toLocaleDateString();
      expect(screen.getByText(expectedDate)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have readable text for title', () => {
      render(<AboutMeCardRow title="Email Address" value="test@example.com" />);
      
      expect(screen.getByText('Email Address')).toBeVisible();
    });

    it('should have readable text for value', () => {
      render(<AboutMeCardRow title="Name" value="John Doe" />);
      
      expect(screen.getByText('John Doe')).toBeVisible();
    });

    it('should have accessible link with proper attributes', () => {
      render(<AboutMeCardRow title="Website" value="https://example.com" isLink={true} />);
      
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('rel', 'noopener');
      expect(link).toHaveAttribute('target', '_blank');
    });
  });

  describe('Snapshot Testing', () => {
    it('should match snapshot with string value', () => {
      const { container } = render(<AboutMeCardRow title="Name" value="John Doe" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with numeric value', () => {
      const timestamp = new Date('2024-01-01').getTime();
      const { container } = render(<AboutMeCardRow title="Date" value={timestamp} />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with link', () => {
      const { container } = render(
        <AboutMeCardRow title="GitHub" value="https://github.com/user" isLink={true} />
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with empty value', () => {
      const { container } = render(<AboutMeCardRow title="Field" value="" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('Date Formatting Consistency', () => {
    it('should use consistent date formatting', () => {
      const timestamp1 = new Date('2020-01-15').getTime();
      const timestamp2 = new Date('2020-01-16').getTime();
      
      const { rerender } = render(<AboutMeCardRow title="Date" value={timestamp1} />);
      const date1 = screen.getByText(new Date(timestamp1).toLocaleDateString());
      expect(date1).toBeInTheDocument();
      
      rerender(<AboutMeCardRow title="Date" value={timestamp2} />);
      const date2 = screen.getByText(new Date(timestamp2).toLocaleDateString());
      expect(date2).toBeInTheDocument();
    });

    it('should format dates consistently for links', () => {
      const timestamp = new Date('2023-06-15').getTime();
      
      render(<AboutMeCardRow title="Date Link" value={timestamp} isLink={true} />);
      
      const expectedDate = new Date(timestamp).toLocaleDateString();
      const link = screen.getByRole('link');
      expect(link).toHaveTextContent(expectedDate);
    });
  });
});
