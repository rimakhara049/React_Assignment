import { createSlice, createSelector } from "@reduxjs/toolkit";

// Record shape: { studentId, date, subject, status: 'P' | 'A' | 'PL' | 'E' | 'L' }
const attendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    records: JSON.parse(localStorage.getItem("att_records")) || [],
    threshold: 45,
  },
  reducers: {
    markAttendance: (state, action) => {
      const { studentId, date, subject, status } = action.payload;
      // Prevent duplicate entry for same student, subject, and date by updating in-place
      const existingIndex = state.records.findIndex(
        (r) => r.studentId === studentId && r.date === date && r.subject === subject
      );
      if (existingIndex !== -1) {
        state.records[existingIndex].status = status;
      } else {
        state.records.push({ studentId, date, subject, status });
      }
    },
    setThreshold: (state, action) => {
      state.threshold = Number(action.payload);
    },
  },
});

export const { markAttendance, setThreshold } = attendanceSlice.actions;

// Memoized Selector: Student-wise Attendance Percentages & Threshold Alerts
export const selectStudentAttendanceStats = createSelector(
  [(state) => state.students.list, (state) => state.attendance.records, (state) => state.attendance.threshold],
  (students, records, threshold) => {
    return students.map((student) => {
      const studentRecords = records.filter((r) => r.studentId === student.id);
      const totalClasses = studentRecords.length;
      // Count Present (P), Placement (PL), and Official Engagement (E) toward attended classes
      const attended = studentRecords.filter((r) => ["P", "PL", "E"].includes(r.status)).length;
      const absent = studentRecords.filter((r) => r.status === "A").length;
      const late = studentRecords.filter((r) => r.status === "L").length;
      const percentage = totalClasses === 0 ? 100 : Number(((attended / totalClasses) * 100).toFixed(1));

      return {
        ...student,
        totalClasses,
        attended,
        absent,
        late,
        percentage,
        belowThreshold: totalClasses > 0 && percentage < threshold,
      };
    });
  }
);

export default attendanceSlice.reducer;