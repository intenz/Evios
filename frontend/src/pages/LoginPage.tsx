import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types";

interface DemoAccount {
  role: UserRole;
  label: string;
  email: string;
  password: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "admin",
    label: "Admin",
    email: "admin@example.com",
    password: "changethis123",
  },
  {
    role: "manager",
    label: "Manager",
    email: "manager@example.com",
    password: "changethis123",
  },
  {
    role: "member",
    label: "Member",
    email: "member@example.com",
    password: "changethis123",
  },
];

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user) {
    return <Navigate to="/profile" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/profile", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to sign in. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickFill = (account: DemoAccount) => {
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h1 className="page-title">Sign In</h1>
        <p className="page-subtitle" style={{ marginBottom: 20 }}>
          Role-Aware Access Control Portal
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="demo-box">
          <p className="demo-title">Demo Credentials</p>
          <div className="demo-list">
            {DEMO_ACCOUNTS.map((account) => (
              <div key={account.role} className="demo-item">
                <div>
                  <span
                    className={`badge badge-${account.role}`}
                    style={{ marginRight: 8 }}
                  >
                    {account.label}
                  </span>
                  <span>
                    {account.email} / <code>{account.password}</code>
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleQuickFill(account)}
                >
                  Fill
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
