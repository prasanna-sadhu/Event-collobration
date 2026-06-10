import React, { useEffect, useState } from "react";
import { getParticipants, markAttendance } from "../../api/registrations";
import { useParams } from "react-router-dom";

const RegistrationList = () => {
  const { eventId } = useParams();
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        console.log('📋 Fetching participants for event:', eventId);
        const res = await getParticipants(eventId);
        console.log('Participants response:', res.data);
        console.log('Number of participants:', res.data.length);
        setParticipants(res.data);
      } catch (err) {
        console.error("Error fetching participants:", err);
        console.error('Response:', err.response);
        console.error('Status:', err.response?.status);
        console.error('Data:', err.response?.data);
      }
    };

    fetchParticipants();
  }, [eventId]);

  const handleMarkAttendance = async (id) => {
    try {
      const res = await markAttendance(id);
      setParticipants((prev) =>
        prev.map((p) => (p._id === id ? res.data : p))
      );
    } catch (err) {
      console.error("Error marking attendance:", err);
    }
  };

  return (
    <div className="registration-container container">
      <h1 className="registration-title">Participants</h1>
      {participants.length > 0 ? (
        <table className="participants-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Attended</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((p) => (
              <tr key={p._id}>
                <td>{p.participant.name}</td>
                <td>{p.participant.email}</td>
                <td>{p.attended ? "Yes" : "No"}</td>
                <td>
                  {p.attended ? (
                    <span style={{
                      background: '#28a745',
                      color: 'white',
                      padding: '5px 12px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: '600'
                    }}>✓ Attended</span>
                  ) : (
                    <button
                      className="attendance-button"
                      onClick={() => handleMarkAttendance(p._id)}
                    >
                      Mark Attendance
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No participants registered yet.</p>
      )}
    </div>
  );
};

export default RegistrationList;