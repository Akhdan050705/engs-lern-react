import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Dashboard() {
  // 1. Setup State untuk menyimpan data dari Database
  const [stats, setStats] = useState({
    total_users: 0,
    active_users: 0,
    total_packages: 0,
    total_questions: 0,
    popular_packages: [],
    chart_data: [0, 0, 0, 0, 0, 0] // Default kosong
  });

  const [isLoading, setIsLoading] = useState(true);

  // 2. Fetch data saat komponen di-load
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get('http://localhost/engs-api/dashboard.php');
      if (res.data && !res.data.error) {
        setStats(res.data);
      } else {
        console.error("Error dari API:", res.data.error);
      }
    } catch (error) {
      console.error("Gagal mengambil data dashboard", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Konfigurasi Data Grafik menggunakan state dinamis
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [
      {
        label: 'Pendaftar Baru',
        data: stats.chart_data,
        backgroundColor: '#1976d2',
        borderRadius: 5,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: 'top' } },
  };

  if (isLoading) {
    return <div className="p-5 text-center text-muted">Memuat data dashboard...</div>;
  }

  return (
    <div>
      <h3 className="mb-4 text-dark fw-bold">Dashboard Overview</h3>
      
      {/* Kartu Statistik */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card card-stat bg-white h-100 p-3 border-start border-4 border-primary shadow-sm">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Total Pelanggan</h6>
                <h3 className="fw-bold mb-0 text-dark">{stats.total_users.toLocaleString()}</h3>
              </div>
              <i className="bi bi-people fs-1 text-primary opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-stat bg-white h-100 p-3 border-start border-4 border-success shadow-sm">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">User Aktif</h6>
                <h3 className="fw-bold mb-0 text-dark">{stats.active_users.toLocaleString()}</h3>
              </div>
              <i className="bi bi-activity fs-1 text-success opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-stat bg-white h-100 p-3 border-start border-4 border-info shadow-sm">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Paket Kursus</h6>
                <h3 className="fw-bold mb-0 text-dark">{stats.total_packages.toLocaleString()}</h3>
              </div>
              <i className="bi bi-box-seam fs-1 text-info opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-stat bg-white h-100 p-3 border-start border-4 border-warning shadow-sm">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Total Soal Bank</h6>
                <h3 className="fw-bold mb-0 text-dark">{stats.total_questions.toLocaleString()}</h3>
              </div>
              <i className="bi bi-journal-check fs-1 text-warning opacity-50"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Area Grafik & Info Tambahan */}
      <div className="row">
        <div className="col-md-8">
          <div className="card shadow-sm border-0 rounded-3">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-4">Statistik Pendaftaran</h5>
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-3 h-100">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-4">Paket Populer</h5>
              <ul className="list-group list-group-flush">
                {stats.popular_packages.length > 0 ? (
                  stats.popular_packages.map((pkg, index) => (
                    <li key={index} className="list-group-item d-flex justify-content-between align-items-center px-0">
                      {pkg.title} 
                      <span className="badge bg-primary rounded-pill">{pkg.users} user</span>
                    </li>
                  ))
                ) : (
                  <li className="list-group-item text-muted px-0">Belum ada paket tersedia.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}