import { FormEvent, useCallback, useEffect, useState } from "react";
import { api, ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { UserPublic, UserRole } from "../types";

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === "admin";

  const [users, setUsers] = useState<UserPublic[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Create user form state (admin only)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("member");
  const [isActive, setIsActive] = useState(true);
  const [creating, setCreating] = useState(false);

  // Busy user ID for inline mutations
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setError(null);
    try {
      const res = await api.getUsers();
      setUsers(res.data);
      setCount(res.count);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionMessage(null);
    setCreating(true);
    try {
      await api.createUser({
        email: email.trim(),
        password,
        full_name: fullName.trim() || undefined,
        role,
        is_active: isActive,
      });
      setEmail("");
      setPassword("");
      setFullName("");
      setRole("member");
      setIsActive(true);
      setActionMessage("User created successfully.");
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create user."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (target: UserPublic, newRole: UserRole) => {
    setError(null);
    setActionMessage(null);
    setBusyId(target.id);
    try {
      const updated = await api.updateUser(target.id, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? updated : u))
      );
      setActionMessage(`Updated role for ${target.email} to ${newRole}.`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to update user role."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (target: UserPublic) => {
    setError(null);
    setActionMessage(null);
    setBusyId(target.id);
    try {
      const updated = await api.updateUser(target.id, {
        is_active: !target.is_active,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? updated : u))
      );
      setActionMessage(
        `${target.email} is now ${updated.is_active ? "active" : "inactive"}.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to update user status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (target: UserPublic) => {
    setError(null);
    setActionMessage(null);
    setBusyId(target.id);
    try {
      await api.deleteUser(target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setCount((prev) => Math.max(0, prev - 1));
      setActionMessage(`Deleted ${target.email}.`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to delete user."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">
            {isAdmin
              ? `Manage all user accounts (${count} total).`
              : `Read-only directory of users (${count} total).`}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {actionMessage && (
        <div className="alert alert-success">{actionMessage}</div>
      )}

      {isAdmin && (
        <div className="card">
          <h2 className="card-title">Create User</h2>
          <form onSubmit={handleCreate}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="new-user-email">Email</label>
                <input
                  id="new-user-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="newuser@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-user-password">Password</label>
                <input
                  id="new-user-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  minLength={8}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-user-name">Full Name</label>
                <input
                  id="new-user-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Optional"
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-user-role">Role</label>
                <select
                  id="new-user-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active account
              </label>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={creating}
              >
                {creating ? "Creating..." : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h2 className="card-title">Users Directory</h2>
        {loading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>No users found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Full Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const isBusy = busyId === u.id;
                  return (
                    <tr key={u.id}>
                      <td>{u.email}</td>
                      <td>{u.full_name || "—"}</td>
                      <td>
                        {isAdmin ? (
                          <select
                            aria-label={`Role for ${u.email}`}
                            value={u.role}
                            disabled={isBusy}
                            onChange={(e) =>
                              void handleRoleChange(
                                u,
                                e.target.value as UserRole
                              )
                            }
                            style={{ width: "auto", minWidth: 110 }}
                          >
                            <option value="member">member</option>
                            <option value="manager">manager</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span className={`badge badge-${u.role}`}>
                            {u.role}
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            u.is_active ? "badge-active" : "badge-inactive"
                          }`}
                        >
                          {u.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      {isAdmin && (
                        <td>
                          <div className="btn-group">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={isBusy}
                              onClick={() => void handleToggleActive(u)}
                            >
                              {u.is_active ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={isBusy || isSelf}
                              title={
                                isSelf
                                  ? "Cannot delete your own account"
                                  : "Delete user"
                              }
                              onClick={() => void handleDelete(u)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
