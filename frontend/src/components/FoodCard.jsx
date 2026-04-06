import { Star, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { formatInr } from "../lib/money.js";

export default function FoodCard({ food }) {
  const { items, addItem, setQuantity, removeItem } = useCart();
  const line = items.find((i) => i._id === food._id);
  const qty = line?.quantity ?? 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        <img
          src={food.image}
          alt={food.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-stone-800 shadow">
          {food.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-stone-900">{food.name}</h3>
          <span className="flex shrink-0 items-center gap-0.5 text-amber-600">
            <Star className="h-4 w-4 fill-current" />
            <span className="text-sm font-semibold">{food.rating?.toFixed(1) ?? "—"}</span>
          </span>
        </div>
        <p className="mb-3 line-clamp-2 flex-1 text-sm text-stone-600">{food.description}</p>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xl font-bold text-brand-600">{formatInr(food.price)}</p>
          {qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(food)}
              className="flex items-center gap-1 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          ) : (
            <div className="flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1">
              <button
                type="button"
                aria-label="Decrease"
                onClick={() => (qty <= 1 ? removeItem(food._id) : setQuantity(food._id, qty - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white"
              >
                {qty <= 1 ? <Trash2 className="h-4 w-4 text-red-600" /> : <Minus className="h-4 w-4" />}
              </button>
              <span className="min-w-[2rem] text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                aria-label="Increase"
                onClick={() => setQuantity(food._id, qty + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
