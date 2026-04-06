import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2, Plus, LayoutGrid, ClipboardList } from "lucide-react";
import api from "../lib/api";
import { formatInr } from "../lib/money.js";

const emptyFood = {
  name: "",
  description: "",
  price: "",
  image: "",
  category: "",
  rating: "",
};

const orderStatuses = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

export default function Admin() {
  const [tab, setTab] = useState("foods");
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyFood);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const loadFoods = useCallback(async () => {
    const { data } = await api.get("/api/foods");
    setFoods(data.foods);
    setCategories(data.categories || []);
  }, []);

  const loadOrders = useCallback(async () => {
    const { data } = await api.get("/api/orders");
    setOrders(data);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      await Promise.all([loadFoods(), loadOrders()]);
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [loadFoods, loadOrders]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function startEdit(food) {
    setEditingId(food._id);
    setForm({
      name: food.name,
      description: food.description || "",
      price: String(food.price),
      image: food.image,
      category: food.category,
      rating: String(food.rating ?? 0),
    });
    setMsg("");
    setErr("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyFood);
  }

  async function handleFoodSubmit(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      image: form.image,
      category: form.category,
      rating: form.rating === "" ? 0 : Number(form.rating),
    };
    try {
      if (editingId) {
        await api.put(`/api/foods/${editingId}`, payload);
        setMsg("Food updated");
      } else {
        await api.post("/api/foods", payload);
        setMsg("Food created");
      }
      cancelEdit();
      await loadFoods();
    } catch (e) {
      setErr(e.response?.data?.message || "Save failed");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this item?")) return;
    setErr("");
    try {
      await api.delete(`/api/foods/${id}`);
      setMsg("Food deleted");
      if (editingId === id) cancelEdit();
      await loadFoods();
    } catch (e) {
      setErr(e.response?.data?.message || "Delete failed");
    }
  }

  async function updateOrderStatus(orderId, status) {
    setErr("");
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status });
      setMsg("Order status updated");
      await loadOrders();
    } catch (e) {
      setErr(e.response?.data?.message || "Update failed");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-stone-900">Admin dashboard</h1>
      <p className="mt-1 text-stone-600">Manage menu items and orders.</p>

      <div className="mt-6 flex gap-2 border-b border-stone-200">
        <button
          type="button"
          onClick={() => setTab("foods")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            tab === "foods"
              ? "border-brand-500 text-brand-600"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          Foods
        </button>
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            tab === "orders"
              ? "border-brand-500 text-brand-600"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Orders
        </button>
      </div>

      {msg && (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {msg}
        </p>
      )}
      {err && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">{err}</p>
      )}

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : tab === "foods" ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={handleFoodSubmit}
            className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <h2 className="font-display text-lg font-semibold text-stone-900">
              {editingId ? "Edit food" : "Add food"}
            </h2>
            <input
              required
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-xl border border-stone-200 px-3 py-2"
            />
            <textarea
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              className="w-full rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="w-full rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              required
              placeholder="Image URL"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              className="w-full rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              required
              placeholder="Category (e.g. Burgers)"
              list="admin-cats"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full rounded-xl border border-stone-200 px-3 py-2"
            />
            <datalist id="admin-cats">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              placeholder="Rating (0–5)"
              value={form.rating}
              onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
              className="w-full rounded-xl border border-stone-200 px-3 py-2"
            />
            <div className="flex gap-2">
              <button type="submit" className="rounded-xl bg-brand-500 px-4 py-2 font-semibold text-white">
                {editingId ? "Update" : <span className="flex items-center gap-1"><Plus className="h-4 w-4" /> Create</span>}
              </button>
              {editingId && (
                <button type="button" onClick={cancelEdit} className="rounded-xl border border-stone-200 px-4 py-2">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50">
                <tr>
                  <th className="p-3 font-semibold">Item</th>
                  <th className="p-3 font-semibold">Category</th>
                  <th className="p-3 font-semibold">Price</th>
                  <th className="p-3 font-semibold w-24" />
                </tr>
              </thead>
              <tbody>
                {foods.map((f) => (
                  <tr key={f._id} className="border-b border-stone-100">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <img src={f.image} alt="" className="h-10 w-12 rounded object-cover" />
                        <span className="font-medium">{f.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-stone-600">{f.category}</td>
                    <td className="p-3">{formatInr(f.price)}</td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(f)}
                          className="rounded-lg p-2 text-stone-600 hover:bg-stone-100"
                          aria-label="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(f._id)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50">
              <tr>
                <th className="p-3 font-semibold">Date</th>
                <th className="p-3 font-semibold">Customer</th>
                <th className="p-3 font-semibold">Items</th>
                <th className="p-3 font-semibold">Total</th>
                <th className="p-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-b border-stone-100">
                  <td className="p-3 whitespace-nowrap text-stone-600">
                    {new Date(o.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <div className="font-medium">{o.user?.name}</div>
                    <div className="text-xs text-stone-500">{o.user?.email}</div>
                  </td>
                  <td className="p-3 text-stone-600">
                    {o.items.map((i) => `${i.name}×${i.quantity}`).join(", ")}
                  </td>
                  <td className="p-3 font-semibold">{formatInr(o.total)}</td>
                  <td className="p-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                      className="rounded-lg border border-stone-200 px-2 py-1 text-xs font-medium"
                    >
                      {orderStatuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <p className="p-8 text-center text-stone-500">No orders yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
