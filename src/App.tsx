import React from 'react';
import { 
  HashRouter as Router, 
  Routes, 
  Route, 
  Navigate,
  useLocation
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { motion } from 'motion/react';
import { Lock } from 'lucide-react';
import Login from './pages/Login';
import { FIRESTORE_ERROR_EVENT } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';

// Lazy load components
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Inventory = React.lazy(() => import('./pages/Inventory'));
const POS = React.lazy(() => import('./pages/POS'));
const Expenses = React.lazy(() => import('./pages/Expenses'));
const Customers = React.lazy(() => import('./pages/Customers'));
const Manufacturing = React.lazy(() => import('./pages/Manufacturing'));
const Purchases = React.lazy(() => import('./pages/Purchases'));
const Catalog = React.lazy(() => import('./pages/Catalog'));
const Sales = React.lazy(() => import('./pages/Sales'));
const ReceiptPage = React.lazy(() => import('./pages/ReceiptPage'));
const AccountsReceivable = React.lazy(() => import('./pages/AccountsReceivable'));
const DemandAnalysis = React.lazy(() => import('./pages/DemandAnalysis'));
const Promotions = React.lazy(() => import('./pages/Promotions'));
const Reports = React.lazy(() => import('./pages/Reports'));

function OperationNotice() {
  const [message, setMessage] = React.useState('');
  const location = useLocation();

  React.useEffect(() => {
    setMessage('');
    const show = (event: Event) => setMessage((event as CustomEvent<string>).detail);
    window.addEventListener(FIRESTORE_ERROR_EVENT, show);
    return () => window.removeEventListener(FIRESTORE_ERROR_EVENT, show);
  }, [location.key]);

  if (!message) return null;
  return (
    <div role="alert" className="fixed bottom-4 left-4 right-4 z-[100] mx-auto flex max-w-xl items-center gap-4 rounded-xl bg-red-950 p-4 text-white shadow-lg">
      <p className="flex-1">{message}</p>
      <button type="button" className="font-bold" onClick={() => setMessage('')}>Cerrar</button>
    </div>
  );
}

export default function App() {
  // Clear any residual client mode lock
  React.useEffect(() => {
    try {
      sessionStorage.removeItem('traviani_client_mode');
      sessionStorage.removeItem('traviani_catalog_link');
    } catch {
      // ignore
    }
  }, []);

  return (
    <ErrorBoundary>
    <AuthProvider>
      <Router>
        <OperationNotice />
        <React.Suspense fallback={
          <div className="h-screen w-screen flex items-center justify-center bg-app-background font-sans">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-400 font-medium animate-pulse">Iniciando aplicación...</p>
            </div>
          </div>
        }>
          <Routes>
            {/* Public Standalone Routes - No sidebar layout */}
            <Route path="/receipt/:id" element={<ReceiptPage />} />
            <Route path="/catalog/:ownerId" element={<Catalog />} />

            {/* Application Administrative Routes with Layout */}
            <Route path="/catalog" element={<Layout><Catalog /></Layout>} />
            <Route path="/" element={<Layout><Dashboard /></Layout>} />
            <Route path="/inventory" element={<Layout><Inventory /></Layout>} />
            <Route path="/pos" element={<Layout><POS /></Layout>} />
            <Route path="/expenses" element={<Layout><Expenses /></Layout>} />
            <Route path="/customers" element={<Layout><Customers /></Layout>} />
            <Route path="/manufacturing" element={<Layout><Manufacturing /></Layout>} />
            <Route path="/purchases" element={<Layout><Purchases /></Layout>} />
            <Route path="/sales" element={<Layout><Sales /></Layout>} />
            <Route path="/receivable" element={<Layout><AccountsReceivable /></Layout>} />
            <Route path="/demand" element={<Layout><DemandAnalysis /></Layout>} />
            <Route path="/promotions" element={<Layout><Promotions /></Layout>} />
            <Route path="/reports" element={<Layout><Reports /></Layout>} />
            
            {/* Registration/Login */}
            <Route path="/login" element={<Login />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </React.Suspense>
      </Router>
    </AuthProvider>
    </ErrorBoundary>
  );
}
