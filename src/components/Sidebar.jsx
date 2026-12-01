import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  PERMISSIONS,
  ROLES,
  hasAnyPermission,
  hasPermission,
} from "../constants/permissions";

const getNavLinks = (user) => {
  if (!user) return [];

  const links = [{ label: "Dashboard", to: "/dashboard" }];

  if (user.role === ROLES.FACULTY) {
    links.push({ label: "My Courses", to: "/faculty/courses" });
  }

  if (user.role === ROLES.STUDENT) {
    links.push({ label: "My Courses", to: "/student/courses" });
  }

  if (hasPermission(user, PERMISSIONS.MANAGE_FACULTY)) {
    links.push({ label: "Faculty", to: "/admin/faculty" });
  }

  if (
    hasAnyPermission(user, [
      PERMISSIONS.VIEW_STUDENTS,
      PERMISSIONS.MANAGE_STUDENTS,
    ])
  ) {
    links.push({ label: "Students", to: "/admin/students" });
  }

  if (hasPermission(user, PERMISSIONS.MANAGE_COURSES)) {
    links.push({ label: "Courses", to: "/admin/courses" });
  }

  links.push({ label: "Profile", to: "/profile" });
  return links;
};

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const links = getNavLinks(user);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0F172A]/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#E2E8F0] bg-[#FFFFFF] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-xs font-bold text-[#FFFFFF]">
              LMS
            </div>
            <span className="text-base font-bold text-[#0F172A]">
              LMS Portal
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] lg:hidden"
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
                    ? "bg-[#2563EB] text-[#FFFFFF]"
                    : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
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
