import { useEffect, useState } from "react";
import type { Cart as CartType } from "./cart.type";
import "./cart.css";

interface CartProps {
  onClose: () => void;
  show: boolean;
}

export function Cart({ onClose, show }: CartProps) {
  const [cart, setCart] = useState<CartType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(show);

  useEffect(() => {
    if (show) {
      document.body.classList.add("no-scroll");
      setIsVisible(true);
      setLoading(true);
      setError(null);
      const fetchCart = async () => {
        try {
          const response = await fetch("https://dummyjson.com/carts/1");
          if (!response.ok) {
            throw new Error("Failed to fetch cart data");
          }
          const data = await response.json();
          setCart(data);
        } catch (error) {
          if (error instanceof Error) {
            setError(error.message);
          } else {
            setError("An unknown error occurred");
          }
        } finally {
          setLoading(false);
        }
      };
      fetchCart();
    } else {
      document.body.classList.remove("no-scroll");
      const timer = setTimeout(() => {
        setIsVisible(false);
        setCart(null); // Clear cart data when hidden
      }, 300); // Animation duration
      return () => clearTimeout(timer);
    }

    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [show]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className={`cart-popup ${!show ? "fade-out" : ""}`}>
      <div className="cart-content">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>Your Cart</h2>
        {loading && <p>Loading...</p>}
        {error && <p>Error: {error}</p>}
        {cart && (
          <div>
            <div className="cart-items">
              {cart.products.map((product) => (
                <div key={product.id} className="cart-item">
                  <span>{product.title}</span>
                  <span>
                    ${product.price} x {product.quantity}
                  </span>
                </div>
              ))}
            </div>
            <div className="cart-summary">
              <p>Total: ${cart.total}</p>
              <p>Discounted Total: ${cart.discountedTotal}</p>
            </div>
            <button className="buy-btn">Buy</button>
          </div>
        )}
      </div>
    </div>
  );
}