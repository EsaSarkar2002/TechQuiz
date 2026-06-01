import { Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function AdminRoute() {
  const token = localStorage.getItem('token');
  
  // No wristband? Go to login!
  if (!token) return <Navigate to="/login" />;

  try {
    const decoded = jwtDecode(token);
    
    // In .NET, roles are usually buried inside this very long URL string claim
    const role = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

    if (role === 'Admin') {
      return <Outlet />; // Let them pass to the Admin pages!
    } else {
      return <Navigate to="/" />; // They are just a User, kick them back to the normal Dashboard!
    }
  } catch (error) {
    return <Navigate to="/login" />;
  }
}

export default AdminRoute;