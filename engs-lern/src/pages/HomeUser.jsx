import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Modal, Button, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import Swal from 'sweetalert2';

// CSS terpisah — jangan lupa import di main.jsx atau di sini langsung
import './HomeUser.css';

// Import URL Config
import { API_BASE_URL } from '../config';

// ── Heroimage & CTA image (Unsplash) ────────────────────
const HERO_IMG =
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2000&auto=format&fit=crop';
const ABOUT_IMG =
  'https://images.unsplash.com/photo-1577412647305-991150c7d163?q=80&w=1200&auto=format&fit=crop';
const CTA_IMG =
  'https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2000&auto=format&fit=crop';

// ── Testimonial data ─────────────────────────────────────
const TESTIMONIALS = [
  {
    name: 'Rizky Aditya',
    role: 'Mahasiswa S2, UI',
    text: 'Dalam 3 bulan skor TOEFL saya naik 45 poin. Metode pengajarnya beda dari yang lain — benar-benar terstruktur.',
    stars: 5,
  },
  {
    name: 'Sari Dewi',
    role: 'Profesional HRD',
    text: 'Business English di sini luar biasa. Sekarang saya bisa memimpin meeting internasional dengan percaya diri.',
    stars: 5,
  },
  {
    name: 'Budi Santoso',
    role: 'Pelajar SMA',
    text: 'Awalnya grammar saya berantakan, tapi setelah 2 bulan les di sini, nilai Bahasa Inggris saya langsung A.',
    stars: 5,
  },
];

// ── FAQ data ──────────────────────────────────────────────
const FAQS = [
  {
    q: 'Apakah tutor di sini Native Speaker?',
    a: 'Kami memiliki kombinasi tutor lokal bersertifikat internasional dan Native Speakers. Kamu bisa memilih sesuai preferensi dan kebutuhan belajarmu.',
  },
  {
    q: 'Apakah ada garansi skor untuk TOEFL/IELTS?',
    a: 'Ya, kami memberikan garansi mengulang kelas gratis jika skor aslimu tidak mencapai target yang disepakati (syarat & ketentuan berlaku).',
  },
  {
    q: 'Berapa lama durasi setiap kelas?',
    a: 'Standar durasi kelas kami adalah 90 menit per pertemuan. Jadwal bisa disesuaikan dengan kalendermu.',
  },
  {
    q: 'Apakah metode pembayarannya bisa dicicil?',
    a: 'Tentu. Kami menyediakan opsi pembayaran penuh atau cicilan hingga 3 kali untuk paket kursus jangka panjang.',
  },
];

// ── Services data ────────────────────────────────────────
const SERVICES = [
  { icon: 'bi-chat-dots', title: 'Speaking Clinic', desc: 'Tingkatkan rasa percaya diri dan kelancaran berbicara dalam percakapan sehari-hari maupun profesional.' },
  { icon: 'bi-journal-text', title: 'TOEFL Preparation', desc: 'Strategi jitu dan bedah ratusan soal simulasi untuk mencapai target skor TOEFL impianmu.' },
  { icon: 'bi-globe2', title: 'IELTS Mastery', desc: 'Program intensif dengan feedback writing dan speaking langsung dari examiner bersertifikat.' },
  { icon: 'bi-briefcase', title: 'Business English', desc: 'Kuasai kosakata bisnis, teknik presentasi, dan negosiasi untuk akselerasi karir globalmu.' },
  { icon: 'bi-spellcheck', title: 'Grammar Focus', desc: 'Pahami struktur tata bahasa Inggris dari dasar hingga tingkat lanjut dengan metode yang mudah.' },
  { icon: 'bi-pen', title: 'Academic Writing', desc: 'Bimbingan menulis esai, jurnal, dan paper akademis dengan struktur bahasa Inggris yang tepat.' },
];

/* =========================================================
   CUSTOM ACCORDION (tidak pakai Bootstrap Accordion)
   ========================================================= */
function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="hu-accordion__item">
      <button
        className="hu-accordion__btn"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {q}
        <span className="hu-accordion__icon">
          <i className="bi bi-plus" />
        </span>
      </button>
      <div className={`hu-accordion__body${open ? ' open' : ''}`}>{a}</div>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
   ========================================================= */
