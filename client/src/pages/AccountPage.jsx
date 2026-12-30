import { Link, useNavigate } from "react-router-dom";
import { CalendarCheck, LogOut } from "lucide-react";
import Profile from "./Profile.jsx";
import Button from "../components/Button.jsx";
import { useAuth } from "../context/AuthContext.js";
import { ROLES } from "../config/roles.js";

// The profile page inside the public site
const AccountPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const owner = user.role === ROLES.OWNER;

  const signOut = async () => {
    navigate("/", { replace: true });
    await logout();
  };

  return (
    <div className="dark-surface bg-stone-100">
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3 sm:px-8">
          <Link to={owner ? "/admin" : "/my-bookings"} className="inline-flex items-center gap-2 text-sm font-medium hover:underline">
            <CalendarCheck className="size-4" /> {owner ? "Admin panel" : "My bookings"}
          </Link>
          <Button variant="secondary" size="sm" onClick={signOut}>
            <LogOut className="size-3.5" /> Log out
          </Button>
        </div>
      </div>
      <Profile />
    </div>
  );
};

export default AccountPage;
