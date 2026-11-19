import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isSidebarOpen: true,
  isMobileSidebarOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen(state, action) {
      state.isSidebarOpen = action.payload;
    },
    toggleMobileSidebar(state) {
      state.isMobileSidebarOpen = !state.isMobileSidebarOpen;
    },
    setMobileSidebarOpen(state, action) {
      state.isMobileSidebarOpen = action.payload;
    },
  },
});

export const { toggleSidebar, setSidebarOpen, toggleMobileSidebar, setMobileSidebarOpen } =
  uiSlice.actions;

export const selectIsSidebarOpen = (state) => state.ui.isSidebarOpen;
export const selectIsMobileSidebarOpen = (state) => state.ui.isMobileSidebarOpen;

export default uiSlice.reducer;
