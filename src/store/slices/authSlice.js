import { createSlice } from "@reduxjs/toolkit";

const TOKEN_KEY = "ats_auth_token";
const USER_KEY = "ats_auth_user";

const getStoredToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
};

const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const initialUser = getStoredUser();
const initialToken = getStoredToken();

const initialState = {
  token: initialToken,
  user: initialUser,
  role: initialUser?.role || null,
  isAuthenticated: Boolean(initialToken),
  status: "idle",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.role = user?.role || null;
      state.isAuthenticated = Boolean(token);
      state.status = "succeeded";

      if (typeof window !== "undefined") {
        if (token) {
          localStorage.setItem(TOKEN_KEY, token);
        } else {
          localStorage.removeItem(TOKEN_KEY);
        }

        if (user) {
          localStorage.setItem(USER_KEY, JSON.stringify(user));
        } else {
          localStorage.removeItem(USER_KEY);
        }
      }
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.status = "idle";
      if (typeof window !== "undefined") {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    },
    updateUserRole(state, action) {
      const newRole = action.payload;
      if (state.user) {
        state.user.role = newRole;
        state.role = newRole;
        if (typeof window !== "undefined") {
          localStorage.setItem(USER_KEY, JSON.stringify(state.user));
        }
      }
    },
  },
});

export const { setCredentials, logout, updateUserRole } = authSlice.actions;
export const selectCurrentUser = (state) => state.auth.user;
export const selectCurrentToken = (state) => state.auth.token;
export const selectCurrentRole = (state) => state.auth.role;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;

export default authSlice.reducer;
