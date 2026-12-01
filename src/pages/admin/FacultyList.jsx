import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteFaculty,
  getAllFaculty,
  setFacultyApproval,
  updateFacultyPermissions,
} from "../../api/facultyApi";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import Table from "../../components/Table";
import { FACULTY_PERMISSION_OPTIONS, ROLES } from "../../constants/permissions";
import { useAuth } from "../../context/AuthContext";

export default function FacultyList() {
  const { user } = useAuth();
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [permTarget, setPermTarget] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [savingPerms, setSavingPerms] = useState(false);

  const isAdmin = user?.role === ROLES.ADMIN;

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

  const openPermissionsModal = (row) => {
    setError("");
    setSuccessMsg("");
    setPermTarget(row);
    setSelectedPermissions(Array.isArray(row.permissions) ? row.permissions : []);
  };

  const togglePermission = (permissionKey) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionKey)
        ? prev.filter((item) => item !== permissionKey)
        : [...prev, permissionKey]
    );
  };

  const handleSavePermissions = async () => {
    if (!permTarget) return;
    setSavingPerms(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await updateFacultyPermissions(
        permTarget._id,
        selectedPermissions
      );
      const updated = res.data.data;
      setFaculty((prev) =>
        prev.map((item) => (item._id === permTarget._id ? updated : item))
      );
      setSuccessMsg(`Permissions updated for ${permTarget.name}.`);
      setPermTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update permissions");
    } finally {
      setSavingPerms(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    setSuccessMsg("");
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
        <span
          className={`font-medium ${
            row.isApproved ? "text-[#16A34A]" : "text-[#F59E0B]"
          }`}
        >
          {row.isApproved ? "Approved" : "Pending"}
        </span>
      ),
    },
    {
      key: "permissions",
      label: "Extra Permissions",
      render: (row) =>
        row.permissions?.length ? (
          <div className="flex flex-wrap gap-1">
            {row.permissions.map((perm) => (
              <span
                key={perm}
                className="rounded-md bg-[#4F46E5]/10 px-2 py-0.5 text-xs font-medium text-[#4F46E5]"
              >
                {perm}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-[#64748B]">Standard Faculty</span>
        ),
    },
    {
      key: "approvalAction",
      label: "Approval Action",
      render: (row) => (
        <button
          type="button"
          onClick={async () => {
            setError("");
            setSuccessMsg("");
            try {
              const res = await setFacultyApproval(row._id, !row.isApproved);
              setFaculty((prev) =>
                prev.map((item) =>
                  item._id === row._id ? res.data.data : item
                )
              );
            } catch (err) {
              setError(
                err.response?.data?.message || "Failed to update approval"
              );
            }
          }}
          className="rounded-md px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-[#2563EB]/10"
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
          {isAdmin && (
            <button
              type="button"
              onClick={() => openPermissionsModal(row)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-[#4F46E5] hover:bg-[#4F46E5]/10"
            >
              Permissions
            </button>
          )}
          <Link
            to={`/admin/faculty/${row._id}/edit`}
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
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Faculty</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage faculty members, approvals, and delegated permissions
          </p>
        </div>

        <Link to="/admin/faculty/new">
          <Button>+ Add Faculty</Button>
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

      {successMsg && (
        <div
          role="status"
          className="rounded-lg border border-[#16A34A]/30 bg-[#16A34A]/10 px-4 py-3 text-sm text-[#16A34A]"
        >
          {successMsg}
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
        isOpen={Boolean(permTarget)}
        onClose={() => setPermTarget(null)}
        title={`Manage Permissions — ${permTarget?.name || ""}`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setPermTarget(null)}
              disabled={savingPerms}
            >
              Cancel
            </Button>
            <Button onClick={handleSavePermissions} loading={savingPerms}>
              Save Permissions
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-[#64748B]">
            Grant additional administrative permissions while keeping{" "}
            <span className="font-semibold text-[#0F172A]">
              {permTarget?.email}
            </span>{" "}
            as a <span className="font-semibold text-[#0F172A]">faculty</span>{" "}
            account.
          </p>

          <div className="space-y-2.5">
            <label className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 opacity-80">
              <input
                type="checkbox"
                checked
                disabled
                className="mt-0.5 h-4 w-4 accent-[#2563EB]"
              />
              <div>
                <span className="block text-sm font-medium text-[#0F172A]">
                  View Courses{" "}
                  <span className="text-xs font-normal text-[#64748B]">
                    (view_courses — default)
                  </span>
                </span>
                <span className="block text-xs text-[#64748B]">
                  Access assigned courses and enrolled students
                </span>
              </div>
            </label>

            {FACULTY_PERMISSION_OPTIONS.map((option) => {
              const checked = selectedPermissions.includes(option.key);
              return (
                <label
                  key={option.key}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3 transition-colors hover:bg-[#F8FAFC]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePermission(option.key)}
                    className="mt-0.5 h-4 w-4 accent-[#2563EB]"
                  />
                  <div>
                    <span className="block text-sm font-medium text-[#0F172A]">
                      {option.label}{" "}
                      <span className="text-xs font-normal text-[#64748B]">
                        ({option.key})
                      </span>
                    </span>
                    <span className="block text-xs text-[#64748B]">
                      {option.description}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </Modal>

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
          <span className="font-semibold text-[#0F172A]">
            {deleteTarget?.name}
          </span>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
