import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import { AuthProvider } from "./context/AuthContext";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import CourseForm from "./pages/admin/CourseForm";
import CourseList from "./pages/admin/CourseList";
import FacultyForm from "./pages/admin/FacultyForm";
import FacultyList from "./pages/admin/FacultyList";
import StudentForm from "./pages/admin/StudentForm";
import StudentList from "./pages/admin/StudentList";
import FacultyCourseDetails from "./pages/faculty/CourseDetails";
import FacultyMyCourses from "./pages/faculty/MyCourses";
import StudentCourseDetails from "./pages/student/CourseDetails";
import StudentMyCourses from "./pages/student/MyCourses";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Shared routes for all logged-in users */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />

          {/* Admin-only faculty management */}
          <Route
            path="/admin/faculty"
            element={
              <PrivateRoute roles={["admin"]}>
                <FacultyList />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/faculty/new"
            element={
              <PrivateRoute roles={["admin"]}>
                <FacultyForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/faculty/:id/edit"
            element={
              <PrivateRoute roles={["admin"]}>
                <FacultyForm />
              </PrivateRoute>
            }
          />

          {/* Student management (admin and faculty) */}
          <Route
            path="/admin/students"
            element={
              <PrivateRoute roles={["admin"]}>
                <StudentList />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/students/new"
            element={
              <PrivateRoute roles={["admin"]}>
                <StudentForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/students/:id/edit"
            element={
              <PrivateRoute roles={["admin"]}>
                <StudentForm />
              </PrivateRoute>
            }
          />

          {/* Course management (admin and faculty) */}
          <Route
            path="/admin/courses"
            element={
              <PrivateRoute roles={["admin", "faculty"]}>
                <CourseList />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/courses/new"
            element={
              <PrivateRoute roles={["admin"]}>
                <CourseForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/courses/:id/edit"
            element={
              <PrivateRoute roles={["admin"]}>
                <CourseForm />
              </PrivateRoute>
            }
          />

          {/* Faculty routes */}
          <Route
            path="/faculty/courses"
            element={
              <PrivateRoute roles={["faculty"]}>
                <FacultyMyCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/faculty/courses/:id"
            element={
              <PrivateRoute roles={["faculty"]}>
                <FacultyCourseDetails />
              </PrivateRoute>
            }
          />

          {/* Student routes */}
          <Route
            path="/student/courses"
            element={
              <PrivateRoute roles={["student"]}>
                <StudentMyCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/courses/:id"
            element={
              <PrivateRoute roles={["student"]}>
                <StudentCourseDetails />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
