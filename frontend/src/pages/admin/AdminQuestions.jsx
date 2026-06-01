import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

function AdminQuestions() {
  const { quizId } = useParams(); // Get the Quiz ID from the URL!
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState([]);
  
  // Complex Form State!
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState([
    { text: '', isCorrect: true },  // Default Option 1 to Correct
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ]);

  useEffect(() => {
    fetchQuestions();
  }, [quizId]);

  const fetchQuestions = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`http://localhost:5246/api/quizzes/${quizId}/questions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQuestions(response.data);
    } catch (err) {
      console.error(err);
      // It's okay if it 404s, it just means there are 0 questions right now!
      if(err.response?.status === 404) setQuestions([]); 
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index].text = value;
    setOptions(newOptions);
  };

  const handleSetCorrect = (index) => {
    const newOptions = options.map((opt, i) => ({
      ...opt,
      isCorrect: i === index // Only the selected one becomes true, the rest false
    }));
    setOptions(newOptions);
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    // Make sure they filled out all options
    if (options.some(o => o.text.trim() === '')) {
      alert("Please fill out all 4 option fields!");
      return;
    }

    // Prepare the massive payload!
    const payload = {
      text: questionText,
      isMultipleAnswer: false,
      quizId: parseInt(quizId),
      options: options // Entity Framework handles inserting these automatically!
    };

    try {
      await axios.post('http://localhost:5246/api/questions', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Clear the form and refresh!
      setQuestionText('');
      setOptions([
        { text: '', isCorrect: true },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ]);
      fetchQuestions();

    } catch (err) {
      console.error("Failed to create question", err);
      alert("Error creating question.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this question forever?")) return;
    
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:5246/api/questions/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchQuestions();  
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '50px auto', padding: '20px' }}>
      <button onClick={() => navigate('/admin/quizzes')} style={{ padding: '8px 16px', marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Back to Quizzes
      </button>

      <h2>🛠️ Manage Questions for Quiz ID: {quizId}</h2>
      <hr />

      {/* CREATE NEW QUESTION FORM */}
      <div style={{ background: '#f8f9fa', padding: '25px', borderRadius: '8px', marginBottom: '30px' }}>
        <h3>Add New Question</h3>
        <form onSubmit={handleCreateQuestion} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <input 
            placeholder="Type your question here (e.g., What is React?)" 
            value={questionText} 
            onChange={(e) => setQuestionText(e.target.value)} 
            required 
            style={{ padding: '10px', fontSize: '1.1em', fontWeight: 'bold' }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            {options.map((opt, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: opt.isCorrect ? '#d4edda' : '#fff', padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }}>
                <input 
                  type="radio" 
                  name="correctOption" 
                  checked={opt.isCorrect}
                  onChange={() => handleSetCorrect(index)}
                  style={{ cursor: 'pointer', transform: 'scale(1.2)' }}
                />
                <input 
                  placeholder={`Option ${index + 1}`} 
                  value={opt.text} 
                  onChange={(e) => handleOptionChange(index, e.target.value)} 
                  required 
                  style={{ flex: 1, padding: '8px', border: 'none', background: 'transparent', outline: 'none' }}
                />
                {opt.isCorrect && <span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '0.8em' }}>CORRECT</span>}
              </div>
            ))}
          </div>

          <button type="submit" style={{ padding: '12px 20px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1em', marginTop: '10px' }}>
            Save Full Question
          </button>
        </form>
      </div>

      {/* EXISTING QUESTIONS LIST */}
      <h3>Current Questions</h3>
      {questions.length === 0 ? <p>No questions added yet!</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {questions.map((q, i) => (
            <div key={q.id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', background: '#fff', position: 'relative' }}>
              <button 
                onClick={() => handleDelete(q.id)} 
                style={{ position: 'absolute', top: '15px', right: '15px', background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
              >
                Delete
              </button>
              
              <h4 style={{ margin: '0 0 10px 0', width: '85%' }}>Q{i + 1}: {q.text}</h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#555' }}>
                {q.options?.map(opt => (
                  <li key={opt.id} style={{ color: opt.isCorrect ? '#28a745' : 'inherit', fontWeight: opt.isCorrect ? 'bold' : 'normal' }}>
                    {opt.text} {opt.isCorrect && '✅'}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminQuestions;