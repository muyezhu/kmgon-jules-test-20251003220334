import { useState, useEffect } from 'react';

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      if (offset > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header
      className={`
        fixed top-0 w-full z-50 p-4 flex justify-between items-center
        transition-all duration-300 ease-in-out
        ${
          isScrolled
            ? 'bg-[var(--LIGHT_PRIMARY_MAIN)]/80 backdrop-blur-md'
            : 'bg-[var(--LIGHT_PRIMARY_MAIN)]/100 backdrop-blur-none'
        }
        text-[var(--LIGHT_PRIMARY_CONTRAST_TEXT)]
      `}
    >
      <h1 className="m-0 text-2xl">KM Shop</h1>
      {/* Simple inline SVG cart icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="9" cy="21" r="1"></circle>
        <circle cx="20" cy="21" r="1"></circle>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
      </svg>
    </header>
  );
}
