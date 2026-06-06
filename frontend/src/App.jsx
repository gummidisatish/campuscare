import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BarChart3,
  ClipboardList,
  Home,
  LogOut,
  PlusCircle,
  ShieldCheck,
  UserPlus,
  Settings,
  ImagePlus,
} from "lucide-react";
import api from "./api";
import "./App.css";

const BACKEND_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

function getImageUrl(imagePath) {
  if (!imagePath) return null;

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `${BACKEND_BASE_URL}${imagePath}`;
}

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <Link to="/dashboard" className="brand">
        <ShieldCheck size={28} />
        <span>CampusCare</span>
      </Link>

      {user && (
        <div className="nav-links">
          <Link to="/dashboard">
            <Home size={18} /> Dashboard
          </Link>

          <Link to="/create-complaint">
            <PlusCircle size={18} /> New Complaint
          </Link>

          <Link to="/complaints">
            <ClipboardList size={18} /> Complaints
          </Link>

          <button onClick={onLogout} className="logout-btn">
            <LogOut size={18} /> Logout
          </button>
        </div>
      )}
    </nav>
  );
}

function Login({ setUser }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const loginRes = await api.post("/auth/login/", form);

      localStorage.setItem("access_token", loginRes.data.access);
      localStorage.setItem("refresh_token", loginRes.data.refresh);

      const profileRes = await api.get("/auth/profile/");
      localStorage.setItem("user", JSON.stringify(profileRes.data));

      setUser(profileRes.data);
      navigate("/dashboard");
    } catch (err) {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <ShieldCheck size={42} />
          <h1>Welcome Back</h1>
          <p>Login to manage campus complaints.</p>
        </div>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleLogin} className="form">
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="admin@gmail.com"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          New user? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "student",
    phone: "",
    department: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("/auth/register/", form);
      setSuccess("Account created successfully. Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      if (err.response?.data?.email) {
        setError(err.response.data.email[0]);
      } else {
        setError("Registration failed. Please check your details.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card large">
        <div className="auth-header">
          <UserPlus size={42} />
          <h1>Create Account</h1>
          <p>Join CampusCare to raise and track complaints.</p>
        </div>

        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}

        <form onSubmit={handleRegister} className="form grid-form">
          <div>
            <label>Username</label>
            <input
              name="username"
              placeholder="satish"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="satish@gmail.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Minimum 6 characters"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Role</label>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="student">Student</option>
              <option value="department">Department</option>
            </select>
          </div>

          <div>
            <label>Phone</label>
            <input
              name="phone"
              placeholder="9876543210"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Department</label>
            <input
              name="department"
              placeholder="CSE / Hostel / IT Support"
              value={form.department}
              onChange={handleChange}
            />
          </div>

          <button type="submit" disabled={loading} className="full-width">
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const statsRes = await api.get("/complaints/stats/");
        const complaintsRes = await api.get("/complaints/");

        setStats(statsRes.data);
        setRecentComplaints(complaintsRes.data.slice(0, 4));
      } catch (err) {
        console.log(err);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome, {user?.username}. Role:{" "}
            <strong>{user?.role?.toUpperCase()}</strong>
          </p>
        </div>

        <Link to="/create-complaint" className="primary-link">
          <PlusCircle size={18} /> Raise Complaint
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Complaints" value={stats?.total ?? 0} />
        <StatCard title="Pending" value={stats?.pending ?? 0} />
        <StatCard title="Assigned" value={stats?.assigned ?? 0} />
        <StatCard title="In Progress" value={stats?.in_progress ?? 0} />
        <StatCard title="Resolved" value={stats?.resolved ?? 0} />
        <StatCard title="High Priority" value={stats?.high_priority ?? 0} />
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Recent Complaints</h2>
          <Link to="/complaints">View all</Link>
        </div>

        {recentComplaints.length === 0 ? (
          <div className="empty-state">
            <AlertCircle size={40} />
            <p>No complaints found. Raise your first complaint.</p>
          </div>
        ) : (
          <div className="complaint-list">
            {recentComplaints.map((complaint) => (
              <ComplaintCard key={complaint.id} complaint={complaint} user={user} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="stat-card">
      <BarChart3 size={26} />
      <div>
        <h3>{value}</h3>
        <p>{title}</p>
      </div>
    </div>
  );
}

function CreateComplaint() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);

  const [form, setForm] = useState({
    department: "",
    title: "",
    description: "",
    category: "hostel",
    location: "",
    priority: "medium",
    image: null,
  });

  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const res = await api.get("/departments/");
        setDepartments(res.data);
      } catch (err) {
        setError("Unable to load departments.");
      }
    };

    loadDepartments();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setForm({ ...form, image: null });
      setImagePreview("");
      return;
    }

    setForm({
      ...form,
      image: file,
    });

    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("department", form.department);
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("category", form.category);
      formData.append("location", form.location);
      formData.append("priority", form.priority);

      if (form.image) {
        formData.append("image", form.image);
      }

      await api.post("/complaints/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      navigate("/complaints");
    } catch (err) {
      setError("Failed to create complaint. Please fill all required fields.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page narrow">
      <div className="page-header">
        <div>
          <h1>Raise New Complaint</h1>
          <p>
            Submit campus issues with category, priority, department, and proof
            image.
          </p>
        </div>
      </div>

      <section className="panel">
        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <label>Department</label>
          <select
            name="department"
            value={form.department}
            onChange={handleChange}
            required
          >
            <option value="">Select department</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>

          <label>Title</label>
          <input
            name="title"
            placeholder="Example: Wi-Fi not working in hostel"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            placeholder="Explain the issue clearly..."
            value={form.description}
            onChange={handleChange}
            required
          />

          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="hostel">Hostel</option>
            <option value="classroom">Classroom</option>
            <option value="bus">Bus</option>
            <option value="canteen">Canteen</option>
            <option value="wifi">Wi-Fi</option>
            <option value="electricity">Electricity</option>
            <option value="water">Water</option>
            <option value="other">Other</option>
          </select>

          <label>Location</label>
          <input
            name="location"
            placeholder="Example: Hostel Block A, 2nd Floor"
            value={form.location}
            onChange={handleChange}
            required
          />

          <label>Priority</label>
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>

          <label>Complaint Image</label>
          <div className="image-upload-box">
            <ImagePlus size={22} />
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </div>

          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Complaint preview" />
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Complaint"}
          </button>
        </form>
      </section>
    </div>
  );
}

