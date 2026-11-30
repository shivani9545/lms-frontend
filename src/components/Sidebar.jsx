import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS_BY_ROLE = {
  admin: [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Faculty", to: "/admin/faculty" },
    { label: "Students", to: "/admin/students" },
    { label: "Courses", to: "/admin/courses" },
    { label: "Profile", to: "/profile" },
  ],
  faculty: [
    { label: "Dashboard", to: "/dashboard" },
    { label: "My Courses", to: "/faculty/courses" },
    { label: "All Courses", to: "/admin/courses" },
    { label: "Profile", to: "/profile" },
  ],
  student: [
    { label: "Dashboard", to: "/dashboard" },
    { label: "My Courses", to: "/student/courses" },
    { label: "Profile", to: "/profile" },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const links = NAV_LINKS_BY_ROLE[user?.role] || [];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              LMS
            </div>
            <span className="text-base font-bold text-slate-900">
              LMS Portal
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Sidebar navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
