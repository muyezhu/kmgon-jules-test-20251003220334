import { useCallback, useEffect, useRef, useState } from "react";
import type { Route } from "./+types/home";
import { useLoaderData } from "react-router";
import { ProductCard, type Product } from "../components/product-card";

const DEFAULT_LIMIT = 16;

export interface ProductsLoaderData {
  products: Product[];
  total: number;
  limit: number;
  skip: number;
}

function parsePositiveNumber(value: string | null, fallback: number) {
  if (value === null) return fallback;
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < 0) return fallback;
  return parsed;
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const limit = parsePositiveNumber(url.searchParams.get("limit"), DEFAULT_LIMIT);
  const skip = parsePositiveNumber(url.searchParams.get("skip"), 0);

  const apiUrl = new URL("https://dummyjson.com/products");
  apiUrl.searchParams.set("limit", String(limit));
  if (skip > 0) {
    apiUrl.searchParams.set("skip", String(skip));
  }

  const response = await fetch(apiUrl.toString());
  if (!response.ok) {
    console.error("Failed to fetch products:", response.status, response.statusText);
    throw new Response(JSON.stringify({ message: "Failed to fetch products" }), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const data = await response.json();
  if (!data || !Array.isArray(data.products)) {
    console.error("Fetched data does not contain a products array:", data);
    throw new Response(JSON.stringify({ message: "Invalid data format from API" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const total = typeof data.total === "number" ? data.total : data.products.length;

  return {
    products: data.products as Product[],
    total,
    limit,
    skip,
  } satisfies ProductsLoaderData;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const { products: initialProducts, limit, skip, total } = useLoaderData<ProductsLoaderData>();
  const [products, setProducts] = useState(initialProducts);
  const [totalCount, setTotalCount] = useState(total);
  const [nextSkip, setNextSkip] = useState(skip + initialProducts.length);
  const [hasMore, setHasMore] = useState(() => (limit === 0 ? false : skip + initialProducts.length < total));
  const [isLoading, setIsLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setProducts(initialProducts);
    setTotalCount(total);
    setNextSkip(skip + initialProducts.length);
    setHasMore(limit === 0 ? false : skip + initialProducts.length < total);
  }, [initialProducts, limit, skip, total]);

  const fetchMoreProducts = useCallback(async () => {
    if (isLoading || !hasMore || limit === 0) {
      return;
    }

    setIsLoading(true);
    try {
      const apiUrl = new URL("https://dummyjson.com/products");
      apiUrl.searchParams.set("limit", String(limit));
      apiUrl.searchParams.set("skip", String(nextSkip));

      const response = await fetch(apiUrl.toString());
      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status}`);
      }

      const data = await response.json();
      if (!data || !Array.isArray(data.products)) {
        throw new Error("Invalid data format from API");
      }

      const totalFromResponse = typeof data.total === "number" ? data.total : totalCount;
      const incomingProducts = data.products as Product[];
      if (incomingProducts.length === 0) {
        setHasMore(false);
        setTotalCount(totalFromResponse);
        return;
      }

      setProducts((prev) => [...prev, ...incomingProducts]);
      const newSkip = nextSkip + incomingProducts.length;
      setNextSkip(newSkip);
      setTotalCount(totalFromResponse);
      setHasMore(newSkip < totalFromResponse);
    } catch (error) {
      console.error("Failed to fetch more products:", error);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }, [hasMore, isLoading, limit, nextSkip, totalCount]);

  useEffect(() => {
    if (!hasMore || limit === 0) {
      return;
    }

    const target = loadMoreRef.current;
    if (!target) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const firstEntry = entries[0];
      if (firstEntry?.isIntersecting) {
        fetchMoreProducts();
      }
    });

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [fetchMoreProducts, hasMore, limit]);

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <div
        ref={loadMoreRef}
        className="mt-6 flex h-16 items-center justify-center text-sm text-gray-600"
      >
        {isLoading && hasMore ? (
          <span>Loading more products…</span>
        ) : !hasMore ? (
          <span className="flex items-center gap-2 text-gray-500">
            <span role="img" aria-label="End of list">
              🎉
            </span>
            You've reached the end of the catalog.
          </span>
        ) : null}
      </div>
    </div>
  );
}
