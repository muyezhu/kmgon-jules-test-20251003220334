import { useEffect, useRef, useState } from 'react';

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const scrollThreshold = 50; // pixels
    
    // Throttled scroll handler using requestAnimationFrame
    const handleScroll = () => {
      if (rafRef.current !== null) {
        return;
      }
      
      rafRef.current = requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        
        // Only update state if we've crossed the threshold
        if (currentScrollY > scrollThreshold && !isScrolled) {
          setIsScrolled(true);
        } else if (currentScrollY <= scrollThreshold && isScrolled) {
          setIsScrolled(false);
        }
        
        lastScrollY.current = currentScrollY;
        rafRef.current = null;
      });
    };

    // Check initial scroll position
    handleScroll();
    
    // Add scroll event listener
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isScrolled]);

  return (
    <header
      className={`
        fixed top-0 w-full z-50
        bg-[#001041] text-white
        p-4 flex justify-between items-center
        transition-all duration-300 ease-in-out
        motion-reduce:transition-none
        ${isScrolled 
          ? 'backdrop-blur-md bg-opacity-80' 
          : 'backdrop-blur-none bg-opacity-100'
        }
      `}
    >
      <h1 className="m-0 text-2xl font-semibold">KM Shop</h1>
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
        aria-hidden="true" // Add aria-hidden as it's decorative
        className="text-white"
      >
        <circle cx="9" cy="21" r="1"></circle>
        <circle cx="20" cy="21" r="1"></circle>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
      </svg>
    </header>
  );
}
