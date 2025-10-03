import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CartPopup } from './cart-popup';
import { CartProvider } from '~/contexts/cart-context';
import '@testing-library/jest-dom';

// Mock fetch
global.fetch = vi.fn();

describe('CartPopup', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        products: [
          {
            id: 1,
            title: 'iPhone 9',
            price: 549,
            quantity: 1,
            total: 549,
            discountPercentage: 12.96,
            discountedTotal: 477.85,
            thumbnail: 'https://dummyjson.com/image/i/products/1/thumbnail.jpg'
          }
        ],
        total: 549,
        discountedTotal: 477.85,
        userId: 1,
        totalProducts: 1,
        totalQuantity: 1
      })
    });
  });

  it('should not render when isOpen is false', () => {
    render(
      <CartProvider>
        <CartPopup isOpen={false} onClose={mockOnClose} />
      </CartProvider>
    );

    expect(screen.queryByText('Shopping Cart')).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    render(
      <CartProvider>
        <CartPopup isOpen={true} onClose={mockOnClose} />
      </CartProvider>
    );

    expect(screen.getByText('Shopping Cart')).toBeInTheDocument();
  });

  it('should close when close button is clicked', () => {
    render(
      <CartProvider>
        <CartPopup isOpen={true} onClose={mockOnClose} />
      </CartProvider>
    );

    const closeButton = screen.getByLabelText('Close cart');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should close when backdrop is clicked', () => {
    render(
      <CartProvider>
        <CartPopup isOpen={true} onClose={mockOnClose} />
      </CartProvider>
    );

    // Click on the backdrop (first div with opacity classes)
    const backdrop = screen.getByText('Shopping Cart').parentElement?.parentElement?.previousSibling;
    if (backdrop) {
      fireEvent.click(backdrop);
    }

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should show empty cart message when cart is empty', () => {
    render(
      <CartProvider>
        <CartPopup isOpen={true} onClose={mockOnClose} />
      </CartProvider>
    );

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('should display Buy button when cart has items', async () => {
    // Mock localStorage to simulate cart with items
    const mockCartItems = [
      {
        id: 1,
        quantity: 2,
        price: 100,
        title: 'Test Product',
        thumbnail: 'https://example.com/image.jpg',
        stock: 10
      }
    ];

    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'cartItems') return JSON.stringify(mockCartItems);
          if (key === 'cartId') return '1';
          return null;
        }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn()
      },
      writable: true
    });

    render(
      <CartProvider>
        <CartPopup isOpen={true} onClose={mockOnClose} />
      </CartProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Buy')).toBeInTheDocument();
    });
  });

  it('should show alert when Buy button is clicked', async () => {
    // Mock window.alert
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    // Mock localStorage with cart items
    const mockCartItems = [
      {
        id: 1,
        quantity: 1,
        price: 100,
        title: 'Test Product',
        thumbnail: 'https://example.com/image.jpg',
        stock: 10
      }
    ];

    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'cartItems') return JSON.stringify(mockCartItems);
          if (key === 'cartId') return '1';
          return null;
        }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn()
      },
      writable: true
    });

    render(
      <CartProvider>
        <CartPopup isOpen={true} onClose={mockOnClose} />
      </CartProvider>
    );

    await waitFor(() => {
      const buyButton = screen.getByText('Buy');
      fireEvent.click(buyButton);
    });

    expect(alertSpy).toHaveBeenCalledWith('Proceeding to checkout...');
    expect(mockOnClose).toHaveBeenCalledTimes(1);

    alertSpy.mockRestore();
  });
});