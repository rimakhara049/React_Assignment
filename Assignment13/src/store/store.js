import { configureStore, createSlice } from "@reduxjs/toolkit";
import studentsReducer from "./studentsSlice";
import attendanceReducer from "./attendanceSlice";

export const filterSlice = createSlice({
  name: "filters",
  initialState: {
    search: "",
    department: "All",
    semester: "4",
    section: "C",
    subject: "Data Visualization",
    date: "2026-12-08",
    reportMonth: "2026-12",
  },
  reducers: {
    updateFilter: (state, action) => {
      state[action.payload.key] = action.payload.value;
    },
  },
});

export const { updateFilter } = filterSlice.actions;

const persistenceMiddleware = (store) => (next) => (action) => {
  console.log("[Attendance Logger]", action.type);
  const result = next(action);
  const state = store.getState();
  localStorage.setItem("att_students", JSON.stringify(state.students.list));
  localStorage.setItem("att_records", JSON.stringify(state.attendance.records));
  return result;
};

export const store = configureStore({
  reducer: {
    students: studentsReducer,
    attendance: attendanceReducer,
    filters: filterSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistenceMiddleware),
});