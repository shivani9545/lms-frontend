import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCourseById } from "../../api/courseApi";
import { getStudents } from "../../api/studentApi";
import Button from "../../components/Button";
import Table from "../../components/Table";

export default function CourseDetails() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      setLoading(true);
      setError("");
      try {
        const courseRes = await getCourseById(id);
        const courseData = courseRes.data.data;
        if (!active) return;
        setCourse(courseData);

        if (Array.isArray(courseData?.enrolledStudents)) {
          setStudents(courseData.enrolledStudents);
        } else if (courseData) {
          const studentsRes = await getStudents();
          if (!active) return;
          const allStudents = studentsRes.data.data || [];
          setStudents(
            allStudents.filter(
              (s) =>
                s.department?.toLowerCase() ===
                  courseData.department?.toLowerCase() &&
                s.semester === courseData.semester
            )
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load course details"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDetails();
    return () => {
      active = false;
    };
  }, [id]);

  const studentColumns = [
    { key: "enrollmentNumber", label: "Enrollment #" },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "semester", label: "Semester" },
  ];

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
        <p className="text-sm text-[#64748B]">Loading course details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-block rounded-md bg-[#4F46E5]/10 px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
            {course?.courseCode}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">
            {course?.courseName || "Course Details"}
          </h1>
        </div>
        <Link to="/faculty/courses">
          <Button variant="secondary">Back to My Courses</Button>
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-3 text-sm text-[#DC2626]"
        >
          {error}
        </div>
      )}

      {course && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase text-[#64748B]">
                Department
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                {course.department}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-[#64748B]">
                Semester
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                Semester {course.semester}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-[#64748B]">
                Students
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                {students.length}
              </dd>
            </div>
          </dl>
          {course.description && (
            <div className="mt-4 border-t border-[#E2E8F0] pt-4">
              <dt className="text-xs font-medium uppercase text-[#64748B]">
                Description
              </dt>
              <dd className="mt-1 text-sm text-[#0F172A]">
                {course.description}
              </dd>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[#0F172A]">
          Enrolled Students
        </h2>
        <Table
          columns={studentColumns}
          data={students}
          emptyMessage="No students enrolled in this course"
        />
      </div>
    </div>
  );
}
