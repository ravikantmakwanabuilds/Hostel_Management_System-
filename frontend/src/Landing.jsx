import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wifi, Utensils, Shirt, ShieldCheck, BookOpen, Zap, Droplets, Phone, Mail, MapPin, Clock, Send, CheckCircle2, Menu, X, BedDouble } from 'lucide-react';
import api from './services/api';
import './landing.css';

/* ------------------------------------------------------------------
   DUMMY CONTENT for the college project. Replace these values with the
   real hostel details (address, phone, rent, facilities) when available.
------------------------------------------------------------------- */
const CONTACT = {
  address: '12, College Road, Navrangpura, Ahmedabad, Gujarat 380009 (sample address)',
  phone: '+91 98765 43210',
  email: 'info@shaktikrupa-residency.example',
  hours: 'Office hours: 9:00 AM to 8:00 PM',
};

const ROOMS = [
  { type: 'Single', img: 'single', rent: 6500, beds: '1 bed', note: 'Private room with study desk and cupboard.' },
  { type: 'Double', img: 'double', rent: 4500, beds: '2 beds', note: 'Shared by two students, desk for each.' },
  { type: 'Triple', img: 'triple', rent: 3500, beds: '3 beds', note: 'Spacious room for three, with storage.' },
  { type: 'Dormitory', img: 'dormitory', rent: 2500, beds: '6 beds', note: 'Budget option with a common study area.' },
];

const FACILITIES = [
  [Wifi, 'High-speed Wi-Fi', 'Internet in every room and common area.'],
  [Utensils, 'Mess and dining', 'Hygienic vegetarian meals, three times a day.'],
  [Shirt, 'Laundry', 'Washing machines available on every floor.'],
  [ShieldCheck, '24x7 security', 'Guard at the gate and CCTV in common areas.'],
  [BookOpen, 'Study hall', 'Quiet reading room open late for exams.'],
  [Zap, 'Power backup', 'Backup supply so studies are not interrupted.'],
  [Droplets, 'Clean water', 'RO drinking water on every floor.'],
  [Clock, 'Flexible entry', 'Gate timings that suit college schedules.'],
];

const RULES = [
  'Entry gate closes at 10:30 PM. Late entry needs permission from the warden.',
  'A refundable security deposit is taken at admission (amount shown in the fee details).',
  'Fees are due by the 5th of every month. Late payments are marked Overdue in the portal.',
  'Visitors are allowed in the common area during visiting hours only.',
  'Keep your room and common areas clean. Complaints can be raised from the student portal.',
];

// sample: true = AI-generated demonstration image (not a photo of the real hostel)
const GALLERY = [
  { src: '/hostel.jpg', label: 'Hostel building' },
  { src: '/hostel2.jpg', label: 'Entrance and surroundings' },
  { src: '/rooms/double.jpg', fallback: '/rooms/double.svg', label: 'Double room', sample: true },
  { src: '/rooms/triple.jpg', fallback: '/rooms/triple.svg', label: 'Triple room', sample: true },
  { src: '/gallery/dining.jpg', label: 'Dining hall', sample: true },
  { src: '/gallery/bathroom.jpg', label: 'Bathroom', sample: true },
  { src: '/gallery/gym.jpg', label: 'Gym', sample: true },
  { src: '/rooms/single.jpg', fallback: '/rooms/single.svg', label: 'Single room', sample: true },
];

/* image that falls back to a drawing if the real photo file is not present */
function Photo({ src, fallback, alt }) {
  const [url, setUrl] = useState(src);
  return <img src={url} alt={alt} loading="lazy" onError={() => fallback && url !== fallback && setUrl(fallback)} />;
}