export default function HomeUser() {
  const [showPackages, setShowPackages] = useState(false);
  const [packages, setPackages]         = useState([]);
  const [userData, setUserData]         = useState(null);
  const [navScrolled, setNavScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen]     = useState(false);
  const navigate = useNavigate();
  const observerRef = useRef(null);

  /* ── Init ──────────────────────────────────────────────── */
  useEffect(() => {
    fetchPackages();

    const loggedInUser = localStorage.getItem('engs_user');
    if (loggedInUser) setUserData(JSON.parse(loggedInUser));

    // Nav scroll
    const onScroll = () => setNavScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);

    // Custom AOS-like observer
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observerRef.current.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('[data-hu-aos]').forEach((el) =>
      observerRef.current.observe(el)
    );

    return () => {
      window.removeEventListener('scroll', onScroll);
      observerRef.current?.disconnect();
    };
  }, []);

  // Re-run observer after packages load (modal doesn't need it)
  useEffect(() => {
    if (observerRef.current) {
      document.querySelectorAll('[data-hu-aos]').forEach((el) => {
        if (!el.classList.contains('visible')) {
          observerRef.current.observe(el);
        }
      });
    }
  }, [packages]);

  /* ── Fetch packages ────────────────────────────────────── */
  const fetchPackages = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/packages.php`);
      if (Array.isArray(res.data)) setPackages(res.data);
    } catch (error) {
      console.error('Gagal load paket', error);
    }
  };

  /* ── Beli handler ──────────────────────────────────────── */
  const handleBeli = (pkg) => {
    if (!userData) {
      Swal.fire({
        title: 'Akses Terbatas!',
        text: 'Kamu harus login atau mendaftar terlebih dahulu untuk membeli paket ini.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e8d94b',
        cancelButtonColor: '#6c757d',
        confirmButtonText: '<span style="color:#1a1a18; font-weight:600;">Login Sekarang</span>',
        cancelButtonText: 'Batal',
      }).then((result) => {
        if (result.isConfirmed) navigate('/login');
      });
    } else {
      Swal.fire({
        title: 'Paket Dipilih!',
        text: `Mengarahkan ke halaman pembayaran untuk paket: ${pkg.title}`,
        icon: 'success',
        confirmButtonColor: '#1a1a18',
      });
    }
  };

  /* ── Logout handler ────────────────────────────────────── */
  const handleLogout = () => {
    Swal.fire({
      title: 'Yakin ingin keluar?',
      text: 'Sesi belajarmu akan diakhiri.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#e53935',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Ya, Keluar!',
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('engs_user');
        setUserData(null);
        Swal.fire({
          title: 'Logout Berhasil',
          text: "Sampai jumpa kembali di Eng's Learning!",
          icon: 'success',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    });
  };

  /* ── Scroll to section ─────────────────────────────────── */
  const scrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  /* ── Render ────────────────────────────────────────────── */
  return (
    <div className="hu-root">

      {/* ══════════════════ NAVBAR ══════════════════ */}
      <nav className={`hu-nav${navScrolled ? ' scrolled' : ''}`}>
        {/* Brand */}
        <a href="#home" className="hu-nav__brand" onClick={(e) => { e.preventDefault(); scrollTo('home'); }}>
          <img
            src="/logo.png"
            alt="Eng's Logo"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          ENG'S LEARNING
        </a>

        {/* Desktop links */}
        <ul className="hu-nav__links">
          <li><a href="#home"     className="hu-nav__link" onClick={(e) => { e.preventDefault(); scrollTo('home'); }}>Home</a></li>
          <li><span className="hu-nav__link" onClick={() => setShowPackages(true)}>Paket Kursus</span></li>
          <li><a href="#about"    className="hu-nav__link" onClick={(e) => { e.preventDefault(); scrollTo('about'); }}>Tentang Kami</a></li>
          <li><a href="#services" className="hu-nav__link" onClick={(e) => { e.preventDefault(); scrollTo('services'); }}>Layanan</a></li>
          <li><a href="#faq"      className="hu-nav__link" onClick={(e) => { e.preventDefault(); scrollTo('faq'); }}>FAQ</a></li>
        </ul>

        {/* Right side */}
        <div className="hu-nav__right">
          <span style={{ fontSize: '.82rem', color: 'var(--hu-muted)', display: 'none' }} className="d-none d-xl-block">
            <i className="bi bi-telephone me-1" /> (022) 555-0123
          </span>

          {userData ? (
            <div className="hu-nav__user-pill">
              <span>Halo, {userData.name?.split(' ')[0]}</span>
              <button className="hu-btn hu-btn--danger" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className="hu-btn hu-btn--primary">Masuk / Daftar</Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="hu-nav__toggle" onClick={() => setMobileOpen(true)}>
          <span /><span /><span />
        </button>
      </nav>

      {/* Mobile menu overlay */}
      <div className={`hu-mobile-menu${mobileOpen ? ' open' : ''}`}>
        <button className="hu-mobile-close" onClick={() => setMobileOpen(false)}>
          <i className="bi bi-x" />
        </button>
        <a onClick={() => scrollTo('home')}>Home</a>
        <a onClick={() => { setMobileOpen(false); setShowPackages(true); }}>Paket Kursus</a>
        <a onClick={() => scrollTo('about')}>Tentang Kami</a>
        <a onClick={() => scrollTo('services')}>Layanan</a>
        <a onClick={() => scrollTo('faq')}>FAQ</a>
        {userData
          ? <button onClick={() => { setMobileOpen(false); handleLogout(); }}>Logout</button>
          : <Link to="/login" onClick={() => setMobileOpen(false)}>Login</Link>
        }
      </div>

      {/* ══════════════════ HERO ══════════════════ */}
      <section id="home" className="hu-hero">
        <div className="hu-hero__bg">
          <img src={HERO_IMG} alt="Hero background" />
        </div>

        {/* Scroll indicator */}
        <div className="hu-hero__scroll">
          <span>Scroll</span>
          <div className="hu-hero__scroll-line" />
        </div>

        <div className="hu-hero__content">
          <p className="hu-hero__eyebrow">Eng's Learning Center</p>

          <h1 className="hu-hero__title">
            Your trusted <em>English</em><br />solutions in Indonesia
          </h1>

          <p className="hu-hero__sub">
            Tingkatkan kemampuan bahasa Inggrismu bersama tutor bersertifikat dan
            kurikulum berkelas internasional. Siap menembus pasar global?
          </p>

          <div className="hu-hero__cta">
            <button className="hu-btn hu-btn--primary" style={{ fontSize: '1rem', padding: '.9rem 2.25rem' }}
              onClick={() => setShowPackages(true)}>
              Mulai Belajar Sekarang
            </button>

            <div className="hu-hero__social-proof">
              <div className="hu-hero__avatars">
                <img src="https://i.pravatar.cc/100?img=1" alt="user" />
                <img src="https://i.pravatar.cc/100?img=2" alt="user" />
                <img src="https://i.pravatar.cc/100?img=3" alt="user" />
              </div>
              <div className="hu-hero__social-text">
                <div className="hu-hero__stars">★★★★★</div>
                <span>Dipercaya 2000+ Siswa</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ 3 STEPS ══════════════════ */}
      <section className="hu-section--white">
        <div className="hu-steps">
          {[
            { num: '01', icon: 'bi-journal-check', title: 'Pilih Program', text: 'Pilih paket kursus yang sesuai dengan target dan level bahasamu saat ini.' },
            { num: '02', icon: 'bi-person-video3', title: 'Evaluasi Expert', text: 'Tutor kami mengevaluasi kemampuanmu dan merancang jalur belajar personal.' },
            { num: '03', icon: 'bi-rocket-takeoff', title: 'Mulai Belajar',  text: 'Akses ratusan bank soal dan mulai kelas interaktif dengan tutor profesional.' },
          ].map((s, i) => (
            <div
              key={i}
              className="hu-step"
              data-hu-aos="fade-up"
              style={{ transitionDelay: `${i * 0.12}s` }}
            >
              <div className="hu-step__num">{s.num}</div>
              <i className={`bi ${s.icon} hu-step__icon`} />
              <h3 className="hu-step__title">{s.title}</h3>
              <p className="hu-step__text">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ ABOUT ══════════════════ */}
      <section id="about" className="hu-about">
        <div className="hu-about__img" data-hu-aos="fade-right">
          <img src={ABOUT_IMG} alt="About Eng's Learning" />
          <span className="hu-about__img-tag">Est. 2018 · Bandung</span>
        </div>

        <div className="hu-about__text" data-hu-aos="fade-left">
          <p className="hu-label">Tentang Kami</p>
          <h2 className="hu-heading" style={{ marginBottom: '1.25rem' }}>
            Solusi belajar yang<br /><em style={{ fontStyle: 'italic', color: 'var(--hu-muted)' }}>disesuaikan</em> untukmu.
          </h2>
          <p className="hu-body" style={{ marginBottom: '2rem' }}>
            Tim tutor bersertifikat kami berkomitmen untuk memberikan panduan, motivasi,
            dan materi yang tepat — memastikan setiap siswa mencapai target skor atau
            kelancaran berbicara yang diinginkan.
          </p>

          <ul className="hu-about__checks">
            {[
              'Tutor Berpengalaman & Tersertifikasi Internasional',
              'Modul Interaktif Standar TOEFL & IELTS',
              'Jaminan Peningkatan Skor atau Kelas Gratis',
            ].map((item, i) => (
              <li key={i}>
                <span className="hu-check-icon"><i className="bi bi-check" /></span>
                {item}
              </li>
            ))}
          </ul>

          <button className="hu-btn hu-btn--outline" style={{ marginTop: '.5rem' }}>
            Lebih Lanjut <i className="bi bi-arrow-right ms-1" />
          </button>
        </div>
      </section>

      {/* ══════════════════ SERVICES ══════════════════ */}
      <section id="services" className="hu-section hu-section--dark">
        <div data-hu-aos="fade-up">
          <p className="hu-label" style={{ color: 'rgba(232,217,75,.7)' }}>Layanan Kami</p>
          <h2 className="hu-heading hu-heading--white" style={{ maxWidth: '640px' }}>
            Program komprehensif untuk semua kebutuhanmu.
          </h2>
        </div>

        <div className="hu-services-grid">
          {SERVICES.map((s, i) => (
            <div
              key={i}
              className="hu-svc-card"
              data-hu-aos="fade-up"
              style={{ transitionDelay: `${i * 0.08}s` }}
            >
              <div className="hu-svc-icon"><i className={`bi ${s.icon}`} /></div>
              <h4 className="hu-svc-title">{s.title}</h4>
              <p className="hu-svc-text">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ TESTIMONIALS ══════════════════ */}
      <section className="hu-section hu-section--white">
        <div data-hu-aos="fade-up" style={{ marginBottom: '0' }}>
          <p className="hu-label">Kata Mereka</p>
          <h2 className="hu-heading">Siswa kami berbicara.</h2>
        </div>

        <div className="hu-testi-grid">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className="hu-testi-card"
              data-hu-aos="fade-up"
              style={{ transitionDelay: `${i * 0.1}s` }}
            >
              <div className="hu-testi-quote">"</div>
              <p className="hu-testi-text">{t.text}</p>
              <div className="hu-testi-stars">{'★'.repeat(t.stars)}</div>
              <div className="hu-testi-name">{t.name}</div>
              <div className="hu-testi-role">{t.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ FAQ ══════════════════ */}
      <section id="faq" className="hu-section hu-section--bg">
        <div className="hu-faq-grid">
          <div className="hu-faq-left" data-hu-aos="fade-right">
            <p className="hu-label">FAQ</p>
            <h2 className="hu-heading" style={{ marginBottom: '1.25rem' }}>
              Pertanyaan yang<br />sering diajukan.
            </h2>
            <p className="hu-body" style={{ marginBottom: '2rem' }}>
              Tidak menemukan jawaban yang kamu cari?
              Hubungi tim support kami langsung.
            </p>
            <button className="hu-btn hu-btn--primary">
              Hubungi Kami <i className="bi bi-arrow-right ms-1" />
            </button>
          </div>

          <div data-hu-aos="fade-left">
            <div className="hu-accordion">
              {FAQS.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ CTA BANNER ══════════════════ */}
      <section className="hu-cta">
        <div className="hu-cta__bg">
          <img src={CTA_IMG} alt="CTA background" />
          <div className="hu-cta__overlay" />
        </div>
        <div className="hu-cta__content" data-hu-aos="zoom-in">
          <h2 className="hu-cta__title">Butuh tutor bahasa<br /><em>Inggris</em> segera?</h2>
          <p className="hu-cta__sub">Daftarkan dirimu sekarang dan mulai perjalanan belajar yang nyata.</p>
          <button
            className="hu-btn hu-btn--primary"
            style={{ fontSize: '1rem', padding: '.9rem 2.5rem' }}
            onClick={() => setShowPackages(true)}
          >
            Daftar Sekarang
          </button>
        </div>
      </section>

      {/* ══════════════════ FOOTER ══════════════════ */}
      <footer className="hu-footer">
        <div className="hu-footer__brand">Eng's Learning Center</div>
        <div className="hu-footer__copy">© 2026 Eng's Learning Center. All rights reserved.</div>
        <div className="hu-footer__phone">
          <i className="bi bi-telephone me-1" /> (022) 555-0123
        </div>
      </footer>

      {/* ══════════════════ MODAL PAKET ══════════════════ */}
      <Modal
        show={showPackages}
        onHide={() => setShowPackages(false)}
        size="lg"
        centered
        dialogClassName="hu-modal"
      >
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title>Pilih Paket Belajar</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-2">
          <p style={{ color: 'var(--hu-muted)', marginBottom: '1.5rem', fontSize: '.9rem' }}>
            Pilih paket yang sesuai dengan kebutuhan dan target skormu.
          </p>
          <Row className="g-3">
            {packages.length === 0 && (
              <Col>
                <p style={{ color: 'var(--hu-muted)', textAlign: 'center', padding: '2rem 0' }}>
                  <i className="bi bi-hourglass-split me-2" />Memuat paket kursus…
                </p>
              </Col>
            )}
            {packages.map((pkg) => (
              <Col md={12} key={pkg.id}>
                <div className="hu-pkg-card card border-0 shadow-sm">
                  <Row className="g-0">
                    {pkg.photo && (
                      <Col md={4}>
                        <img
                          src={pkg.photo}
                          alt={pkg.title}
                          className="img-fluid h-100 w-100"
                          style={{ objectFit: 'cover', minHeight: '180px', borderRadius: '10px 0 0 10px' }}
                        />
                      </Col>
                    )}
                    <Col md={pkg.photo ? 8 : 12}>
                      <div className="card-body d-flex flex-column h-100" style={{ padding: '1.5rem' }}>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h5 className="hu-pkg-title">{pkg.title}</h5>
                          <span className="hu-pkg-badge">{pkg.category_name || 'Umum'}</span>
                        </div>

                        <div
                          className="flex-grow-1"
                          style={{ fontSize: '.875rem', color: 'var(--hu-mid)', lineHeight: '1.65' }}
                          dangerouslySetInnerHTML={{ __html: pkg.description }}
                        />

                        <div
                          className="d-flex align-items-end justify-content-between mt-3 pt-3"
                          style={{ borderTop: '1px solid var(--hu-border)' }}
                        >
                          <div>
                            <p className="hu-pkg-dur">Durasi: {pkg.duration} Bulan</p>
                            <p className="hu-pkg-price">
                              Rp {parseInt(pkg.price).toLocaleString('id-ID')}
                            </p>
                          </div>
                          <button
                            className="hu-btn hu-btn--primary"
                            onClick={() => handleBeli(pkg)}
                          >
                            Ambil Paket <i className="bi bi-arrow-right ms-1" />
                          </button>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </div>
              </Col>
            ))}
          </Row>
        </Modal.Body>
      </Modal>

    </div>
  );
}