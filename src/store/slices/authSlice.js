import { createSlice } from "@reduxjs/toolkit";

const TOKEN_KEY = "ats_auth_token";
const USER_KEY = "ats_auth_user";

const storedToken = localStorage.getItem(TOKEN_KEY);
let storedUser = null;
try {
  const raw = localStorage.getItem(USER_KEY);
  if (raw) storedUser = JSON.parse(raw);
} catch {
  storedUser = null;
}

const initialState = {
  token: storedToken || null,
  user: storedUser || null,
  role: storedUser?.role || null,
  isAuthenticated: Boolean(storedToken),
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
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.status = "idle";
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    },
    updateUserRole(state, action) {
      const newRole = action.payload;
      if (state.user) {
        state.user.role = newRole;
        state.role = newRole;
        localStorage.setItem(USER_KEY, JSON.stringify(state.user));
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
