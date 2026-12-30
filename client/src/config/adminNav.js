import { CalendarDays, CalendarCheck, Clock, Images, LayoutDashboard, MessageSquare, Scissors, Settings, Star, Tag, UserRound, Users, Contact } from "lucide-react";

// Sidebar of the admin panel. Add a page here and in routes/AppRoutes.jsx.
export const adminNav = [
  {
    group: "Overview",
    links: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
      { to: "/admin/calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    group: "Salon",
    links: [
      { to: "/admin/services", label: "Services", icon: Scissors },
      { to: "/admin/staff", label: "Staff", icon: Users },
      { to: "/admin/schedule", label: "Schedule", icon: Clock },
      { to: "/admin/customers", label: "Customers", icon: Contact },
    ],
  },
  {
    group: "Website",
    links: [
      { to: "/admin/offers", label: "Offers", icon: Tag },
      { to: "/admin/gallery", label: "Gallery", icon: Images },
      { to: "/admin/reviews", label: "Reviews", icon: Star },
      { to: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
    ],
  },
  {
    group: "Account",
    links: [
      { to: "/admin/settings", label: "Settings", icon: Settings },
      { to: "/admin/account", label: "My account", icon: UserRound },
    ],
  },
];
