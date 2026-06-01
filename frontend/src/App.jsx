import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Quizzes from './pages/Quizzes';
import TakeQuiz from './pages/TakeQuiz';
import UserHistory from './pages/UserHistory';
import UserProfile from './pages/UserProfile';

// --- ADMIN IMPORTS ---
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCategories from './pages/admin/AdminCategories';
import AdminQuizzes from './pages/admin/AdminQuizzes';
import AdminQuestions from './pages/admin/AdminQuestions';
import AdminLevels from './pages/admin/AdminLevels';
import AdminUsers from './pages/admin/AdminUsers';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/level/:levelId/categories" element={<Categories />} />
        <Route path="/category/:categoryId/quizzes" element={<Quizzes />} />
        <Route path="/quiz/:quizId/take" element={<TakeQuiz />} />
        <Route path='/history' element={<UserHistory/>}/>
        <Route path='/profile' element={<UserProfile/>}/>

        {/* 🔒 SECURE ADMIN ROUTES 🔒 */}
        <Route element={<AdminRoute />}>
          
          {/* WRAP ALL ADMIN PAGES IN THE SIDEBAR LAYOUT! */}
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/levels" element={<AdminLevels />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/quizzes" element={<AdminQuizzes />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/quizzes/:quizId/questions" element={<AdminQuestions />} />
            
          </Route>

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;