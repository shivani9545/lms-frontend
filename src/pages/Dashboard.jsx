import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCourses } from "../api/courseApi";
import { getAllFaculty } from "../api/facultyApi";
import { getStudents } from "../api/studentApi";
import {
  PERMISSIONS,
  hasAnyPermission,
  hasPermission,
} from "../constants/permissions";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, faculty: 0, courses: 0 });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canManageFaculty = hasPermission(user, PERMISSIONS.MANAGE_FACULTY);
  const canAccessStudents = hasAnyPermission(user, [
    PERMISSIONS.VIEW_STUDENTS,
    PERMISSIONS.MANAGE_STUDENTS,
  ]);
  const canManageCourses = hasPermission(user, PERMISSIONS.MANAGE_COURSES);
  const userId = user?._id || user?.id;

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");
      try {
        if (user?.role === "admin") {
          const [studentsRes, facultyRes, coursesRes] = await Promise.all([
            getStudents(),
            getAllFaculty(),
            getCourses(),
          ]);
          if (!active) return;
          setStats({
            students: studentsRes.data.data?.length ?? 0,
            faculty: facultyRes.data.data?.length ?? 0,
            courses: coursesRes.data.data?.length ?? 0,
          });
        } else {
          const coursesRes = await getCourses();
          if (!active) return;
          const allCourses = coursesRes.data.data || [];

          if (user?.role === "faculty") {
            const filtered = allCourses.filter(
              (c) => String(c.instructor?._id || c.instructor || "") === String(userId)
            );
            setCourses(filtered);
          } else {
            const filtered = allCourses.filter((c) =>
              c.enrolledStudents?.some(
                (s) => String(s._id || s) === String(userId)
              )
            );
            setCourses(filtered);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load dashboard data"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (user) loadDashboard();
    return () => {
      active = false;
    };
  }, [user, userId]);

  const delegatedShortcuts =
    user?.role === "faculty"
      ? [
          canAccessStudents && {
            title: "Student Directory",
            subtitle: hasPermission(user, PERMISSIONS.MANAGE_STUDENTS)
              ? "View, create, edit, and delete student records"
              : "View enrolled student records",
            to: "/admin/students",
            cta: "Open students →",
          },
          canManageCourses && {
            title: "Course Management",
            subtitle: "Create, update, delete courses, and manage enrollments",
            to: "/admin/courses",
            cta: "Open courses →",
          },
          canManageFaculty && {
            title: "Faculty Management",
            subtitle: "Manage faculty accounts and approvals",
            to: "/admin/faculty",
            cta: "Open faculty →",
          },
        ].filter(Boolean)
      : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Welcome back, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {user?.role === "admin" && "System overview and management shortcuts"}
          {user?.role === "faculty" && "Your courses and teaching overview"}
          {user?.role === "student" && "Your enrolled courses overview"}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-3 text-sm text-[#DC2626]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
          <p className="text-sm text-[#64748B]">Loading dashboard...</p>
        </div>
      ) : user?.role === "admin" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            to="/admin/students"
            className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-[#64748B]">Total Students</p>
            <p className="mt-2 text-3xl font-bold text-[#0F172A]">
              {stats.students}
            </p>
            <p className="mt-2 text-xs font-medium text-[#2563EB]">
              Manage students →
            </p>
          </Link>

          <Link
            to="/admin/faculty"
            className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-[#64748B]">Total Faculty</p>
            <p className="mt-2 text-3xl font-bold text-[#0F172A]">
              {stats.faculty}
            </p>
            <p className="mt-2 text-xs font-medium text-[#2563EB]">
              Manage faculty →
            </p>
          </Link>

          <Link
            to="/admin/courses"
            className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-[#64748B]">Total Courses</p>
            <p className="mt-2 text-3xl font-bold text-[#0F172A]">
              {stats.courses}
            </p>
            <p className="mt-2 text-xs font-medium text-[#2563EB]">
              Manage courses →
            </p>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {delegatedShortcuts.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Additional Permissions
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {delegatedShortcuts.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <span className="inline-block rounded-md bg-[#4F46E5]/10 px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                      Delegated Access
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {item.subtitle}
                    </p>
                    <p className="mt-3 text-xs font-medium text-[#2563EB]">
                      {item.cta}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                {user?.role === "faculty"
                  ? "Courses You Teach"
                  : "Enrolled Courses"}
              </h2>
              <Link
                to={
                  user?.role === "faculty"
                    ? "/faculty/courses"
                    : "/student/courses"
                }
                className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                View all →
              </Link>
            </div>

            {!courses.length ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center">
                <p className="text-sm text-[#64748B]">No courses found</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                  <Link
                    key={course._id}
                    to={
                      user?.role === "faculty"
                        ? `/faculty/courses/${course._id}`
                        : `/student/courses/${course._id}`
                    }
                    className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <span className="inline-block rounded-md bg-[#4F46E5]/10 px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                      {course.courseCode}
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
                      {course.courseName}
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Department: {course.department} • Semester {course.semester}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
