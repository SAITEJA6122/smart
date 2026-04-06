import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import api from "../lib/api";
import { formatInr } from "../lib/money.js";

const statusColors = {
  Pending: "bg-amber-100 text-amber-900",
  Confirmed: "bg-blue-100 text-blue-900",
  Preparing: "bg-purple-100 text-purple-900",
  "Out for delivery": "bg-cyan-100 text-cyan-900",
  Delivered: "bg-emerald-100 text-emerald-900",
  Cancelled: "bg-red-100 text-red-900",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/orders/my")
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">{error}</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Package className="mx-auto h-14 w-14 text-stone-300" />
        <h1 className="mt-4 font-display text-2xl font-bold text-stone-900">No orders yet</h1>
        <p className="mt-2 text-stone-600">When you place an order, it will show up here.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-stone-900">My orders</h1>
      <ul className="mt-8 space-y-6">
        {orders.map((order) => (
          <li key={order._id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-stone-500">
                {new Date(order.createdAt).toLocaleString()}
              </p>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${statusColors[order.status] || "bg-stone-100"}`}
              >
                {order.status}
              </span>
            </div>
            <ul className="mt-4 space-y-2 border-t border-stone-100 pt-4">
              {order.items.map((line, idx) => (
                <li key={idx} className="flex justify-between text-sm">
                  <span>
                    {line.name} × {line.quantity}
                  </span>
                  <span>{formatInr(line.price * line.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-right font-bold text-brand-600">Total: {formatInr(order.total)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
