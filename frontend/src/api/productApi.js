import axios from "axios";

const apiBaseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({
  baseURL: apiBaseURL,
});

console.log("API baseURL:", apiBaseURL);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);
export const getAnalytics = () => api.get("/products/analytics");

export const createProduct = (data) => api.post("/products", data);
export const getProducts = (opts) => api.get("/products", opts);

export const analyzeFood = (data) => api.post("/analyze", data);

export default api;
