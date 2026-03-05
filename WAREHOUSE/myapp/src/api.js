import axios from "axios";


export const AUTH_API = axios.create({
  baseURL: "http://localhost:8082",
});


export const ORDER_API = axios.create({
  baseURL: "http://localhost:8089",
});


export const INVENTORY_API = axios.create({
  baseURL: "http://localhost:8088",
});


export const AUDIT_API = axios.create({
  baseURL: "http://localhost:8084",
});
export const NOTIFICATION_API = axios.create({
  baseURL: "http://localhost:8085",
});


const attachToken = (api) => {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
};

attachToken(ORDER_API);
attachToken(INVENTORY_API);
attachToken(AUDIT_API);
