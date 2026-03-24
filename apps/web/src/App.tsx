import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { BlogPage } from './pages/public/BlogPage';
import { BlogPostPage } from './pages/public/BlogPostPage';
import { ResumePage } from './pages/public/ResumePage';
import { AdminLayout } from './components/layout/AdminLayout';
import { LoginPage } from './pages/admin/LoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProfile } from './pages/admin/AdminProfile';
import { MyProfilePage } from './pages/admin/MyProfilePage';
import { AdminCms } from './pages/admin/AdminCms';
import { AdminResumes } from './pages/admin/AdminResumes';
import { FitnessTracking } from './pages/admin/FitnessTracking';
import { AdminExpenses } from './pages/admin/AdminExpenses';
import { OfficeExpenses } from './pages/admin/OfficeExpenses';
import { PersonalExpenses } from './pages/admin/PersonalExpenses';
import { ExpenseListPage } from './pages/admin/ExpenseListPage';
import { AdminBlogs } from './pages/admin/AdminBlogs';
import { AdminBlogEdit } from './pages/admin/AdminBlogEdit';

function App() {
  return (
    <ToastProvider>
    <ConfirmProvider>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/resume" element={<ResumePage />} />
      </Route>
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="account" element={<MyProfilePage />} />
        <Route path="resumes" element={<AdminResumes />} />
        <Route path="cms" element={<AdminCms />} />
        <Route path="blogs" element={<AdminBlogs />} />
        <Route path="blogs/new" element={<AdminBlogEdit />} />
        <Route path="blogs/:id/edit" element={<AdminBlogEdit />} />
        <Route path="fitness" element={<FitnessTracking />} />
        <Route path="expenses" element={<AdminExpenses />} />
        <Route path="expenses/office" element={<OfficeExpenses />} />
        <Route path="expenses/personal" element={<PersonalExpenses />} />
        <Route path="expenses/list" element={<ExpenseListPage />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="experience" element={<Navigate to="/admin/profile?tab=experience" replace />} />
        <Route path="projects" element={<Navigate to="/admin/profile?tab=projects" replace />} />
        <Route path="skills" element={<Navigate to="/admin/profile?tab=skills" replace />} />
        <Route path="certifications" element={<Navigate to="/admin/profile?tab=certifications" replace />} />
        <Route path="resume" element={<Navigate to="/admin/profile?tab=resume" replace />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </ConfirmProvider>
    </ToastProvider>
  );
}

export default App;
