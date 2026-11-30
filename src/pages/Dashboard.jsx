import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCourses } from "../api/courseApi";
import { getAllFaculty } from "../api/facultyApi";
import { getStudents } from "../api/studentApi";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, faculty: 0, courses: 0 });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
            const hasInstructor = allCourses.some((c) => c.instructor);
            const filtered = hasInstructor
              ? allCourses.filter(
                  (c) =>
                    (c.instructor?._id || c.instructor) === user._id
                )
              : allCourses.filter(
                  (c) =>
                    !user.department ||
                    c.department?.toLowerCase() ===
                      user.department.toLowerCase()
                );
            setCourses(filtered);
          } else {
            const hasEnrolled = allCourses.some(
              (c) => Array.isArray(c.enrolledStudents)
            );
            const filtered = hasEnrolled
              ? allCourses.filter((c) =>
                  c.enrolledStudents?.some(
                    (s) => (s._id || s) === user?._id
                  )
                )
              : allCourses.filter(
                  (c) =>
                    (!user?.department ||
                      c.department?.toLowerCase() ===
                        user.department.toLowerCase()) &&
                    (!user?.semester || c.semester === user.semester)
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
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {user?.role === "admin" && "System overview and management shortcuts"}
          {user?.role === "faculty" && "Your courses and teaching overview"}
          {user?.role === "student" && "Your enrolled courses overview"}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent" />
          <p className="text-sm text-slate-500">Loading dashboard...</p>
        </div>
      ) : user?.role === "admin" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            to="/admin/students"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Total Students</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {stats.students}
            </p>
            <p className="mt-2 text-xs font-medium text-indigo-600">
              Manage students →
            </p>
          </Link>

          <Link
            to="/admin/faculty"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Total Faculty</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {stats.faculty}
            </p>
            <p className="mt-2 text-xs font-medium text-indigo-600">
              Manage faculty →
            </p>
          </Link>

          <Link
            to="/admin/courses"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Total Courses</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {stats.courses}
            </p>
            <p className="mt-2 text-xs font-medium text-indigo-600">
              Manage courses →
            </p>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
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
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </Link>
          </div>

          {!courses.length ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-500">No courses found</p>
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
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                >
                  <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {course.courseCode}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-slate-900">
                    {course.courseName}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Department: {course.department} • Semester {course.semester}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
