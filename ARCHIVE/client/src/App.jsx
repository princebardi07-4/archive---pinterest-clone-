import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/useAuthStore';

// Components
import Navbar from './components/Navbar';
import MobileNav from './components/MobileNav';
import SavePinModal from './components/SavePinModal';

// Pages
import Home from './pages/Home';
import PinDetail from './pages/PinDetail';
import CreatePin from './pages/CreatePin';
import Profile from './pages/Profile';
import BoardDetail from './pages/BoardDetail';
import Search from './pages/Search';
import Login from './pages/Login';
import Signup from './pages/Signup';

// Protected Route Wrapper
function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuthStore();
  if (isLoading) {
    return (
      <div className="pt-32 flex justify-center">
        <div className="w-8 h-8 border-4 border-pinterest-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { initialize } = useAuthStore();
  const [saveModalPin, setSaveModalPin] = useState(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleOpenSaveModal = (pin) => {
    setSaveModalPin(pin);
    setIsSaveModalOpen(true);
  };

  const handleCloseSaveModal = () => {
    setIsSaveModalOpen(false);
    setSaveModalPin(null);
  };

  const handlePinSaved = () => {
    // If we want to refresh or provide quick toast, we can do it here
  };

  return (
    <div className="min-h-screen bg-white text-pinterest-dark flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home onOpenSaveModal={handleOpenSaveModal} />} />
          <Route path="/pin/:id" element={<PinDetail onOpenSaveModal={handleOpenSaveModal} />} />
          <Route
            path="/create"
            element={
              <ProtectedRoute>
                <CreatePin />
              </ProtectedRoute>
            }
          />
          <Route path="/user/:id" element={<Profile onOpenSaveModal={handleOpenSaveModal} />} />
          <Route path="/board/:id" element={<BoardDetail onOpenSaveModal={handleOpenSaveModal} />} />
          <Route path="/search" element={<Search onOpenSaveModal={handleOpenSaveModal} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Global Save to Board Modal */}
      <SavePinModal
        pin={saveModalPin}
        isOpen={isSaveModalOpen}
        onClose={handleCloseSaveModal}
        onSaved={handlePinSaved}
      />
    </div>
  );
}
