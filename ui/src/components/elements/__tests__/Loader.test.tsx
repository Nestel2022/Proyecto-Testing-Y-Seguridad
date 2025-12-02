import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Loader from '../Loader';

describe('Loader Component', () => {
  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(<Loader message="Loading..." />);
    });

    it('should render the loader message', () => {
      const message = 'Loading data...';
      render(<Loader message={message} />);
      
      const messageElement = screen.getByText(message);
      expect(messageElement).toBeInTheDocument();
    });

    it('should render the loader image', () => {
      const message = 'Loading...';
      render(<Loader message={message} />);
      
      const imageElement = screen.getByRole('img');
      expect(imageElement).toBeInTheDocument();
    });

    it('should render image with correct src attribute', () => {
      const message = 'Loading...';
      render(<Loader message={message} />);
      
      const imageElement = screen.getByRole('img');
      expect(imageElement).toHaveAttribute('src', 'test-file-stub');
    });

    it('should render image with alt text matching the message', () => {
      const message = 'Please wait...';
      render(<Loader message={message} />);
      
      const imageElement = screen.getByAltText(message);
      expect(imageElement).toBeInTheDocument();
    });
  });

  describe('Props behavior', () => {
    it('should display different messages based on props', () => {
      const { rerender } = render(<Loader message="Loading..." />);
      expect(screen.getByText('Loading...')).toBeInTheDocument();

      rerender(<Loader message="Processing..." />);
      expect(screen.getByText('Processing...')).toBeInTheDocument();
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });

    it('should handle empty message', () => {
      render(<Loader message="" />);
      
      // El componente debe renderizarse aunque el mensaje esté vacío
      // Cuando alt está vacío, la imagen tiene role="presentation"
      const imageElement = screen.getByAltText('');
      expect(imageElement).toBeInTheDocument();
      expect(imageElement).toHaveAttribute('alt', '');
    });

    it('should handle long messages', () => {
      const longMessage = 'This is a very long loading message that should still render correctly without breaking the layout or functionality of the loader component';
      render(<Loader message={longMessage} />);
      
      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });

    it('should handle messages with special characters', () => {
      const specialMessage = 'Loading... 50% <Complete> & "Processing"';
      render(<Loader message={specialMessage} />);
      
      expect(screen.getByText(specialMessage)).toBeInTheDocument();
    });

    it('should handle messages with HTML entities', () => {
      const htmlMessage = 'Loading data for user@example.com';
      render(<Loader message={htmlMessage} />);
      
      expect(screen.getByText(htmlMessage)).toBeInTheDocument();
    });

    it('should handle Unicode characters in message', () => {
      const unicodeMessage = 'Cargando datos... 🔄 ✓ español';
      render(<Loader message={unicodeMessage} />);
      
      expect(screen.getByText(unicodeMessage)).toBeInTheDocument();
    });
  });

  describe('DOM Structure', () => {
    it('should have a wrapper div', () => {
      const { container } = render(<Loader message="Loading..." />);
      
      // El primer div es el LoaderWrapper
      const wrapper = container.firstChild;
      expect(wrapper).toBeInstanceOf(HTMLDivElement);
    });

    it('should have a card div inside wrapper', () => {
      const { container } = render(<Loader message="Loading..." />);
      
      const wrapper = container.firstChild as HTMLElement;
      const card = wrapper.firstChild;
      expect(card).toBeInstanceOf(HTMLDivElement);
    });

    it('should contain image and message in correct order', () => {
      const { container } = render(<Loader message="Loading..." />);
      
      const wrapper = container.firstChild as HTMLElement;
      const card = wrapper.firstChild as HTMLElement;
      const children = Array.from(card.children);
      
      expect(children).toHaveLength(2);
      expect(children[0].tagName).toBe('IMG');
      expect(children[1].textContent).toBe('Loading...');
    });

    it('should have proper nesting structure', () => {
      const { container } = render(<Loader message="Test" />);
      
      // Estructura: Wrapper > Card > (Image + Message)
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.children).toHaveLength(1); // Card
      
      const card = wrapper.firstChild as HTMLElement;
      expect(card.children).toHaveLength(2); // Image y Message
    });

    it('should render only one image element', () => {
      render(<Loader message="Loading..." />);
      
      const images = screen.getAllByRole('img');
      expect(images).toHaveLength(1);
    });

    it('should render message in a text element', () => {
      const message = 'Test Message';
      const { container } = render(<Loader message={message} />);
      
      const messageElement = screen.getByText(message);
      expect(messageElement.textContent).toBe(message);
    });
  });

  describe('Accessibility', () => {
    it('should have accessible image with alt text', () => {
      const message = 'Loading content';
      render(<Loader message={message} />);
      
      const image = screen.getByAltText(message);
      expect(image).toBeInTheDocument();
    });

    it('should provide context through alt text', () => {
      const descriptiveMessage = 'Loading user profile data';
      render(<Loader message={descriptiveMessage} />);
      
      const image = screen.getByRole('img', { name: descriptiveMessage });
      expect(image).toBeInTheDocument();
    });

    it('should be discoverable by screen readers', () => {
      render(<Loader message="Loading..." />);
      
      // Verificar que el texto sea accesible
      const message = screen.getByText('Loading...');
      expect(message).toBeVisible();
    });
  });

  describe('Edge Cases', () => {
    it('should handle numeric message', () => {
      const numericMessage = '12345';
      render(<Loader message={numericMessage} />);
      
      expect(screen.getByText(numericMessage)).toBeInTheDocument();
    });

    it('should handle message with only whitespace', () => {
      const whitespaceMessage = '   ';
      render(<Loader message={whitespaceMessage} />);
      
      const imageElement = screen.getByRole('img');
      expect(imageElement).toHaveAttribute('alt', whitespaceMessage);
    });

    it('should handle message with line breaks', () => {
      const messageWithBreaks = 'Line 1\nLine 2';
      render(<Loader message={messageWithBreaks} />);
      
      // Usar función de matcher específica para el elemento p
      expect(screen.getByText((content, element) => {
        return element?.tagName === 'P' && element?.textContent === messageWithBreaks;
      })).toBeInTheDocument();
    });

    it('should handle message with tabs', () => {
      const messageWithTabs = 'Column1\tColumn2';
      render(<Loader message={messageWithTabs} />);
      
      // Usar función de matcher específica para el elemento p
      expect(screen.getByText((content, element) => {
        return element?.tagName === 'P' && element?.textContent === messageWithTabs;
      })).toBeInTheDocument();
    });

    it('should handle very short message', () => {
      const shortMessage = 'X';
      render(<Loader message={shortMessage} />);
      
      expect(screen.getByText(shortMessage)).toBeInTheDocument();
    });
  });

  describe('Component Updates', () => {
    it('should update message when props change', () => {
      const { rerender } = render(<Loader message="Initial" />);
      expect(screen.getByText('Initial')).toBeInTheDocument();

      rerender(<Loader message="Updated" />);
      expect(screen.getByText('Updated')).toBeInTheDocument();
      expect(screen.queryByText('Initial')).not.toBeInTheDocument();
    });

    it('should maintain image when message changes', () => {
      const { rerender } = render(<Loader message="Message 1" />);
      const initialImage = screen.getByRole('img');

      rerender(<Loader message="Message 2" />);
      const updatedImage = screen.getByRole('img');
      
      expect(updatedImage).toBeInTheDocument();
      expect(updatedImage).toHaveAttribute('src', 'test-file-stub');
    });

    it('should update alt text when message changes', () => {
      const { rerender } = render(<Loader message="First" />);
      expect(screen.getByAltText('First')).toBeInTheDocument();

      rerender(<Loader message="Second" />);
      expect(screen.getByAltText('Second')).toBeInTheDocument();
      expect(screen.queryByAltText('First')).not.toBeInTheDocument();
    });
  });

  describe('Snapshot Testing', () => {
    it('should match snapshot with standard message', () => {
      const { container } = render(<Loader message="Loading..." />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with different message', () => {
      const { container } = render(<Loader message="Please wait" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with empty message', () => {
      const { container } = render(<Loader message="" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('Integration', () => {
    it('should render complete loader with all elements', () => {
      const message = 'Complete Test';
      render(<Loader message={message} />);
      
      // Verificar todos los elementos principales
      expect(screen.getByRole('img')).toBeInTheDocument();
      expect(screen.getByText(message)).toBeInTheDocument();
      expect(screen.getByAltText(message)).toBeInTheDocument();
    });

    it('should render multiple loaders independently', () => {
      const { container } = render(
        <>
          <Loader message="Loader 1" />
          <Loader message="Loader 2" />
        </>
      );
      
      expect(screen.getByText('Loader 1')).toBeInTheDocument();
      expect(screen.getByText('Loader 2')).toBeInTheDocument();
      
      const images = screen.getAllByRole('img');
      expect(images).toHaveLength(2);
    });
  });
});
