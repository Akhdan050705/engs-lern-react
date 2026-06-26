import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Card, Alert, Spinner } from 'react-bootstrap';

import { API_BASE_URL } from '../config';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // PERUBAHAN: Gunakan API_BASE_URL dari file config
      const res = await axios.post(`${API_BASE_URL}/login.php`, {
        email: email,
        password: password
      });

      if (res.data.status === 'success') {
        // PERUBAHAN: Gunakan sessionStorage agar hilang saat tab diclose
        sessionStorage.setItem('engs_admin', JSON.stringify(res.data.data));
        // Arahkan ke dashboard admin
        navigate('/admin');
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      setError('Gagal terhubung ke server. Pastikan API berjalan.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center vh-100" style={{ background: 'linear-gradient(135deg, #0d47a1 0%, #1976d2 100%)' }}>
      <Card className="border-0 shadow-lg rounded-4 p-4" style={{ width: '100%', maxWidth: '400px' }}>
        <Card.Body>
          <div className="text-center mb-4">
            <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow-sm" style={{ width: '60px', height: '60px' }}>
              <i className="bi bi-book-half fs-2"></i>
            </div>
            <h3 className="fw-bold text-dark">Eng's Admin</h3>
            <p className="text-muted">Masuk untuk mengelola sistem</p>
          </div>

          {error && <Alert variant="danger" className="border-0 rounded-3 text-center py-2">{error}</Alert>}

          <Form onSubmit={handleLogin}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium text-secondary">Alamat Email</Form.Label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0"><i className="bi bi-envelope text-muted"></i></span>
                <Form.Control 
                  type="email" 
                  className="bg-light border-start-0 ps-0" 
                  placeholder="Your admin"
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label className="fw-medium text-secondary">Password</Form.Label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0"><i className="bi bi-lock text-muted"></i></span>
                <Form.Control 
                  type="password" 
                  className="bg-light border-start-0 ps-0" 
                  placeholder="Masukkan password"
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </Form.Group>

            <Button variant="primary" type="submit" className="w-100 rounded-pill py-2 fw-bold shadow-sm" disabled={isLoading}>
              {isLoading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> : 'Login Sekarang'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}