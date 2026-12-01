import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createStudent,
  getStudentById,
  updateStudent,
} from "../../api/studentApi";
import Button from "../../components/Button";
import Input from "../../components/Input";

export default function StudentForm() {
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
      phone: "",
      dob: "",
      gender: "male",
      address: "",
      enrollmentNumber: "",
      department: "",
      semester: 1,
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    getStudentById(id)
      .then((res) => {
        const s = res.data.data;
        if (active && s) {
          reset({
            name: s.name || "",
            email: s.email || "",
            password: "",
            phone: s.phone || "",
            dob: s.dob ? s.dob.slice(0, 10) : "",
            gender: s.gender || "male",
            address: s.address || "",
            enrollmentNumber: s.enrollmentNumber || "",
            department: s.department || "",
            semester: s.semester || 1,
          });
        }
      })
      .catch((err) => {
        if (active) {
          setServerError(
            err.response?.data?.message || "Failed to load student details"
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
          phone: values.phone,
          dob: values.dob,
          gender: values.gender,
          address: values.address,
          department: values.department,
          semester: Number(values.semester),
        };
        await updateStudent(id, payload);
      } else {
        await createStudent({
          ...values,
          semester: Number(values.semester),
        });
      }
      navigate("/admin/students");
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to save student"
      );
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
        <p className="text-sm text-[#64748B]">Loading student...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            {isEdit ? "Edit Student" : "Create Student"}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {isEdit
              ? "Update student profile details"
              : "Enroll a new student into the LMS"}
          </p>
        </div>
        <Link to="/admin/students">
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
            placeholder="Jane Doe"
            required
            error={errors.name?.message}
            {...register("name", { required: "Name is required" })}
          />

          <Input
            label="Email"
            type="email"
            placeholder="jane@example.com"
            required
            disabled={isEdit}
            error={errors.email?.message}
            {...register("email", {
              required: !isEdit && "Email is required",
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
            label="Enrollment Number"
            placeholder="ENR2026001"
            required
            disabled={isEdit}
            error={errors.enrollmentNumber?.message}
            {...register("enrollmentNumber", {
              required: !isEdit && "Enrollment number is required",
            })}
          />

          <Input
            label="Phone"
            placeholder="+919876543210"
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
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Date of Birth"
            type="date"
            required
            error={errors.dob?.message}
            {...register("dob", { required: "Date of birth is required" })}
          />

          <div>
            <label
              htmlFor="gender"
              className="mb-1.5 block text-sm font-medium text-[#0F172A]"
            >
              Gender<span className="ml-0.5 text-[#DC2626]">*</span>
            </label>
            <select
              id="gender"
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              {...register("gender", { required: "Gender is required" })}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            {errors.gender && (
              <p className="mt-1 text-xs text-[#DC2626]">
                {errors.gender.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Department"
            placeholder="Computer Science"
            required
            error={errors.department?.message}
            {...register("department", { required: "Department is required" })}
          />

          <Input
            label="Semester (1–8)"
            type="number"
            min={1}
            max={8}
            required
            error={errors.semester?.message}
            {...register("semester", {
              required: "Semester is required",
              min: { value: 1, message: "Minimum semester is 1" },
              max: { value: 8, message: "Maximum semester is 8" },
            })}
          />
        </div>

        <Input
          label="Address"
          placeholder="123 Campus Road, City"
          required
          error={errors.address?.message}
          {...register("address", { required: "Address is required" })}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Link to="/admin/students">
            <Button variant="secondary" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? "Update Student" : "Create Student"}
          </Button>
        </div>
      </form>
    </div>
  );
}
