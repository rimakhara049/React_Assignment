import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const syncStudentsApi = createAsyncThunk("students/sync", async (students) => {
  await new Promise((res) => setTimeout(res, 300)); // Simulated API call
  return students;
});

const initialStudents = [
  { id: "STU101", name: "Souvik Das", department: "BCA", semester: "4", section: "C", email: "souvik@college.edu" },
  { id: "STU102", name: "Rima Khara", department: "BCA", semester: "4", section: "C", email: "rima@college.edu" },
  { id: "STU103", name: "Arjun Sen", department: "MCA", semester: "2", section: "A", email: "arjun@college.edu" },
];

const studentsSlice = createSlice({
  name: "students",
  initialState: {
    list: JSON.parse(localStorage.getItem("att_students")) || initialStudents,
    status: "idle",
  },
  reducers: {
    addStudent: (state, action) => { state.list.push(action.payload); },
    editStudent: (state, action) => {
      const idx = state.list.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) state.list[idx] = action.payload;
    },
    deleteStudent: (state, action) => {
      state.list = state.list.filter((s) => s.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncStudentsApi.pending, (state) => { state.status = "loading"; })
      .addCase(syncStudentsApi.fulfilled, (state) => { state.status = "succeeded"; })
      .addCase(syncStudentsApi.rejected, (state) => { state.status = "failed"; });
  },
});

export const { addStudent, editStudent, deleteStudent } = studentsSlice.actions;
export default studentsSlice.reducer;