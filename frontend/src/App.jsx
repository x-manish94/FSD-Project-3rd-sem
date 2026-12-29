import { useCallback, useEffect, useMemo, useState } from "react";

const INITIAL_FORM = {
  rollNumber: "",
  name: "",
  email: "",
  age: "",
  course: "B.Tech CSE",
  section: "CSE-23",
};

const COURSE_OPTIONS = ["B.Tech CSE", "B.Tech IT", "B.Tech AI/ML", "BCA", "MCA"];

export default function App() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [dbStatus, setDbStatus] = useState("checking");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ text: "", type: "" });

  const showNotice = useCallback((text, type = "success") => {
    setNotice({ text, type });
  }, []);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setDbStatus(data.db === "connected" ? "connected" : "disconnected");
    } catch {
      setDbStatus("disconnected");
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (courseFilter !== "All") params.set("course", courseFilter);

      const query = params.toString();
      const res = await fetch(`/api/students${query ? `?${query}` : ""}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load students");
      }

      setStudents(data.students || []);
      setCourses(data.courses || []);
      setDbStatus("connected");
    } catch (err) {
      setNotice({ text: err.message, type: "error" });
    } finally {
      setLoading(false);
    }
  }, [search, courseFilter]);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const stats = useMemo(() => {
    const total = students.length;
    const avgAge =
      total > 0
        ? (students.reduce((sum, s) => sum + (Number(s.age) || 0), 0) / total).toFixed(1)
        : "—";
    return {
      total,
      activeCourses: courses.length,
      avgAge,
    };
  }, [students, courses]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setNotice({ text: "", type: "" });

    try {
      const payload = {
        ...form,
        age: Number(form.age),
      };

      const res = await fetch(editingId ? `/api/students/${editingId}` : "/api/students", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not save student");
      }

      showNotice(editingId ? "Student updated successfully." : "Student added successfully.");
      resetForm();
      await fetchStudents();
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(student) {
    setEditingId(student._id);
    setForm({
      rollNumber: student.rollNumber || "",
      name: student.name || "",
      email: student.email || "",
      age: String(student.age ?? ""),
      course: student.course || "B.Tech CSE",
      section: student.section || "CSE-23",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(student) {
    const confirmed = window.confirm(`Delete ${student.name} (${student.rollNumber})?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/students/${student._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not delete student");
      }

      showNotice(`Deleted ${student.name}.`);
      if (editingId === student._id) resetForm();
      await fetchStudents();
    } catch (err) {
      showNotice(err.message, "error");
    }
  }

  const allCourseFilters = useMemo(() => {
    const set = new Set([...COURSE_OPTIONS, ...courses]);
    return ["All", ...Array.from(set).sort()];
  }, [courses]);

  return (
    <div className="page">
      <header className="hero">
        <div className="container hero-inner">
          <div>
            <p className="eyebrow">FSD Workshop-I • 25VA351</p>
            <h1>Student Management System</h1>
            <p className="subtitle">
              Full-stack MERN application built with MongoDB, Express.js, React, and Node.js.
            </p>
          </div>
          <span className={`status-pill ${dbStatus}`}>
            <span className="dot" />
            {dbStatus === "connected"
              ? "MongoDB Connected"
              : dbStatus === "checking"
                ? "Checking DB..."
                : "DB Disconnected"}
          </span>
        </div>
      </header>

      <main className="container">
        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Visible Students</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active Courses</span>
            <strong className="stat-value">{stats.activeCourses}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Average Age</span>
            <strong className="stat-value">{stats.avgAge}</strong>
          </div>
        </section>

        {notice.text && (
          <div className={`alert ${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button type="button" className="alert-close" onClick={() => setNotice({ text: "", type: "" })}>
              ×
            </button>
          </div>
        )}

        <div className="workspace-grid">
          <section className="card">
            <h2>{editingId ? "Edit Student" : "Add Student"}</h2>
            <form onSubmit={handleSubmit} className="form">
              <div className="form-row">
                <label>
                  Roll Number
                  <input
                    name="rollNumber"
                    value={form.rollNumber}
                    onChange={handleChange}
                    placeholder="e.g., 25CSE001"
                    required
                  />
                </label>
                <label>
                  Section
                  <input
                    name="section"
                    value={form.section}
                    onChange={handleChange}
                    placeholder="CSE-23"
                    required
                  />
                </label>
              </div>

              <label>
                Full Name
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g., Ananya Sharma"
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="ananya@example.com"
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  Age
                  <input
                    type="number"
                    name="age"
                    min="15"
                    max="100"
                    value={form.age}
                    onChange={handleChange}
                    placeholder="20"
                    required
                  />
                </label>
                <label>
                  Course
                  <select name="course" value={form.course} onChange={handleChange}>
                    {COURSE_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn primary" disabled={submitting}>
                  {submitting ? "Saving..." : editingId ? "Update Student" : "Add Student"}
                </button>
                {editingId && (
                  <button type="button" className="btn secondary" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="card">
            <div className="toolbar">
              <h2>Student Records</h2>
              <div className="filters">
                <input
                  type="search"
                  placeholder="Search name, roll no, email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
                  {allCourseFilters.map((c) => (
                    <option key={c} value={c}>
                      {c === "All" ? "All Courses" : c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Sec</th>
                    <th>Age</th>
                    <th>Enrolled</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="empty">
                        Loading records...
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="empty">
                        {dbStatus === "connected"
                          ? "No student records found. Add your first student!"
                          : "Connect MongoDB via MONGO_URI to view and manage student records."}
                      </td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr key={student._id}>
                        <td className="mono">{student.rollNumber}</td>
                        <td>
                          <div className="student-name">{student.name}</div>
                          <div className="student-email">{student.email}</div>
                        </td>
                        <td>
                          <span className="badge">{student.course}</span>
                        </td>
                        <td>{student.section}</td>
                        <td>{student.age}</td>
                        <td>
                          {student.enrollmentDate
                            ? new Date(student.enrollmentDate).toLocaleDateString()
                            : "—"}
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn small edit"
                              onClick={() => handleEdit(student)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn small delete"
                              onClick={() => handleDelete(student)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          Built by <strong>Krish Katiyar</strong> (CSE-23) • MERN Student Management System
        </div>
      </footer>
    </div>
  );
}
