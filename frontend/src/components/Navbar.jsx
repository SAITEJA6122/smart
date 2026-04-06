import { Link, NavLink } from "react-router-dom";
import { ShoppingCart, UtensilsCrossed, LayoutDashboard, LogIn, LogOut, User, Package } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? "bg-brand-500 text-white" : "text-stone-600 hover:bg-stone-100"
  }`;

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold text-stone-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          FreshPlate
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkClass} end>
            Menu
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/orders" className={linkClass}>
                My orders
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  Dashboard
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:border-brand-500 hover:text-brand-600"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-semibold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="hidden max-w-[140px] truncate text-sm text-stone-500 sm:inline">
                <User className="mr-1 inline h-4 w-4 align-text-bottom" />
                {user?.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="flex h-10 items-center gap-1 rounded-xl border border-stone-200 px-3 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex h-10 items-center gap-1 rounded-xl bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-800"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          )}
        </div>
      </div>

      <div className="flex border-t border-stone-100 bg-stone-50/80 px-4 py-2 md:hidden">
        <NavLink to="/" className={linkClass} end>
          Menu
        </NavLink>
        {isAuthenticated && (
          <>
            <NavLink to="/orders" className={linkClass}>
              <Package className="mr-1 inline h-4 w-4" />
              Orders
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                <LayoutDashboard className="mr-1 inline h-4 w-4" />
                Admin
              </NavLink>
            )}
          </>
        )}
      </div>
    </header>
  );
}
