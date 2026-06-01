import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminLevels() {
  const [levels, setLevels] = useState([]);
  const [newLevelName, setNewLevelName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchLevels();
  }, []);

  const fetchLevels = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get('http://localhost:5246/api/levels', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLevels(response.data);
    } catch (err) {
      console.error("Error fetching levels", err);
    }
  };

  const handleCreateLevel = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.post('http://localhost:5246/api/levels', {
        name: newLevelName
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setNewLevelName(''); // Clear the input box
      fetchLevels();       // Refresh the table
    } catch (err) {
      console.error("Failed to create level", err);
      alert("Error creating level.");
    }
  };

  const handleDelete = async (id) => {
    // Huge warning because deleting a Level might delete everything underneath it!
    if (!window.confirm("WARNING: Are you sure you want to delete this level? If there are categories attached to it, they might be deleted too!")) return;
    
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:5246/api/levels/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchLevels(); 
    } catch (err) {
      console.error("Failed to delete", err);
      alert("Could not delete level. It likely has Categories attached to it that must be deleted first!");
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
      <button onClick={() => navigate('/admin')} style={{ padding: '8px 16px', marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Back to Command Center
      </button>

      <h2>🏔️ Manage Levels</h2>
      <hr />

      {/* CREATE NEW LEVEL FORM */}
      <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
        <h3>Add New Difficulty Level</h3>
        <form onSubmit={handleCreateLevel} style={{ display: 'flex', gap: '10px' }}>
          <input 
            placeholder="Level Name (e.g. Masterclass)" 
            value={newLevelName} 
            onChange={(e) => setNewLevelName(e.target.value)} 
            required 
            style={{ flex: 1, padding: '10px' }}
          />
          <button type="submit" style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Add Level
          </button>
        </form>
      </div>

      {/* LIST OF EXISTING LEVELS */}
      <h3>Current Levels</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ background: '#343a40', color: 'white', textAlign: 'left' }}>
            <th style={{ padding: '10px' }}>ID</th>
            <th style={{ padding: '10px' }}>Level Name</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {levels.map(level => (
            <tr key={level.id} style={{ borderBottom: '1px solid #ccc' }}>
              <td style={{ padding: '10px' }}>{level.id}</td>
              <td style={{ padding: '10px' }}><strong>{level.name}</strong></td>
              <td style={{ padding: '10px', textAlign: 'right' }}>
                <button onClick={() => handleDelete(level.id)} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminLevels;