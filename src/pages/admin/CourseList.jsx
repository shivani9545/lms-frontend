import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { deleteCourse, getCourses, enrollStudent } from "../../api/courseApi";
import { getStudents } from "../../api/studentApi";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import Table from "../../components/Table";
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

  const canManage = user?.role === "admin";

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
                <button
                  type="button"
                  onClick={() => openEnrollment(row)}
                  className="rounded-md px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  Enroll
                </button>
                <Link
                  to={`/admin/courses/${row._id}/edit`}
                  className="rounded-md px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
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
          <h1 className="text-2xl font-bold text-slate-900">Courses</h1>
          <p className="mt-1 text-sm text-slate-500">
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
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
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
        <label htmlFor="enroll-student" className="mb-2 block font-medium text-slate-700">Select an existing student</label>
        <select
          id="enroll-student"
          value={selectedStudent}
          onChange={(event) => setSelectedStudent(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          <option value="">Choose student</option>
          {students.map((student) => (
            <option key={student._id} value={student._id}>
              {student.name} — {student.enrollmentNumber}
            </option>
          ))}
        </select>
        {!students.length && <p className="mt-2 text-xs text-slate-500">No students available.</p>}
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
          <span className="font-semibold text-slate-900">
            {deleteTarget?.courseName} ({deleteTarget?.courseCode})
          </span>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
