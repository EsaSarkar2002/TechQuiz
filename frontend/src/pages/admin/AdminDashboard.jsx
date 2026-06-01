// src/pages/admin/AdminDashboard.jsx
function AdminDashboard() {
  
  // Later, we can fetch these real numbers from the API. 
  // For now, they are cool visual placeholders!
  const statCardStyle = {
    background: 'white', padding: '25px', borderRadius: '10px', 
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)', flex: 1, textAlign: 'center'
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>📊 Welcome back, Admin</h2>
      <p style={{ color: '#6c757d' }}>Here is the current status of your platform.</p>
      <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #dee2e6' }} />
      
      <div style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
        
        <div style={{ ...statCardStyle, borderTop: '5px solid #007bff' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#6c757d' }}>Total Levels</h3>
          <h1 style={{ margin: 0, fontSize: '3em', color: '#333' }}>3</h1>
        </div>

        <div style={{ ...statCardStyle, borderTop: '5px solid #28a745' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#6c757d' }}>Categories</h3>
          <h1 style={{ margin: 0, fontSize: '3em', color: '#333' }}>12</h1>
        </div>

        <div style={{ ...statCardStyle, borderTop: '5px solid #ffc107' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#6c757d' }}>Active Quizzes</h3>
          <h1 style={{ margin: 0, fontSize: '3em', color: '#333' }}>24</h1>
        </div>

        <div style={{ ...statCardStyle, borderTop: '5px solid #dc3545' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#6c757d' }}>Questions</h3>
          <h1 style={{ margin: 0, fontSize: '3em', color: '#333' }}>150</h1>
        </div>

      </div>

      <div style={{ marginTop: '40px', background: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <h3>🚀 Quick Actions</h3>
        <p>Use the sidebar on the left to navigate seamlessly between your content management tables. You no longer need to return to this screen to switch tasks!</p>
      </div>
    </div>
  );
}

export default AdminDashboard;