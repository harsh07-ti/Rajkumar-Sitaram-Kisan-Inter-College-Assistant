import { AuthProvider, useAuth } from './lib/AuthContext';
import AuthPage from './components/AuthPage';
import AdminPanel from './components/AdminPanel';
import TeacherPanel from './components/TeacherPanel';
import StudentPanel from './components/StudentPanel';

function AppContent() {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  switch (role) {
    case 'admin':
      return <AdminPanel />;
    case 'teacher':
      return <TeacherPanel />;
    case 'student':
    default:
      return <StudentPanel />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
