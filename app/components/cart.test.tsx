import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi, describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Cart } from "./cart";
import "@testing-library/jest-dom";

const mockCart = {
  id: 1,
  products: [
    {
      id: 1,
      title: "iPhone 9",
      price: 549,
      quantity: 1,
      total: 549,
      discountPercentage: 12.96,
      discountedPrice: 478,
    },
    {
      id: 2,
      title: "iPhone X",
      price: 899,
      quantity: 2,
      total: 1798,
      discountPercentage: 17.94,
      discountedPrice: 1476,
    },
  ],
  total: 2347,
  discountedTotal: 1954,
  userId: 1,
  totalProducts: 2,
  totalQuantity: 3,
};

const server = setupServer(
  http.get("https://dummyjson.com/carts/1", () => {
    return HttpResponse.json(mockCart);
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("Cart Component", () => {
  it("does not render when show is false", () => {
    render(<Cart show={false} onClose={() => {}} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders when show is true and shows loading state initially", () => {
    render(<Cart show={true} onClose={() => {}} />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("fetches and displays cart data", async () => {
    render(<Cart show={true} onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText("Your Cart")).toBeInTheDocument();
    });

    expect(screen.getByText("iPhone 9")).toBeInTheDocument();
    expect(screen.getByText("$549 x 1")).toBeInTheDocument();
    expect(screen.getByText("iPhone X")).toBeInTheDocument();
    expect(screen.getByText("$899 x 2")).toBeInTheDocument();
    expect(screen.getByText("Total: $2347")).toBeInTheDocument();
    expect(screen.getByText("Discounted Total: $1954")).toBeInTheDocument();
  });

  it("displays an error message if the fetch fails", async () => {
    server.use(
      http.get("https://dummyjson.com/carts/1", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    render(<Cart show={true} onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText("Error: Failed to fetch cart data")).toBeInTheDocument();
    });
  });

  it("calls onClose when the close button is clicked", () => {
    const handleClose = vi.fn();
    render(<Cart show={true} onClose={handleClose} />);

    fireEvent.click(screen.getByText("×"));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("has a buy button", async () => {
    render(<Cart show={true} onClose={() => {}} />);
    await waitFor(() => {
        expect(screen.getByText("Your Cart")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "Buy" })).toBeInTheDocument();
  });
});