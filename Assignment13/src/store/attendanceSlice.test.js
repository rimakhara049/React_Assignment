import { describe, it, expect } from "vitest";
import attendanceReducer, { markAttendance, selectStudentAttendanceStats } from "./attendanceSlice";

describe("attendanceSlice duplicate prevention & percentage selector", () => {
  it("prevents duplicate records for the same student, subject, and date and calculates %", () => {
    let state = attendanceReducer(
      undefined,
      markAttendance({ studentId: "STU101", date: "2026-12-08", subject: "CV", status: "A" })
    );
    // Re-marking the same student/date/subject should update rather than duplicate
    state = attendanceReducer(
      state,
      markAttendance({ studentId: "STU101", date: "2026-12-08", subject: "CV", status: "PL" })
    );

    expect(state.records.length).toBe(1);
    expect(state.records[0].status).toBe("PL");

    const stats = selectStudentAttendanceStats({
      students: { list: [{ id: "STU101", name: "Souvik Das" }] },
      attendance: state,
    });
    expect(stats[0].percentage).toBe(100);
  });
});