import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Packages from './pages/Packages';
import Questions from './pages/Questions';
import Customers from './pages/Customers';
import Login from './pages/Login';
import HomeUser from './pages/HomeUser'; 
import LoginUser from './pages/LoginUser';

// --- KOMPONEN ADMIN () ---
function NavItem({ to, icon, label }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <li className="nav-item">
      <Link to={to} className={`nav-link ${isActive ? 'active' : ''}`}>
        <i className={`${icon} me-2`}></i> {label}
      </Link>
    </li>
  );
}

function ProtectedRouteAdmin({ children }) {
  const admin = sessionStorage.getItem('engs_admin');
  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function MainLayoutAdmin({ children }) {
  // PERUBAHAN: Ambil data nama dari sessionStorage
  const adminData = JSON.parse(sessionStorage.getItem('engs_admin') || '{}');

  const handleLogout = () => {
    // PERUBAHAN: Hapus data dari sessionStorage
    sessionStorage.removeItem('engs_admin');
    window.location.href = '/admin/login';
  };

  return (
    <div className="d-flex text-dark">
      <div className="sidebar p-3" style={{ width: '250px', background: 'linear-gradient(180deg, #0d47a1 0%, #1976d2 100%)', color: 'white', minHeight: '100vh' }}>
        <h4 className="fw-bold mb-4 text-center border-bottom pb-3"><i className="bi bi-book-half me-2"></i>Eng's Admin</h4>
        <ul className="nav flex-column mb-auto">
          <NavItem to="/admin" icon="bi bi-speedometer2" label="Dashboard" />
          <NavItem to="/admin/packages" icon="bi bi-box-seam" label="Kelola Paket" />
          <NavItem to="/admin/questions" icon="bi bi-journal-text" label="Kelola Soal" />
          <NavItem to="/admin/customers" icon="bi bi-people" label="Pelanggan" />
        </ul>
        <hr className="text-white-50" />
        <button onClick={handleLogout} className="btn btn-outline-light w-100 text-start rounded-3"><i className="bi bi-box-arrow-left me-2"></i> Keluar</button>
      </div>
      <div className="flex-grow-1 bg-light">
        <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4 py-3">
          <div className="container-fluid">
            <span className="navbar-brand mb-0 h1 fw-bold text-primary">Eng's Learning Center</span>
            <div className="d-flex align-items-center">
              <span className="me-3 fw-medium">Halo, {adminData.name || 'Admin'}</span>
            </div>
          </div>
        </nav>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

// --- KOMPONEN APLIKASI UTAMA ---
function App() {
  return (
    <Router>
      <Routes>
      {/* Rute Publik / User */}
        <Route path="/" element={<HomeUser />} />
        <Route path="/login" element={<LoginUser />} /> {/* Ini yang baru ditambahkan */}
        
        {/* Rute Login Admin (dipindah ke /admin/login) */}
        <Route path="/admin/login" element={<Login />} />

        {/* Rute Admin (Dilindungi) */}
        <Route path="/admin" element={<ProtectedRouteAdmin><MainLayoutAdmin><Dashboard /></MainLayoutAdmin></ProtectedRouteAdmin>} />
        <Route path="/admin/packages" element={<ProtectedRouteAdmin><MainLayoutAdmin><Packages /></MainLayoutAdmin></ProtectedRouteAdmin>} />
        <Route path="/admin/questions" element={<ProtectedRouteAdmin><MainLayoutAdmin><Questions /></MainLayoutAdmin></ProtectedRouteAdmin>} />
        <Route path="/admin/customers" element={<ProtectedRouteAdmin><MainLayoutAdmin><Customers /></MainLayoutAdmin></ProtectedRouteAdmin>} />
        
        {/* Nanti rute pembelajaran / simulasi user ditaruh di sini dengan proteksi berbeda */}
      </Routes>
    </Router>
  );
}

export default App;