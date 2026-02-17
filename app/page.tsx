import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="container">
      {/* Hero Section */}
      <section style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: '2rem 0'
      }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span style={{
            textTransform: 'uppercase',
            letterSpacing: '0.2rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            color: 'var(--color-primary)'
          }}>
            Trusted & Reliable
          </span>
        </div>
        <h1 style={{ marginBottom: '1.5rem', maxWidth: '800px' }}>
          Expert Care For Your <span className="text-gradient">Vehicle</span>
        </h1>
        <p style={{
          fontSize: '1.25rem',
          color: 'var(--color-text-muted)',
          maxWidth: '600px',
          marginBottom: '3rem',
          lineHeight: 1.6
        }}>
          From MOTs to complex engine repairs, our master mechanics get you back on the road safely.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/book" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2.5rem', textDecoration: 'none' }}>
            Book Service
          </Link>
          <Link href="/vehicle-check" className="btn btn-ghost" style={{ fontSize: '1.125rem', textDecoration: 'none' }}>
            Free MOT Check
          </Link>
        </div>

        {/* Trust Indicators */}
        <div style={{
          display: 'flex',
          gap: '2rem',
          marginTop: '3rem',
          flexWrap: 'wrap',
          justifyContent: 'center',
          color: 'var(--color-text-muted)',
          fontSize: '0.9rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: '#22c55e', fontWeight: 700, fontSize: '1.1rem' }}>500+</span> Vehicles Serviced
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: '#f59e0b', fontWeight: 700, fontSize: '1.1rem' }}>4.9</span> Google Rating
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '1.1rem' }}>12mo</span> Parts Warranty
          </div>
        </div>
      </section>

      {/* Free MOT History Banner */}
      <section style={{
        background: 'linear-gradient(135deg, var(--color-primary), #6366f1)',
        borderRadius: 'var(--radius-md)',
        padding: '2rem',
        marginBottom: '3rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem',
        color: 'white'
      }}>
        <div>
          <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem', opacity: 0.9 }}>
            Official GOV.UK Data
          </div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Free Vehicle MOT History Check</h3>
          <p style={{ opacity: 0.9, maxWidth: '500px' }}>
            Look up any UK vehicle&apos;s full MOT history, mileage records, and past failures - completely free.
          </p>
        </div>
        <Link href="/vehicle-check" className="btn" style={{
          background: 'white',
          color: 'var(--color-primary)',
          fontWeight: 600,
          padding: '0.75rem 1.5rem',
          textDecoration: 'none'
        }}>
          Check Your Vehicle
        </Link>
      </section>

      {/* The Experience / Amenities */}
      <section style={{ padding: '2rem 0 6rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{ textTransform: 'uppercase', letterSpacing: '0.1rem', fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 600 }}>The My Garage Standard</span>
          <h2 style={{ marginTop: '0.5rem' }}>Why Choose Us?</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ fontSize: '2rem' }}>🔧</div>
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Master Mechanics</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                Our team consists of certified master technicians with decades of experience on all makes and models.
              </p>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ fontSize: '2rem' }}>📋</div>
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Full Transparency</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                No hidden fees. Track your repair live online. We provide a digital health check before any work is done.
              </p>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ fontSize: '2rem' }}>🚗</div>
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Courtesy Cars</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                Stay mobile while your car is with us. Book one of our courtesy vehicles or use our pick-up service.
              </p>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ fontSize: '2rem' }}>🛡️</div>
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>12-Month Warranty</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                All our parts and labour come with a comprehensive 12-month or 12,000-mile warranty.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ padding: '4rem 0' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Our Signature Services</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {[
            { name: 'MOT & Servicing', img: '/mot-service.png', desc: 'Comprehensive annual checks to keep you legal and safe on the road.' },
            { name: 'Diagnostics', img: '/car-diagnostics.png', desc: 'Advanced computer diagnostics to identify engine lights and performance issues.' },
            { name: 'Tyres & Brakes', img: '/tyre-repair.png', desc: 'Premium tyre fitting and safety-critical brake replacements.' }
          ].map((s, i) => (
            <div key={i} className="glass-panel" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative', height: '250px', width: '100%' }}>
                <Image
                  src={s.img}
                  alt={s.name}
                  fill
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '2rem', textAlign: 'center', flex: 1 }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>{s.name}</h3>
                <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '4rem 2rem',
        marginBottom: '4rem',
        textAlign: 'center',
        background: 'var(--color-bg-glass)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)'
      }}>
        <h2 style={{ marginBottom: '1rem' }}>Ready to Book?</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
          Skip the phone queue. Book your service online in under 60 seconds and get instant confirmation.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/book" className="btn btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem', textDecoration: 'none' }}>
            Book Your Service Now
          </Link>
          <Link href="/track" className="btn btn-ghost" style={{ fontSize: '1.1rem', textDecoration: 'none' }}>
            Track Existing Repair
          </Link>
        </div>
      </section>
    </div>
  );
}
