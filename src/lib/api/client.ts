import axios, { isAxiosError } from "axios";
import { toast } from "sonner";
import { getToken } from "@/lib/auth/session";
import { emitAuthEvent } from "@/lib/auth/events";
import { getWorkspaceId, setWorkspaceId } from "@/lib/workspaces/id";
import { USEREND_URL } from "./config";
import { isTokenExhausted } from "./errors";

/** The one HTTP client, on the userend route group. Same Laravel API and auth scheme as Macrid. */
export const api = axios.create({
  baseURL: USEREND_URL,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // The API runs the call inside this workspace (its data, its roles, the owner's tokens).
  const workspace = getWorkspaceId();
  if (token && workspace) config.headers["X-Workspace"] = workspace;
  return config;
});

const AUTH_ROUTES = ["/login", "/register", "/logout"];
let tokenWarningShown = false;
let leavingWorkspace = false;

/** Removed from the workspace (or it was deleted): back to the person's own, once. */
function workspaceGone(error: unknown) {
  if (!isAxiosError(error) || error.response?.status !== 403) return false;
  if (error.response.data?.code !== "workspace_gone" || !getWorkspaceId()) return false;
  if (!leavingWorkspace) {
    leavingWorkspace = true;
    setWorkspaceId(null);
    toast.warning("You're no longer in that workspace, so you're back in your own.");
    setTimeout(() => window.location.assign("/"), 1200);
  }
  return true;
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (workspaceGone(error)) return Promise.reject(error);
    if (!isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }
    if (AUTH_ROUTES.some((route) => error.config?.url?.includes(route))) {
      return Promise.reject(error);
    }

    const body = error.response.data ?? {};
    const appError = typeof body.error === "string" ? body.error : "";
    const message = typeof body.message === "string" ? body.message : "";

    // Out of AI tokens is a plan limit, not an expired session: warn, stay signed in.
    if (isTokenExhausted(appError)) {
      if (!tokenWarningShown) {
        tokenWarningShown = true;
        toast.warning("You've run out of tokens. Upgrade your plan to keep your agents working.");
        setTimeout(() => (tokenWarningShown = false), 5000);
      }
      return Promise.reject(error);
    }

    // Only Laravel's literal "Unauthenticated." ends the session.
    if (message.replace(".", "").trim().toLowerCase() === "unauthenticated") {
      emitAuthEvent("unauthenticated");
    }
    return Promise.reject(error);
  },
);