function ComplaintsPage({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadComplaints = async () => {
    try {
      const res = await api.get("/complaints/");
      setComplaints(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Complaints</h1>
          <p>
            Track complaint status, priority, department updates, proof images,
            and feedback.
          </p>
        </div>

        <Link to="/create-complaint" className="primary-link">
          <PlusCircle size={18} /> New Complaint
        </Link>
      </div>

      <section className="panel">
        {loading ? (
          <p>Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={40} />
            <p>No complaints available.</p>
          </div>
        ) : (
          <div className="complaint-list">
            {complaints.map((complaint) => (
              <ComplaintCard
                key={complaint.id}
                complaint={complaint}
                user={user}
                onUpdated={loadComplaints}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ComplaintCard({ complaint, user, onUpdated }) {
  const canManage =
    user?.role === "admin" || user?.role === "department" || user?.is_staff;

  const canGiveFeedback =
    user?.role === "student" &&
    complaint.status === "resolved" &&
    !complaint.feedback &&
    complaint.student === user?.id;

  const [showManage, setShowManage] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const [updateForm, setUpdateForm] = useState({
    status: complaint.status,
    priority: complaint.priority,
    admin_note: complaint.admin_note || "",
  });

  const [feedbackForm, setFeedbackForm] = useState({
    rating: 5,
    comment: "",
  });

  const [updating, setUpdating] = useState(false);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const imageUrl = getImageUrl(complaint.image);

  const handleUpdateChange = (e) => {
    setUpdateForm({
      ...updateForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleFeedbackChange = (e) => {
    setFeedbackForm({
      ...feedbackForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      await api.patch(`/complaints/${complaint.id}/`, updateForm);
      setShowManage(false);

      if (onUpdated) {
        onUpdated();
      }
    } catch (err) {
      alert("Failed to update complaint.");
    } finally {
      setUpdating(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);

    try {
      await api.post("/feedback/", {
        complaint: complaint.id,
        rating: Number(feedbackForm.rating),
        comment: feedbackForm.comment,
      });

      setShowFeedback(false);

      if (onUpdated) {
        onUpdated();
      }
    } catch (err) {
      alert("Failed to submit feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <div className="complaint-card">
      <div className="complaint-top">
        <div>
          <h3>{complaint.title}</h3>
          <p>{complaint.description}</p>
        </div>

        <span className={`status ${complaint.status}`}>
          {complaint.status.replace("_", " ")}
        </span>
      </div>

      {imageUrl && (
        <div className="complaint-image">
          <img src={imageUrl} alt={complaint.title} />
        </div>
      )}

      <div className="complaint-meta">
        <span>Student: {complaint.student_name}</span>
        <span>Department: {complaint.department_name || "Not assigned"}</span>
        <span>Category: {complaint.category}</span>
        <span>Priority: {complaint.priority}</span>
        <span>Location: {complaint.location}</span>
      </div>

      {complaint.admin_note && (
        <div className="admin-note">
          <strong>Admin Note:</strong> {complaint.admin_note}
        </div>
      )}

      {complaint.feedback && (
        <div className="feedback-box">
          <strong>Student Feedback:</strong>
          <p>Rating: {complaint.feedback.rating}/5</p>
          <p>{complaint.feedback.comment || "No comment given."}</p>
        </div>
      )}

      {canGiveFeedback && (
        <div className="feedback-section">
          <button
            type="button"
            className="feedback-toggle"
            onClick={() => setShowFeedback(!showFeedback)}
          >
            {showFeedback ? "Close Feedback" : "Give Feedback"}
          </button>

          {showFeedback && (
            <form onSubmit={handleFeedbackSubmit} className="feedback-form">
              <label>Rating</label>
              <select
                name="rating"
                value={feedbackForm.rating}
                onChange={handleFeedbackChange}
              >
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Good</option>
                <option value="3">3 - Average</option>
                <option value="2">2 - Poor</option>
                <option value="1">1 - Very Poor</option>
              </select>

              <label>Comment</label>
              <textarea
                name="comment"
                value={feedbackForm.comment}
                onChange={handleFeedbackChange}
                placeholder="Write your feedback..."
              />

              <button type="submit" disabled={submittingFeedback}>
                {submittingFeedback ? "Submitting..." : "Submit Feedback"}
              </button>
            </form>
          )}
        </div>
      )}

      {canManage && (
        <div className="manage-section">
          <button
            type="button"
            className="manage-toggle"
            onClick={() => setShowManage(!showManage)}
          >
            <Settings size={16} />
            {showManage ? "Close Update Panel" : "Update Status"}
          </button>

          {showManage && (
            <form onSubmit={handleUpdate} className="manage-form">
              <div>
                <label>Status</label>
                <select
                  name="status"
                  value={updateForm.status}
                  onChange={handleUpdateChange}
                >
                  <option value="pending">Pending</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label>Priority</label>
                <select
                  name="priority"
                  value={updateForm.priority}
                  onChange={handleUpdateChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="full-width">
                <label>Admin / Department Note</label>
                <textarea
                  name="admin_note"
                  value={updateForm.admin_note}
                  onChange={handleUpdateChange}
                  placeholder="Example: Assigned to hostel maintenance team."
                />
              </div>

              <button type="submit" disabled={updating}>
                {updating ? "Updating..." : "Save Update"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />

      <Routes>
        <Route
          path="/"
          element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />}
        />

        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Dashboard user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-complaint"
          element={
            <ProtectedRoute user={user}>
              <CreateComplaint />
            </ProtectedRoute>
          }
        />

        <Route
          path="/complaints"
          element={
            <ProtectedRoute user={user}>
              <ComplaintsPage user={user} />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;