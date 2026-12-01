import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { deleteCourse, getCourses, enrollStudent } from "../../api/courseApi";
import { getStudents } from "../../api/studentApi";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import Table from "../../components/Table";
import {
  PERMISSIONS,
  hasAnyPermission,
  hasPermission,
} from "../../constants/permissions";
import { useAuth } from "../../context/AuthContext";

export default function CourseList() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [enrollTarget, setEnrollTarget] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [enrolling, setEnrolling] = useState(false);

  const canManage = hasPermission(user, PERMISSIONS.MANAGE_COURSES);
  const canViewStudents = hasAnyPermission(user, [
    PERMISSIONS.VIEW_STUDENTS,
    PERMISSIONS.MANAGE_STUDENTS,
  ]);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getCourses();
      setCourses(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.courseName?.toLowerCase().includes(q) ||
        c.courseCode?.toLowerCase().includes(q) ||
        c.department?.toLowerCase().includes(q)
    );
  }, [courses, search]);

  const openEnrollment = async (course) => {
    setError("");
    setEnrollTarget(course);
    setSelectedStudent("");
    try {
      const res = await getStudents();
      setStudents(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load students");
      setEnrollTarget(null);
    }
  };

  const handleEnroll = async () => {
    if (!enrollTarget || !selectedStudent) return;
    setEnrolling(true);
    setError("");
    try {
      await enrollStudent(enrollTarget._id, selectedStudent);
      setEnrollTarget(null);
      setSelectedStudent("");
      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to enroll student");
    } finally {
      setEnrolling(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      await deleteCourse(deleteTarget._id);
      setCourses((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete course");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "courseCode", label: "Code" },
    { key: "courseName", label: "Course Name" },
    { key: "department", label: "Department" },
    { key: "semester", label: "Semester" },
    ...(canManage
      ? [
          {
            key: "actions",
            label: "Actions",
            render: (row) => (
              <div className="flex items-center gap-2">
                {canViewStudents && (
                  <button
                    type="button"
                    onClick={() => openEnrollment(row)}
                    className="rounded-md px-2.5 py-1 text-xs font-medium text-[#16A34A] hover:bg-[#16A34A]/10"
                  >
                    Enroll
                  </button>
                )}
                <Link
                  to={`/admin/courses/${row._id}/edit`}
                  className="rounded-md px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-[#2563EB]/10"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="rounded-md px-2.5 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10"
                >
                  Delete
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Courses</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Browse and manage all LMS courses
          </p>
        </div>

        {canManage && (
          <Link to="/admin/courses/new">
            <Button>+ Add Course</Button>
          </Link>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-3 text-sm text-[#DC2626]"
        >
          {error}
        </div>
      )}

      <div className="max-w-sm">
        <Input
          placeholder="Search by code, name, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Table
        columns={columns}
        data={filteredCourses}
        loading={loading}
        emptyMessage="No courses found"
      />

      <Modal
        isOpen={Boolean(enrollTarget)}
        onClose={() => setEnrollTarget(null)}
        title={`Enroll student — ${enrollTarget?.courseCode || ""}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEnrollTarget(null)} disabled={enrolling}>Cancel</Button>
            <Button onClick={handleEnroll} loading={enrolling} disabled={!selectedStudent}>Enroll</Button>
          </>
        }
      >
        <label htmlFor="enroll-student" className="mb-2 block font-medium text-[#0F172A]">Select an existing student</label>
        <select
          id="enroll-student"
          value={selectedStudent}
          onChange={(event) => setSelectedStudent(event.target.value)}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        >
          <option value="">Choose student</option>
          {students.map((student) => (
            <option key={student._id} value={student._id}>
              {student.name} — {student.enrollmentNumber}
            </option>
          ))}
        </select>
        {!students.length && <p className="mt-2 text-xs text-[#64748B]">No students available.</p>}
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Course"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              Delete
            </Button>
          </>
        }
      >
        <p>
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[#0F172A]">
            {deleteTarget?.courseName} ({deleteTarget?.courseCode})
          </span>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
