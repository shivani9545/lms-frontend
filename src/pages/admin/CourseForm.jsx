import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createCourse, getCourseById, updateCourse } from "../../api/courseApi";
import { getAllFaculty } from "../../api/facultyApi";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useAuth } from "../../context/AuthContext";

export default function CourseForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      courseName: "",
      courseCode: "",
      department: "",
      semester: 1,
      description: "",
      instructor: "",
    },
  });

  useEffect(() => {
    let active = true;

    async function loadFormData() {
      try {
        if (user?.role === "admin") {
          const facRes = await getAllFaculty();
          if (active) {
            const uniqueDepts = Array.from(
              new Set(
                (facRes.data.data || [])
                  .map((f) => f.department)
                  .filter(Boolean)
              )
            );
            setDepartments(uniqueDepts);
            setFaculty((facRes.data.data || []).filter((member) => member.role === "faculty"));
          }
        }

        if (isEdit) {
          const courseRes = await getCourseById(id);
          const course = courseRes.data.data;
          if (active && course) {
            reset({
              courseName: course.courseName || "",
              courseCode: course.courseCode || "",
              department: course.department || "",
              semester: course.semester || 1,
              description: course.description || "",
              instructor: course.instructor?._id || course.instructor || "",
            });
          }
        }
      } catch (err) {
        if (active) {
          setServerError(
            err.response?.data?.message || "Failed to load course details"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFormData();
    return () => {
      active = false;
    };
  }, [id, isEdit, reset, user?.role]);

  const onSubmit = async (values) => {
    setServerError("");
    const payload = {
      ...values,
      semester: Number(values.semester),
      instructor: values.instructor || null,
    };

    try {
      if (isEdit) {
        await updateCourse(id, payload);
      } else {
        await createCourse(payload);
      }
      navigate("/admin/courses");
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to save course"
      );
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent" />
        <p className="text-sm text-slate-500">Loading course...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? "Edit Course" : "Create Course"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEdit
              ? "Update course details"
              : "Add a new course to the curriculum"}
          </p>
        </div>
        <Link to="/admin/courses">
          <Button variant="secondary">Back</Button>
        </Link>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Course Code"
            placeholder="CS101"
            required
            error={errors.courseCode?.message}
            {...register("courseCode", {
              required: "Course code is required",
            })}
          />

          <Input
            label="Course Name"
            placeholder="Introduction to Computer Science"
            required
            error={errors.courseName?.message}
            {...register("courseName", {
              required: "Course name is required",
            })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Input
              label="Department"
              placeholder="Computer Science"
              list="faculty-departments"
              required
              error={errors.department?.message}
              {...register("department", {
                required: "Department is required",
              })}
            />
            <datalist id="faculty-departments">
              {departments.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
          </div>

          <Input
            label="Semester (1–8)"
            type="number"
            min={1}
            max={8}
            required
            error={errors.semester?.message}
            {...register("semester", {
              required: "Semester is required",
              min: { value: 1, message: "Semester must be at least 1" },
              max: { value: 8, message: "Semester must be at most 8" },
            })}
          />
        </div>

        {user?.role === "admin" && (
          <div>
            <label htmlFor="instructor" className="mb-1.5 block text-sm font-medium text-slate-700">
              Assign Faculty (optional)
            </label>
            <select
              id="instructor"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              {...register("instructor")}
            >
              <option value="">Not assigned</option>
              {faculty.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} — {member.department}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="description"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            placeholder="Course syllabus and overview..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            {...register("description")}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link to="/admin/courses">
            <Button variant="secondary" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? "Update Course" : "Create Course"}
          </Button>
        </div>
      </form>
    </div>
  );
}
