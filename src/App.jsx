import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import { PERMISSIONS, ROLES } from "./constants/permissions";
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

          {/* Faculty management (admin or faculty with manage_faculty) */}
          <Route
            path="/admin/faculty"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_FACULTY]}>
                <FacultyList />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/faculty/new"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_FACULTY]}>
                <FacultyForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/faculty/:id/edit"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_FACULTY]}>
                <FacultyForm />
              </PrivateRoute>
            }
          />

          {/* Student management (admin or faculty with view_students / manage_students) */}
          <Route
            path="/admin/students"
            element={
              <PrivateRoute
                permissions={[
                  PERMISSIONS.VIEW_STUDENTS,
                  PERMISSIONS.MANAGE_STUDENTS,
                ]}
              >
                <StudentList />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/students/new"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_STUDENTS]}>
                <StudentForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/students/:id/edit"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_STUDENTS]}>
                <StudentForm />
              </PrivateRoute>
            }
          />

          {/* Course management (admin or faculty with manage_courses) */}
          <Route
            path="/admin/courses"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_COURSES]}>
                <CourseList />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/courses/new"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_COURSES]}>
                <CourseForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/courses/:id/edit"
            element={
              <PrivateRoute permissions={[PERMISSIONS.MANAGE_COURSES]}>
                <CourseForm />
              </PrivateRoute>
            }
          />

          {/* Faculty routes */}
          <Route
            path="/faculty/courses"
            element={
              <PrivateRoute roles={[ROLES.FACULTY]}>
                <FacultyMyCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/faculty/courses/:id"
            element={
              <PrivateRoute roles={[ROLES.FACULTY]}>
                <FacultyCourseDetails />
              </PrivateRoute>
            }
          />

          {/* Student routes */}
          <Route
            path="/student/courses"
            element={
              <PrivateRoute roles={[ROLES.STUDENT]}>
                <StudentMyCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/courses/:id"
            element={
              <PrivateRoute roles={[ROLES.STUDENT]}>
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
