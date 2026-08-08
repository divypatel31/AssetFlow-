// client/src/lib/api.ts
import axios, { AxiosResponse, AxiosError } from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  // 🚨 SECURITY UPDATE: This single line is what makes cookies work! 
  // It tells the browser to attach the httpOnly cookie to every request.
  withCredentials: true, 
});

// Notice we COMPLETELY DELETED the request interceptor! 
// The browser's native security handles attaching the token now.

// Automatically handle unauthorized/forbidden responses
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // (Removed the localStorage.removeItem line since we don't store it there anymore)
      
      // Only redirect if we aren't already on the login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);