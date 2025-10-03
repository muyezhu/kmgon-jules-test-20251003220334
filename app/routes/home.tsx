import { useLoaderData } from "react-router";
import { ProductCard } from "../components/product-card";
import type { Product } from "../product";
import type { Route } from "./+types/home";

export async function loader({}: Route.LoaderArgs) {
  const res = await fetch("https://dummyjson.com/products");
  const data = await res.json();
  return { products: data.products as Product[] };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Products" },
    { name: "description", content: "A list of our products" },
  ];
}

export default function Home() {
  const { products } = useLoaderData() as { products: Product[] };

  return (
    <main>
      <div className="container mx-auto p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
