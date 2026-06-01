import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      const catRes = await axios.get('http://localhost:5246/api/categories', { headers: { Authorization: `Bearer ${token}` } });
      const quizRes = await axios.get('http://localhost:5246/api/quizzes', { headers: { Authorization: `Bearer ${token}` } });
      
      setCategories(catRes.data);
      setQuizzes(quizRes.data);
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.post('http://localhost:5246/api/quizzes', {
        title: newTitle,
        description: newDescription,
        categoryId: parseInt(selectedCategoryId)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Clear form and refresh list
      setNewTitle('');
      setNewDescription('');
      setSelectedCategoryId('');
      fetchData(); 
    } catch (err) {
      console.error("Failed to create quiz", err);
      alert("Error creating quiz.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this quiz? All its questions will be lost!")) return;
    
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:5246/api/quizzes/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData(); 
    } catch (err) {
      console.error("Failed to delete", err);
      alert("Could not delete quiz. It might have questions attached to it!");
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '50px auto', padding: '20px' }}>
      <button onClick={() => navigate('/admin')} style={{ padding: '8px 16px', marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Back to Command Center
      </button>

      <h2>📝 Manage Quizzes</h2>
      <hr />

      {/* CREATE NEW QUIZ FORM */}
      <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
        <h3>Add New Quiz</h3>
        <form onSubmit={handleCreateQuiz} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              placeholder="Quiz Title (e.g. React Basics)" 
              value={newTitle} 
              onChange={(e) => setNewTitle(e.target.value)} 
              required 
              style={{ flex: 1, padding: '10px' }}
            />
            <select 
              value={selectedCategoryId} 
              onChange={(e) => setSelectedCategoryId(e.target.value)} 
              required 
              style={{ padding: '10px', width: '250px' }}
            >
              <option value="" disabled>Select Category...</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name} ({cat.levelName})</option>
              ))}
            </select>
          </div>

          <textarea 
            placeholder="A short description of this quiz..." 
            value={newDescription} 
            onChange={(e) => setNewDescription(e.target.value)} 
            required 
            style={{ padding: '10px', minHeight: '60px' }}
          />

          <button type="submit" style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', alignSelf: 'flex-start' }}>
            Create Quiz
          </button>
        </form>
      </div>

      {/* EXISTING QUIZZES TABLE */}
      <h3>Current Quizzes</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ background: '#343a40', color: 'white', textAlign: 'left' }}>
            <th style={{ padding: '10px' }}>ID</th>
            <th style={{ padding: '10px' }}>Title</th>
            <th style={{ padding: '10px' }}>Category</th>
            <th style={{ padding: '10px' }}>Level</th>
            <th style={{ padding: '10px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {quizzes.map(quiz => (
            <tr key={quiz.id} style={{ borderBottom: '1px solid #ccc' }}>
              <td style={{ padding: '10px' }}>{quiz.id}</td>
              <td style={{ padding: '10px' }}>
                <strong>{quiz.title}</strong>
                <div style={{ fontSize: '0.85em', color: '#666' }}>{quiz.description}</div>
              </td>
              <td style={{ padding: '10px' }}>{quiz.categoryName}</td>
              <td style={{ padding: '10px' }}>{quiz.levelName}</td>
              <td style={{ padding: '10px' }}>
                <button 
                  onClick={() => navigate(`/admin/quizzes/${quiz.id}/questions`)} 
                  style={{ background: '#28a745', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Manage Questions
                </button>
                <button onClick={() => handleDelete(quiz.id)} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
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

export default AdminQuizzes;