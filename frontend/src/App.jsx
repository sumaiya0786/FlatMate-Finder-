import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Admin from './pages/Admin.jsx';
import Auth from './pages/Auth.jsx';
import Chat from './pages/Chat.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Interests from './pages/Interests.jsx';
import Landing from './pages/Landing.jsx';
import ProfileDetails from './pages/ProfileDetails.jsx';
import ProfileSetup from './pages/ProfileSetup.jsx';
import Search from './pages/Search.jsx';
import Shortlist from './pages/Shortlist.jsx';

function Layout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile/setup" element={<ProfileSetup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/search" element={<Search />} />
          <Route path="/profiles/:userId" element={<ProfileDetails />} />
          <Route path="/interests" element={<Interests />} />
          <Route path="/shortlist" element={<Shortlist />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/chat/:interestId" element={<Chat />} />
        </Route>

        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="/admin" element={<Admin />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
