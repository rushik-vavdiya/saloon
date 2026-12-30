import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute.jsx";
import SiteLayout from "../layouts/SiteLayout.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import Home from "../pages/Home.jsx";
import About from "../pages/About.jsx";
import Services from "../pages/Services.jsx";
import ServiceDetails from "../pages/ServiceDetails.jsx";
import Team from "../pages/Team.jsx";
import Gallery from "../pages/Gallery.jsx";
import Offers from "../pages/Offers.jsx";
import Contact from "../pages/Contact.jsx";
import BookAppointment from "../pages/BookAppointment.jsx";
import MyBookings from "../pages/MyBookings.jsx";
import Privacy from "../pages/Privacy.jsx";
import Terms from "../pages/Terms.jsx";
import Profile from "../pages/Profile.jsx";
import AccountPage from "../pages/AccountPage.jsx";
import NotFound from "../pages/NotFound.jsx";
import { ROLES } from "../config/roles.js";

// Admin pages load only when the owner opens them
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard.jsx"));
const AdminBookings = lazy(() => import("../pages/admin/AdminBookings.jsx"));
const AdminCalendar = lazy(() => import("../pages/admin/AdminCalendar.jsx"));
const AdminServices = lazy(() => import("../pages/admin/AdminServices.jsx"));
const AdminStaff = lazy(() => import("../pages/admin/AdminStaff.jsx"));
const AdminSchedule = lazy(() => import("../pages/admin/AdminSchedule.jsx"));
const AdminUsers = lazy(() => import("../pages/admin/AdminUsers.jsx"));
const AdminOffers = lazy(() => import("../pages/admin/AdminOffers.jsx"));
const AdminGallery = lazy(() => import("../pages/admin/AdminGallery.jsx"));
const AdminReviews = lazy(() => import("../pages/admin/AdminReviews.jsx"));
const AdminEnquiries = lazy(() => import("../pages/admin/AdminEnquiries.jsx"));
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings.jsx"));

const AppRoutes = () => (
  <Routes>
    <Route element={<SiteLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/services" element={<Services />} />
      <Route path="/services/:slug" element={<ServiceDetails />} />
      <Route path="/team" element={<Team />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/offers" element={<Offers />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/book-appointment" element={<BookAppointment />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />

      {/* Existing auth URLs still open the login popup */}
      <Route path="/login" element={<Navigate to="/?auth=login" replace />} />
      <Route path="/register" element={<Navigate to="/?auth=register" replace />} />
      <Route path="/forgot-password" element={<Navigate to="/?auth=forgot" replace />} />
      <Route path="/verify-email" element={<Navigate to="/?auth=verify" replace />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/profile" element={<AccountPage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Route>

    <Route element={<ProtectedRoute roles={[ROLES.OWNER]} />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="calendar" element={<AdminCalendar />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="staff" element={<AdminStaff />} />
        <Route path="schedule" element={<AdminSchedule />} />
        <Route path="customers" element={<AdminUsers />} />
        <Route path="offers" element={<AdminOffers />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="account" element={<Profile />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Route>
  </Routes>
);

export default AppRoutes;
