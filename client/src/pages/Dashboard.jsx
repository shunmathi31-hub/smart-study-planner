
import { useState, useEffect } from "react";
import "./Dashboard.css";

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Dashboard() {
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [sessions, setSessions] = useState([]);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");

  const [selectedDate, setSelectedDate] = useState(getToday());
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const API = "http://localhost:5000/api/study";

  useEffect(() => {
    fetch(API)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setSessions(Array.isArray(data) ? data : []);
      })
      .catch((error) => console.log("Fetch Error:", error));
  }, []);

  const completed = sessions.filter(s => s.completed).length;
  const pending = sessions.length - completed;

  const progress = sessions.length
    ? Math.round((completed / sessions.length) * 100)
    : 0;

  // Calendar calculations
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const startingDay = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(startingDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  const monthName = calendarMonth.toLocaleString("en-US", {
    month: "long",
    year: "numeric"
  });

  function formatDate(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  const selectedSessions = sessions
    .filter(s => s.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  function changeMonth(direction) {
    setCalendarMonth(
      new Date(year, month + direction, 1)
    );
  }

  async function addSession(e) {
    e.preventDefault();

    if (!subject.trim() || !date || !time) {
      alert("Please fill all fields");
      return;
    }

    const isEditing = editId !== null;
    const sessionData = { subject, date, time, completed: false };

    try {
      const response = await fetch(
        isEditing ? `${API}/${editId}` : API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isEditing ? { subject, date, time } : sessionData
          )
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Something went wrong");
      }

      const data = await response.json();

      if (isEditing) {
        setSessions(prev =>
          prev.map(s => s._id === editId ? data : s)
        );
        setMessage("Study session updated successfully!");
      } else {
        setSessions(prev => [...prev, data]);
        setMessage("Study session added successfully!");
      }

      setSelectedDate(date);
      setCalendarMonth(new Date(
        Number(date.slice(0, 4)),
        Number(date.slice(5, 7)) - 1,
        1
      ));

      setSubject("");
      setDate("");
      setTime("");
      setEditId(null);
    } catch (error) {
      alert(error.message);
    }
  }

  function editSession(session) {
    setSubject(session.subject);
    setDate(session.date);
    setTime(session.time);
    setEditId(session._id);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteSession(id) {
    if (!window.confirm("Delete this study session?")) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Delete failed");

      setSessions(prev => prev.filter(s => s._id !== id));
      setMessage("Study session deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  }

  async function toggleComplete(id) {
    const session = sessions.find(s => s._id === id);

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !session.completed })
      });

      if (!response.ok) throw new Error("Update failed");

      const updated = await response.json();

      setSessions(prev =>
        prev.map(s => s._id === id ? updated : s)
      );
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">📚 StudyFlow</div>

        <p className="menu-label">MENU</p>
        <a className="active" href="#dashboard">▦ Dashboard</a>
        <a href="#progress">◷ My Progress</a>
        <a href="#calendar">▦ Calendar</a>
        <a href="#daily-planner">✧ Daily Planner</a>
        <a href="#study-plan">▤ Study Plan</a>

        <div className="sidebar-bottom">
          <span>Keep learning!</span>
          <small>One step at a time ✨</small>
        </div>
      </aside>

      <main className="main-content" id="dashboard">

        <header className="top-header">
          <div>
            <p className="eyebrow">YOUR PERSONAL LEARNING SPACE</p>
            <h1>Student Dashboard</h1>
            <p className="subtitle">
              Plan your studies. Track your progress. Reach your goals.
            </p>
          </div>
          <div className="profile-circle">S</div>
        </header>

        <section className="welcome-banner">
          <div>
            <p>HELLO, STUDENT 👋</p>
            <h2>Ready to make today productive?</h2>
            <span>Small progress every day leads to big results.</span>
          </div>
          <div className="banner-icon">📖</div>
        </section>

        <section className="stats-grid" id="progress">
          <div className="stat-card purple">
            <span>Total Sessions</span>
            <h2>{sessions.length}</h2>
            <small>All your study sessions</small>
          </div>

          <div className="stat-card green">
            <span>Completed</span>
            <h2>{completed}</h2>
            <small>Sessions finished</small>
          </div>

          <div className="stat-card orange">
            <span>Pending</span>
            <h2>{pending}</h2>
            <small>Sessions to complete</small>
          </div>
        </section>

        {/* SUBJECT SHOWCASE */}
        <section className="subject-showcase">
          <div className="showcase-text">
            <span className="showcase-tag">YOUR STUDY CORNER</span>
            <h2>Learn something amazing today ✨</h2>
            <p>
              Stay focused, stay curious and make every study
              session count.
            </p>
          </div>

          <div className="showcase-art">
            <span className="art-star">✦</span>
            <span className="art-book">📚</span>
            <span className="art-plant">🌷</span>
            <span className="art-pencil">✏️</span>
          </div>
        </section>

        {/* FORM AND PROGRESS */}
        <section className="content-grid">

          <div className="panel form-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">STUDY SCHEDULE</p>
                <h2>{editId !== null ? "Edit Session" : "Add New Session"}</h2>
              </div>
              <span className="heading-icon">✏️</span>
            </div>

            {message && (
              <p className="success-message">✅ {message}</p>
            )}

            <form onSubmit={addSession}>
              <label>Subject Name</label>
              <input
                type="text"
                placeholder="e.g. Python, Java, DBMS"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                required
              />

              <label>Study Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />

              <label>Study Time</label>
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                required
              />

              <button className="primary-btn" type="submit">
                {editId !== null ? "Update Session" : "+ Add Session"}
              </button>

              {editId !== null && (
                <button
                  className="cancel-btn"
                  type="button"
                  onClick={() => {
                    setEditId(null);
                    setMessage("");
                    setSubject("");
                    setDate("");
                    setTime("");
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </div>

          <div className="panel progress-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR ACHIEVEMENT</p>
                <h2>Study Progress</h2>
              </div>
              <span className="heading-icon">🎯</span>
            </div>

            <div
              className="progress-circle"
              style={{
                background: `conic-gradient(#7663e8 ${progress * 3.6}deg, #eeeafa 0deg)`
              }}
            >
              <div className="progress-inner">
                <strong>{progress}%</strong>
                <span>Completed</span>
              </div>
            </div>

            <p className="progress-message">
              {sessions.length === 0
                ? "Add your first study session to begin!"
                : progress === 100
                  ? "Amazing! All sessions completed!"
                  : "Keep going! You're making progress."}
            </p>

            <div className="progress-legend">
              <span>🟢 Completed: {completed}</span>
              <span>🟠 Pending: {pending}</span>
            </div>
          </div>
        </section>

        {/* CALENDAR AND DAILY PLANNER */}
        <section className="planner-layout" id="calendar">

          <div className="panel calendar-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">PLAN YOUR MONTH</p>
                <h2>Study Calendar</h2>
              </div>
              <span className="heading-icon">🗓️</span>
            </div>

            <div className="calendar-header">
              <h3>{monthName}</h3>

              <div className="calendar-navigation">
                <button onClick={() => changeMonth(-1)}>‹</button>
                <button onClick={() => changeMonth(1)}>›</button>
              </div>
            </div>

            <div className="calendar-grid">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                <div className="calendar-weekday" key={day}>
                  {day}
                </div>
              ))}

              {calendarDays.map((day, index) => {
                if (!day) {
                  return <div className="calendar-empty" key={`empty-${index}`} />;
                }

                const dayDate = formatDate(year, month, day);
                const hasSession = sessions.some(s => s.date === dayDate);
                const isSelected = selectedDate === dayDate;
                const isToday = getToday() === dayDate;

                return (
                  <button
                    key={dayDate}
                    className={[
                      "calendar-day",
                      hasSession ? "has-session" : "",
                      isSelected ? "selected" : "",
                      isToday ? "today" : ""
                    ].join(" ")}
                    onClick={() => setSelectedDate(dayDate)}
                    title={hasSession ? "Study session scheduled" : ""}
                  >
                    {day}
                    {hasSession && <span className="calendar-dot" />}
                  </button>
                );
              })}
            </div>

            <div className="calendar-legend">
              <span><i /> Study session</span>
              <span><b /> Selected date</span>
            </div>
          </div>

          <div className="panel daily-planner-panel" id="daily-planner">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR SELECTED DAY</p>
                <h2>Daily Planner</h2>
              </div>
              <span className="heading-icon">✧</span>
            </div>

            <div className="planner-date">
              <span>📅</span>
              <div>
                <strong>
                  {new Date(
                    Number(selectedDate.slice(0, 4)),
                    Number(selectedDate.slice(5, 7)) - 1,
                    Number(selectedDate.slice(8, 10))
                  ).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric"
                  })}
                </strong>
                <small>{selectedSessions.length} study sessions planned</small>
              </div>
            </div>

            {selectedSessions.length === 0 ? (
              <div className="planner-empty">
                <span>☁️</span>
                <h3>No plans for this day</h3>
                <p>Select another date or add a new study session.</p>
              </div>
            ) : (
              <div className="planner-session-list">
                {selectedSessions.map(session => (
                  <div className="planner-session" key={session._id}>
                    <div className="planner-time">{session.time}</div>

                    <div className="planner-session-info">
                      <strong>{session.subject}</strong>
                      <span className={session.completed ? "planner-done" : "planner-pending"}>
                        {session.completed ? "✓ Completed" : "● Pending"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ALL STUDY SESSIONS */}
        <section className="study-section" id="study-plan">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR DAILY ROUTINE</p>
              <h2>My Study Plan</h2>
            </div>
            <span className="session-count">{sessions.length} Sessions</span>
          </div>

          {sessions.length === 0 ? (
            <div className="empty-state">
              <span>📚</span>
              <h3>No study sessions yet</h3>
              <p>Add a session above to start planning your studies.</p>
            </div>
          ) : (
            <div className="session-grid">
              {sessions.map(session => (
                <div className="session-card" key={session._id}>
                  <div className="session-top">
                    <span className="subject-icon">📘</span>
                    <span className={session.completed ? "status completed" : "status pending"}>
                      {session.completed ? "Completed" : "Pending"}
                    </span>
                  </div>

                  <h3>{session.subject}</h3>
                  <p>📅 {session.date}</p>
                  <p>⏰ {session.time}</p>

                  <div className="session-actions">
                    <button
                      className="complete-btn"
                      onClick={() => toggleComplete(session._id)}
                    >
                      {session.completed ? "Mark Pending" : "✓ Complete"}
                    </button>

                    <button
                      className="edit-btn"
                      onClick={() => editSession(session)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteSession(session._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer>
          Made with ❤️ for better learning | Smart Study Planner
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
