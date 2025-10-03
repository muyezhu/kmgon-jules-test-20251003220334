import { Star } from 'lucide-react';
import type { Product } from '../product';

const StarRating = ({ rating }: { rating: number }) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  return (
    <div className="flex items-center">
      {[...Array(fullStars)].map((_, i) => (
        <Star key={`full-${i}`} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
      ))}
      {halfStar && <Star className="w-5 h-5 text-yellow-400" />}
      {[...Array(emptyStars)].map((_, i) => (
        <Star key={`empty-${i}`} className="w-5 h-5 text-gray-300" />
      ))}
    </div>
  );
};

export const ProductCard = ({ product }: { product: Product }) => {
  return (
    <div className="border rounded-lg p-4 flex flex-col">
      <img src={product.thumbnail} alt={product.title} className="w-full h-48 object-cover rounded-t-lg" />
      <div className="p-4 flex flex-col flex-grow">
        <h2 className="text-xl font-bold">{product.title}</h2>
        <p className="text-sm text-gray-500">{product.brand}</p>
        <p className="mt-2 text-gray-700 flex-grow">{product.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <StarRating rating={product.rating} />
          <span className="text-lg font-semibold">{product.rating.toFixed(1)}</span>
        </div>
      </div>
    </div>
  );
};