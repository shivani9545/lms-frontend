import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { updateMe } from "../api/authApi";
import Button from "../components/Button";
import Input from "../components/Input";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isStudent = user?.role === "student";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      phone: "",
      address: "",
      name: "",
      specialization: "",
      department: "",
      experience: 0,
    },
  });

  useEffect(() => {
    if (!user) return;
    reset({
      phone: user.phone || "",
      address: user.address || "",
      name: user.name || "",
      specialization: user.specialization || "",
      department: user.department || "",
      experience: user.experience ?? 0,
    });
  }, [user, reset]);

  const onSubmit = async (values) => {
    setServerError("");
    setSuccessMsg("");
    try {
      const payload = isStudent
        ? { phone: values.phone, address: values.address }
        : {
            name: values.name,
            specialization: values.specialization,
            department: values.department,
            experience: Number(values.experience),
          };

      await updateMe(payload);
      await refreshUser();
      setSuccessMsg("Profile updated successfully.");
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to update profile"
      );
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          {isStudent
            ? "View your details and update your contact information"
            : "View and update your profile details"}
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {successMsg}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <dl className="mb-6 grid gap-4 border-b border-slate-100 pb-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Email
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {user?.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Role
            </dt>
            <dd className="mt-1 text-sm font-medium capitalize text-slate-900">
              {user?.role}
            </dd>
          </div>
          {isStudent && (
            <>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Name
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {user?.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Enrollment Number
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {user?.enrollmentNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Department
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {user?.department}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Semester
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  Semester {user?.semester}
                </dd>
              </div>
            </>
          )}
        </dl>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {isStudent ? (
            <>
              <Input
                label="Phone"
                required
                error={errors.phone?.message}
                {...register("phone", {
                  required: "Phone is required",
                  pattern: {
                    value: /^\+?[0-9]{10,15}$/,
                    message: "Enter a valid 10–15 digit phone number",
                  },
                })}
              />

              <Input
                label="Address"
                required
                error={errors.address?.message}
                {...register("address", {
                  required: "Address is required",
                })}
              />
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  required
                  error={errors.name?.message}
                  {...register("name", { required: "Name is required" })}
                />
                <Input
                  label="Department"
                  required
                  error={errors.department?.message}
                  {...register("department", {
                    required: "Department is required",
                  })}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Specialization"
                  required
                  error={errors.specialization?.message}
                  {...register("specialization", {
                    required: "Specialization is required",
                  })}
                />
                <Input
                  label="Experience (years)"
                  type="number"
                  min={0}
                  required
                  error={errors.experience?.message}
                  {...register("experience", {
                    required: "Experience is required",
                    min: { value: 0, message: "Cannot be negative" },
                  })}
                />
              </div>
            </>
          )}

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
