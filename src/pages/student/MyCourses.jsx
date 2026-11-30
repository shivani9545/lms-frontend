import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCourses } from "../../api/courseApi";

export default function MyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getCourses()
      .then((res) => {
        if (!active) return;
        setCourses(res.data.data || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load courses");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Courses</h1>
        <p className="mt-1 text-sm text-slate-500">
          Courses you are currently enrolled in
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
          <p className="text-sm text-slate-500">Loading courses...</p>
        </div>
      ) : !courses.length ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-500">No courses found</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course._id}
              to={`/student/courses/${course._id}`}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
            >
              <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {course.courseCode}
              </span>
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                {course.courseName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Department: {course.department} • Semester {course.semester}
              </p>
              {course.description && (
                <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                  {course.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
