import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import api from "../lib/api";
import FoodCard from "../components/FoodCard.jsx";

const sortOptions = [
  { value: "", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating_desc", label: "Rating: High to Low" },
  { value: "rating_asc", label: "Rating: Low to High" },
];

export default function Home() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minRating, setMinRating] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (search.trim()) p.set("search", search.trim());
    if (category) p.set("category", category);
    if (minRating !== "") p.set("minRating", String(minRating));
    if (sortBy) p.set("sortBy", sortBy);
    return p.toString();
  }, [search, category, minRating, sortBy]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .get(`/api/foods${params ? `?${params}` : ""}`)
      .then((res) => {
        if (!cancelled) {
          setFoods(res.data.foods);
          setCategories(res.data.categories || []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Could not load menu");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 text-center md:text-left">
        <h1 className="font-display text-3xl font-bold text-stone-900 md:text-4xl">
          What are you craving?
        </h1>
        <p className="mt-2 text-stone-600">Search, filter, and sort our full menu.</p>
      </div>

      <div className="mb-8 space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            placeholder="Search dishes by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-stone-200 py-3 pl-11 pr-4 text-stone-900 outline-none ring-brand-500 focus:border-brand-500 focus:ring-2"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex flex-1 flex-col gap-1 min-w-[140px]">
            <label className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-stone-500">
              <SlidersHorizontal className="h-3 w-3" />
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-stone-200 px-3 py-2.5 text-stone-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-1 flex-col gap-1 min-w-[140px]">
            <label className="text-xs font-medium uppercase tracking-wide text-stone-500">Min rating</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="rounded-xl border border-stone-200 px-3 py-2.5 text-stone-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Any</option>
              <option value="3">3+ stars</option>
              <option value="4">4+ stars</option>
              <option value="4.5">4.5+ stars</option>
            </select>
          </div>
          <div className="flex flex-1 flex-col gap-1 min-w-[180px]">
            <label className="text-xs font-medium uppercase tracking-wide text-stone-500">Sort by</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-stone-200 px-3 py-2.5 text-stone-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500"
            >
              {sortOptions.map((o) => (
                <option key={o.value || "default"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">{error}</p>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <div className="aspect-[4/3] bg-stone-200" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-2/3 rounded bg-stone-200" />
                <div className="h-4 w-full rounded bg-stone-100" />
                <div className="h-8 w-1/2 rounded bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      ) : foods.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center text-stone-500">
          No dishes match your filters. Try adjusting search or filters.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {foods.map((food) => (
            <FoodCard key={food._id} food={food} />
          ))}
        </div>
      )}
    </div>
  );
}
