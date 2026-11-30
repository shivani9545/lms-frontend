import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { deleteFaculty, getAllFaculty, setFacultyApproval } from "../../api/facultyApi";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import Table from "../../components/Table";

export default function FacultyList() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchFaculty = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllFaculty();
      setFaculty(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load faculty");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFaculty();
  }, [fetchFaculty]);

  const filteredFaculty = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return faculty;
    return faculty.filter(
      (f) =>
        f.name?.toLowerCase().includes(q) ||
        f.email?.toLowerCase().includes(q) ||
        f.employeeId?.toLowerCase().includes(q) ||
        f.department?.toLowerCase().includes(q) ||
        f.specialization?.toLowerCase().includes(q)
    );
  }, [faculty, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      await deleteFaculty(deleteTarget._id);
      setFaculty((prev) => prev.filter((f) => f._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete faculty");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "employeeId", label: "Employee ID" },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "specialization", label: "Specialization" },
    {
      key: "isApproved",
      label: "Approval",
      render: (row) => (
        <span className={row.isApproved ? "text-emerald-700" : "text-amber-700"}>
          {row.isApproved ? "Approved" : "Pending"}
        </span>
      ),
    },
    {
      key: "approvalAction",
      label: "Approval Action",
      render: (row) => (
        <button
          type="button"
          onClick={async () => {
            try {
              const res = await setFacultyApproval(row._id, !row.isApproved);
              setFaculty((prev) => prev.map((item) => item._id === row._id ? res.data.data : item));
            } catch (err) {
              setError(err.response?.data?.message || "Failed to update approval");
            }
          }}
          className="rounded-md px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
        >
          {row.isApproved ? "Revoke" : "Approve"}
        </button>
      ),
    },
    {
      key: "experience",
      label: "Experience",
      render: (row) => `${row.experience ?? 0} yrs`,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/faculty/${row._id}/edit`}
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
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Faculty</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage faculty members and departments
          </p>
        </div>

        <Link to="/admin/faculty/new">
          <Button>+ Add Faculty</Button>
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

      <div className="max-w-sm">
        <Input
          placeholder="Search by name, email, department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Table
        columns={columns}
        data={filteredFaculty}
        loading={loading}
        emptyMessage="No faculty members found"
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Faculty Member"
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
            {deleteTarget?.name}
          </span>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
