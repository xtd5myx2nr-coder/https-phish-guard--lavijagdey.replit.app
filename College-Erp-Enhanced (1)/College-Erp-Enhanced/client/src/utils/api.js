import axios from "axios";

const API = axios.create({ baseURL: "/api" });

API.interceptors.request.use((config) => {
  const admin   = JSON.parse(localStorage.getItem("admin"));
  const faculty = JSON.parse(localStorage.getItem("faculty"));
  const student = JSON.parse(localStorage.getItem("student"));
  const token   = admin?.token || faculty?.token || student?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;
