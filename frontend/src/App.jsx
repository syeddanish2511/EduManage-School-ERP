import { useEffect, useMemo, useState } from "react";

const API = "http://127.0.0.1:5000/api";

function App() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [form, setForm] = useState({ name: "", admission_number: "", class_id: "" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  async function loadClasses() {
    const response = await fetch(`${API}/classes`);
    if (!response.ok) throw new Error("Could not load classes.");
    setClasses(await response.json());
  }

  async function loadStudents() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (classId) params.set("class_id", classId);
      const response = await fetch(`${API}/students?${params.toString()}`);
      if (!response.ok) throw new Error("Could not load students.");
      setStudents(await response.json());
      setApiError("");
    } catch {
      setApiError("Cannot connect to the server. Make sure the Flask backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClasses().catch(() => setApiError("Cannot connect to the backend. Start Flask and refresh this page."));
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 250);
    return () => clearTimeout(timer);
  }, [search, classId]);

  const totalStudents = useMemo(() => students.length, [students]);
  const selectedClassName = classes.find(item => String(item.id) === classId)?.name;

  function updateField(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: "" }));
    setSuccess("");
  }

  async function submitStudent(event) {
    event.preventDefault();
    setErrors({});
    setSuccess("");
    try {
      const response = await fetch(`${API}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.errors || { general: result.error || "Please check your details." });
        return;
      }
      setForm({ name: "", admission_number: "", class_id: "" });
      setSearch("");
      setClassId("");
      setSuccess(`${result.name} was added successfully.`);
      await loadStudents();
    } catch {
      setErrors({ general: "Could not save the student. Check that the backend is running." });
    }
  }

  function clearFilters() {
    setSearch("");
    setClassId("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">E</span><span>EduManage</span></div>
        <div className="side-label">WORKSPACE</div>
        <div className="nav-item active"><span>▦</span> Student directory</div>
        <div className="sidebar-bottom"><div className="avatar">SA</div><div><strong>School Admin</strong><small>Administrator</small></div></div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><span className="eyebrow">SCHOOL MANAGEMENT</span><h1>Student directory</h1></div>
          <div className="admin-chip"><span className="online-dot"></span> Admin workspace</div>
        </header>

        {apiError && <div className="alert error">{apiError}</div>}

        <section className="welcome-row">
          <div><h2>Good day, Administrator <span>✦</span></h2><p>Manage your student records in one simple place.</p></div>
          <div className="date-pill">ACADEMIC RECORDS</div>
        </section>

        <section className="stats-grid">
          <article className="stat-card"><div className="stat-icon blue">♙</div><div><span>Students shown</span><strong>{totalStudents.toString().padStart(2, "0")}</strong><small>Matching your filters</small></div></article>
          <article className="stat-card"><div className="stat-icon purple">▤</div><div><span>Classes</span><strong>{classes.length.toString().padStart(2, "0")}</strong><small>Available classes</small></div></article>
          <article className="stat-card"><div className="stat-icon green">✓</div><div><span>Directory status</span><strong className="status-word">Active</strong><small>Database connected</small></div></article>
        </section>

        <section className="content-grid">
          <div className="panel directory-panel">
            <div className="panel-heading"><div><h3>All students</h3><p>Search and manage enrolled students</p></div><span className="count-badge">{students.length} records</span></div>
            <div className="filters">
              <label className="search-box"><span>⌕</span><input aria-label="Search students" placeholder="Search name or admission no." value={search} onChange={event => setSearch(event.target.value)} /></label>
              <select aria-label="Filter by class" value={classId} onChange={event => setClassId(event.target.value)}><option value="">All classes</option>{classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
              {(search || classId) && <button className="clear-button" onClick={clearFilters}>Clear</button>}
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>STUDENT NAME</th><th>ADMISSION NO.</th><th>CLASS</th></tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan="3" className="empty-state">Loading student records…</td></tr> :
                    students.length ? students.map(student => <tr key={student.id}><td><div className="student-cell"><span className="student-avatar">{student.name.split(" ").map(part => part[0]).slice(0,2).join("").toUpperCase()}</span><strong>{student.name}</strong></div></td><td><span className="admission-code">{student.admission_number}</span></td><td><span className="class-tag">{student.class_name}</span></td></tr>) :
                    <tr><td colSpan="3" className="empty-state"><div className="empty-icon">⌕</div><strong>No students found</strong><span>Try another search or change the class filter.</span><button onClick={clearFilters}>Clear filters</button></td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer">Showing {students.length} matching {students.length === 1 ? "student" : "students"}{selectedClassName ? ` in ${selectedClassName}` : ""}</div>
          </div>

          <div className="panel form-panel">
            <div className="panel-heading"><div><h3>Add a student</h3><p>Enter the student's details below</p></div><span className="plus-icon">＋</span></div>
            {success && <div className="alert success" role="status">{success}</div>}
            {errors.general && <div className="alert error">{errors.general}</div>}
            <form onSubmit={submitStudent} noValidate>
              <label htmlFor="student-name">Student name <span>*</span></label>
              <input id="student-name" name="name" value={form.name} onChange={updateField} placeholder="e.g. Priya Sharma" />
              {errors.name && <small className="field-error">{errors.name}</small>}
              <label htmlFor="admission-number">Admission number <span>*</span></label>
              <input id="admission-number" name="admission_number" value={form.admission_number} onChange={updateField} placeholder="e.g. ADM007" />
              {errors.admission_number && <small className="field-error">{errors.admission_number}</small>}
              <label htmlFor="student-class">Class <span>*</span></label>
              <select id="student-class" name="class_id" value={form.class_id} onChange={updateField}>
                <option value="">Select a class</option>{classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              {errors.class_id && <small className="field-error">{errors.class_id}</small>}
              <div className="form-note"><span>ⓘ</span> All fields are required. Admission numbers must be unique.</div>
              <button className="submit-button" type="submit">＋ Add student</button>
            </form>
          </div>
        </section>
        <footer>EduManage <span>•</span> Student records made simple</footer>
      </main>
    </div>
  );
}

export default App;
