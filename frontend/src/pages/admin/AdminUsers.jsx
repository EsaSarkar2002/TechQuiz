import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');

    try {
      const response = await axios.get('http://localhost:5246/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
      setError("Could not load users. Please ensure you have Admin privileges.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, username) => {
    // 1. Safety Check Popup
    if (!window.confirm(`Are you sure you want to remove user: ${username}?`)) return;

    const token = localStorage.getItem('token');
    try {
      // 2. Trigger the Soft Delete in the Backend
      await axios.delete(`http://localhost:5246/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // 3. Update the React UI instantly
      setUsers(users.filter(u => u.id !== id));
    } catch (err) {
      console.error("Error deleting user", err);
      alert(err.response?.data || "Failed to delete user.");
    }
  };

  if (loading) return <h2 style={{ color: '#6c757d' }}>Loading Users...</h2>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: '#343a40' }}>👥 Manage Users</h2>
        <span style={{ background: '#e9ecef', padding: '5px 15px', borderRadius: '20px', fontWeight: 'bold', color: '#495057' }}>
          Total Active Users: {users.length}
        </span>
      </div>

      {error && (
        <div style={{ padding: '15px', background: '#f8d7da', color: '#721c24', borderRadius: '5px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
            <tr>
              <th style={{ padding: '15px', color: '#495057' }}>ID</th>
              <th style={{ padding: '15px', color: '#495057' }}>Username</th>
              <th style={{ padding: '15px', color: '#495057' }}>Email Address</th>
              <th style={{ padding: '15px', color: '#495057' }}>Role</th>
              <th style={{ padding: '15px', color: '#495057', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                <td style={{ padding: '15px', color: '#6c757d' }}>#{user.id}</td>
                <td style={{ padding: '15px', fontWeight: 'bold', color: '#343a40' }}>{user.username}</td>
                <td style={{ padding: '15px', color: '#6c757d' }}>{user.email}</td>
                <td style={{ padding: '15px' }}>
                  <span style={{ 
                    background: user.role === 'Admin' ? '#cce5ff' : '#d4edda', 
                    color: user.role === 'Admin' ? '#004085' : '#155724', 
                    padding: '5px 10px', 
                    borderRadius: '15px', 
                    fontSize: '0.85em', 
                    fontWeight: 'bold' 
                  }}>
                    {user.role}
                  </span>
                </td>
                <td style={{ padding: '15px', textAlign: 'right' }}>
                  <button 
                    onClick={() => handleDelete(user.id, user.username)}
                    style={{ 
                      padding: '8px 12px', 
                      background: '#dc3545', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '4px', 
                      cursor: 'pointer',
                      opacity: user.role === 'Admin' ? 0.5 : 1 // Visually dim the button if they are an admin
                    }}
                    disabled={user.role === 'Admin'} // Prevent accidentally trying to delete an admin
                    title={user.role === 'Admin' ? "Cannot delete other administrators" : "Delete User"}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            
            {users.length === 0 && (
              <tr>
                <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#6c757d' }}>
                  No active users found on the platform.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;