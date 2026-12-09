import axios from "axios";
const api = axios.create({
baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
// Add the login token to every request
api.interceptors.request.use((config) => {
const token = localStorage.getItem("token");
if (token) config.headers.Authorization = `Bearer ${token}`;
return config;
});
// Turns any API error into a readable message
export const getError = (err) =>
err.response?.data?.message || err.message || "Something went wrong";
export default api;