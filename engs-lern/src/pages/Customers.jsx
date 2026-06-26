import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form, Card, Badge } from 'react-bootstrap';

// IMPORT CONFIG
import { API_BASE_URL } from '../config';

export default function Customers() {
  const [users, setUsers] = useState([]);
  const [show, setShow] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', email: '', password: '', role: 'student', status: 'active' 
  });

  // MENGGUNAKAN API_BASE_URL DARI CONFIG
  const API_URL = `${API_BASE_URL}/users.php`;

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(API_URL);
      if (Array.isArray(res.data)) {
        setUsers(res.data);
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error("Gagal mengambil data pelanggan", error);
      setUsers([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, formData);
      setShow(false);
      fetchUsers();
      setFormData({ name: '', email: '', password: '', role: 'student', status: 'active' });
    } catch (error) {
      console.error("Gagal menyimpan data", error);
    }
  };

  const deleteUser = async (id) => {
    if(window.confirm('Hapus pelanggan ini beserta data pembeliannya?')) {
      try {
        await axios.delete(`${API_URL}?id=${id}`);
        fetchUsers();
      } catch (error) {
        console.error("Gagal menghapus data", error);
      }
    }
  };

  return (
    <Card className="border-0 shadow-sm p-4 rounded-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-primary mb-0">Kelola Pelanggan</h4>
        <Button variant="primary" onClick={() => setShow(true)} className="rounded-pill px-4 shadow-sm">
          <i className="bi bi-person-plus me-2"></i>Tambah Pengguna
        </Button>
      </div>

      <Table hover responsive className="align-middle">
        <thead className="table-light">
          <tr>
            <th>Nama Lengkap</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th className="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td className="fw-medium">{user.name}</td>
              <td className="text-muted">{user.email}</td>
              <td>
                <Badge bg={user.role === 'admin' ? 'dark' : 'primary'} pill>
                  {user.role}
                </Badge>
              </td>
              <td>
                <Badge bg={user.status === 'active' ? 'success' : 'secondary'} className="bg-opacity-75">
                  {user.status === 'active' ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </td>
              <td className="text-center">
                {user.role !== 'admin' && (
                  <Button variant="outline-danger" size="sm" onClick={() => deleteUser(user.id)} className="rounded-circle">
                    <i className="bi bi-trash"></i>
                  </Button>
                )}
              </td>
            </tr>
          ))}
          {users.length === 0 && (<tr><td colSpan="5" className="text-center py-3 text-muted">Belum ada pelanggan.</td></tr>)}
        </tbody>
      </Table>

      <Modal show={show} onHide={() => setShow(false)} centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">Tambah Pengguna Baru</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Nama Lengkap</Form.Label>
              <Form.Control type="text" required placeholder="Cth: Budi Santoso" onChange={e => setFormData({...formData, name: e.target.value})} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Alamat Email</Form.Label>
              <Form.Control type="email" required placeholder="Cth: budi@email.com" onChange={e => setFormData({...formData, email: e.target.value})} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Password</Form.Label>
              <Form.Control type="password" required placeholder="Minimal 6 karakter" onChange={e => setFormData({...formData, password: e.target.value})} />
            </Form.Group>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label className="fw-medium">Role</Form.Label>
                <Form.Select onChange={e => setFormData({...formData, role: e.target.value})}>
                  <option value="student">Student (Pelanggan)</option>
                  <option value="admin">Admin</option>
                </Form.Select>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label className="fw-medium">Status</Form.Label>
                <Form.Select onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={() => setShow(false)}>Batal</Button>
            <Button variant="primary" type="submit" className="px-4 shadow-sm">Simpan Pengguna</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Card>
  );
}