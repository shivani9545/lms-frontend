import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createFaculty,
  getFacultyById,
  updateFaculty,
} from "../../api/facultyApi";
import Button from "../../components/Button";
import Input from "../../components/Input";

export default function FacultyForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      employeeId: "",
      specialization: "",
      department: "",
      experience: 0,
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    getFacultyById(id)
      .then((res) => {
        const f = res.data.data;
        if (active && f) {
          reset({
            name: f.name || "",
            email: f.email || "",
            password: "",
            employeeId: f.employeeId || "",
            specialization: f.specialization || "",
            department: f.department || "",
            experience: f.experience ?? 0,
          });
        }
      })
      .catch((err) => {
        if (active) {
          setServerError(
            err.response?.data?.message || "Failed to load faculty details"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit, reset]);

  const onSubmit = async (values) => {
    setServerError("");
    try {
      if (isEdit) {
        const payload = {
          name: values.name,
          email: values.email,
          employeeId: values.employeeId,
          specialization: values.specialization,
          department: values.department,
          experience: Number(values.experience),
        };
        await updateFaculty(id, payload);
      } else {
        await createFaculty({
          ...values,
          experience: Number(values.experience),
        });
      }
      navigate("/admin/faculty");
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to save faculty member"
      );
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
        <p className="text-sm text-[#64748B]">Loading faculty member...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            {isEdit ? "Edit Faculty" : "Create Faculty"}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {isEdit
              ? "Update faculty member details"
              : "Add a new faculty member"}
          </p>
        </div>
        <Link to="/admin/faculty">
          <Button variant="secondary">Back</Button>
        </Link>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-3 text-sm text-[#DC2626]"
        >
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            placeholder="Dr. Alan Turing"
            required
            error={errors.name?.message}
            {...register("name", { required: "Name is required" })}
          />

          <Input
            label="Email"
            type="email"
            placeholder="alan@example.com"
            required
            error={errors.email?.message}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email",
              },
            })}
          />
        </div>

        {!isEdit && (
          <Input
            label="Password"
            type="password"
            placeholder="Minimum 8 characters"
            required
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
            })}
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Employee ID"
            placeholder="FAC2026001"
            required
            error={errors.employeeId?.message}
            {...register("employeeId", { required: "Employee ID is required" })}
          />

          <Input
            label="Department"
            placeholder="Computer Science"
            required
            error={errors.department?.message}
            {...register("department", { required: "Department is required" })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Specialization"
            placeholder="Algorithms & AI"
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
              min: { value: 0, message: "Experience cannot be negative" },
            })}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link to="/admin/faculty">
            <Button variant="secondary" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? "Update Faculty" : "Create Faculty"}
          </Button>
        </div>
      </form>
    </div>
  );
}
