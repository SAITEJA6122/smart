import { Link } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { formatInr } from "../lib/money.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Cart() {
  const { items, setQuantity, removeItem, total } = useCart();
  const { isAuthenticated } = useAuth();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-16 w-16 text-stone-300" />
        <h1 className="mt-4 font-display text-2xl font-bold text-stone-900">Your cart is empty</h1>
        <p className="mt-2 text-stone-600">Browse the menu and add something delicious.</p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white hover:bg-brand-600"
        >
          View menu
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-stone-900">Cart</h1>
      <p className="mt-1 text-stone-600">Review items before checkout.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <ul className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <li
              key={item._id}
              className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <img
                src={item.image}
                alt=""
                className="h-24 w-28 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-stone-900">{item.name}</h2>
                <p className="text-sm text-stone-500">{item.category}</p>
                <p className="mt-1 font-semibold text-brand-600">{formatInr(item.price)} each</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 rounded-xl border border-stone-200 p-1">
                    <button
                      type="button"
                      onClick={() =>
                        item.quantity <= 1 ? removeItem(item._id) : setQuantity(item._id, item.quantity - 1)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-stone-50"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item._id, item.quantity + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-stone-50"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item._id)}
                    className="flex items-center gap-1 text-sm text-red-600 hover:underline"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </div>
              <p className="shrink-0 text-right font-bold text-stone-900">
                {formatInr(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <div className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-semibold text-stone-900">Order summary</h2>
          <div className="mt-4 flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span className="font-semibold text-stone-900">{formatInr(total)}</span>
          </div>
          <p className="mt-2 text-xs text-stone-500">Taxes and delivery can be added later in a real app.</p>
          <div className="mt-6 border-t border-stone-100 pt-4">
            <div className="flex justify-between text-lg font-bold text-stone-900">
              <span>Total</span>
              <span className="text-brand-600">{formatInr(total)}</span>
            </div>
          </div>
          {isAuthenticated ? (
            <Link
              to="/checkout"
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-brand-500 py-3 font-semibold text-white hover:bg-brand-600"
            >
              Proceed to checkout
            </Link>
          ) : (
            <Link
              to="/login"
              state={{ from: { pathname: "/checkout" } }}
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-stone-900 py-3 font-semibold text-white hover:bg-stone-800"
            >
              Log in to checkout
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
