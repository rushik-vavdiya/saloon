import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  MessageCircle,
  CalendarCheck,
  Camera,
  MapPin,
  Play,
  Share2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  Phone,
  UserRound,
  X,
} from "lucide-react";
import { filterByAudience, getAudienceImage } from "../../data/audience.js";
import { useAuth, homeForRole } from "../../context/AuthContext.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import useAuthModal from "../../hooks/useAuthModal.js";
import { ROLES } from "../../config/roles.js";
import Avatar from "../Avatar.jsx";
import Button from "../common/Button.jsx";
import Container from "../common/Container.jsx";
import Logo from "../common/Logo.jsx";

const socialIcons = { Instagram: Camera, Facebook: Share2, YouTube: Play, X, LinkedIn: Briefcase };
const TOP_ROW_HEIGHT = 100;

const navItem = (active) =>
  `flex h-10 items-center gap-1 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition xl:px-4 2xl:px-6 ${
    active ? "bg-accent text-onaccent" : "text-white/80 hover:bg-white/10 hover:text-white"
  }`;

const menuItem = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-soft hover:text-accent";

const Header = () => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { openAuth } = useAuthModal();
  const { site, services } = useCatalog();
  const { audience, copy } = useAudience();
  const navLinks = copy.nav;

  // Only one menu is open at a time: "services", "account" or "drawer"
  const [menu, setMenu] = useState(null);
  const [stuck, setStuck] = useState(false);
  const hoverOpened = useRef(false);
  const closeRef = useRef(null);

  const accountLinks = !user
    ? []
    : user.role === ROLES.OWNER
      ? [{ to: homeForRole(user.role), label: "Admin panel", icon: LayoutDashboard }]
      : [
          { to: "/my-bookings", label: "My bookings", icon: CalendarCheck },
          { to: "/profile", label: "Account", icon: UserRound },
        ];

  const categories = [];
  for (const service of filterByAudience(services, audience)) {
    const found = categories.find((c) => c.name === service.category);
    if (found) found.count += 1;
    else categories.push({ name: service.category, count: 1, image: getAudienceImage(service, audience) });
  }

  const close = () => {
    hoverOpened.current = false;
    setMenu(null);
  };
  const toggle = (name) => {
    if (hoverOpened.current && menu === name) {
      hoverOpened.current = false;
      return;
    }
    hoverOpened.current = false;
    setMenu((current) => (current === name ? null : name));
  };
  const logIn = () => {
    close();
    openAuth("login");
  };
  const signOut = async () => {
    close();
    navigate("/", { replace: true });
    await logout();
  };

  useEffect(() => {
    hoverOpened.current = false;
    setMenu(null);
  }, [pathname, search]);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > TOP_ROW_HEIGHT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (event) => event.key === "Escape" && setMenu(null);
    const onDown = (event) => {
      if (menu !== "drawer" && !event.target.closest(`[data-menu="${menu}"]`)) setMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [menu]);

  useEffect(() => {
    if (menu !== "drawer") return undefined;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onResize = () => desktop.matches && setMenu(null);
    desktop.addEventListener("change", onResize);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      desktop.removeEventListener("change", onResize);
      document.body.style.overflow = "";
    };
  }, [menu]);

  const hours = site.today && `${site.today.label}${site.today.open ? ` · Today ${site.today.hours}` : ""}`;

  return (
    <>
      {copy.announcement && (
        <p className="bg-accent px-5 py-2 text-center text-xs font-semibold text-onaccent sm:text-sm">{copy.announcement}</p>
      )}

      {/* Desktop top row: contact details, centred logo, account and booking */}
      <div className="relative z-40 bg-page">
        <Container className="hidden h-[100px] grid-cols-[1fr_auto_1fr] items-center gap-6 lg:grid">
          <div className="flex min-w-0 items-center gap-3">
            <a
              href={site.phoneHref}
              aria-label={`Call ${site.phone}`}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-soft text-accent transition hover:bg-accent hover:text-onaccent"
            >
              <Phone className="size-[18px]" />
            </a>
            <div className="min-w-0">
              <a href={site.phoneHref} className="block text-sm font-semibold text-ink hover:text-accent">
                {site.phone}
              </a>
              {hours && <p className="mt-0.5 truncate text-xs text-muted">{hours}</p>}
            </div>
          </div>

          <Logo centered />

          <div className="flex items-center justify-end gap-3">
            {user ? (
              <div className="relative" data-menu="account">
                <button
                  type="button"
                  onClick={() => toggle("account")}
                  aria-expanded={menu === "account"}
                  aria-label="Account menu"
                  className="flex h-11 items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1.5 text-sm font-semibold transition hover:border-accent"
                >
                  <Avatar user={user} size="sm" />
                  <span className="max-w-24 truncate">{user.name?.split(" ")[0]}</span>
                  <ChevronDown className={`size-4 text-muted transition ${menu === "account" ? "rotate-180" : ""}`} />
                </button>
                {menu === "account" && (
                  <div className="absolute top-full right-0 z-50 mt-2 w-60 animate-pop-in rounded-2xl border border-line bg-card p-2 shadow-card">
                    <div className="mb-1 border-b border-line px-3 pt-2 pb-3">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    {accountLinks.map(({ to, label, icon: Icon }) => (
                      <Link key={to} to={to} onClick={close} className={menuItem}>
                        <Icon className="size-4" /> {label}
                      </Link>
                    ))}
                    <button type="button" onClick={signOut} className={menuItem}>
                      <LogOut className="size-4" /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button variant="secondary" onClick={logIn}>
                <UserRound className="size-4" /> Log in
              </Button>
            )}
            <Button to="/book-appointment">
              <CalendarDays className="size-4" /> Book now
            </Button>
          </div>
        </Container>
      </div>

      <header className="pointer-events-none sticky top-0 z-30">
        {/* Desktop navigation bar */}
        <div className={`hidden pb-4 transition-colors duration-300 lg:block ${stuck ? "" : "bg-page"}`}>
          <Container>
            <div
              className={`pointer-events-auto grid h-14 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center rounded-full bg-[#1b1c20]/95 px-2 shadow-card ring-1 ring-line backdrop-blur-md transition-transform duration-300 ${
                stuck ? "translate-y-3" : ""
              }`}
            >
              <div className="pl-3 xl:pl-5">
                {stuck ? (
                  <div className="animate-fade-in">
                    <Logo light compact />
                  </div>
                ) : (
                  <div className="flex gap-1">
                    {site.social.slice(0, 4).map(({ label, href }) => {
                      const Icon = socialIcons[label];
                      return (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={label}
                          className="grid size-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-peach"
                        >
                          <Icon className="size-4" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              <nav className="relative flex items-center gap-1" aria-label="Primary">
                {navLinks.map((link) => {
                  const label = link.label;
                  if (link.to !== "/services" || categories.length < 2) {
                    return (
                      <NavLink key={link.to} to={link.to} end={link.to === "/"} className={({ isActive }) => navItem(isActive)}>
                        {label}
                      </NavLink>
                    );
                  }
                  const open = menu === "services";
                  return (
                    <div
                      key={link.to}
                      data-menu="services"
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse" && !open) {
                          hoverOpened.current = true;
                          setMenu("services");
                        }
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType === "mouse" && open) close();
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggle("services")}
                        aria-expanded={open}
                        className={navItem(pathname.startsWith("/services"))}
                      >
                        {label}
                        <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && (
                        <div className="absolute top-full left-1/2 w-[560px] -translate-x-1/2 pt-4">
                          <div className="animate-pop-in rounded-3xl border border-line bg-card p-3 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)]">
                            <div className="grid grid-cols-2 gap-1">
                              {categories.map((category) => (
                                <Link
                                  key={category.name}
                                  to={`/services?category=${encodeURIComponent(category.name)}`}
                                  onClick={close}
                                  className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-soft"
                                >
                                  <img src={category.image} alt="" className="size-12 rounded-xl object-cover" />
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold text-ink group-hover:text-accent">
                                      {category.name}
                                    </span>
                                    <span className="block text-xs text-muted">
                                      {category.count} {category.count === 1 ? "service" : "services"}
                                    </span>
                                  </span>
                                </Link>
                              ))}
                            </div>
                            <Link
                              to="/services"
                              onClick={close}
                              className="mt-2 flex items-center justify-between rounded-2xl bg-tint px-4 py-3 text-sm font-semibold text-ink transition hover:bg-accent hover:text-onaccent"
                            >
                              View all services <ArrowRight className="size-4" />
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>

              <div className="flex justify-end">
                {!stuck && site.mapsHref && (
                  <a
                    href={site.mapsHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Get directions"
                    className="mr-1 flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium whitespace-nowrap text-peach transition hover:bg-white/10"
                  >
                    <MapPin className="size-4" /> Directions
                  </a>
                )}
                {stuck && (
                  <Link
                    to="/book-appointment"
                    aria-label="Book now"
                    className="flex h-10 min-w-10 animate-fade-in items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold whitespace-nowrap px-4 text-onaccent transition hover:bg-white xl:px-5"
                  >
                    <CalendarDays className="size-4" /> Book now
                  </Link>
                )}
              </div>
            </div>
          </Container>
        </div>

        {/* Mobile and tablet bar */}
        <div className="pointer-events-auto border-b border-line bg-page/95 backdrop-blur-md lg:hidden">
          <Container className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3">
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full bg-tint text-ink"
              aria-expanded={menu === "drawer"}
              aria-label="Open menu"
              onClick={() => setMenu("drawer")}
            >
              <Menu className="size-5" />
            </button>
            <Logo centered />
            <Link
              to="/book-appointment"
              aria-label="Book appointment"
              className="flex h-11 min-w-11 items-center justify-center gap-2 justify-self-end rounded-full bg-accent text-sm font-semibold text-onaccent sm:px-5"
            >
              <CalendarDays className="size-5 sm:size-4" />
              <span className="hidden sm:inline">Book now</span>
            </Link>
          </Container>
        </div>
      </header>

      {menu === "drawer" && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm" onClick={close} />
          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm animate-drawer flex-col overflow-y-auto rounded-r-3xl bg-card">
            <div
              className="flex items-center justify-between gap-3 border-b border-line p-5"
              onClick={(event) => event.target.closest("a") && close()}
            >
              <Logo />
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close menu"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-tint"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 p-3" aria-label="Mobile">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={close}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-4 py-3 text-base font-medium ${
                      isActive ? "bg-soft text-accent" : "text-ink hover:bg-tint"
                    }`
                  }
                >
                  {link.label}
                  <ChevronRight className="size-4 opacity-50" />
                </NavLink>
              ))}
            </nav>

            <div className="mx-5 border-t border-line py-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-2">
                    <Avatar user={user} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                  </div>
                  {accountLinks.map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} onClick={close} className={menuItem}>
                      <Icon className="size-4" /> {label}
                    </Link>
                  ))}
                  <button type="button" onClick={signOut} className={menuItem}>
                    <LogOut className="size-4" /> Log out
                  </button>
                </>
              ) : (
                <button type="button" onClick={logIn} className={menuItem}>
                  <UserRound className="size-4" /> Log in or sign up
                </button>
              )}
            </div>

            <div className="mt-auto bg-deep p-5 text-sm text-white/80">
              <a href={site.phoneHref} className="flex items-center gap-3 hover:text-white">
                <Phone className="size-4 shrink-0 text-peach" /> {site.phone}
              </a>
              {site.whatsapp && (
                <a href={site.whatsappHref} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-3 hover:text-white">
                  <MessageCircle className="size-4 shrink-0 text-peach" /> WhatsApp
                </a>
              )}
              {hours && (
                <p className="mt-3 flex items-center gap-3">
                  <Clock className="size-4 shrink-0 text-peach" /> {hours}
                </p>
              )}
              <Button to="/book-appointment" variant="light" onClick={close} className="mt-5 w-full">
                Book Appointment
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
