function Content() {
  return (
    <main>
      {/* Bagian Hero (Atas) */}
      <section className="hero-section" style={{ textAlign: 'center', padding: '80px 20px 40px' }}>
        <h2>Welcome to Our English Course</h2>
        <p style={{ maxWidth: '600px', margin: '0 auto 30px', fontSize: '18px', color: 'rgba(255,255,255,0.8)' }}>
          Tingkatkan kemampuan bahasa Inggris Anda bersama mentor profesional. 
          Kami menyediakan program belajar yang interaktif dan praktis.
        </p>
        <button className="btn-theme">Mulai Belajar Sekarang</button>
      </section>

      {/* Bagian Layanan (Kartu) */}
      <section className="section-padding" style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', padding: '40px 20px' }}>
        <div className="service-card" style={{ maxWidth: '400px' }}>
          <div className="icon-box">📚</div>
          <h3>Kebutuhan Akademik</h3>
          <p style={{ color: 'rgba(255,255,255,0.7)' }}>
            Program belajar yang dirancang khusus untuk membantu Anda mencapai target nilai TOEFL/IELTS.
          </p>
        </div>

        <div className="service-card" style={{ maxWidth: '400px' }}>
          <div className="icon-box">💼</div>
          <h3>Kebutuhan Profesional</h3>
          <p style={{ color: 'rgba(255,255,255,0.7)' }}>
            Praktik langsung bahasa Inggris untuk presentasi, interview, dan komunikasi bisnis sehari-hari.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Content;