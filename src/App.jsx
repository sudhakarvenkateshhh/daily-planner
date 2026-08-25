import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from "firebase/auth";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where
} from "firebase/firestore";

import {
  CalendarDays,
  CheckCircle2,
  Circle,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Plus,
  Trash2,
  User,
  X,
  ChevronLeft,
  ChevronRight,
  Pencil
} from "lucide-react";

import { auth, db, googleProvider } from "./firebase";

const pad = n => String(n).padStart(2, "0");

const dateKey = d =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const todayKey = () => dateKey(new Date());

function formatDate(key) {
  if (!key) return "";

  return new Date(key + "T00:00:00").toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatTime(t) {
  if (!t) return "";

  const [h, m] = t.split(":").map(Number);

  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit"
  });
}

/* ================= LOGIN ================= */

function Login() {
  const [loading, setLoading] = useState(false);

  const login = async () => {
    try {
      setLoading(true);

      await signInWithPopup(auth, googleProvider);

    } catch (e) {
      alert("Google login failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-visual">
        <div className="illustration-card">
          <div className="calendar-icon">▦</div>
          <div className="clock">◷</div>
          <div className="person">👨‍💻</div>

          <p>Plan your day. Own your time.</p>
        </div>
      </div>

      <div className="login-card">

        <div className="brand big-brand">
          <CalendarDays size={24} />
          Daily Planner
        </div>

        <h1>Welcome Back!</h1>

        <p>Login to continue and plan your day better.</p>

        <button
          className="google-btn"
          onClick={login}
          disabled={loading}
        >
          <span className="google-g">G</span>

          {loading
            ? "Signing in..."
            : "Continue with Google"}
        </button>

        <div className="or">
          <span></span>
          OR
          <span></span>
        </div>

        <div className="demo-note">
          <b>Secure login</b>
          <br />
          Your tasks are saved to your own account.
        </div>

      </div>
    </div>
  );
}

/* ================= SIDEBAR ================= */

function Sidebar({ page, setPage, logout }) {

  const items = [
    ["dashboard", LayoutDashboard, "Dashboard"],
    ["calendar", CalendarDays, "Calendar"],
    ["tasks", ListTodo, "Tasks"],
    ["completed", CheckCircle2, "Completed"],
    ["profile", User, "Profile"]
  ];

  return (
    <aside className="sidebar">

      <div className="brand">
        <CalendarDays size={22} />
        Daily Planner
      </div>

      <nav>
        {items.map(([id, Icon, label]) => (
          <button
            key={id}
            className={page === id ? "nav active" : "nav"}
            onClick={() => setPage(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <button className="logout" onClick={logout}>
        <LogOut size={18} />
        Logout
      </button>

    </aside>
  );
}

/* ================= CALENDAR ================= */

function Calendar({
  selectedDate,
  setSelectedDate,
  tasks,
  full = false
}) {

  const [view, setView] = useState(() => {
    const d = new Date(selectedDate + "T00:00:00");

    return new Date(
      d.getFullYear(),
      d.getMonth(),
      1
    );
  });

  const year = view.getFullYear();
  const month = view.getMonth();

  const first = new Date(year, month, 1).getDay();

  const days = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const prevDays = new Date(
    year,
    month,
    0
  ).getDate();

  const cells = [];

  for (let i = 0; i < first; i++) {
    cells.push({
      day: prevDays - first + i + 1,
      muted: true,
      date: new Date(
        year,
        month - 1,
        prevDays - first + i + 1
      )
    });
  }

  for (let i = 1; i <= days; i++) {
    cells.push({
      day: i,
      date: new Date(year, month, i)
    });
  }

  while (cells.length % 7) {

    const i = cells.length - first - days + 1;

    cells.push({
      day: i,
      muted: true,
      date: new Date(year, month + 1, i)
    });
  }

  const monthTitle =
    view.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric"
    });

  return (
    <div
      className={
        "calendar-card " +
        (full ? "full-calendar" : "")
      }
    >

      <div className="calendar-head">

        <button
          onClick={() =>
            setView(
              new Date(year, month - 1, 1)
            )
          }
        >
          <ChevronLeft size={18} />
        </button>

        <b>{monthTitle}</b>

        <button
          onClick={() =>
            setView(
              new Date(year, month + 1, 1)
            )
          }
        >
          <ChevronRight size={18} />
        </button>

      </div>

      <div className="weekdays">
        {[
          "SUN",
          "MON",
          "TUE",
          "WED",
          "THU",
          "FRI",
          "SAT"
        ].map(x => (
          <span key={x}>{x}</span>
        ))}
      </div>

      <div className="calendar-grid">

        {cells.map((c, i) => {

          const key = dateKey(c.date);

          const count =
            tasks.filter(
              t => t.date === key
            ).length;

          return (
            <button
              key={i}
              onClick={() =>
                setSelectedDate(key)
              }
              className={`day
                ${c.muted ? "muted" : ""}
                ${selectedDate === key ? "selected" : ""}
              `}
            >

              <span>{c.day}</span>

              {count > 0 && (
                <small>
                  {count} task
                  {count > 1 ? "s" : ""}
                </small>
              )}

            </button>
          );
        })}

      </div>

      <button
        className="today-btn"
        onClick={() => {
          setSelectedDate(todayKey());
          setView(new Date());
        }}
      >
        <CalendarDays size={18} />
        Today
      </button>

    </div>
  );
}

/* ================= TASK MODAL ================= */

function TaskModal({
  close,
  save,
  initial,
  selectedDate
}) {

  const [form, setForm] = useState(
    initial || {
      title: "",
      date: selectedDate,
      startTime: "09:00",
      endTime: "10:00",
      category: "Personal",
      description: ""
    }
  );

  const [saving, setSaving] = useState(false);

  const change = (k, v) =>
    setForm({
      ...form,
      [k]: v
    });

  const submit = async e => {

    e.preventDefault();

    if (!form.title.trim()) {
      return alert(
        "Please enter a task title"
      );
    }

    if (form.startTime >= form.endTime) {
      return alert(
        "End time must be after start time"
      );
    }

    try {

      setSaving(true);

      await save(form);

    } catch (error) {

      alert(
        "Could not save task: " +
        error.message
      );

    } finally {

      setSaving(false);

    }
  };

  return (
    <div className="modal-backdrop">

      <form
        className="modal"
        onSubmit={submit}
      >

        <div className="modal-title">

          <h2>
            {initial
              ? "Edit Task"
              : "Add New Task"}
          </h2>

          <button
            type="button"
            onClick={close}
          >
            <X />
          </button>

        </div>

        <label>
          Task Title

          <input
            value={form.title}
            onChange={e =>
              change(
                "title",
                e.target.value
              )
            }
            placeholder="Enter task title"
          />

        </label>

        <label>
          Date

          <input
            type="date"
            value={form.date}
            onChange={e =>
              change(
                "date",
                e.target.value
              )
            }
          />

        </label>

        <div className="two-cols">

          <label>
            Start Time

            <input
              type="time"
              value={form.startTime}
              onChange={e =>
                change(
                  "startTime",
                  e.target.value
                )
              }
            />

          </label>

          <label>
            End Time

            <input
              type="time"
              value={form.endTime}
              onChange={e =>
                change(
                  "endTime",
                  e.target.value
                )
              }
            />

          </label>

        </div>

        <label>
          Category

          <select
            value={form.category}
            onChange={e =>
              change(
                "category",
                e.target.value
              )
            }
          >
            <option>Personal</option>
            <option>Work</option>
            <option>Study</option>
            <option>Health</option>
          </select>

        </label>

        <label>
          Description (Optional)

          <textarea
            value={form.description}
            onChange={e =>
              change(
                "description",
                e.target.value
              )
            }
            placeholder="Enter description..."
          />

        </label>

        <div className="modal-actions">

          <button
            type="button"
            className="secondary"
            onClick={close}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            className="primary"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : initial
                ? "Save Changes"
                : "Add Task"}
          </button>

        </div>

      </form>
    </div>
  );
}

/* ================= TASK LIST ================= */

function TaskList({
  tasks,
  onToggle,
  onDelete,
  onEdit,
  emptyText
}) {

  if (!tasks.length) {
    return (
      <div className="empty">
        {emptyText ||
          "No tasks planned for this day 📅"}
      </div>
    );
  }

  return (
    <div className="task-list">

      {[...tasks]
        .sort((a, b) =>
          a.startTime.localeCompare(
            b.startTime
          )
        )
        .map(task => (

          <div
            className={
              "task-row " +
              (task.completed ? "done" : "")
            }
            key={task.id}
          >

            <div
              className={
                "category-bar " +
                task.category.toLowerCase()
              }
            />

            <div className="time-block">

              <b>
                {formatTime(task.startTime)}
              </b>

              <span>
                {formatTime(task.endTime)}
              </span>

            </div>

            <div className="task-main">

              <b>{task.title}</b>

              <span className="pill">
                {task.category}
              </span>

            </div>

            <div className="task-actions">

              <button
                title="Edit"
                onClick={() =>
                  onEdit(task)
                }
              >
                <Pencil size={17} />
              </button>

              <button
                title="Delete"
                className="danger"
                onClick={() =>
                  onDelete(task.id)
                }
              >
                <Trash2 size={17} />
              </button>

              <button
                title="Complete"
                className="check"
                onClick={() =>
                  onToggle(task)
                }
              >
                {task.completed
                  ? <CheckCircle2 size={19} />
                  : <Circle size={19} />}
              </button>

            </div>

          </div>

        ))}

    </div>
  );
}

/* ================= APP ================= */

function App() {

  const [user, setUser] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [page, setPage] =
    useState("dashboard");

  const [selectedDate, setSelectedDate] =
    useState(todayKey());

  const [tasks, setTasks] =
    useState([]);

  const [modal, setModal] =
    useState(false);

  const [editing, setEditing] =
    useState(null);

  /* SUCCESS MESSAGE */
  const [success, setSuccess] =
    useState("");

  useEffect(() => {

    return onAuthStateChanged(
      auth,
      u => {
        setUser(u);
        setLoading(false);
      }
    );

  }, []);

  useEffect(() => {

    if (!user) {
      setTasks([]);
      return;
    }

    const q = query(
      collection(db, "tasks"),
      where(
        "userId",
        "==",
        user.uid
      )
    );

    return onSnapshot(
      q,
      snap => {
        setTasks(
          snap.docs.map(d => ({
            id: d.id,
            ...d.data()
          }))
        );
      }
    );

  }, [user]);

  /* SHOW SUCCESS MESSAGE */
  const showSuccess = message => {

    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 3000);

  };

  /* ADD TASK */

  const addTask = async data => {

    await addDoc(
      collection(db, "tasks"),
      {
        ...data,
        userId: user.uid,
        completed: false,
        createdAt: serverTimestamp()
      }
    );

    setModal(false);

    showSuccess(
      "✓ Task added successfully!"
    );

  };

  /* EDIT TASK */

  const editTask = async data => {

    await updateDoc(
      doc(
        db,
        "tasks",
        editing.id
      ),
      data
    );

    setEditing(null);

    setModal(false);

    showSuccess(
      "✓ Task updated successfully!"
    );

  };

  /* COMPLETE TASK */

  const toggle = async task => {

    await updateDoc(
      doc(db, "tasks", task.id),
      {
        completed: !task.completed
      }
    );

    showSuccess(
      task.completed
        ? "Task marked as incomplete"
        : "✓ Task completed!"
    );

  };

  /* DELETE TASK */

  const remove = async id => {

    if (
      confirm("Delete this task?")
    ) {

      await deleteDoc(
        doc(db, "tasks", id)
      );

      showSuccess(
        "Task deleted successfully!"
      );

    }
  };

  const openEdit = t => {

    setEditing(t);

    setModal(true);

  };

  const openAdd = () => {

    setEditing(null);

    setModal(true);

  };

  if (loading) {
    return (
      <div className="loader">
        Loading Daily Planner...
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const dayTasks =
    tasks.filter(
      t =>
        t.date === selectedDate
    );

  const completed =
    tasks.filter(
      t => t.completed
    );

  const displayTasks =
    page === "tasks"
      ? tasks
      : page === "completed"
        ? completed
        : dayTasks;

  return (

    <div className="app">

      {/* SUCCESS NOTIFICATION */}

      {success && (
        <div className="success-toast">
          {success}
        </div>
      )}

      <Sidebar
        page={page}
        setPage={setPage}
        logout={() =>
          signOut(auth)
        }
      />

      <main>

        <header>

          <div></div>

          <div className="profile-top">

            <img
              src={user.photoURL || ""}
              alt=""
            />

            <span>
              {user.displayName ||
                "User"}
            </span>

          </div>

        </header>

        {page === "profile" ? (

          <section className="profile-page">

            <h1>Profile</h1>

            <p>
              Manage your account
            </p>

            <div className="profile-card">

              <img
                src={user.photoURL || ""}
                alt=""
              />

              <h2>
                {user.displayName}
              </h2>

              <p>
                {user.email}
              </p>

              <div className="account-info">

                <div>
                  <span>Name</span>

                  <b>
                    {user.displayName}
                  </b>
                </div>

                <div>
                  <span>Email</span>

                  <b>
                    {user.email}
                  </b>
                </div>

                <div>
                  <span>
                    Login Method
                  </span>

                  <b>Google</b>
                </div>

              </div>

            </div>

          </section>

        ) : page === "calendar" ? (

          <section className="calendar-page">

            <h1>Calendar</h1>

            <p>
              View your tasks in a calendar
            </p>

            <Calendar
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              tasks={tasks}
              full
            />

          </section>

        ) : (

          <section className="dashboard">

            <div className="heading-row">

              <div>

                <h1>
                  {page === "completed"
                    ? "Completed Tasks"
                    : page === "tasks"
                      ? "All Tasks"
                      : `Good Morning, ${
                          (
                            user.displayName ||
                            "User"
                          ).split(" ")[0]
                        }! 👋`}
                </h1>

                <p>
                  {page === "dashboard"
                    ? "Plan your day and stay productive."
                    : page === "completed"
                      ? "Your finished tasks."
                      : "Manage your schedule and time."}
                </p>

              </div>

              {page !== "completed" && (

                <button
                  className="add-btn"
                  onClick={openAdd}
                >
                  <Plus size={18} />
                  Add Task
                </button>

              )}

            </div>

            {page === "dashboard" ? (

              <div className="dashboard-grid">

                <Calendar
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  tasks={tasks}
                />

                <div className="tasks-panel">

                  <h2>
                    Tasks for{" "}
                    {formatDate(
                      selectedDate
                    )}
                  </h2>

                  <TaskList
                    tasks={dayTasks}
                    onToggle={toggle}
                    onDelete={remove}
                    onEdit={openEdit}
                  />

                </div>

              </div>

            ) : (

              <div className="tasks-panel wide">

                <TaskList
                  tasks={displayTasks}
                  onToggle={toggle}
                  onDelete={remove}
                  onEdit={openEdit}
                  emptyText={
                    page === "completed"
                      ? "No completed tasks yet."
                      : "No tasks found."
                  }
                />

              </div>

            )}

          </section>

        )}

      </main>

      {modal && (

        <TaskModal
          selectedDate={selectedDate}
          initial={editing}
          close={() => {
            setModal(false);
            setEditing(null);
          }}
          save={
            editing
              ? editTask
              : addTask
          }
        />

      )}

    </div>

  );
}

export default App;