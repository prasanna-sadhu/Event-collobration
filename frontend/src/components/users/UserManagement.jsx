import React, { useEffect, useState } from "react";
import axios from "axios";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editRole, setEditRole] = useState("");

  const token = localStorage.getItem("token");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      const { data } = await axios.get("http://localhost:5000/api/users", config);
      setUsers(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch users");
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      await axios.delete(`http://localhost:5000/api/users/${userId}`, config);
      setSuccess("User deleted successfully!");
      setTimeout(() => setSuccess(""), 3000);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
      setTimeout(() => setError(""), 3000);
    }
  };

  const handleEditClick = (user) => {
    setSelectedUser(user);
    setEditRole(user.role);
    setShowEditModal(true);
  };

  const handleUpdateRole = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      };
      await axios.put(
        `http://localhost:5000/api/users/${selectedUser._id}`,
        { role: editRole },
        config
      );
      setSuccess("User role updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
      setShowEditModal(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role");
      setTimeout(() => setError(""), 3000);
    }
  };

  if (loading) {
    return (
      <div className="module-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="module-container">
        <div className="error-message-banner">
          <h3>Error Loading Users</h3>
          <p>{error}</p>
          <button onClick={fetchUsers} className="btn-submit">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <h1>👥 User Management</h1>
      </div>

      {error && <div className="error-message-banner">{error}</div>}
      {success && <div className="success-message-banner">{success}</div>}

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role.toLowerCase().replace(" ", "-")}`}>
                      {user.role}
                    </span>
                  </td>                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="actions-cell">
                    <button
                      onClick={() => handleEditClick(user)}
                      className="action-btn edit"
                      title="Edit Role"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id)}
                      className="action-btn delete"
                      title="Delete User"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-data">No users found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Role Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Edit User Role</h2>
            <p className="modal-subtitle">Changing role for: {selectedUser.name}</p>

            <div className="form-group">
              <label className="form-label">New Role:</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className="form-select"
              >
                <option value="Admin">Admin</option>

                <option value="Team Member">Team Member</option>
                <option value="Participant">Participant</option>
              </select>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setShowEditModal(false)}
                className="btn-cancel"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateRole}
                className="btn-submit"
              >
                Update Role
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