const EMPTY = { name: '', phone: '', email: '', course: '', roomType: 'Not sure', message: '' };

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  // Rent and beds come from the database (same data as the staff dashboard). Falls back to the sample values above.
  const [live, setLive] = useState({});
  useEffect(() => {
    api.get('/public/rooms').then(r => setLive(Object.fromEntries(r.data.map(x => [x.type, x])))).catch(() => {});
  }, []);
  const rooms = ROOMS.map(r => {
    const d = live[r.type];
    return d ? { ...r, rent: d.fromRent, beds: `${d.capacity} ${d.capacity === 1 ? 'bed' : 'beds'}`, from: d.rooms > 1, avail: d.availableBeds } : r;
  });

  const submit = async e => {
    e.preventDefault();
    setBusy(true); setError(''); setDone('');
    try {
      const { data } = await api.post('/inquiries', form);
      setDone(data.message);
      setForm(EMPTY);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send your enquiry. Please check that the server is running.');
    } finally { setBusy(false); }
  };

  const links = [['Rooms', '#rooms'], ['Facilities', '#facilities'], ['Gallery', '#gallery'], ['About', '#about'], ['Contact', '#contact']];

  return (
    <div className="lw">
      <header className="lw-nav">
        <div className="lw-wrap lw-nav-in">
          <a href="#top" className="lw-brand"><span className="lw-logo">S</span><span><b>Shaktikrupa</b><small>RESIDENCY</small></span></a>
          <nav className={menu ? 'lw-links open' : 'lw-links'}>
            {links.map(([n, h]) => <a key={n} href={h} onClick={() => setMenu(false)}>{n}</a>)}
            <Link to="/login" className="lw-btn lw-btn-gold lw-nav-login" onClick={() => setMenu(false)}>Resident Login</Link>
          </nav>
          <button className="lw-burger" aria-label="Menu" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <section id="top" className="lw-hero">
        <div className="lw-wrap lw-hero-in">
          <span className="lw-eyebrow">STUDENT ACCOMMODATION · AHMEDABAD</span>
          <h1>A safe, comfortable home away from home</h1>
          <p>Shaktikrupa Residency offers well-kept rooms, healthy meals and round-the-clock security for students, with a simple online portal for fees and complaints.</p>
          <div className="lw-cta">
            <a href="#contact" className="lw-btn lw-btn-gold">Enquire now</a>
            <a href="#rooms" className="lw-btn lw-btn-ghost">View rooms and rent</a>
          </div>
        </div>
      </section>

      <section className="lw-strip">
        <div className="lw-wrap lw-strip-in">
          <div><b>4</b><span>Room types</span></div>
          <div><b>24x7</b><span>Security</span></div>
          <div><b>3</b><span>Meals a day</span></div>
          <div><b>Online</b><span>Fee and complaint portal</span></div>
        </div>
      </section>

      <section id="rooms" className="lw-sec">
        <div className="lw-wrap">
          <span className="lw-tag">ROOMS AND RENT</span>
          <h2>Choose the room that fits you</h2>
          <p className="lw-sub">Monthly rent per student. Rent and availability come from the hostel database. Room images are samples.</p>
          <div className="lw-grid4">
            {rooms.map(r => (
              <article className="lw-card" key={r.type}>
                <div className="lw-card-img"><Photo src={`/rooms/${r.img}.jpg`} fallback={`/rooms/${r.img}.svg`} alt={`${r.type} room`} /></div>
                <div className="lw-card-body">
                  <div className="lw-card-top"><h3>{r.type} room</h3><span className="lw-pill"><BedDouble size={14} /> {r.beds}</span></div>
                  <p>{r.note}</p>
                  <div className="lw-rent">{r.from && <small>from </small>}<b>₹{r.rent.toLocaleString('en-IN')}</b><small>per month</small></div>
                  {r.avail !== undefined && <span className={r.avail > 0 ? 'lw-avail' : 'lw-avail none'}>{r.avail > 0 ? `${r.avail} ${r.avail === 1 ? 'bed' : 'beds'} available` : 'Currently full'}</span>}
                  <a href="#contact" className="lw-link">Enquire about this room →</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="facilities" className="lw-sec lw-alt">
        <div className="lw-wrap">
          <span className="lw-tag">FACILITIES</span>
          <h2>Everything a student needs</h2>
          <div className="lw-grid4">
            {FACILITIES.map(([Icon, t, d]) => (
              <div className="lw-fac" key={t}><span className="lw-fac-ico"><Icon size={22} /></span><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="gallery" className="lw-sec">
        <div className="lw-wrap">
          <span className="lw-tag">GALLERY</span>
          <h2>A look around</h2>
          <p className="lw-sub">Building and entrance are real photos. Rooms, dining hall, bathroom and gym are AI-generated sample images for the project demo.</p>
          <div className="lw-gallery">
            {GALLERY.map(g => (
              <figure key={g.label}><Photo src={g.src} fallback={g.fallback} alt={g.label} /><figcaption>{g.label}{g.sample && <span className="lw-sample">Sample image</span>}</figcaption></figure>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="lw-sec lw-alt">
        <div className="lw-wrap lw-about">
          <img src="/raviraj.jpg" alt="Raviraj Makwana" />
          <div>
            <span className="lw-tag">ABOUT US</span>
            <h2>Run with care by Raviraj Makwana</h2>
            <p>Shaktikrupa Residency was started to give students from other cities a safe and affordable place to live and study. We keep the hostel clean, disciplined and friendly, and we use a simple online portal so that rooms, fees and complaints are handled fairly and quickly.</p>
            <h3 className="lw-h3">Hostel rules</h3>
            <ul className="lw-rules">{RULES.map(r => <li key={r}><CheckCircle2 size={18} />{r}</li>)}</ul>
          </div>
        </div>
      </section>

      <section id="contact" className="lw-sec lw-dark">
        <div className="lw-wrap lw-contact">
          <div>
            <span className="lw-tag lw-tag-gold">CONTACT AND ADMISSION</span>
            <h2>Send us an enquiry</h2>
            <p className="lw-sub lw-sub-light">Fill the form and our team will call you. Details below are sample data for the project.</p>
            <ul className="lw-info">
              <li><MapPin size={20} />{CONTACT.address}</li>
              <li><Phone size={20} />{CONTACT.phone}</li>
              <li><Mail size={20} />{CONTACT.email}</li>
              <li><Clock size={20} />{CONTACT.hours}</li>
            </ul>
          </div>
          <form className="lw-form" onSubmit={submit}>
            {done && <div className="lw-ok"><CheckCircle2 size={18} />{done}</div>}
            {error && <div className="lw-err">{error}</div>}
            <label>Full name<input required maxLength="80" value={form.name} onChange={set('name')} placeholder="Your name" /></label>
            <div className="lw-two">
              <label>Phone<input required maxLength="15" value={form.phone} onChange={set('phone')} placeholder="98765 43210" /></label>
              <label>Email (optional)<input type="email" maxLength="120" value={form.email} onChange={set('email')} placeholder="you@example.com" /></label>
            </div>
            <div className="lw-two">
              <label>Course<input maxLength="60" value={form.course} onChange={set('course')} placeholder="e.g. MCA" /></label>
              <label>Room type
                <select value={form.roomType} onChange={set('roomType')}>
                  {['Not sure', 'Single', 'Double', 'Triple', 'Dormitory'].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>
            </div>
            <label>Message (optional)<textarea rows="3" maxLength="500" value={form.message} onChange={set('message')} placeholder="Anything you would like to ask" /></label>
            <button className="lw-btn lw-btn-gold lw-submit" disabled={busy}><Send size={16} /> {busy ? 'Sending…' : 'Send enquiry'}</button>
          </form>
        </div>
      </section>

      <footer className="lw-foot">
        <div className="lw-wrap lw-foot-in">
          <span>© 2026 Shaktikrupa Residency · Managed by Raviraj Makwana</span>
          <Link to="/login">Resident and staff login</Link>
        </div>
      </footer>
    </div>
  );
}
