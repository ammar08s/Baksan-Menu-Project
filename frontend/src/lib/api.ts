import axios from "axios";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "/api"
).replace(/\/+$/, "")

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  
});

let csrfToken: string | null =  null;

export function setCsrfToken(token: string | null){
  csrfToken = token;
}

const STATE_CHANGING_METHODS = new Set(["post", "put", "patch", "delete"]);

api.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase();

  if (csrfToken && method && STATE_CHANGING_METHODS.has(method)){
    config.headers.set("X-CSRF-Token", csrfToken);
  }

  return config
})