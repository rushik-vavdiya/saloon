import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import SiteLayout from "./layouts/SiteLayout.jsx";
import Home from "./pages/Home.jsx";
import Profile from "./pages/Profile.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import NotFound from "./pages/NotFound.jsx";
import { ROLES } from "./config/roles.js";
// new-page: imports (npm run new-page adds lines above this)

// Login, sign-up, verify, forgot and reset are a popup, not pages:
// any URL with ?auth=login (register, verify, forgot, reset) opens it.
export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />

        {/* Old page links still work: they open the popup */}
        <Route path="/login" element={<Navigate to="/?auth=login" replace />} />
        <Route path="/register" element={<Navigate to="/?auth=register" replace />} />
        <Route path="/forgot-password" element={<Navigate to="/?auth=forgot" replace />} />
        <Route path="/verify-email" element={<Navigate to="/?auth=verify" replace />} />

        {/* Any logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          {/* new-page: routes (npm run new-page adds lines above this) */}

          {/* Admin only */}
          <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
            <Route path="/admin" element={<AdminUsers />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
