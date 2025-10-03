import { render, screen, fireEvent, act } from '@testing-library/react';
import { Header } from './header';
import '@testing-library/jest-dom'; // For additional matchers like .toBeInTheDocument

describe('Header Component', () => {
  beforeEach(() => {
    // Reset scroll position before each test
    window.scrollY = 0;
  });

  test('renders the site title "KM Shop"', () => {
    render(<Header />);
    // Check if the heading with the title "KM Shop" is in the document
    const titleElement = screen.getByRole('heading', { name: /KM Shop/i });
    expect(titleElement).toBeInTheDocument();
  });

  test('renders the cart icon', () => {
    render(<Header />);
    // Check for the SVG icon. A simple way is to check for its presence via its role or a test ID.
    // Since the SVG has aria-hidden="true", it might not be easily queryable by accessible role.
    // Let's query for the svg element itself.
    const svgElement = document.querySelector('svg');
    expect(svgElement).toBeInTheDocument();

    // Check that it uses currentColor for stroke (Tailwind approach)
    expect(svgElement).toHaveAttribute('stroke', 'currentColor');
  });

  test('header has fixed positioning classes', () => {
    render(<Header />);
    const headerElement = screen.getByRole('banner'); // <header> has an implicit role of banner
    
    // Check for fixed positioning and z-index classes
    expect(headerElement).toHaveClass('fixed');
    expect(headerElement).toHaveClass('top-0');
    expect(headerElement).toHaveClass('w-full');
    expect(headerElement).toHaveClass('z-50');
  });

  test('header has initial state without blur and full opacity', () => {
    render(<Header />);
    const headerElement = screen.getByRole('banner');
    
    // Check initial state classes
    expect(headerElement).toHaveClass('backdrop-blur-none');
    expect(headerElement).toHaveClass('bg-opacity-100');
  });

  test('header applies blur and transparency on scroll', async () => {
    render(<Header />);
    const headerElement = screen.getByRole('banner');
    
    // Initial state - no blur, full opacity
    expect(headerElement).toHaveClass('backdrop-blur-none');
    expect(headerElement).toHaveClass('bg-opacity-100');
    
    // Simulate scrolling past threshold (50px)
    await act(async () => {
      window.scrollY = 100;
      fireEvent.scroll(window);
      // Wait for requestAnimationFrame
      await new Promise(resolve => setTimeout(resolve, 20));
    });
    
    // After scrolling - blur and transparency applied
    expect(headerElement).toHaveClass('backdrop-blur-md');
    expect(headerElement).toHaveClass('bg-opacity-80');
  });

  test('header removes blur and transparency when scrolling back to top', async () => {
    render(<Header />);
    const headerElement = screen.getByRole('banner');
    
    // Scroll down first
    await act(async () => {
      window.scrollY = 100;
      fireEvent.scroll(window);
      await new Promise(resolve => setTimeout(resolve, 20));
    });
    
    // Verify scrolled state
    expect(headerElement).toHaveClass('backdrop-blur-md');
    expect(headerElement).toHaveClass('bg-opacity-80');
    
    // Scroll back to top
    await act(async () => {
      window.scrollY = 0;
      fireEvent.scroll(window);
      await new Promise(resolve => setTimeout(resolve, 20));
    });
    
    // Verify initial state restored
    expect(headerElement).toHaveClass('backdrop-blur-none');
    expect(headerElement).toHaveClass('bg-opacity-100');
  });

  test('header has smooth transition classes', () => {
    render(<Header />);
    const headerElement = screen.getByRole('banner');
    
    // Check for transition classes
    expect(headerElement).toHaveClass('transition-all');
    expect(headerElement).toHaveClass('duration-300');
    expect(headerElement).toHaveClass('ease-in-out');
  });
});
