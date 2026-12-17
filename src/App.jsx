import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api";

// Keys used to store login information in session storage
const TOKEN_KEY = "tasknest_token";
const USER_KEY = "tasknest_user";

// Login and signup screen
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Send login or signup information to the backend
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const result = await apiRequest(`/auth/${mode}`, {
        method: "POST",
        body: mode === "signup"
          ? { name, email, password }
          : { email, password }
      });

      // Save user information after successful authentication
      onAuth(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      {/* Left side of the authentication page */}
      <section className="auth-art">
        <div className="brand brand-light">
          <span className="brand-mark">✓</span> TaskNest
        </div>

        <div className="art-copy">
          <p className="eyebrow">YOUR DAY, YOUR PLAN</p>
          <h1>Plan better.<br />Do more.</h1>
          <p>
            Keep your tasks organized and manage your daily work
            with a simple and easy task management system.
          </p>

          <div className="art-tiles">
            <span>✓</span>
            <span>▦</span>
            <span>↗</span>
          </div>
        </div>

        <p className="art-footer">Simple planning. Better productivity.</p>
      </section>

      {/* Right side containing the login/signup form */}
      <section className="auth-panel">
        <div className="auth-card">
          <div className="brand brand-dark">
            <span className="brand-mark">✓</span> TaskNest
          </div>

          <p className="eyebrow auth-eyebrow">
            {mode === "login" ? "WELCOME BACK" : "CREATE ACCOUNT"}
          </p>

          <h2>
            {mode === "login"
              ? "Login to your account"
              : "Create a new account"}
          </h2>

          <p className="muted">
            {mode === "login"
              ? "Enter your details to continue."
              : "Join TaskNest and organize your tasks."}
          </p>

          {/* Display backend error messages */}
          {error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="auth-form">
            {/* Name field is only needed during signup */}
            {mode === "signup" && (
              <label>
                Full name
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  minLength="2"
                  autoComplete="name"
                  placeholder="Enter your full name"
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="Enter your email"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength="8"
                autoComplete={
                  mode === "login"
                    ? "current-password"
                    : "new-password"
                }
                placeholder="Enter your password"
              />
            </label>

            {/* Submit button changes based on the current mode */}
            <button className="primary full" disabled={busy}>
              {busy
                ? "Please wait..."
                : mode === "login"
                  ? "Login"
                  : "Create Account"}
              <span> →</span>
            </button>
          </form>

          {/* Switch between login and signup */}
          <p className="switch-auth">
            {mode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              className="text-button"
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setError("");
              }}
            >
              {mode === "login" ? " Sign up" : " Login"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}

// Modal form used to create or edit a task
function TaskModal({ task, onClose, onSave, busy }) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(
    task?.description || ""
  );
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? task.dueDate.slice(0, 10) : ""
  );

  // Prepare task details before sending them to the backend
  function submit(event) {
    event.preventDefault();

    onSave({
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null
    });
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={e =>
        e.target === e.currentTarget && onClose()
      }
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">TASK MANAGEMENT</p>
            <h2 id="task-modal-title">
              {task ? "Edit Task" : "Add New Task"}
            </h2>
          </div>

          {/* Close the task modal */}
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={submit} className="task-form">
          <label>
            Task Title
            <input
              autoFocus
              required
              maxLength="120"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Enter task title"
            />
          </label>

          <label>
            Description
            <textarea
              maxLength="1000"
              rows="4"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Enter task description"
            />
          </label>

          <label>
            Due Date
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </label>

          {/* Save or cancel task changes */}
          <div className="modal-actions">
            <button
              type="button"
              className="secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button className="primary" disabled={busy}>
              {busy
                ? "Saving..."
                : task
                  ? "Update Task"
                  : "Add Task"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

// Main dashboard where users manage their tasks
function Dashboard({ user, token, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [modalTask, setModalTask] = useState(undefined);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Fetch all tasks belonging to the logged-in user
  async function loadTasks() {
    setLoading(true);

    try {
      const result = await apiRequest("/tasks", { token });
      setTasks(result);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Load tasks when the dashboard first opens
  useEffect(() => {
    loadTasks();
  }, []);

  // Filter tasks according to status and search input
  const visibleTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesFilter =
        filter === "all" ||
        (filter === "completed"
          ? task.isCompleted
          : !task.isCompleted);

      const matchesSearch =
        `${task.title} ${task.description}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  // Calculate completed task count
  const completedCount = tasks.filter(
    task => task.isCompleted
  ).length;

  // Create a new task or update an existing task
  async function saveTask(payload) {
    setSaving(true);
    setNotice("");

    try {
      if (modalTask?._id) {
        // Update an existing task using PUT
        const updated = await apiRequest(
          `/tasks/${modalTask._id}`,
          { token, method: "PUT", body: payload }
        );

        setTasks(prev =>
          prev.map(task =>
            task._id === updated._id ? updated : task
          )
        );
      } else {
        // Create a new task using POST
        const created = await apiRequest("/tasks", {
          token,
          method: "POST",
          body: payload
        });

        setTasks(prev => [created, ...prev]);
      }

      setModalTask(undefined);
      setNotice("Task saved successfully.");
    } catch (err) {
      setNotice(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Change a task between completed and active status
  async function toggleTask(task) {
    try {
      const updated = await apiRequest(
        `/tasks/${task._id}`,
        {
          token,
          method: "PATCH",
          body: { isCompleted: !task.isCompleted }
        }
      );

      setTasks(prev =>
        prev.map(item =>
          item._id === updated._id ? updated : item
        )
      );
    } catch (err) {
      setNotice(err.message);
    }
  }

  // Delete a task after user confirmation
  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    try {
      await apiRequest(`/tasks/${task._id}`, {
        token,
        method: "DELETE"
      });

      // Remove the task from the displayed list
      setTasks(prev =>
        prev.filter(item => item._id !== task._id)
      );

      setNotice("Task deleted successfully.");
    } catch (err) {
      setNotice(err.message);
    }
  }

  return (
    <div className="dashboard-shell">
      {/* Sidebar navigation */}
      <aside className="sidebar">
        <div className="brand brand-dark">
          <span className="brand-mark">✓</span> TaskNest
        </div>

        <div className="side-label">MENU</div>

        {/* All task navigation */}
        <button
          className={`nav-item ${
            filter === "all" ? "active" : ""
          }`}
          onClick={() => setFilter("all")}
        >
          <span>▦</span>
          All Tasks
          <span className="nav-count">{tasks.length}</span>
        </button>

        {/* Active task navigation */}
        <button
          className={`nav-item ${
            filter === "active" ? "active" : ""
          }`}
          onClick={() => setFilter("active")}
        >
          <span>◷</span>
          In Progress
          <span className="nav-count">
            {tasks.length - completedCount}
          </span>
        </button>

        {/* Completed task navigation */}
        <button
          className={`nav-item ${
            filter === "completed" ? "active" : ""
          }`}
          onClick={() => setFilter("completed")}
        >
          <span>✓</span>
          Completed
          <span className="nav-count">{completedCount}</span>
        </button>

        {/* User information and logout button */}
        <div className="sidebar-bottom">
          <div className="avatar">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>

          <div className="user-details">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.email}</span>
          </div>

          <button
            className="icon-button logout"
            title="Sign out"
            onClick={onLogout}
          >
            ↪
          </button>
        </div>
      </aside>

      {/* Main dashboard content */}
      <main className="main-area">
        <header className="topbar">
          <span className="breadcrumb">
            Dashboard / Tasks
          </span>

          <div className="top-actions">
            <span className="today-label">
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric"
              })}
            </span>

            <div className="avatar small">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="page-content">
          {/* Dashboard welcome section */}
          <div className="welcome-row">
            <div>
              <p className="eyebrow">MY WORKSPACE</p>

              <h1>
                Hello, {user?.name?.split(" ")[0] || "User"}!
              </h1>

              <p className="muted">
                Manage your tasks and stay organized.
              </p>
            </div>

            {/* Open the modal to create a task */}
            <button
              className="primary add-button"
              onClick={() => setModalTask(null)}
            >
              + Add New Task
            </button>
          </div>

          {/* Task completion summary */}
          <div className="summary-card">
            <div className="summary-text">
              <span className="summary-icon">✓</span>

              <div>
                <strong>
                  {completedCount} / {tasks.length} Tasks Completed
                </strong>

                <p>
                  Keep working toward completing your tasks.
                </p>
              </div>
            </div>

            {/* Progress bar based on completed tasks */}
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: tasks.length
                    ? `${(completedCount / tasks.length) * 100}%`
                    : "0%"
                }}
              />
            </div>
          </div>

          {/* Display success or error messages */}
          {notice && (
            <div className="notice" role="status">
              <span>{notice}</span>

              <button
                onClick={() => setNotice("")}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          {/* Task heading and search bar */}
          <div className="tasks-heading">
            <div>
              <h2>
                {filter === "all"
                  ? "All Tasks"
                  : filter === "active"
                    ? "In Progress"
                    : "Completed Tasks"}

                <span className="heading-count">
                  {visibleTasks.length}
                </span>
              </h2>

              <p className="muted">
                Here are your tasks for the day.
              </p>
            </div>

            {/* Search tasks by title or description */}
            <div className="search-box">
              <span>⌕</span>

              <input
                aria-label="Search tasks"
                placeholder="Search tasks..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Display loading, empty, or task list */}
          {loading ? (
            <p>Loading tasks...</p>
          ) : visibleTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▦</div>
              <h3>No Tasks Found</h3>
              <p>
                Add a new task to start organizing your work.
              </p>

              <button
                className="primary"
                onClick={() => setModalTask(null)}
              >
                + Create Task
              </button>
            </div>
          ) : (
            <div className="task-grid">
              {visibleTasks.map(task => (
                <article
                  className={`task-card ${
                    task.isCompleted ? "completed" : ""
                  }`}
                  key={task._id}
                >
                  {/* Task status and action buttons */}
                  <div className="task-card-top">
                    <span
                      className={`status-pill ${
                        task.isCompleted ? "done" : "pending"
                      }`}
                    >
                      {task.isCompleted
                        ? "✓ Completed"
                        : "◷ In Progress"}
                    </span>

                    <div className="task-actions">
                      <button
                        className="icon-button"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => setModalTask(task)}
                      >
                        ✎
                      </button>

                      <button
                        className="icon-button delete"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => deleteTask(task)}
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  {/* Task title and description */}
                  <h3>{task.title}</h3>

                  <p className="task-description">
                    {task.description || "No description added."}
                  </p>

                  {/* Due date and completion button */}
                  <div className="task-card-bottom">
                    <span className="due-date">
                      ▦{" "}
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString(
                            undefined,
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric"
                            }
                          )
                        : "No due date"}
                    </span>

                    <button
                      className={`complete-button ${
                        task.isCompleted ? "checked" : ""
                      }`}
                      onClick={() => toggleTask(task)}
                    >
                      {task.isCompleted
                        ? "Mark Active"
                        : "Mark Complete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Show the task modal when it is opened */}
      {modalTask !== undefined && (
        <TaskModal
          task={modalTask}
          onClose={() => setModalTask(undefined)}
          onSave={saveTask}
          busy={saving}
        />
      )}
    </div>
  );
}

// Main App component
export default function App() {
  // Read saved JWT token when the application starts
  const [token, setToken] = useState(() =>
    sessionStorage.getItem(TOKEN_KEY)
  );

  // Read saved user information from session storage
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem(USER_KEY) || "null"
      );
    } catch {
      return null;
    }
  });

  // Save authentication data after login/signup
  function handleAuth(result) {
    sessionStorage.setItem(TOKEN_KEY, result.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(result.user));

    setToken(result.token);
    setUser(result.user);
  }

  // Clear saved authentication data during logout
  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

    setToken(null);
    setUser(null);
  }

  // Show dashboard if authenticated, otherwise show login
  return token && user ? (
    <Dashboard
      user={user}
      token={token}
      onLogout={logout}
    />
  ) : (
    <AuthScreen onAuth={handleAuth} />
  );
}
