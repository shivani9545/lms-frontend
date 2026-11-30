import axios from "./axiosInstance";

export const getStudents = () => axios.get("/students");
export const getStudentById = (id) => axios.get(`/students/${id}`);
export const createStudent = (data) => axios.post("/students", data);
export const updateStudent = (id, data) => axios.put(`/students/${id}`, data);
export const deleteStudent = (id) => axios.delete(`/students/${id}`);
