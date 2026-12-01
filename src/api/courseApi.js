import axios from "./axiosInstance";

export const getCourses = () => axios.get("/courses");
export const getCourseById = (id) => axios.get(`/courses/${id}`);
export const getCourseInstructors = () => axios.get("/courses/instructors");
export const createCourse = (data) => axios.post("/courses", data);
export const updateCourse = (id, data) => axios.put(`/courses/${id}`, data);
export const deleteCourse = (id) => axios.delete(`/courses/${id}`);

export const enrollStudent = (courseId, studentId) => axios.post(`/courses/${courseId}/enroll`, { studentId });
export const removeEnrollment = (courseId, studentId) => axios.delete(`/courses/${courseId}/enroll/${studentId}`);
