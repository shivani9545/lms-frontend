import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCourseById } from "../../api/courseApi";
import Button from "../../components/Button";

export default function CourseDetails() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getCourseById(id)
      .then((res) => {
        if (active) setCourse(res.data.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load course details"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent" />
        <p className="text-sm text-slate-500">Loading course details...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            {course?.courseCode}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {course?.courseName || "Course Details"}
          </h1>
        </div>
        <Link to="/student/courses">
          <Button variant="secondary">Back to My Courses</Button>
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {course && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase text-slate-500">
                Department
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {course.department}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-slate-500">
                Semester
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                Semester {course.semester}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-slate-500">
                Instructor
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {course.instructor?.name || "Department Faculty"}
              </dd>
            </div>
          </dl>

          {course.description && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <dt className="text-xs font-medium uppercase text-slate-500">
                Description
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-700">
                {course.description}
              </dd>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
