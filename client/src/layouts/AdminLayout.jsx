import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { adminNav } from "../config/adminNav.js";
import { roleLabel } from "../config/roles.js";
import { useAuth } from "../context/AuthContext.js";
import { useCatalog } from "../context/CatalogContext.js";
import Avatar from "../components/Avatar.jsx";
import Button from "../components/Button.jsx";
import { Loading } from "../components/admin/ui.jsx";
import ScrollToTop from "../components/layout/ScrollToTop.jsx";

const Sidebar = ({ onClose }) => {
  const { site } = useCatalog();
  return (
    <div className="flex h-full flex-col bg-deep text-white">
      <div className="flex h-16 shrink-0 items-center justify-between px-6">
        <Link to="/admin" className="flex min-w-0 items-center gap-2.5 font-display text-2xl font-bold">
          {site.logo && <img src={site.logo} alt={site.showNameWithLogo ? "" : site.name} className={`h-9 w-auto object-contain ${site.showNameWithLogo ? "max-w-16 shrink-0" : "max-w-full"}`} />}
          {(!site.logo || site.showNameWithLogo) && <span className="truncate">{site.name}</span>}
        </Link>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close menu" className="p-1 text-white/70">
            <X className="size-5" />
          </button>
        )}
      </div>
      <nav aria-label="Admin" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {adminNav.map(({ group, links }) => (
          <div key={group}>
            <p className="mb-1.5 px-3 text-[11px] tracking-[0.16em] text-white/50 uppercase">{group}</p>
            <ul className="space-y-0.5">
              {links.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                        isActive ? "bg-peach font-semibold text-deep" : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="size-4" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
};

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { loaded, error, reload } = useCatalog();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const signOut = async () => {
    navigate("/", { replace: true });
    await logout();
  };
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="light-surface min-h-screen">
      <ScrollToTop />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        <Sidebar />
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">
            <Sidebar onClose={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-stone-200 bg-white px-4 sm:px-8">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-md p-2 hover:bg-stone-100 lg:hidden">
            <Menu className="size-5" />
          </button>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900">
            <ExternalLink className="size-4" /> View website
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <Link to="/admin/account" className="flex items-center gap-2.5">
              <Avatar user={user} size="sm" />
              <span className="hidden leading-tight sm:block">
                <span className="block text-sm font-medium">{user.name}</span>
                <span className="block text-xs text-stone-500">{roleLabel(user.role)}</span>
              </span>
            </Link>
            <button type="button" onClick={signOut} aria-label="Log out" title="Log out" className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900">
              <LogOut className="size-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-8 sm:py-8">
          {loaded ? (
            <Suspense fallback={<Loading />}>
              <Outlet />
            </Suspense>
          ) : error ? (
            <div className="py-16 text-center">
              <p className="text-sm text-red-700">{error}</p>
              <Button variant="secondary" className="mt-4" onClick={reload}>Try again</Button>
            </div>
          ) : (
            <Loading />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
