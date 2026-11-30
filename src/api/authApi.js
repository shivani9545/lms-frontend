import axios from "./axiosInstance";

export const loginUser = (credentials) => axios.post("/auth/login", credentials);
export const getMe = () => axios.get("/auth/me");
export const updateMe = (data) => axios.put("/auth/me", data);
