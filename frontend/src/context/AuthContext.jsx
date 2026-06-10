import React, { createContext, useState, useEffect } from "react";
import { login as loginApi, register as registerApi } from "../api/auth";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  useEffect(() => {
    if (user && token) {
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  }, [user, token]);

  const login = async (userData) => {
    try {
      // userData should contain token and user info
      if (!userData || !userData.token || !userData.user) {
        throw new Error("Invalid login data");
      }
      setToken(userData.token);
      setUser(userData.user);
      return userData;
    } catch (error) {
      console.error("Login context error:", error);
      throw error;
    }
  };

  const register = async (name, email, password, role = "Participant") => {
    const res = await registerApi(name, email, password, role);
    return res;
  };

  const logout = () => {
    setUser(null);
    setToken("");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};