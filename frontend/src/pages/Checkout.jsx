import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { formatInr } from "../lib/money.js";
import { useCart } from "../context/CartContext.jsx";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function placeOrder() {
    if (items.length === 0) return;
    setError("");
    setSubmitting(true);
    try {
      await api.post("/api/orders", {
        items: items.map((i) => ({ foodId: i._id, quantity: i.quantity })),
      });
      clearCart();
      navigate("/orders", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not place order");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-stone-600">Your cart is empty.</p>
        <Link to="/" className="mt-4 inline-block font-semibold text-brand-600 hover:underline">
          Back to menu
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-stone-900">Checkout</h1>
      <p className="mt-2 text-stone-600">Confirm your order. Payment is simulated for this demo.</p>

      <ul className="mt-8 space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
        {items.map((i) => (
          <li key={i._id} className="flex justify-between text-sm">
            <span>
              {i.name} × {i.quantity}
            </span>
            <span className="font-medium">{formatInr(i.price * i.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between border-t border-stone-100 pt-3 text-lg font-bold">
          <span>Total</span>
          <span className="text-brand-600">{formatInr(total)}</span>
        </li>
      </ul>

      {error && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
      )}

      <button
        type="button"
        onClick={placeOrder}
        disabled={submitting}
        className="mt-6 w-full rounded-xl bg-brand-500 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
      >
        {submitting ? "Placing order…" : "Place order"}
      </button>
    </div>
  );
}
