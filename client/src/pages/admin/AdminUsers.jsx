import { useCallback, useEffect, useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.js";
import * as authApi from "../../api/auth.api.js";
import Avatar from "../../components/Avatar.jsx";
import Spinner from "../../components/Spinner.jsx";
import { ROLES, ROLE_LIST, roleLabel } from "../../config/roles.js";
import { getErrorMessage } from "../../utils/errors.js";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/admin/ui.jsx";
import { formatPrice } from "../../utils/format.js";

const stats = [
  { key: "total", label: "Accounts" },
  { key: "customers", label: `${roleLabel(ROLES.CUSTOMER)}s` },
  { key: "owners", label: `${roleLabel(ROLES.OWNER)}s` },
  { key: "verified", label: "Verified" },
  { key: "blocked", label: "Blocked" },
];

const control =
  "h-9 rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-800 outline-none transition hover:border-stone-400 focus:border-stone-900 focus:ring-[3px] focus:ring-stone-900/10";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [counts, setCounts] = useState(null);
  const [result, setResult] = useState(null);
  const [filters, setFilters] = useState({ search: "", role: "", status: "", page: 1 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Wait until typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => ({ ...f, search, page: 1 })), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, usersData] = await Promise.all([
        authApi.getAdminStats(),
        authApi.getAdminUsers({ ...filters, limit: 10 }),
      ]);
      setCounts(statsData);
      setResult(usersData);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const changeRole = async (id, role) => {
    try {
      await authApi.setUserRole(id, role);
      toast.success("Role updated");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleBlock = async (u) => {
    if (u.isActive && !window.confirm(`Block ${u.name}? They will be logged out right away.`)) return;
    try {
      const res = await authApi.setUserStatus(u.id, !u.isActive);
      toast.success(res.message);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Every account in one list. Changing a role or blocking someone logs them out of every device."
      />

      <dl className="grid grid-cols-3 divide-stone-200 rounded-xl border border-stone-200 bg-white sm:grid-cols-5 sm:divide-x">
        {stats.map(({ key, label }) => (
          <div key={key} className="px-5 py-4">
            <dt className="text-xs text-stone-500">{label}</dt>
            <dd className="mt-1 text-2xl font-medium text-stone-900 tabular-nums">{counts?.[key] ?? "—"}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 overflow-hidden rounded-xl border border-stone-200 bg-white">
        {/* Filters */}
        <div className="flex flex-col gap-2 border-b border-stone-200 p-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or phone"
              aria-label="Search users"
              className={`${control} w-full pl-9`}
            />
          </div>
          <Select
            label="Filter by role"
            value={filters.role}
            onChange={(role) => setFilters({ ...filters, role, page: 1 })}
            options={[["", "All roles"], ...ROLE_LIST.map((r) => [r, `${roleLabel(r)}s`])]}
          />
          <Select
            label="Filter by status"
            value={filters.status}
            onChange={(status) => setFilters({ ...filters, status, page: 1 })}
            options={[["", "Any status"], ["active", "Active"], ["blocked", "Blocked"]]}
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-stone-500">
              <tr className="border-b border-stone-100">
                <th className="px-4 py-2.5 font-normal">Name</th>
                <th className="px-4 py-2.5 font-normal">Phone</th>
                <th className="px-4 py-2.5 font-normal">Bookings</th>
                <th className="px-4 py-2.5 font-normal">Role</th>
                <th className="px-4 py-2.5 font-normal">Status</th>
                <th className="px-4 py-2.5 font-normal">Joined</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className={`divide-y divide-stone-100 transition-opacity ${loading && result ? "opacity-60" : ""}`}>
              {loading && !result ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-stone-400">
                    <Spinner />
                  </td>
                </tr>
              ) : result?.users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-stone-500">
                    No one matches these filters.
                  </td>
                </tr>
              ) : (
                result?.users.map((u) => {
                  const isMe = u.id === me.id;
                  return (
                    <tr key={u.id} className="transition hover:bg-stone-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar user={u} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium text-stone-900">
                              {u.name} {isMe && <span className="font-normal text-stone-400">· you</span>}
                            </p>
                            <p className="text-xs text-stone-500">
                              {u.email}
                              {!u.isEmailVerified && <span className="ml-1.5 text-amber-700">· unverified</span>}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-stone-600 tabular-nums">{u.phone}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-stone-600">
                        <Link to={`/admin/bookings?customer=${u.id}&name=${encodeURIComponent(u.name)}`} className="underline decoration-stone-300 underline-offset-4 hover:text-stone-900">
                          {u.bookings} · {formatPrice(u.spent)}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          disabled={isMe}
                          onChange={(e) => changeRole(u.id, e.target.value)}
                          aria-label={`Role for ${u.name}`}
                          className="h-8 rounded-md border border-stone-200 bg-white px-2 text-xs text-stone-700 hover:border-stone-400 disabled:border-transparent disabled:bg-transparent disabled:opacity-70"
                        >
                          {ROLE_LIST.map((r) => (
                            <option key={r} value={r}>
                              {roleLabel(r)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs text-stone-700">
                          <span className={`size-1.5 rounded-full ${u.isActive ? "bg-emerald-600" : "bg-red-600"}`} />
                          {u.isActive ? "Active" : "Blocked"}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-stone-500">
                        {new Date(u.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isMe && (
                          <button
                            onClick={() => toggleBlock(u)}
                            className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                              u.isActive ? "text-stone-500 hover:bg-red-50 hover:text-red-700" : "text-stone-700 hover:bg-stone-100"
                            }`}
                          >
                            {u.isActive ? "Block" : "Unblock"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {result && (
          <div className="flex items-center justify-between border-t border-stone-100 px-4 py-2.5 text-xs text-stone-500">
            <span>
              {result.total} {result.total === 1 ? "account" : "accounts"} · page {result.page} of {result.pages}
            </span>
            <div className="flex gap-1">
              <PageButton
                disabled={result.page <= 1}
                onClick={() => setFilters({ ...filters, page: result.page - 1 })}
                label="Previous page"
              >
                <ChevronLeft className="size-4" />
              </PageButton>
              <PageButton
                disabled={result.page >= result.pages}
                onClick={() => setFilters({ ...filters, page: result.page + 1 })}
                label="Next page"
              >
                <ChevronRight className="size-4" />
              </PageButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Select({ value, onChange, options, label }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className={control}>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}

function PageButton({ children, label, ...props }) {
  return (
    <button
      aria-label={label}
      className="rounded-md p-1.5 text-stone-600 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  );
}
