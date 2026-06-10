import React, { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { registerUser } from "../../api/auth";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Participant",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await registerUser(form);
      login({ token: data.token, user: data.user });

      // Redirect based on role
      switch (data.user.role) {
        case "Admin":
          navigate("/admin");
          break;

        case "Team Member":
          navigate("/team-member");
          break;
        case "Participant":
          navigate("/participant");
          break;
        default:
          navigate("/login");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="register-container">
      <div className="register-card card">
        <h2 className="register-title">Register</h2>
        {error && <div className="register-error">{error}</div>}

        <form className="register-form" onSubmit={handleSubmit}>
          <label className="register-label">Name</label>
          <input
            className="register-input"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label className="register-label">Email</label>
          <input
            className="register-input"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label className="register-label">Password</label>
          <input
            className="register-input"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />

          <label className="register-label">Role</label>
          <select
            className="register-input"
            name="role"
            value={form.role}
            onChange={handleChange}
          >
            <option value="Participant">Participant</option>
            <option value="Team Member">Team Member</option>

            <option value="Admin">Admin</option>
          </select>

          <button className="register-button" type="submit">
            Register
          </button>
        </form>

        <div className="register-footer">
          <span>Already have an account? </span>
          <Link to="/login" className="register-login-link">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;