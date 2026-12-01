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
        <h1 className="text-2xl font-bold text-[#0F172A]">My Courses</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Courses you are currently enrolled in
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
          <p className="text-sm text-[#64748B]">Loading courses...</p>
        </div>
      ) : !courses.length ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
          <p className="text-sm font-medium text-[#64748B]">No courses found</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course._id}
              to={`/student/courses/${course._id}`}
              className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs transition-shadow hover:shadow-md"
            >
              <span className="inline-block rounded-md bg-[#4F46E5]/10 px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                {course.courseCode}
              </span>
              <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
                {course.courseName}
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Department: {course.department} • Semester {course.semester}
              </p>
              {course.description && (
                <p className="mt-3 line-clamp-2 text-sm text-[#64748B]">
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
