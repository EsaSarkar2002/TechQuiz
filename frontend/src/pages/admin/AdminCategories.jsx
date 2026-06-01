import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [levels, setLevels] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedLevelId, setSelectedLevelId] = useState('');
  const navigate = useNavigate();

  // Fetch data on load
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      // Fetch both levels and categories
      const levelsRes = await axios.get('http://localhost:5246/api/levels', { headers: { Authorization: `Bearer ${token}` } });
      const catRes = await axios.get('http://localhost:5246/api/categories', { headers: { Authorization: `Bearer ${token}` } });
      
      setLevels(levelsRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.post('http://localhost:5246/api/categories', {
        name: newCategoryName,
        levelId: parseInt(selectedLevelId)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Clear form and refresh the list
      setNewCategoryName('');
      setSelectedLevelId('');
      fetchData(); 
    } catch (err) {
      console.error("Failed to create category", err);
      alert("Error creating category. Make sure your backend POST endpoint exists!");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:5246/api/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData(); // Refresh the list
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
      <button onClick={() => navigate('/admin')} style={{ padding: '8px 16px', marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Back to Command Center
      </button>

      <h2>📁 Manage Categories</h2>
      <hr />

      {/* CREATE NEW CATEGORY FORM */}
      <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
        <h3>Add New Category</h3>
        <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: '10px' }}>
          <input 
            placeholder="Category Name (e.g. React.js)" 
            value={newCategoryName} 
            onChange={(e) => setNewCategoryName(e.target.value)} 
            required 
            style={{ flex: 1, padding: '8px' }}
          />
          <select 
            value={selectedLevelId} 
            onChange={(e) => setSelectedLevelId(e.target.value)} 
            required 
            style={{ padding: '8px' }}
          >
            <option value="" disabled>Select Level...</option>
            {levels.map(level => (
              <option key={level.id} value={level.id}>{level.name}</option>
            ))}
          </select>
          <button type="submit" style={{ padding: '8px 16px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Add Category
          </button>
        </form>
      </div>

      {/* LIST OF EXISTING CATEGORIES */}
      <h3>Current Categories</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ background: '#343a40', color: 'white', textAlign: 'left' }}>
            <th style={{ padding: '10px' }}>ID</th>
            <th style={{ padding: '10px' }}>Name</th>
            <th style={{ padding: '10px' }}>Level</th>
            <th style={{ padding: '10px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(cat => (
            <tr key={cat.id} style={{ borderBottom: '1px solid #ccc' }}>
              <td style={{ padding: '10px' }}>{cat.id}</td>
              <td style={{ padding: '10px' }}>{cat.name}</td>
              <td style={{ padding: '10px' }}>{cat.levelName}</td>
              <td style={{ padding: '10px' }}>
                <button onClick={() => handleDelete(cat.id)} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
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

export default AdminCategories;