import type { Route } from "./+types/home";
import { useLoaderData } from "react-router";
import { ProductCard, type Product } from "../components/product-card";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const limit = url.searchParams.get("limit") || 10;
  const skip = url.searchParams.get("skip") || 0;
  const response = await fetch(
    `https://dummyjson.com/products?limit=${limit}&skip=${skip}`
  );
  if (!response.ok) {
    // Log error or handle more gracefully if needed, then throw a Response
    console.error(
      "Failed to fetch products:",
      response.status,
      response.statusText
    );
    throw new Response(JSON.stringify({ message: "Failed to fetch products" }), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  }
  const data = await response.json();
  // Ensure data has products, or handle cases where products might be missing
  if (!data || !Array.isArray(data.products)) {
    console.error("Fetched data does not contain a products array:", data);
    throw new Response(
      JSON.stringify({ message: "Invalid data format from API" }),
      {
        status: 500, // Internal Server Error, as the API contract was violated
        headers: { "Content-Type": "application/json" },
      }
    );
  }
  return {
    products: data.products as Product[],
    total: data.total as number,
    skip: data.skip as number,
  };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const { products, total } = useLoaderData<typeof loader>();
  const [allProducts, setAllProducts] = useState(products);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const { ref, inView } = useInView({
    threshold: 0,
  });

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    const skip = allProducts.length;
    const response = await fetch(`/home?limit=10&skip=${skip}`);
    const { products: newProducts, total: newTotal } = await response.json();
    setAllProducts((prev) => {
      const newProductsList = [...prev, ...newProducts];
      if (newProductsList.length >= newTotal) {
        setHasMore(false);
      }
      return newProductsList;
    });
    setLoading(false);
  };

  useEffect(() => {
    if (inView) {
      loadMore();
    }
  }, [inView]);

  useEffect(() => {
    if (allProducts.length >= total) {
      setHasMore(false);
    }
  }, [allProducts.length, total]);

  return (
    <>
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {allProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <div ref={ref} className="h-10 flex justify-center items-center">
        {loading && <p>Loading...</p>}
        {!hasMore && <p>No more products</p>}
      </div>
    </>
  );
}
