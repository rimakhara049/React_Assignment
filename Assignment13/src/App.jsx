import React, { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { store, updateFilter } from "./store/store";
import { addStudent, deleteStudent } from "./store/studentsSlice";
import { markAttendance, setThreshold, selectStudentAttendanceStats } from "./store/attendanceSlice";
import "./App.css";

function AttendanceDashboard() {
  const dispatch = useDispatch();
  const filters = useSelector((s) => s.filters);
  const records = useSelector((s) => s.attendance.records);
  const threshold = useSelector((s) => s.attendance.threshold);
  const studentStats = useSelector(selectStudentAttendanceStats);

  const [newStu, setNewStu] = useState({ id: "", name: "", department: "BCA", semester: "4", section: "C", email: "" });

  // Filter registered students for active class & search query
  const classStudents = studentStats.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      s.id.toLowerCase().includes(filters.search.toLowerCase());
    const matchDept = filters.department === "All" || s.department === filters.department;
    const matchSem = !filters.semester || s.semester === filters.semester;
    const matchSec = !filters.section || s.section === filters.section;
    return matchSearch && matchDept && matchSem && matchSec;
  });

  // Daily Summary Counters for selected date & subject
  const todayRecords = records.filter((r) => r.date === filters.date && r.subject === filters.subject);
  const presentCount = todayRecords.filter((r) => ["P", "PL", "E"].includes(r.status)).length;
  const absentCount = todayRecords.filter((r) => r.status === "A").length;
  const lateCount = todayRecords.filter((r) => r.status === "L").length;

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStu.id || !newStu.name) return;
    dispatch(addStudent(newStu));
    setNewStu({ id: "", name: "", department: "BCA", semester: "4", section: "C", email: "" });
  };

  const getStudentStatusForDay = (studentId) => {
    const found = todayRecords.find((r) => r.studentId === studentId);
    return found ? found.status : "";
  };

  // Export Monthly/Overall CSV Report
  const exportCSV = () => {
    const headers = ["Student ID,Name,Department,Semester,Section,Total Classes,Attended,Absent,Percentage,Status"];
    const rows = classStudents.map(
      (s) =>
        `${s.id},"${s.name}",${s.department},${s.semester},${s.section},${s.totalClasses},${s.attended},${s.absent},${s.percentage}%,${
          s.belowThreshold ? "LOW ATTENDANCE" : "OK"
        }`
    );
    const blob = new Blob([headers.concat(rows).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_report_${filters.subject}_${filters.date}.csv`;
    a.click();
  };

  return (
    <div style={{ maxWidth: 1100, margin: "auto", padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <h1>Student Attendance Management System (RTK)</h1>

      {/* Session & Class Controls */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", background: "#f4f6f8", padding: 14, borderRadius: 8 }}>
        <input
          type="date" value={filters.date}
          onChange={(e) => dispatch(updateFilter({ key: "date", value: e.target.value }))}
        />
        <select value={filters.subject} onChange={(e) => dispatch(updateFilter({ key: "subject", value: e.target.value }))}>
          <option value="Data Visualization">Data Visualization</option>
          <option value="Computer Vision">Computer Vision</option>
          <option value="React & Redux">React & Redux</option>
        </select>
        <select value={filters.department} onChange={(e) => dispatch(updateFilter({ key: "department", value: e.target.value }))}>
          <option value="All">All Depts</option>
          <option value="BCA">BCA</option>
          <option value="MCA">MCA</option>
        </select>
        <input
          placeholder="Semester (e.g. 4)" style={{ width: 110 }} value={filters.semester}
          onChange={(e) => dispatch(updateFilter({ key: "semester", value: e.target.value }))}
        />
        <input
          placeholder="Section (e.g. C)" style={{ width: 100 }} value={filters.section}
          onChange={(e) => dispatch(updateFilter({ key: "section", value: e.target.value }))}
        />
        <input
          placeholder="Search ID or Name..." value={filters.search}
          onChange={(e) => dispatch(updateFilter({ key: "search", value: e.target.value }))}
        />
      </div>

      {/* Summary Cards */}
      <div style={{ display: "flex", gap: 16, margin: "20px 0" }}>
        <div style={{ padding: 14, border: "1px solid #ddd", borderRadius: 8, flex: 1 }}>
          <strong>Class Strength:</strong> {classStudents.length}
        </div>
        <div style={{ padding: 14, border: "1px solid #ddd", borderRadius: 8, flex: 1, color: "green" }}>
          <strong>Present (P/PL/E):</strong> {presentCount}
        </div>
        <div style={{ padding: 14, border: "1px solid #ddd", borderRadius: 8, flex: 1, color: "red" }}>
          <strong>Absent (A):</strong> {absentCount}
        </div>
        <div style={{ padding: 14, border: "1px solid #ddd", borderRadius: 8, flex: 1, color: "orange" }}>
          <strong>Late (L):</strong> {lateCount}
        </div>
      </div>

      {/* Add Student Form */}
      <form onSubmit={handleAddStudent} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        <input required placeholder="ID (e.g. STU104)" value={newStu.id} onChange={(e) => setNewStu({ ...newStu, id: e.target.value })} />
        <input required placeholder="Full Name" value={newStu.name} onChange={(e) => setNewStu({ ...newStu, name: e.target.value })} />
        <input placeholder="Dept" value={newStu.department} onChange={(e) => setNewStu({ ...newStu, department: e.target.value })} style={{ width: 70 }} />
        <input placeholder="Sem" value={newStu.semester} onChange={(e) => setNewStu({ ...newStu, semester: e.target.value })} style={{ width: 50 }} />
        <input placeholder="Sec" value={newStu.section} onChange={(e) => setNewStu({ ...newStu, section: e.target.value })} style={{ width: 50 }} />
        <input required type="email" placeholder="Email" value={newStu.email} onChange={(e) => setNewStu({ ...newStu, email: e.target.value })} />
        <button type="submit">+ Add Student</button>
      </form>

      {/* Attendance Marking Table */}
      <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", marginBottom: 24 }}>
        <thead>
          <tr style={{ background: "#eee" }}>
            <th>ID</th>
            <th>Name</th>
            <th>Class</th>
            <th>Mark ({filters.date})</th>
            <th>Overall %</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {classStudents.map((stu) => {
            const currentMark = getStudentStatusForDay(stu.id);
            return (
              <tr key={stu.id} style={{ background: stu.belowThreshold ? "#ffe6e6" : "white" }}>
                <td>{stu.id}</td>
                <td>{stu.name} {stu.belowThreshold && <strong style={{ color: "red" }}>(Low!)</strong>}</td>
                <td>{stu.department} Sem-{stu.semester} ({stu.section})</td>
                <td>
                  {[
                    { code: "P", label: "Present" },
                    { code: "A", label: "Absent" },
                    { code: "PL", label: "Placed (PL)" },
                    { code: "E", label: "Official (E)" },
                    { code: "L", label: "Late" },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() =>
                        dispatch(
                          markAttendance({
                            studentId: stu.id,
                            date: filters.date,
                            subject: filters.subject,
                            status: opt.code,
                          })
                        )
                      }
                      style={{
                        marginRight: 4,
                        background: currentMark === opt.code ? "#1976d2" : "#eee",
                        color: currentMark === opt.code ? "#fff" : "#000",
                        border: "none",
                        padding: "4px 8px",
                        cursor: "pointer",
                      }}
                    >
                      {opt.code}
                    </button>
                  ))}
                </td>
                <td><strong>{stu.percentage}%</strong> ({stu.attended}/{stu.totalClasses})</td>
                <td>
                  <button onClick={() => dispatch(deleteStudent(stu.id))}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Threshold & CSV Export */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <label>Minimum Attendance Threshold (%): </label>
          <input
            type="number" value={threshold} style={{ width: 60 }}
            onChange={(e) => dispatch(setThreshold(e.target.value))}
          />
        </div>
        <button onClick={exportCSV} style={{ padding: "8px 16px", background: "#2e7d32", color: "#fff", border: "none" }}>
          Export Attendance Report (CSV)
        </button>
      </div>

      {/* Attendance Percentage Chart */}
      <div style={{ height: 280, border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
        <h3>Student Attendance Percentages</h3>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={classStudents}>
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <ReferenceLine y={threshold} stroke="red" strokeDasharray="3 3" />
            <Bar dataKey="percentage" fill="#1976d2" name="Attendance %" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AttendanceDashboard />
    </Provider>
  );
}