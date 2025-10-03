import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loader } from './home';
import type { Product } from '../components/product-card';
import type { Route } from './+types/home';

const mockProducts: Product[] = [
  { id: 1, title: 'Product 1', description: 'Description 1', price: 10, discountPercentage: 0, rating: 4, stock: 100, brand: 'Brand A', category: 'Category X', thumbnail: 'thumb1.jpg', images: ['img1.jpg'] },
  { id: 2, title: 'Product 2', description: 'Description 2', price: 20, discountPercentage: 5, rating: 5, stock: 50, brand: 'Brand B', category: 'Category Y', thumbnail: 'thumb2.jpg', images: ['img2.jpg'] },
];

const mockResponse = {
  products: mockProducts,
  total: 100,
  skip: 0,
  limit: 2,
};

describe('Home Route Loader', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('fetches products successfully with default params', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response)
    );

    const request = new Request('http://localhost/home');
    const result = await loader({ request } as Route.LoaderArgs);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('https://dummyjson.com/products?limit=10&skip=0');
    expect(result).toEqual({
      products: mockResponse.products,
      total: mockResponse.total,
      skip: mockResponse.skip,
    });
  });

  it('fetches products successfully with provided params', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response)
    );

    const request = new Request('http://localhost/home?limit=5&skip=10');
    const result = await loader({ request } as Route.LoaderArgs);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('https://dummyjson.com/products?limit=5&skip=10');
    expect(result).toEqual({
      products: mockResponse.products,
      total: mockResponse.total,
      skip: mockResponse.skip,
    });
  });

  it('handles API error when fetch itself fails (network error)', async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error("Network error")));

    const request = new Request('http://localhost/home');
    await expect(loader({ request } as Route.LoaderArgs)).rejects.toThrow("Network error");

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('https://dummyjson.com/products?limit=10&skip=0');
  });

  it('handles API error with non-ok response from fetch', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: () => Promise.resolve({ message: 'Server Error Details' }),
      } as Response)
    );

    const request = new Request('http://localhost/home');

    try {
      await loader({ request } as Route.LoaderArgs);
      expect.fail("Loader did not throw when it should have.");
    } catch (error) {
      expect(error).toBeInstanceOf(Response);
      const errorResponse = error as Response;
      expect(errorResponse.status).toBe(500);
      const errorData = await errorResponse.json();
      expect(errorData.message).toBe("Failed to fetch products");
    }

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('https://dummyjson.com/products?limit=10&skip=0');
  });

  it('handles invalid data format from API', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ not_products: [] }), // Invalid data
      } as Response)
    );

    const request = new Request('http://localhost/home');

    try {
      await loader({ request } as Route.LoaderArgs);
      expect.fail("Loader did not throw for invalid data format.");
    } catch (error) {
      expect(error).toBeInstanceOf(Response);
      const errorResponse = error as Response;
      expect(errorResponse.status).toBe(500);
      const errorData = await errorResponse.json();
      expect(errorData.message).toBe("Invalid data format from API");
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
});