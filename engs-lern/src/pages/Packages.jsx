import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form, Card, Badge } from 'react-bootstrap';
import Swal from 'sweetalert2'; 
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

// IMPORT CONFIG
import { API_BASE_URL } from '../config';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]); 
  const [show, setShow] = useState(false);
  const [editingId, setEditingId] = useState(null); 
  
  const [formData, setFormData] = useState({ 
    title: '', description: '', category_id: '', duration: '1', price: '', photo: null, existing_photo: ''
  });

  // MENGGUNAKAN API_BASE_URL DARI CONFIG
  const API_URL = `${API_BASE_URL}/packages.php`;
  const CAT_API_URL = `${API_BASE_URL}/categories.php`;

  useEffect(() => { 
    fetchPackages(); 
    fetchCategories();
  }, []);

  const fetchPackages = async () => {
    try {
      const res = await axios.get(API_URL);
      if (Array.isArray(res.data)) setPackages(res.data);
    } catch (error) {
      console.error("Gagal mengambil data paket", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get(CAT_API_URL);
      if (Array.isArray(res.data)) setCategories(res.data);
      if (res.data.length > 0) setFormData(prev => ({ ...prev, category_id: res.data[0].id }));
    } catch (error) {
      console.error("Gagal mengambil kategori", error);
    }
  };

  const handleShowAdd = () => {
    setFormData({ 
      title: '', description: '', category_id: categories.length > 0 ? categories[0].id : '', 
      duration: '1', price: '', photo: null, existing_photo: '' 
    });
    setEditingId(null); 
    setShow(true);
  };

  const handleShowEdit = (pkg) => {
    setFormData({ 
      title: pkg.title || '', 
      description: pkg.description || '',
      category_id: pkg.category_id || '',
      duration: pkg.duration || '1',
      price: pkg.price ? Math.floor(pkg.price).toString() : '', 
      photo: null, 
      existing_photo: pkg.photo || '' 
    });
    setEditingId(pkg.id);
    setShow(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.description === '<p><br></p>' || formData.description.trim() === '') {
      Swal.fire('Peringatan!', 'Deskripsi paket tidak boleh kosong.', 'warning');
      return;
    }

    const submitData = new FormData();
    submitData.append('title', formData.title);
    submitData.append('description', formData.description);
    submitData.append('category_id', formData.category_id);
    submitData.append('duration', formData.duration);
    submitData.append('price', formData.price); 
    if (formData.photo) submitData.append('photo', formData.photo);
    if (formData.existing_photo) submitData.append('existing_photo', formData.existing_photo);
    if (editingId) submitData.append('id', editingId);

    try {
      const res = await axios.post(API_URL, submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if(res.data.status === 'success') {
        Swal.fire('Berhasil!', res.data.message, 'success');
        setShow(false);
        fetchPackages();
      }
    } catch (error) {
      Swal.fire('Error!', 'Terjadi kesalahan saat menyimpan data.', 'error');
    }
  };

  const deletePackage = (id) => {
    Swal.fire({
      title: 'Hapus paket ini?',
      text: "Data yang dihapus tidak dapat dikembalikan!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Ya, Hapus!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${API_URL}?id=${id}`);
          Swal.fire('Terhapus!', 'Paket berhasil dihapus.', 'success');
          fetchPackages();
        } catch (error) {
          Swal.fire('Error!', 'Gagal menghapus data.', 'error');
        }
      }
    });
  };

  const formatRupiah = (numberString) => {
    if (!numberString) return '';
    return numberString.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const handlePriceChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, ''); 
    setFormData({...formData, price: rawValue}); 
  };

  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['clean'] 
    ],
  };

  return (
    <Card className="border-0 shadow-sm p-4 rounded-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-primary">Kelola Paket Kursus</h4>
        <Button variant="primary" onClick={handleShowAdd} className="rounded-pill px-4 shadow-sm">
          <i className="bi bi-plus-lg me-2"></i>Tambah Paket
        </Button>
      </div>

      <Table hover responsive className="align-middle">
        <thead className="table-light">
          <tr>
            <th>Gambar</th>
            <th>Judul Paket</th>
            <th>Kategori</th>
            <th>Durasi</th>
            <th>Harga</th>
            <th className="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {packages.map((pkg) => (
            <tr key={pkg.id}>
              <td>
                {pkg.photo ? (
                  <img src={pkg.photo} alt={pkg.title} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }} />
                ) : (
                  <div className="bg-light text-muted d-flex align-items-center justify-content-center rounded" style={{ width: '50px', height: '50px' }}><i className="bi bi-image"></i></div>
                )}
              </td>
              <td className="fw-semibold">{pkg.title}</td>
              <td><Badge bg="info" className="text-dark">{pkg.category_name || 'Tanpa Kategori'}</Badge></td>
              <td>{pkg.duration} Bulan</td>
              <td>Rp {parseInt(pkg.price).toLocaleString('id-ID')}</td>
              <td className="text-center">
                <Button variant="outline-primary" size="sm" className="me-2 rounded-circle" onClick={() => handleShowEdit(pkg)}><i className="bi bi-pencil"></i></Button>
                <Button variant="outline-danger" size="sm" onClick={() => deletePackage(pkg.id)} className="rounded-circle"><i className="bi bi-trash"></i></Button>
              </td>
            </tr>
          ))}
          {packages.length === 0 && (
            <tr><td colSpan="6" className="text-center text-muted py-3">Belum ada data paket kursus.</td></tr>
          )}
        </tbody>
      </Table>

      <Modal show={show} onHide={() => setShow(false)} centered size="lg">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">
            {editingId ? 'Edit Paket Kursus' : 'Tambah Paket Baru'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <div className="row">
              <div className="col-md-12 mb-3">
                <Form.Label className="fw-medium">Judul / Nama Paket</Form.Label>
                <Form.Control type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Cth: IELTS Mastery Premium" />
              </div>
              
              <div className="col-md-12 mb-3">
                <Form.Label className="fw-medium">Foto / Logo Paket</Form.Label>
                <Form.Control type="file" accept="image/*" onChange={e => setFormData({...formData, photo: e.target.files[0]})} />
                {formData.existing_photo && !formData.photo && (
                  <small className="text-muted mt-1 d-block">Foto saat ini terpasang. Abaikan jika tidak ingin mengubah.</small>
                )}
              </div>

              <div className="col-md-4 mb-3">
                <Form.Label className="fw-medium">Kategori</Form.Label>
                <Form.Select required value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})}>
                  {categories.length === 0 ? <option value="">Buat kategori dulu!</option> : null}
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </Form.Select>
              </div>

              <div className="col-md-4 mb-3">
                <Form.Label className="fw-medium">Durasi (Bulan)</Form.Label>
                <Form.Select required value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})}>
                  <option value="1">1 Bulan</option>
                  <option value="3">3 Bulan</option>
                  <option value="6">6 Bulan</option>
                  <option value="12">12 Bulan (1 Tahun)</option>
                  <option value="18">18 Bulan</option>
                </Form.Select>
              </div>

              <div className="col-md-4 mb-3">
                <Form.Label className="fw-medium">Harga (IDR)</Form.Label>
                <div className="input-group">
                  <span className="input-group-text bg-light text-muted">Rp</span>
                  <Form.Control 
                    type="text" 
                    required 
                    value={formatRupiah(formData.price)} 
                    onChange={handlePriceChange} 
                    placeholder="1.500.000"
                  />
                </div>
              </div>

              <div className="col-md-12 mb-3">
                <Form.Label className="fw-medium">Deskripsi Paket</Form.Label>
                <div style={{ height: '200px', marginBottom: '50px' }}> 
                  <ReactQuill 
                    theme="snow" 
                    modules={quillModules}
                    value={formData.description} 
                    onChange={(value) => setFormData({...formData, description: value})} 
                    style={{ height: '100%' }}
                  />
                </div>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={() => setShow(false)}>Batal</Button>
            <Button variant="primary" type="submit" className="px-4 shadow-sm">
              {editingId ? 'Simpan Perubahan' : 'Simpan Paket'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Card>
  );
}