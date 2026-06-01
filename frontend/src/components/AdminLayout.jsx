import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const navItemStyle = (path) => ({
    display: 'block',
    padding: '12px 20px',
    color: location.pathname === path ? '#fff' : '#adb5bd',
    textDecoration: 'none',
    background: location.pathname === path ? '#007bff' : 'transparent',
    borderRadius: '5px',
    marginBottom: '5px',
    fontWeight: location.pathname === path ? 'bold' : 'normal'
  });

  return (
    <div style={{ display: 'flex', height:'100vh', minHeight: '100vh', background: '#f4f6f9' }}>
      
      {/* ⬛ DARK SIDEBAR */}
      <div style={{ width: '250px', background: '#343a40', color: 'white', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', fontSize: '1.5em', fontWeight: 'bold', borderBottom: '1px solid #4b545c' }}>
          ⚙️ Quiz Admin
        </div>
        
        <div style={{ padding: '20px', flex: 1 }}>
          <Link to="/admin" style={navItemStyle('/admin')}>📊 Dashboard</Link>
          <Link to="/admin/levels" style={navItemStyle('/admin/levels')}>🏔️ Levels</Link>
          <Link to="/admin/categories" style={navItemStyle('/admin/categories')}>📁 Categories</Link>
          <Link to="/admin/quizzes" style={navItemStyle('/admin/quizzes')}>📝 Quizzes</Link>
          <Link to="/admin/users" style={navItemStyle('/admin/users')}>👥 Users</Link>
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid #4b545c' }}>
          <button onClick={handleLogout} style={{ width: '100%', padding: '10px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      {/* ⬜ MAIN CONTENT AREA (Your existing pages will render right here!) */}
      <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        <Outlet /> 
      </div>

    </div>
  );
}

export default AdminLayout;