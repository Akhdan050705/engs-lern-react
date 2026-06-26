import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Card, Alert, Spinner, Row, Col } from 'react-bootstrap';

export default function LoginUser() {
  const [isLoginView, setIsLoginView] = useState(true); // Toggle antara Login & Register
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const navigate = useNavigate();

  // State Form
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', age: '', gender: 'L', address: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setIsLoading(true);

    try {
      if (isLoginView) {
        // PROSES LOGIN
        const res = await axios.post('http://localhost/engs-api/login_user.php', {
          email: formData.email, password: formData.password
        });
        if (res.data.status === 'success') {
          localStorage.setItem('engs_user', JSON.stringify(res.data.data));
          navigate('/'); // Arahkan kembali ke Home
        } else {
          setMessage({ type: 'danger', text: res.data.message });
        }
      } else {
        // PROSES REGISTER
        const res = await axios.post('http://localhost/engs-api/register.php', formData);
        if (res.data.status === 'success') {
          setMessage({ type: 'success', text: res.data.message });
          setIsLoginView(true); // Pindah ke tab login setelah sukses
          setFormData({ name: '', email: '', password: '', age: '', gender: 'L', address: '' });
        } else {
          setMessage({ type: 'danger', text: res.data.message });
        }
      }
    } catch (err) {
      setMessage({ type: 'danger', text: 'Gagal terhubung ke server.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100" style={{ backgroundColor: '#4b35f2', padding: '40px 20px' }}>
      <Card className="border-0 shadow-lg rounded-4 overflow-hidden" style={{ width: '100%', maxWidth: isLoginView ? '450px' : '650px', transition: 'max-width 0.3s ease' }}>
        <Row className="g-0">
          <Col md={12} className="p-4 p-md-5 bg-white">
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none">
                <img src="/logo.png" alt="Logo" style={{ width: '50px', marginBottom: '15px' }} onError={(e) => { e.target.style.display = 'none' }} />
              </Link>
              <h3 className="fw-bold text-dark">{isLoginView ? 'Selamat Datang!' : 'Buat Akun Baru'}</h3>
              <p className="text-muted">
                {isLoginView ? 'Masuk untuk melanjutkan belajarmu.' : 'Bergabunglah dan tingkatkan kemampuan bahasamu.'}
              </p>
            </div>

            {message.text && <Alert variant={message.type} className="border-0 rounded-3 text-center">{message.text}</Alert>}

            <Form onSubmit={handleSubmit}>
              {!isLoginView && (
                <Row>
                  <Col md={12}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-medium text-secondary small">Nama Lengkap</Form.Label>
                      <Form.Control type="text" name="name" required placeholder="Budi Santoso" value={formData.name} onChange={handleChange} className="bg-light border-0 py-2" />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-medium text-secondary small">Usia</Form.Label>
                      <Form.Control type="number" name="age" required placeholder="Contoh: 21" value={formData.age} onChange={handleChange} className="bg-light border-0 py-2" />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-medium text-secondary small">Jenis Kelamin</Form.Label>
                      <Form.Select name="gender" required value={formData.gender} onChange={handleChange} className="bg-light border-0 py-2">
                        <option value="L">Laki-laki</option>
                        <option value="P">Perempuan</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={12}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-medium text-secondary small">Alamat Lengkap</Form.Label>
                      <Form.Control as="textarea" rows={2} name="address" required placeholder="Jl. Sudirman No. 123..." value={formData.address} onChange={handleChange} className="bg-light border-0 py-2" />
                    </Form.Group>
                  </Col>
                </Row>
              )}

              <Form.Group className="mb-3">
                <Form.Label className="fw-medium text-secondary small">Alamat Email</Form.Label>
                <Form.Control type="email" name="email" required placeholder="email@contoh.com" value={formData.email} onChange={handleChange} className="bg-light border-0 py-2" />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label className="fw-medium text-secondary small">Password</Form.Label>
                <Form.Control type="password" name="password" required placeholder="Minimal 6 karakter" value={formData.password} onChange={handleChange} className="bg-light border-0 py-2" />
              </Form.Group>

              <Button type="submit" className="w-100 rounded-pill py-2 fw-bold border-0 text-dark shadow-sm" style={{ backgroundColor: '#e4fa3c' }} disabled={isLoading}>
                {isLoading ? <Spinner as="span" animation="border" size="sm" /> : (isLoginView ? 'Masuk Sekarang' : 'Daftar Sekarang')}
              </Button>
            </Form>

            <div className="text-center mt-4">
              <span className="text-muted small">
                {isLoginView ? "Belum punya akun? " : "Sudah punya akun? "}
              </span>
              <span 
                className="fw-bold text-primary small" 
                style={{ cursor: 'pointer', textDecoration: 'underline' }} 
                onClick={() => {
                  setIsLoginView(!isLoginView);
                  setMessage({ type: '', text: '' }); // Reset pesan saat ganti tab
                }}>
                {isLoginView ? 'Daftar di sini' : 'Masuk di sini'}
              </span>
            </div>
            
            <div className="text-center mt-3">
              <Link to="/" className="text-muted small text-decoration-none"><i className="bi bi-arrow-left me-1"></i> Kembali ke Beranda</Link>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
}