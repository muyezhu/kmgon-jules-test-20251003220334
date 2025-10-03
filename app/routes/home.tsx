import { useId } from "react";
import type { Route } from "./+types/home";
import { useLoaderData } from "react-router";

const PRODUCTS_API_URL = "https://dummyjson.com/products";

const createPlaceholderImage = (text: string, color: string) => {
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 400'>
      <rect width='600' height='400' fill='${color}' rx='24' />
      <text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' font-family='Inter, sans-serif' font-size='32' fill='white'>${text}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

type Product = {
  id: number;
  title: string;
  description: string;
  rating: number;
  brand: string;
  thumbnail: string;
};

type LoaderData = {
  products: Product[];
  error?: string;
};

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1001,
    title: "Wireless Earbuds",
    description:
      "Compact earbuds with active noise cancellation, crystal clear audio, and an all-day battery life for uninterrupted listening.",
    rating: 4.6,
    brand: "Acme Audio",
    thumbnail: createPlaceholderImage("Wireless Earbuds", "#2563eb"),
  },
  {
    id: 1002,
    title: "Smart Fitness Watch",
    description:
      "Track your workouts, heart rate, and sleep insights with a vibrant AMOLED display and water-resistant design.",
    rating: 4.3,
    brand: "PulseTech",
    thumbnail: createPlaceholderImage("Fitness Watch", "#db2777"),
  },
  {
    id: 1003,
    title: "Ergonomic Office Chair",
    description:
      "Adjustable lumbar support, breathable mesh, and smooth-rolling casters keep you comfortable through long work sessions.",
    rating: 4.8,
    brand: "ComfortWorks",
    thumbnail: createPlaceholderImage("Office Chair", "#0f766e"),
  },
  {
    id: 1004,
    title: "4K Ultra HD Monitor",
    description:
      "Experience lifelike visuals with HDR support, slim bezels, and multiple connectivity options for the modern workspace.",
    rating: 4.5,
    brand: "Visionary",
    thumbnail: createPlaceholderImage("4K Monitor", "#f97316"),
  },
];

export async function loader() {
  try {
    const response = await fetch(PRODUCTS_API_URL);

    if (!response.ok) {
      throw new Response("Failed to load products", { status: response.status });
    }

    const data: { products: Product[] } = await response.json();

    return { products: data.products } satisfies LoaderData;
  } catch (error) {
    console.error("Failed to fetch products", error);
    return {
      products: FALLBACK_PRODUCTS,
      error:
        "We couldn’t load live product data. Displaying a sample catalog instead.",
    } satisfies LoaderData;
  }
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Product Catalog" },
    {
      name: "description",
      content: "Browse the latest products from our catalog.",
    },
  ];
}

export default function Home() {
  const { products, error } = useLoaderData<typeof loader>();

  return (
    <main className="container mx-auto px-4 py-10">
      <header className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">
          Products
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Discover a curated selection of items from a variety of brands.
        </p>
      </header>

      {error && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {error}
        </p>
      )}

      {products.length > 0 ? (
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <article
              key={product.id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
            >
              <img
                src={product.thumbnail}
                alt={product.title}
                className="h-48 w-full object-cover"
                loading="lazy"
              />

              <div className="flex flex-1 flex-col gap-4 p-5">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {product.title}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {product.brand}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {product.description}
                </p>

                <div className="mt-auto flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <StarRating rating={product.rating} />
                  <span className="font-medium">{product.rating.toFixed(1)}</span>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <p className="text-gray-600 dark:text-gray-300">
          No products are available right now. Please check back soon.
        </p>
      )}
    </main>
  );
}

function StarRating({ rating }: { rating: number }) {
  const gradientPrefix = useId().replace(/:/g, "");

  return (
    <div className="flex items-center" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => {
        const starValue = index + 1;
        const fillPercentage = Math.max(0, Math.min(1, rating - index)) * 100;
        const gradientId = `${gradientPrefix}-${starValue}`;
        const fill = rating >= starValue ? "currentColor" : fillPercentage > 0 ? `url(#${gradientId})` : "none";

        return (
          <svg key={starValue} className="h-4 w-4" viewBox="0 0 20 20" aria-hidden="true">
            {fillPercentage > 0 && rating < starValue && (
              <defs>
                <linearGradient id={gradientId} x1="0" x2="20" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="currentColor" />
                  <stop offset={`${fillPercentage}%`} stopColor="currentColor" />
                  <stop offset={`${fillPercentage}%`} stopColor="transparent" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            )}
            <path
              d="M9.049 2.927a1 1 0 011.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.922-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.196-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L3.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
              fill={fill}
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        );
      })}
    </div>
  );
}
