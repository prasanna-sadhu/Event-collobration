import React, { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { loginUser } from "../../api/auth";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("Attempting login with:", { email, password });
      const { data } = await loginUser({ email, password });
      console.log("Login response:", data);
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
      console.error("Login error:", err);
      console.error("Error response:", err.response);
      setError(err.response?.data?.message || "Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card card">
        <h2 className="login-title">Login</h2>
        {error && <div className="login-error">{error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-label">Email</label>
          <input
            className="login-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label className="login-label">Password</label>
          <input
            className="login-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <button className="login-button" type="submit">
            Login
          </button>
        </form>

        <div className="login-footer">
          <span>Don't have an account? </span>
          <Link to="/register" className="login-register-link">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;