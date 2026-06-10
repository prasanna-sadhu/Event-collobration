import React, { useContext } from "react";
import { Routes, Route } from "react-router-dom";
import { AuthContext } from "./context/AuthContext";
import Navbar from "./components/navigation/Navbar";
import "./App.css";

// Auth Components
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";

// Dashboards
import AdminDashboard from "./components/dashboard/AdminDashboard";

import TeamMemberDashboard from "./components/dashboard/TeamMemberDashboard";
import ParticipantDashboard from "./components/dashboard/ParticipantDashboard";

// Events
import EventList from "./components/events/EventList";
import EventForm from "./components/events/EventForm";
import EventDetails from "./components/events/EventDetails";

// Tasks
import TaskList from "./components/tasks/TaskList";
import TaskForm from "./components/tasks/TaskForm";
import TaskDetails from "./components/tasks/TaskDetails";

// Registrations
import RegistrationList from "./components/registrations/RegistrationList";

// Announcements
import AnnouncementList from "./components/announcements/AnnouncementList";
import AnnouncementForm from "./components/announcements/AnnouncementForm";


// User Management (Admin only)
import UserManagement from "./components/users/UserManagement";

// Reports (Admin only)
import Reports from "./components/reports/Reports";

const App = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="app">
      {!user ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Login />} />
        </Routes>
      ) : (
        <>
          <Navbar />
          <Routes>
            {/* Dashboard Routes */}
            <Route path="/admin" element={<AdminDashboard />} />

            <Route path="/team-member" element={<TeamMemberDashboard />} />
            <Route path="/participant" element={<ParticipantDashboard />} />

            {/* Event Management Routes */}
            <Route path="/events" element={<EventList />} />
            <Route path="/events/new" element={<EventForm />} />
            <Route path="/events/:eventId" element={<EventDetails />} />
            <Route path="/events/:eventId/edit" element={<EventForm />} />

            {/* Task Management Routes */}
            <Route path="/tasks" element={<TaskList />} />
            <Route path="/tasks/new" element={<TaskForm />} />
            <Route path="/events/:eventId/tasks" element={<TaskList />} />
            <Route path="/events/:eventId/tasks/new" element={<TaskForm />} />
            <Route path="/events/:eventId/tasks/:taskId" element={<TaskDetails />} />
            <Route path="/events/:eventId/tasks/:taskId/edit" element={<TaskForm />} />

            {/* Registration Management Routes */}
            <Route path="/events/:eventId/registrations" element={<RegistrationList />} />

            {/* Announcement Management Routes */}
            <Route path="/announcements" element={<AnnouncementList />} />
            <Route path="/events/:eventId/announcements" element={<AnnouncementList />} />
            <Route path="/events/:eventId/announcements/new" element={<AnnouncementForm />} />

            {/* User Management Routes (Admin only) */}
            <Route path="/users" element={<UserManagement />} />

            {/* Reports Routes (Admin only) */}
            <Route path="/reports" element={<Reports />} />

            {/* Default Route - Redirect to appropriate dashboard */}
            <Route path="*" element={
              user.role === 'Admin' ? <AdminDashboard /> :
                user.role === 'Team Member' ? <TeamMemberDashboard /> :
                  <ParticipantDashboard />
            } />
          </Routes>
        </>
      )}
    </div>
  );
};

export default App;
