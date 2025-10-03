"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useCart } from '~/contexts/cart-context';

type CartProduct = {
  id: number;
  title: string;
  quantity: number;
  price: number;
  total: number;
};

type CartResponse = {
  products: CartProduct[];
  total: number;
  discountedTotal: number;
  totalProducts: number;
  totalQuantity: number;
};

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const { cartState } = useCart();
  const totalQuantity = cartState.totalQuantity;

  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [cartData, setCartData] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const scrollThreshold = 50;

    const handleScroll = () => {
      if (window.scrollY > scrollThreshold) {
        header.classList.add('backdrop-blur-md', 'opacity-80');
        header.classList.remove('backdrop-blur-none', 'opacity-100');
      } else {
        header.classList.add('backdrop-blur-none', 'opacity-100');
        header.classList.remove('backdrop-blur-md', 'opacity-80');
      }
    };

    window.addEventListener('scroll', handleScroll);
    // Initial check in case the page is already scrolled
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []); // Empty dependency array ensures this effect runs only once on mount and cleanup on unmount

  useEffect(() => {
    if (!isPopupVisible || cartData) {
      return;
    }

    const abortController = new AbortController();
    let isCancelled = false;

    const loadCart = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('https://dummyjson.com/carts/1', {
          signal: abortController.signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to load cart: ${response.status}`);
        }
        const data: CartResponse = await response.json();
        if (!isCancelled) {
          setCartData(data);
        }
      } catch (err) {
        if (!isCancelled && !(err instanceof DOMException && err.name === 'AbortError')) {
          setError('Unable to load cart information. Please try again.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadCart();

    return () => {
      isCancelled = true;
      abortController.abort();
    };
  }, [cartData, isPopupVisible]);

  useEffect(() => {
    if (!isPopupVisible) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        popupRef.current &&
        !popupRef.current.contains(target) &&
        cartButtonRef.current &&
        !cartButtonRef.current.contains(target)
      ) {
        setIsPopupVisible(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPopupVisible(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isPopupVisible]);

  const togglePopup = () => {
    setIsPopupVisible((prev) => !prev);
  };

  return (
    <header
      ref={headerRef}
      id="main-header" // Added an ID for potential direct targeting if needed, though ref is primary
      className="bg-blue-500 text-white p-4 flex justify-between items-center fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-in-out opacity-100 backdrop-blur-none"
    >
      <h1 className="m-0 text-2xl">KM Shop</h1>
      <div className="relative"> {/* Parent div for positioning the badge */}
        <button
          ref={cartButtonRef}
          type="button"
          onClick={togglePopup}
          className="relative flex items-center justify-center rounded-full p-2 transition-colors duration-200 hover:bg-blue-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          aria-label="Open cart"
          aria-haspopup="dialog"
          aria-expanded={isPopupVisible}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="stroke-white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          {totalQuantity > 0 && (
            <span
              className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
              aria-label="Items in cart" // Accessibility for the badge
            >
              {totalQuantity}
            </span>
          )}
        </button>
        <div
          ref={popupRef}
          role="dialog"
          aria-modal="false"
          aria-live="polite"
          className={`absolute right-0 mt-3 w-80 max-w-xs rounded-lg bg-white p-4 text-gray-900 shadow-xl transition-opacity duration-300 ease-in-out ${
            isPopupVisible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <h2 className="text-lg font-semibold text-gray-900">Cart</h2>
          <div className="mt-2 text-sm text-gray-700">
            {isLoading && <p>Loading cart details…</p>}
            {error && <p className="text-red-600">{error}</p>}
            {!isLoading && !error && cartData && (
              <div className="space-y-3">
                {cartData.products.length > 0 ? (
                  <ul className="space-y-2">
                    {cartData.products.map((product) => (
                      <li key={product.id} className="flex justify-between gap-2">
                        <div>
                          <p className="font-medium text-gray-900">{product.title}</p>
                          <p className="text-xs text-gray-500">Qty: {product.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">${product.total.toFixed(2)}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Your cart is empty.</p>
                )}
                <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-semibold text-gray-900">
                  <span>Total</span>
                  <span>${cartData.total.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="mt-4 w-full rounded-md bg-blue-500 py-2 text-white transition-colors duration-200 hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
          >
            Buy
          </button>
        </div>
      </div>
    </header>
  );
}
