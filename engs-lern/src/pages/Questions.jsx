import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form, Card, Badge } from 'react-bootstrap';

// IMPORT CONFIG
import { API_BASE_URL } from '../config';

export default function Questions() {
  const [questions, setQuestions] = useState([]);
  const [show, setShow] = useState(false);
  const [formData, setFormData] = useState({ 
    category: 'Basic', question_text: '', 
    option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' 
  });

  // MENGGUNAKAN API_BASE_URL DARI CONFIG
  const API_URL = `${API_BASE_URL}/questions.php`;

  useEffect(() => { fetchQuestions(); }, []);

  const fetchQuestions = async () => {
    try {
      const res = await axios.get(API_URL);
      if (Array.isArray(res.data)) {
        setQuestions(res.data);
      } else {
        setQuestions([]);
      }
    } catch (error) {
      console.error("Gagal mengambil data soal", error);
      setQuestions([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, formData);
      setShow(false);
      fetchQuestions();
      setFormData({category: 'Basic', question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A'});
    } catch (error) {
      console.error("Gagal menyimpan soal", error);
    }
  };

  const deleteQuestion = async (id) => {
    if(window.confirm('Hapus soal ini?')) {
      try {
        await axios.delete(`${API_URL}?id=${id}`);
        fetchQuestions();
      } catch (error) {
        console.error("Gagal menghapus soal", error);
      }
    }
  };

  return (
    <Card className="border-0 shadow-sm p-4 rounded-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-primary mb-0">Kelola Soal Simulasi</h4>
        <Button variant="primary" onClick={() => setShow(true)} className="rounded-pill px-4 shadow-sm">
          <i className="bi bi-plus-lg me-2"></i>Tambah Soal
        </Button>
      </div>

      <Table hover responsive className="align-middle">
        <thead className="table-light">
          <tr>
            <th>Kategori</th>
            <th>Pertanyaan</th>
            <th className="text-center">Jawaban Benar</th>
            <th className="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((q) => (
            <tr key={q.id}>
              <td>
                <Badge bg={q.category === 'TOEFL' ? 'danger' : q.category === 'IELTS' ? 'warning' : 'info'}>
                  {q.category}
                </Badge>
              </td>
              <td>{q.question_text.length > 50 ? q.question_text.substring(0, 50) + '...' : q.question_text}</td>
              <td className="text-center fw-bold text-success">{q.correct_option}</td>
              <td className="text-center">
                <Button variant="outline-danger" size="sm" onClick={() => deleteQuestion(q.id)} className="rounded-circle">
                  <i className="bi bi-trash"></i>
                </Button>
              </td>
            </tr>
          ))}
          {questions.length === 0 && (<tr><td colSpan="4" className="text-center py-3 text-muted">Belum ada soal.</td></tr>)}
        </tbody>
      </Table>

      <Modal show={show} onHide={() => setShow(false)} size="lg" centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">Tambah Soal Baru</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <div className="row">
              <div className="col-md-4 mb-3">
                <Form.Label className="fw-medium">Kategori</Form.Label>
                <Form.Select onChange={e => setFormData({...formData, category: e.target.value})} required>
                  <option value="Basic">Basic</option>
                  <option value="TOEFL">TOEFL</option>
                  <option value="IELTS">IELTS</option>
                </Form.Select>
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label className="fw-medium">Pertanyaan</Form.Label>
                <Form.Control as="textarea" rows={3} placeholder="Tulis soal di sini..." required onChange={e => setFormData({...formData, question_text: e.target.value})} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label className="fw-medium">Opsi A</Form.Label>
                <Form.Control type="text" required onChange={e => setFormData({...formData, option_a: e.target.value})} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label className="fw-medium">Opsi B</Form.Label>
                <Form.Control type="text" required onChange={e => setFormData({...formData, option_b: e.target.value})} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label className="fw-medium">Opsi C</Form.Label>
                <Form.Control type="text" required onChange={e => setFormData({...formData, option_c: e.target.value})} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label className="fw-medium">Opsi D</Form.Label>
                <Form.Control type="text" required onChange={e => setFormData({...formData, option_d: e.target.value})} />
              </div>
              <div className="col-md-4 mb-3">
                <Form.Label className="fw-medium text-success">Jawaban Benar</Form.Label>
                <Form.Select className="border-success" onChange={e => setFormData({...formData, correct_option: e.target.value})} required>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </Form.Select>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={() => setShow(false)}>Batal</Button>
            <Button variant="primary" type="submit" className="px-4 shadow-sm">Simpan Soal</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Card>
  );
}