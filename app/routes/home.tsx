import type { Route } from "./+types/home";
import { useLoaderData } from "react-router";
import type { ProductsResponse } from "../types/product";
import { ProductCard } from "../components/ProductCard";

export { ErrorBoundary } from "../components/ErrorBoundary";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Product Catalog" },
    { name: "description", content: "Browse our amazing products" },
  ];
}

export async function loader() {
  const response = await fetch('https://dummyjson.com/products');
  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }
  const data: ProductsResponse = await response.json();
  return data;
}

export default function Home() {
  const data = useLoaderData<typeof loader>();
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Product Catalog
        </h1>
        
        {data.products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
