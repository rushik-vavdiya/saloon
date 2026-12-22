import { useEffect, useRef, useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.js";
import { ROLES } from "../config/roles.js";
import useAuthModal from "../hooks/useAuthModal.js";
import Avatar from "../components/Avatar.jsx";
import Button from "../components/Button.jsx";
import AuthModal from "../components/auth/AuthModal.jsx";

// Menu for logged-in users. `roles` limits a link to some roles.
const links = [
  { to: "/profile", label: "Profile" },
  { to: "/admin", label: "Users", roles: [ROLES.ADMIN] },
  // new-page: links (npm run new-page adds lines above this)
];

export default function SiteLayout() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const dark = pathname === "/";
  const visibleLinks = user ? links.filter((l) => !l.roles || l.roles.includes(user.role)) : [];

  return (
    <div className="flex min-h-screen flex-col">
      {/* No logo, no nav, no footer: only the profile menu (or login buttons) */}
      <div className="absolute top-0 right-0 z-30 p-4 sm:p-6">
        {loading ? null : user ? (
          <UserMenu links={visibleLinks} dark={dark} />
        ) : (
          <GuestActions dark={dark} />
        )}
      </div>

      <main className="flex-1">
        <Outlet />
      </main>

      <AuthModal />
    </div>
  );
}

function GuestActions({ dark }) {
  const { openAuth } = useAuthModal();
  return (
    <div className="flex items-center gap-1.5">
      <Button variant={dark ? "secondary" : "ghost"} size="sm" onClick={() => openAuth("login")}>
        Log in
      </Button>
      <Button size="sm" onClick={() => openAuth("register")}>
        Sign up
      </Button>
    </div>
  );
}

function UserMenu({ links: menuLinks, dark }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click, Escape, or page change
  useEffect(() => {
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  useEffect(() => setOpen(false), [location.pathname]);

  // Go home first: otherwise a protected page would open the login popup
  const handleLogout = async () => {
    navigate("/", { replace: true });
    await logout();
    toast.success("Logged out");
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition ${dark ? "hover:bg-white/10" : "hover:bg-stone-200/60"}`}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar user={user} size="sm" />
        <span className={`hidden text-sm sm:block ${dark ? "text-white" : "text-stone-700"}`}>{user.name.split(" ")[0]}</span>
        <ChevronDown className={`size-3.5 text-stone-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 animate-pop-in overflow-hidden rounded-lg border border-stone-200 bg-white py-1.5 shadow-[0_12px_32px_-12px_rgba(28,25,23,0.25)]"
        >
          <div className="px-3.5 py-2.5">
            <p className="truncate text-sm font-medium text-stone-900">{user.name}</p>
            <p className="truncate text-xs text-stone-500">{user.email}</p>
          </div>
          <div className="my-1 border-t border-stone-100" />
          {menuLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              role="menuitem"
              className="block px-3.5 py-2 text-sm text-stone-700 transition hover:bg-stone-50 hover:text-stone-900"
            >
              {label}
            </Link>
          ))}
          <div className="my-1 border-t border-stone-100" />
          <button
            role="menuitem"
            onClick={handleLogout}
            className="block w-full px-3.5 py-2 text-left text-sm text-stone-700 transition hover:bg-stone-50 hover:text-red-700"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
