import axios from "axios";
import { TwoFactorEvent } from "../utils/twoFactorEvent";
import toast from "react-hot-toast";
import { requestStarted, requestFinished, trackRequest } from "./serverWake";

const getBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL;

  // Dynamic fallback for local development (supports mobile testing via IP)
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:4001/api`;
  }

  return "http://localhost:4001/api";
};

const API_BASE_URL = getBaseUrl();

const COINGECKO_BASE_URL = import.meta.env.DEV
  ? "/api/coingecko"
  : "https://api.coingecko.com/api/v3";

// Strip only the trailing /api so hosts like api.example.com stay intact
export const SERVER_URL = API_BASE_URL.replace(/\/api\/?$/, "");

// With a same-origin API ("/api", proxied by vercel.json) there's no host to
// derive the socket from, and Vercel can't proxy WebSockets: VITE_WS_URL must
// then point straight at the API host. null disables live updates.
export const BACKEND_WS_URL =
  import.meta.env.VITE_WS_URL || (/^https?:\/\//.test(SERVER_URL) ? SERVER_URL.replace(/^http/, "ws") : null);
if (!BACKEND_WS_URL) {
  console.warn("VITE_WS_URL isn't set, so live order and alert updates are off");
}

// Binance's market-data mirror: same streams as stream.binance.com, but also
// reachable where binance.com is blocked (e.g. the US)
export const BINANCE_WS_URL =
  import.meta.env.VITE_BINANCE_WS_URL || "wss://data-stream.binance.vision";

export const coinGecko = axios.create({
  baseURL: COINGECKO_BASE_URL,
});

coinGecko.interceptors.response.use(
  (response) => {
    const contentType = response.headers["content-type"];
    if (contentType && !contentType.includes("application/json")) {
      // console.warn(
      //   "⚠️ API Warning: Received non-JSON response from CoinGecko proxy (likely HTML fallback). Blocking.",
      // );
      return Promise.reject(
        new Error("Invalid API response format (expected JSON)"),
      );
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  },
);

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// The access token lives only in memory (never localStorage, where any script
// could read it). The httpOnly refresh cookie restores it after a reload.
let memoryToken = null;

export const setMemoryToken = (token) => {
  memoryToken = token;
};

export const getAccessToken = () => memoryToken;

export const SESSION_EXPIRED_EVENT = "nexchain:session-expired";
export const RATE_LIMIT_TOAST = "rate-limit";

// One refresh at a time: concurrent 401s all wait for the same request
let refreshPromise = null;

/**
 * @param {{ track?: boolean }} [options] `track: false` skips the "waking up the server"
 *   notice: the silent startup check on public pages, where most visitors have no session.
 * @returns {Promise<{ accessToken: string, user: object }>}
 */
export const refreshSession = ({ track = true } = {}) => {
  if (!refreshPromise) {
    // Usually the first call after a page load, so it's the one that wakes the server
    const request = axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
      withCredentials: true,
      // Suppress browser's default 401 console error for silent session probes
      validateStatus: (status) => status < 500,
    });
    refreshPromise = (track ? trackRequest(request) : request)
      .then((res) => {
        if (res.status >= 400) throw new Error(res.data?.message || "No active session");
        setMemoryToken(res.data.accessToken);
        return res.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

// Counted once per attempt; settled in the response interceptor below
const finishTracking = (config, answered) => {
  if (config?._wakeTracked) {
    config._wakeTracked = false;
    requestFinished(answered);
  }
};

api.interceptors.request.use(
  (config) => {
    config._wakeTracked = true;
    requestStarted();
    if (memoryToken) {
      config.headers.Authorization = `Bearer ${memoryToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// A wrong password also returns 401; those must not trigger a refresh
// (logout-all is not listed: it needs a valid token, so an expired one should refresh first)
const isAuthEndpoint = (url = "") => /\/auth\/(login|register|refresh|google|logout)(\?|$)/.test(url);

api.interceptors.response.use(
  (response) => {
    finishTracking(response?.config, true);
    const contentType = response?.headers?.["content-type"];
    if (contentType && !contentType.includes("application/json") && !contentType.includes("multipart/form-data")) {
      // Check if response is string and looks like HTML
      if (typeof response.data === 'string' && response.data.trim().startsWith('<')) {
        // console.warn("API Error: Received HTML instead of JSON. Check your API_BASE_URL.");
        return Promise.reject(new Error("Invalid API response: Received HTML (Check API URL)"));
      }
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    finishTracking(originalRequest, !!error.response);

    // Check for 2FA requirement
    if (
      error.response?.status === 403 &&
      error.response?.data?.require2FA &&
      !originalRequest._isRetry
    ) {
      originalRequest._isRetry = true;

      try {
        // Request code from user via Modal
        const code = await TwoFactorEvent.request({});

        // Add code to headers and retry
        originalRequest.headers["X-Admin-2FA-Code"] = code;
        return api(originalRequest);
      } catch {
        return Promise.reject(
          new Error("2FA Authentication Cancelled or Failed"),
        );
      }
    }

    // Expired access token: refresh once, then replay the request
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;

      try {
        const { accessToken } = await refreshSession();
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch {
        // The session is over: let the app sign out and send the user to /auth
        setMemoryToken(null);
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
    }

    // Generic rate-limit notice; callers with a specific message reuse this id
    // to replace it (e.g. the account-reset cooldown)
    if (error.response?.status === 429) {
      toast.error("Too many requests. Please slow down.", { id: RATE_LIMIT_TOAST });
    }

    return Promise.reject(error);
  },
);

export const getData = async (url, params) => {
  const response = await api.get(url, params && { params });
  return response.data;
};

export const getById = async (url, id) => {
  const response = await api.get(`${url}/${id}`);
  return response.data;
};

export const postForm = async (url, formData) => {
  const response = await api.post(url, formData);
  return response.data;
};

export const updateById = async (url, id, updateData) => {
  const response = await api.put(`${url}/${id}`, updateData);
  return response.data;
};

export const deleteById = async (url, id) => {
  const response = await api.delete(`${url}/${id}`);
  return response.data;
};

/** Signs out this device, or with `everywhere` every device on the account */
export const logout = async ({ everywhere = false } = {}) => {
  try {
    await api.post(everywhere ? "/auth/logout-all" : "/auth/logout");
  } finally {
    setMemoryToken(null);
  }
};

export const deleteWatchList = async (url, params) => {
  const response = await api.delete(url, { params });
  return response.data;
};

export default api;
