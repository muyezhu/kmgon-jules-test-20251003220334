import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { loader, type ProductsLoaderData } from "./home";
import type { Product } from "../components/product-card";

const mockProducts: Product[] = [
  {
    id: 1,
    title: "Product 1",
    description: "Description 1",
    price: 10,
    discountPercentage: 0,
    rating: 4,
    stock: 100,
    brand: "Brand A",
    category: "Category X",
    thumbnail: "thumb1.jpg",
    images: ["img1.jpg"],
  },
  {
    id: 2,
    title: "Product 2",
    description: "Description 2",
    price: 20,
    discountPercentage: 5,
    rating: 5,
    stock: 50,
    brand: "Brand B",
    category: "Category Y",
    thumbnail: "thumb2.jpg",
    images: ["img2.jpg"],
  },
];

function createRequest(url: string) {
  return new Request(url);
}

describe("Home Route Loader", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches products with default pagination", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ products: mockProducts, total: 100 }),
      } as Response),
    );

    const data = (await loader({ request: createRequest("https://example.com/") } as any)) as ProductsLoaderData;

    expect(fetch).toHaveBeenCalledWith("https://dummyjson.com/products?limit=16");
    expect(data).toEqual({ products: mockProducts, total: 100, limit: 16, skip: 0 });
  });

  it("respects limit and skip search params", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ products: mockProducts, total: 100 }),
      } as Response),
    );

    const data = (await loader({
      request: createRequest("https://example.com/?limit=8&skip=4"),
    } as any)) as ProductsLoaderData;

    expect(fetch).toHaveBeenCalledWith("https://dummyjson.com/products?limit=8&skip=4");
    expect(data.limit).toBe(8);
    expect(data.skip).toBe(4);
  });

  it("supports fetching all products when limit is 0", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ products: mockProducts, total: 2 }),
      } as Response),
    );

    const data = (await loader({
      request: createRequest("https://example.com/?limit=0"),
    } as any)) as ProductsLoaderData;

    expect(fetch).toHaveBeenCalledWith("https://dummyjson.com/products?limit=0");
    expect(data.limit).toBe(0);
    expect(data.skip).toBe(0);
  });

  it("propagates network errors", async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error("Network error")));

    await expect(
      loader({ request: createRequest("https://example.com/") } as any),
    ).rejects.toThrow("Network error");
  });

  it("throws a Response when the API responds with a non-ok status", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        json: () => Promise.resolve({ message: "Server Error" }),
      } as Response),
    );

    await expect(
      loader({ request: createRequest("https://example.com/") } as any),
    ).rejects.toBeInstanceOf(Response);

    expect(fetch).toHaveBeenCalledWith("https://dummyjson.com/products?limit=16");
  });

  it("validates API data shape", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ notProducts: [] }),
      } as Response),
    );

    await expect(
      loader({ request: createRequest("https://example.com/") } as any),
    ).rejects.toBeInstanceOf(Response);
  });
});
