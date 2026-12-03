import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, BedDouble, Users, CreditCard, MessageSquare, LogOut, Menu, X, Building2, Plus, CheckCircle2, Search, Trash2, Clock3, AlertCircle, Pencil, Inbox } from 'lucide-react';
import api from './services/api';
import LoginPage from './LoginPage';
import Landing from './Landing';
import './extra.css';

const HOSTEL_NAME = 'Shaktikrupa Residency';
const OWNER_NAME = 'Raviraj Makwana';

/* ---------------- LOGIN ---------------- */
function Login({ onLogin }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (email, password) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      onLogin(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot connect to API. Start backend and MongoDB first.');
    } finally {
      setBusy(false);
    }
  };

  return <LoginPage onSubmit={submit} error={error} loading={busy} />;
}

/* ---------------- LAYOUT ---------------- */
const nav = [
  ['Overview', LayoutDashboard, '/'],
  ['Rooms', BedDouble, '/rooms'],
  ['Students', Users, '/students'],
  ['Fees', CreditCard, '/fees'],
  ['Complaints', MessageSquare, '/complaints'],
  ['Enquiries', Inbox, '/enquiries'],
];

function UserAvatar({ user, className = '' }) {
  // Admin = hostel owner, so show the owner's photo
  if (user.role === 'admin') {
    return <img src="/raviraj.jpg" alt={OWNER_NAME} className={'avatar avatar-photo ' + className} />;
  }
  return <div className={'avatar ' + className}>{user.name?.[0]}</div>;
}

function Shell({ user, onLogout, children, active }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={open ? 'sidebar show' : 'sidebar'}>
        <div className="brand">
          <div className="brand-icon sk-logo">S</div>
          <div>
            <b>Shaktikrupa</b>
            <small>RESIDENCY PORTAL</small>
          </div>
          <button className="mobile-close" onClick={() => setOpen(false)}><X /></button>
        </div>
        <div className="side-label">WORKSPACE</div>
        {nav.filter(n => user.role !== 'student' || !['/students', '/enquiries'].includes(n[2])).map(([name, Icon, path]) => (
          <Link key={name} to={path} className={'nav-link ' + (active === path ? 'active' : '')} onClick={() => setOpen(false)}>
            <Icon size={18} />{name}
          </Link>
        ))}
        <div className="side-bottom">
          <div className="profile-mini">
            <UserAvatar user={user} />
            <div>
              <b>{user.name}</b>
              <small>{user.role}</small>
            </div>
          </div>
          <button className="logout" onClick={onLogout}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)}><Menu /></button>
          <div>
            <span className="muted small">{HOSTEL_NAME.toUpperCase()} / </span>
            <b>{nav.find(n => n[2] === active)?.[0] || 'Overview'}</b>
          </div>
          <div className="top-user">
            <span className="online-dot" />
            <span>{user.name}</span>
            <UserAvatar user={user} className="small-avatar" />
          </div>
        </header>
        <section className="content">
          {children}
          <footer>© 2026 {HOSTEL_NAME} <span>•</span> Managed by {OWNER_NAME}</footer>
        </section>
      </main>
    </div>
  );
}

function PageHead({ tag, title, desc, action }) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">{tag}</span>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

function Stat({ label, value, sub, Icon, tone }) {
  return (
    <div className="stat-card">
      <div className={'stat-icon ' + tone}><Icon size={20} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-sub">{sub}</div>
    </div>
  );
}

/* ---------------- DASHBOARD ---------------- */
function Dashboard({ user }) {
  const [d, setD] = useState(null);
  const [fees, setFees] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard').then(r => setD(r.data)).catch(e => setError(e.response?.data?.message || 'Could not load dashboard'));
    api.get('/fees').then(r => setFees(r.data)).catch(() => {});
    api.get('/complaints').then(r => setComplaints(r.data)).catch(() => {});
  }, []);

  const now = new Date();
  const hour = now.getHours();
  const greet = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const firstName = user.role === 'admin' ? 'Raviraj' : user.name.split(' ')[0];
  const dateText = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const percent = d ? Math.round((d.occupied / Math.max(d.capacity, 1)) * 100) : 0;

  const R = 54;
  const C = 2 * Math.PI * R;
  const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const feeState = f => (f.status === 'Paid' ? 'Paid' : new Date(f.dueDate) < today ? 'Overdue' : 'Pending');
  const feePill = s => (s === 'Paid' ? 'success' : s === 'Overdue' ? 'danger' : 'warning');
  const complaintPill = s => (s === 'Resolved' ? 'success' : s === 'In Progress' ? 'warning' : 'danger');
  const byNewest = (a, b) => new Date(b.createdAt || b.dueDate || 0) - new Date(a.createdAt || a.dueDate || 0);
  const recentFees = [...fees].sort(byNewest).slice(0, 4);
  const recentComplaints = [...complaints].sort(byNewest).slice(0, 4);
  const overdueCount = fees.filter(f => feeState(f) === 'Overdue').length;
  const openCount = d?.openComplaints ?? complaints.filter(c => c.status !== 'Resolved').length;
  const needsAttention = overdueCount > 0 || openCount > 0;

  return (
    <>
      <div className="hero-banner">
        <div className="hero-text">
          <span className="hero-tag">{HOSTEL_NAME.toUpperCase()}</span>
          <h1>Good {greet}, {firstName}</h1>
          <p>Here’s what’s happening across your hostel today.</p>
          <span className="hero-date">{dateText}</span>
        </div>
        <div className="owner-chip">
          <img src="/raviraj.jpg" alt={OWNER_NAME} />
          <div>
            <b>{OWNER_NAME}</b>
            <small>Owner &amp; Founder</small>
          </div>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="Total students" value={d?.students} sub="Registered residents" Icon={Users} tone="blue" />
        <Stat label="Total rooms" value={d?.rooms} sub="Managed room units" Icon={BedDouble} tone="purple" />
        <Stat label="Available beds" value={d?.availableBeds} sub={`${d?.occupied ?? 0} ${d?.occupied === 1 ? 'bed' : 'beds'} currently occupied`} Icon={Building2} tone="green" />
        <Stat label="Pending fees" value={d?.pendingFees} sub="Payment records to review" Icon={CreditCard} tone="orange" />
      </div>

      {error && <div className="error">{error}</div>}

      {needsAttention && (
        <div className="alert-strip">
          <AlertCircle size={19} />
          <div>
            <b>Needs your attention</b>
            <p>
              {overdueCount > 0 && `${overdueCount} overdue ${overdueCount === 1 ? 'payment' : 'payments'}`}
              {overdueCount > 0 && openCount > 0 && ' • '}
              {openCount > 0 && `${openCount} open ${openCount === 1 ? 'complaint' : 'complaints'}`}
            </p>
          </div>
        </div>
      )}

      <div className="section-grid">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Occupancy overview</h3>
              <p>Current bed utilization</p>
            </div>
            <span className="pill success">Live summary</span>
          </div>
          <div className="occ-wrap">
            <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={`${percent}% occupied`}>
              <circle cx="70" cy="70" r={R} className="donut-bg" />
              <circle cx="70" cy="70" r={R} className="donut-fg" strokeDasharray={`${(Math.min(100, percent) / 100) * C} ${C}`} transform="rotate(-90 70 70)" />
              <text x="70" y="72" textAnchor="middle" className="donut-num">{percent}%</text>
              <text x="70" y="90" textAnchor="middle" className="donut-lbl">occupied</text>
            </svg>
            <div className="occ-legend">
              <div className="legend-row"><span><i className="dot filled" /> Occupied beds</span><b>{d?.occupied ?? '—'}</b></div>
              <div className="legend-row"><span><i className="dot vacant" /> Available beds</span><b>{d?.availableBeds ?? '—'}</b></div>
              <div className="legend-row"><span>Total capacity</span><b>{d?.capacity ?? '—'}</b></div>
            </div>
          </div>
        </div>

        <div className="panel quick-panel">
          <div className="panel-head">
            <div>
              <h3>Quick actions</h3>
              <p>Common hostel tasks</p>
            </div>
          </div>
          <Link to="/rooms" className="quick-link">
            <span className="quick-icon purple"><BedDouble /></span>
            <span><b>Manage rooms</b><small>View availability and allocation</small></span>
            <span className="arrow">→</span>
          </Link>
          <Link to="/students" className="quick-link">
            <span className="quick-icon blue"><Users /></span>
            <span><b>Student directory</b><small>Review registered residents</small></span>
            <span className="arrow">→</span>
          </Link>
          <Link to="/complaints" className="quick-link">
            <span className="quick-icon orange"><MessageSquare /></span>
            <span><b>Resolve complaints</b><small>{d?.openComplaints ?? '—'} open requests</small></span>
            <span className="arrow">→</span>
          </Link>
        </div>
      </div>

      <div className="section-grid equal">
        <div className="panel">
          <div className="panel-head">
            <div><h3>Recent fee records</h3><p>Latest payment activity</p></div>
            <Link to="/fees" className="link-more">View all →</Link>
          </div>
          {recentFees.length === 0 && <div className="recent-empty">No fee records yet.</div>}
          {recentFees.map(f => {
            const st = feeState(f);
            return (
              <div className="recent-item" key={f._id}>
                <div className="avatar">{(f.studentId?.name || 'S')[0]}</div>
                <div className="recent-main">
                  <b>{f.studentId?.name || 'Student'}</b>
                  <small>{f.description}</small>
                </div>
                <span className="recent-amt">{inr(f.amount)}</span>
                <span className={`pill ${feePill(st)}`}>{st}</span>
              </div>
            );
          })}
        </div>

        <div className="panel">
          <div className="panel-head">
            <div><h3>Recent complaints</h3><p>Latest student requests</p></div>
            <Link to="/complaints" className="link-more">View all →</Link>
          </div>
          {recentComplaints.length === 0 && <div className="recent-empty">No complaints submitted.</div>}
          {recentComplaints.map(c => (
            <div className="recent-item" key={c._id}>
              <span className="quick-icon orange"><MessageSquare /></span>
              <div className="recent-main">
                <b>{c.title}</b>
                <small>{c.category}{c.studentId?.name ? ` • ${c.studentId.name}` : ''}</small>
              </div>
              <span className={`pill ${complaintPill(c.status)}`}>{c.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel about-panel">
        <img src="/hostel2.jpg" alt={HOSTEL_NAME} className="about-img" />
        <div className="about-body">
          <span className="eyebrow">ABOUT THE HOSTEL</span>
          <h3>{HOSTEL_NAME}</h3>
          <p>A safe, clean and comfortable home away from home for students. Manage residents, allocate rooms, track payments and respond to complaints from one place.</p>
          <div className="about-owner">
            <img src="/raviraj.jpg" alt={OWNER_NAME} />
            <div>
              <b>{OWNER_NAME}</b>
              <small>Owner &amp; Founder</small>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button onClick={onClose}><X /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- ROOMS ---------------- */

function Rooms({ user }) {
  const [items, setItems] = useState([]);
  const [students, setStudents] = useState([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    roomNumber: '',
    floor: 1,
    type: 'Double',
    capacity: 2,
    monthlyRent: 4500
  });
  const [alloc, setAlloc] = useState({});
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('All');
  const [floorFilter, setFloorFilter] = useState('All');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const can = user.role !== 'student';

  // Load room data from MongoDB
  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/rooms');
      setItems(r.data);
      setErr('');
    } catch (e) {
      setErr(e.response?.data?.message || 'Unable to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();

    if (can) {
      api.get('/students')
        .then(r => setStudents(r.data))
        .catch(() => {});
    }
  }, [can]);

  // Room calculations
  const getResidents = r => r.assignedStudents || [];

  const isFull = r =>
    getResidents(r).length >= Number(r.capacity);

  const totalBeds = items.reduce(
    (n, r) => n + Number(r.capacity || 0), 0
  );

  const occupiedBeds = items.reduce(
    (n, r) => n + getResidents(r).length, 0
  );

  const availableBeds = Math.max(0, totalBeds - occupiedBeds);

  const availableRooms = items.filter(r => !isFull(r)).length;
  const fullRooms = items.filter(r => isFull(r)).length;

  const occPct = totalBeds
    ? Math.round((occupiedBeds / totalBeds) * 100)
    : 0;

  // Create or update room
  const create = async e => {
    e.preventDefault();
    setErr('');

    try {
      if (editId) {
        await api.put(`/rooms/${editId}`, form);
      } else {
        await api.post('/rooms', form);
      }

      setModal(false);
      setEditId(null);
      load();
    } catch (e) {
      setErr(
        e.response?.data?.message ||
        (editId ? 'Could not update room' : 'Could not create room')
      );
    }
  };

  const openAdd = () => {
    setEditId(null);
    setErr('');
    setForm({
      roomNumber: '',
      floor: 1,
      type: 'Double',
      capacity: 2,
      monthlyRent: 4500
    });
    setModal(true);
  };

  const openEdit = r => {
    setEditId(r._id);
    setErr('');
    setForm({
      roomNumber: r.roomNumber,
      floor: r.floor,
      type: r.type,
      capacity: r.capacity,
      monthlyRent: r.monthlyRent
    });
    setModal(true);
  };

  // Allocate student
  const allocate = async room => {
    if (!alloc[room._id]) return;

    try {
      await api.post(`/rooms/${room._id}/allocate`, {
        studentId: alloc[room._id]
      });

      setAlloc(prev => ({
        ...prev,
        [room._id]: ''
      }));

      setErr('');
      load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Allocation failed');
    }
  };

  // Vacate student
  const vacate = async (room, id) => {
    if (!window.confirm('Are you sure you want to vacate this student?')) {
      return;
    }

    try {
      await api.post(`/rooms/${room._id}/vacate`, {
        studentId: id
      });

      setErr('');
      load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Could not vacate student');
    }
  };

  // Delete room
  const remove = async room => {
    if (!window.confirm(
      `Delete Room ${room.roomNumber}? This cannot be undone.`
    )) return;

    try {
      await api.delete(`/rooms/${room._id}`);
      setErr('');
      load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Could not delete room');
    }
  };

  // Search and filters
  const shown = items.filter(r => {
    const text = `${r.roomNumber} ${r.type} floor ${r.floor}`.toLowerCase();

    const matchSearch = text.includes(q.toLowerCase());

    const matchStatus =
      filter === 'All' ||
      (filter === 'Full' ? isFull(r) : !isFull(r));

    const matchFloor =
      floorFilter === 'All' ||
      String(r.floor) === floorFilter;

    return matchSearch && matchStatus && matchFloor;
  });

  const floors = [...new Set(items.map(r => String(r.floor)))].sort(
    (a, b) => Number(a) - Number(b)
  );

  const bedWord = n => n === 1 ? 'bed' : 'beds';

  return (
    <>
      <PageHead
        tag="ACCOMMODATION MANAGEMENT"
        title="Room Management"
        desc="Manage hostel rooms, monitor occupancy and allocate residents."
        action={
          can && (
            <button className="primary" onClick={openAdd}>
              <Plus size={17} /> Add New Room
            </button>
          )
        }
      />

      {err && <div className="error">{err}</div>}

      {/* Professional statistics */}
      <div className="rooms-stats">
        <div className="rooms-stat">
          <div className="rooms-stat-icon blue">
            <Building2 size={21} />
          </div>
          <span>Total Rooms</span>
          <h2>{items.length}</h2>
          <small>Across all floors</small>
        </div>

        <div className="rooms-stat">
          <div className="rooms-stat-icon green">
            <BedDouble size={21} />
          </div>
          <span>Available Rooms</span>
          <h2>{availableRooms}</h2>
          <small>Rooms with free beds</small>
        </div>

        <div className="rooms-stat">
          <div className="rooms-stat-icon orange">
            <Users size={21} />
          </div>
          <span>Occupied Beds</span>
          <h2>{occupiedBeds}</h2>
          <small>Out of {totalBeds} total beds</small>
        </div>

        <div className="rooms-stat">
          <div className="rooms-stat-icon red">
            <CheckCircle2 size={21} />
          </div>
          <span>Full Rooms</span>
          <h2>{fullRooms}</h2>
          <small>{availableBeds} beds still available</small>
        </div>
      </div>

      {/* Overall occupancy */}
      <div className="rooms-overview">
        <div>
          <span className="rooms-overview-label">
            HOSTEL OCCUPANCY
          </span>
          <h3>Bed Utilization Overview</h3>
          <p>Monitor the current hostel accommodation status.</p>
        </div>

        <div className="rooms-overview-right">
          <strong>{occPct}%</strong>
          <span>{occupiedBeds} / {totalBeds} beds occupied</span>
        </div>

        <div className="rooms-main-progress">
          <span style={{ width: `${occPct}%` }} />
        </div>
      </div>

      {/* Room search and filters */}
      <div className="rooms-toolbar">
        <div>
          <h3>All Hostel Rooms</h3>
          <p>{shown.length} rooms found</p>
        </div>

        <div className="rooms-filters">
          <div className="rooms-search">
            <Search size={17} />
            <input
              placeholder="Search room number or type..."
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>

          <select
            value={floorFilter}
            onChange={e => setFloorFilter(e.target.value)}
          >
            <option value="All">All Floors</option>
            {floors.map(f => (
              <option key={f} value={f}>Floor {f}</option>
            ))}
          </select>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Available">Available</option>
            <option value="Full">Full</option>
          </select>
        </div>
      </div>

      {/* Room cards */}
      {loading ? (
        <div className="empty">Loading hostel rooms...</div>
      ) : (
        <div className="rooms-grid-pro">
          {shown.map(r => {
            const residents = getResidents(r);
            const count = residents.length;
            const capacity = Number(r.capacity) || 1;

            const pct = Math.min(
              100,
              Math.round((count / capacity) * 100)
            );

            const full = isFull(r);

            return (
              <div className="room-pro-card" key={r._id}>

                <div className="room-pro-head">
                  <div className="room-pro-icon">
                    <BedDouble size={23} />
                  </div>

                  <div className="room-pro-title">
                    <h3>Room {r.roomNumber}</h3>
                    <span>Floor {r.floor} • {r.type}</span>
                  </div>

                  <span className={`room-status ${full ? 'full' : 'available'}`}>
                    {full ? 'Full' : 'Available'}
                  </span>
                </div>

                <div className="room-pro-capacity">
                  <div>
                    <span>Occupancy</span>
                    <strong>{count}/{capacity}</strong>
                  </div>
                  <b>{pct}%</b>
                </div>

                <div className="room-pro-progress">
                  <span
                    className={full ? 'progress-full' : ''}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="room-pro-rent">
                  <span>Monthly Rent</span>
                  <strong>
                    ₹{Number(r.monthlyRent || 0).toLocaleString('en-IN')}
                    <small> / month</small>
                  </strong>
                </div>

                <div className="room-residents-heading">
                  <b>Assigned Residents</b>
                  <span>{count} Students</span>
                </div>

                <div className="room-pro-residents">
                  {count === 0 && (
                    <div className="room-no-residents">
                      No residents allocated yet
                    </div>
                  )}

                  {residents.map(s => (
                    <div className="room-pro-resident" key={s._id}>
                      <div className="room-student-avatar">
                        {s.name?.charAt(0).toUpperCase() || 'S'}
                      </div>

                      <span>{s.name || 'Student'}</span>

                      {can && (
                        <button
                          title="Vacate student"
                          onClick={() => vacate(r, s._id)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {can && !full && (
                  <div className="room-allocate">
                    <select
                      value={alloc[r._id] || ''}
                      onChange={e =>
                        setAlloc(prev => ({
                          ...prev,
                          [r._id]: e.target.value
                        }))
                      }
                    >
                      <option value="">Select student to allocate</option>

                      {students.map(s => (
                        <option value={s._id} key={s._id}>
                          {s.name} ({s.rollNo || s.email})
                        </option>
                      ))}
                    </select>

                    <button
                      disabled={!alloc[r._id]}
                      onClick={() => allocate(r)}
                    >
                      Assign
                    </button>
                  </div>
                )}

                {can && (
                  <div className="room-pro-actions">
                    <button
                      className="icon-edit"
                      onClick={() => openEdit(r)}
                    >
                      <Pencil size={15} /> Edit
                    </button>

                    <button
                      className="icon-danger"
                      onClick={() => remove(r)}
                    >
                      <Trash2 size={15} /> Delete Room
                    </button>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {!loading && shown.length === 0 && (
        <div className="empty">
          {items.length
            ? 'No rooms match your search or filters.'
            : 'No rooms found. Add your first room to get started.'}
        </div>
      )}

      {/* Add / Edit Room Modal */}
      {modal && (
        <Modal
          title={editId ? 'Edit Hostel Room' : 'Add New Hostel Room'}
          onClose={() => setModal(false)}
        >
          <form className="form-grid" onSubmit={create}>

            {err && <div className="error span-two">{err}</div>}

            <label>
              Room Number
              <input
                required
                placeholder="Example: A-104"
                value={form.roomNumber}
                onChange={e =>
                  setForm({ ...form, roomNumber: e.target.value })
                }
              />
            </label>

            <label>
              Floor Number
              <input
                type="number"
                min="0"
                value={form.floor}
                onChange={e =>
                  setForm({ ...form, floor: Number(e.target.value) })
                }
              />
            </label>

            <label>
              Room Type
              <select
                value={form.type}
                onChange={e =>
                  setForm({ ...form, type: e.target.value })
                }
              >
                {['Single', 'Double', 'Triple', 'Dormitory'].map(x => (
                  <option key={x} value={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Bed Capacity
              <input
                type="number"
                min="1"
                max="20"
                required
                value={form.capacity}
                onChange={e =>
                  setForm({ ...form, capacity: Number(e.target.value) })
                }
              />
            </label>

            <label>
              Monthly Rent (₹)
              <input
                type="number"
                min="0"
                required
                value={form.monthlyRent}
                onChange={e =>
                  setForm({ ...form, monthlyRent: Number(e.target.value) })
                }
              />
            </label>

            <button className="primary full span-two">
              {editId ? 'Save Changes' : 'Create Room'}
            </button>

          </form>
        </Modal>
      )}
    </>
  );
}


/* ---------------- STUDENTS ---------------- */
function Students({ user }) {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: 'Student@123', phone: '', rollNo: '', course: 'MCA' });
  const [err, setErr] = useState('');
  const [rooms, setRooms] = useState([]);
  const [filter, setFilter] = useState('All');

  const load = () => api.get('/students').then(r => setItems(r.data)).catch(e => setErr(e.response?.data?.message || 'Unable to load students'));
  useEffect(() => { load(); api.get('/rooms').then(r => setRooms(r.data)).catch(() => {}); }, []);

  const create = async e => {
    e.preventDefault();
    try {
      if (editId) {
        const { password, ...rest } = form;
        await api.put(`/students/${editId}`, password ? form : rest);
      } else {
        await api.post('/students', form);
      }
      setModal(false); setErr(''); load();
      api.get('/rooms').then(r => setRooms(r.data)).catch(() => {});
    } catch (e) { setErr(e.response?.data?.message || (editId ? 'Could not update student' : 'Could not add student')); }
  };
  const openAdd = () => { setEditId(null); setErr(''); setForm({ name: '', email: '', password: 'Student@123', phone: '', rollNo: '', course: 'MCA' }); setModal(true); };
  const openEdit = s => { setEditId(s._id); setErr(''); setForm({ name: s.name, email: s.email, password: '', phone: s.phone || '', rollNo: s.rollNo || '', course: s.course || 'MCA' }); setModal(true); };
  const removeStudent = async s => {
    if (!window.confirm(`Delete ${s.name}? Their room allocation, fee records and complaints will also be removed.`)) return;
    try {
      await api.delete(`/students/${s._id}`);
      setErr(''); load();
      api.get('/rooms').then(r => setRooms(r.data)).catch(() => {});
    } catch (e) { setErr(e.response?.data?.message || 'Could not delete student'); }
  };

  const roomOf = {};
  rooms.forEach(r => r.assignedStudents.forEach(s => { roomOf[s._id] = r.roomNumber; }));
  const allocated = items.filter(s => roomOf[s._id]).length;
  const courseCount = new Set(items.map(s => s.course || 'MCA')).size;
  const shown = items.filter(s => {
    const text = `${s.name} ${s.email} ${s.rollNo || ''} ${s.course || ''}`.toLowerCase();
    const okF = filter === 'All' || (filter === 'Allocated' ? !!roomOf[s._id] : !roomOf[s._id]);
    return text.includes(q.toLowerCase()) && okF;
  });

  return (
    <>
      <PageHead tag="RESIDENT DIRECTORY" title="Students" desc="A central directory of registered hostel residents."
        action={user.role !== 'student' && <button className="primary" onClick={openAdd}><Plus size={17} /> Add student</button>} />
      {err && <div className="error">{err}</div>}

      <div className="stat-grid">
        <Stat label="Total students" value={items.length} sub="Registered residents" Icon={Users} tone="blue" />
        <Stat label="Room allocated" value={allocated} sub={items.length ? `${Math.round((allocated / items.length) * 100)}% of residents` : 'No residents yet'} Icon={BedDouble} tone="green" />
        <Stat label="Awaiting room" value={items.length - allocated} sub="Not yet allocated" Icon={Clock3} tone="orange" />
        <Stat label="Courses" value={courseCount} sub={courseCount === 1 ? 'Course represented' : 'Courses represented'} Icon={Building2} tone="purple" />
      </div>

      <div className="room-toolbar">
        <div className="chips">
          {['All', 'Allocated', 'Unallocated'].map(x => (
            <button key={x} className={'chip ' + (filter === x ? 'active' : '')} onClick={() => setFilter(x)}>{x}</button>
          ))}
        </div>
        <div className="search"><Search size={16} /><input placeholder="Search name, roll no or email…" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>

      <div className="panel table-panel">
        <div className="table-toolbar">
          <div><h3>All residents</h3><p>{items.length} registered {items.length === 1 ? 'student' : 'students'}</p></div>
          <span className="pill neutral">Showing {shown.length} of {items.length}</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>STUDENT</th><th>ROLL NUMBER</th><th>COURSE</th><th>ROOM</th><th>PHONE</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {shown.map(s => (
                <tr key={s._id}>
                  <td>
                    <div className="table-person">
                      <div className="avatar">{s.name[0]}</div>
                      <div><b>{s.name}</b><small className="block muted">{s.email}</small></div>
                    </div>
                  </td>
                  <td>{s.rollNo || '—'}</td>
                  <td><span className="pill neutral">{s.course || 'MCA'}</span></td>
                  <td>{roomOf[s._id] ? <span className="pill success">Room {roomOf[s._id]}</span> : <span className="pill warning">Not allocated</span>}</td>
                  <td>{s.phone || '—'}</td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-edit" title="Edit student" onClick={() => openEdit(s)}><Pencil size={14} /> Edit</button>
                      <button className="icon-danger" title="Delete student" onClick={() => removeStudent(s)}><Trash2 size={14} /> Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!shown.length && <div className="empty">{items.length ? 'No students match your filter.' : 'No students registered yet.'}</div>}
      </div>
      {modal && (
        <Modal title={editId ? 'Edit student' : 'Register a student'} onClose={() => setModal(false)}>
          <form className="form-grid" onSubmit={create}>
            {err && <div className="error span-two">{err}</div>}
            <label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
            <label>Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
            <label>{editId ? 'New password (optional)' : 'Password (min. 8)'}<input type="password" minLength="8" required={!editId} placeholder={editId ? 'Leave empty to keep current' : ''} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
            <label>Roll number<input value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} /></label>
            <label>Phone<input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
            <label>Course<input value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} /></label>
            <button className="primary full span-two">{editId ? 'Save changes' : 'Create student account'}</button>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ---------------- FEES ---------------- */
function Fees({ user }) {
  const [items, setItems] = useState([]);
  const [students, setStudents] = useState([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ studentId: '', amount: 4500, dueDate: new Date().toISOString().slice(0, 10), description: 'Monthly hostel fee' });
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('All');
  const [q, setQ] = useState('');
  const can = user.role !== 'student';

  const load = () => api.get('/fees').then(r => setItems(r.data)).catch(e => setErr(e.response?.data?.message || 'Unable to load fees'));
  useEffect(() => {
    load();
    if (can) api.get('/students').then(r => setStudents(r.data)).catch(() => {});
  }, []);

  const create = async e => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/fees/${editId}`, { amount: form.amount, dueDate: form.dueDate, description: form.description });
      else await api.post('/fees', form);
      setModal(false); setErr(''); load();
    }
    catch (e) { setErr(e.response?.data?.message || (editId ? 'Could not update fee' : 'Could not create fee')); }
  };
  const openAdd = () => { setEditId(null); setErr(''); setForm({ studentId: '', amount: 4500, dueDate: new Date().toISOString().slice(0, 10), description: 'Monthly hostel fee' }); setModal(true); };
  const openEdit = f => { setEditId(f._id); setErr(''); setForm({ studentId: f.studentId?._id || '', amount: f.amount, dueDate: String(f.dueDate).slice(0, 10), description: f.description || '' }); setModal(true); };
  const removeFee = async f => {
    if (!window.confirm(`Delete this fee record for ${f.studentId?.name || 'the student'}?`)) return;
    try { await api.delete(`/fees/${f._id}`); setErr(''); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Could not delete fee'); }
  };
  const pay = async id => {
    if (!window.confirm('Mark this fee as paid?')) return;
    try { await api.patch(`/fees/${id}/pay`); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Payment update failed'); }
  };

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const stateOf = f => (f.status === 'Paid' ? 'Paid' : new Date(f.dueDate) < today ? 'Overdue' : 'Pending');
  const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const totalBilled = items.reduce((n, f) => n + f.amount, 0);
  const collected = items.filter(f => f.status === 'Paid').reduce((n, f) => n + f.amount, 0);
  const pendingAmt = totalBilled - collected;
  const overdueCount = items.filter(f => stateOf(f) === 'Overdue').length;
  const rate = totalBilled ? Math.round((collected / totalBilled) * 100) : 0;
  const shown = items.filter(f => {
    const text = `${f.studentId?.name || ''} ${f.studentId?.rollNo || ''} ${f.studentId?.email || ''} ${f.description || ''}`.toLowerCase();
    return text.includes(q.toLowerCase()) && (filter === 'All' || stateOf(f) === filter);
  });
  const pillOf = s => (s === 'Paid' ? 'success' : s === 'Overdue' ? 'danger' : 'warning');
  const daysLate = f => Math.floor((today - new Date(f.dueDate)) / 86400000);

  return (
    <>
      <PageHead tag="PAYMENT TRACKING" title="Fee management" desc="Track hostel fee dues and payment records."
        action={can && <button className="primary" onClick={openAdd}><Plus size={17} /> Create fee</button>} />
      {err && <div className="error">{err}</div>}

      <div className="stat-grid">
        <Stat label="Total billed" value={inr(totalBilled)} sub={`${items.length} fee ${items.length === 1 ? 'record' : 'records'}`} Icon={CreditCard} tone="blue" />
        <Stat label="Collected" value={inr(collected)} sub={`${rate}% of total billed`} Icon={CheckCircle2} tone="green" />
        <Stat label="Pending amount" value={inr(pendingAmt)} sub="Yet to be received" Icon={Clock3} tone="orange" />
        <Stat label="Overdue" value={overdueCount} sub={overdueCount === 1 ? 'Payment past due date' : 'Payments past due date'} Icon={AlertCircle} tone="purple" />
      </div>

      <div className="panel fee-progress">
        <div className="occ-head">
          <span><b>{inr(collected)}</b> collected of {inr(totalBilled)}</span>
          <span className="occ-pct">{rate}%</span>
        </div>
        <div className="occ-bar"><span className="bar-low" style={{ width: `${rate}%` }} /></div>
      </div>

      <div className="room-toolbar">
        <div className="chips">
          {['All', 'Paid', 'Pending', 'Overdue'].map(x => (
            <button key={x} className={'chip ' + (filter === x ? 'active' : '')} onClick={() => setFilter(x)}>{x}</button>
          ))}
        </div>
        <div className="search"><Search size={16} /><input placeholder="Search student or description…" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>

      <div className="panel table-panel">
        <div className="table-toolbar">
          <div><h3>Fee records</h3><p>Payment status and due dates</p></div>
          <span className="pill neutral">Showing {shown.length} of {items.length}</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>STUDENT</th><th>DESCRIPTION</th><th>AMOUNT</th><th>DUE DATE</th><th>STATUS</th>{can && <th>ACTION</th>}</tr></thead>
            <tbody>
              {shown.map(f => {
                const st = stateOf(f);
                return (
                  <tr key={f._id}>
                    <td>
                      <div className="table-person">
                        <div className="avatar">{(f.studentId?.name || 'S')[0]}</div>
                        <div><b>{f.studentId?.name || 'Student'}</b><small className="block muted">{f.studentId?.rollNo || f.studentId?.email}</small></div>
                      </div>
                    </td>
                    <td>{f.description}</td>
                    <td><b>{inr(f.amount)}</b></td>
                    <td>
                      {new Date(f.dueDate).toLocaleDateString('en-IN')}
                      {st === 'Overdue' && <small className="block due-late">{daysLate(f)} {daysLate(f) === 1 ? 'day' : 'days'} overdue</small>}
                    </td>
                    <td><span className={`pill ${pillOf(st)}`}>{st}</span></td>
                    {can && (
                      <td>
                        <div className="row-actions">
                          {st === 'Paid'
                            ? <span className="paid-tick"><CheckCircle2 size={15} /> Received</span>
                            : <button className="outline small-btn" onClick={() => pay(f._id)}>Mark paid</button>}
                          <button className="icon-edit" title="Edit fee" onClick={() => openEdit(f)}><Pencil size={14} /></button>
                          <button className="icon-danger" title="Delete fee" onClick={() => removeFee(f)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!shown.length && <div className="empty">{items.length ? 'No fee records match your filter.' : 'No fee records available.'}</div>}
      </div>
      {modal && (
        <Modal title={editId ? 'Edit fee record' : 'Create fee record'} onClose={() => setModal(false)}>
          <form className="form-grid" onSubmit={create}>
            {err && <div className="error span-two">{err}</div>}
            <label className="span-two">Student
              <select required disabled={!!editId} value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
                <option value="">Choose student</option>
                {students.map(s => <option value={s._id} key={s._id}>{s.name} — {s.rollNo || s.email}</option>)}
              </select>
            </label>
            <label>Amount (₹)<input type="number" min="0" required value={form.amount} onChange={e => setForm({ ...form, amount: +e.target.value })} /></label>
            <label>Due date<input type="date" required value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></label>
            <label className="span-two">Description<input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
            <button className="primary full span-two">{editId ? 'Save changes' : 'Save fee record'}</button>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ---------------- COMPLAINTS ---------------- */
function Complaints({ user }) {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(false);
  const [replies, setReplies] = useState({});
  const [form, setForm] = useState({ title: '', description: '', category: 'Maintenance' });
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('All');
  const [q, setQ] = useState('');
  const can = user.role !== 'student';

  const load = () => api.get('/complaints').then(r => setItems(r.data)).catch(e => setErr(e.response?.data?.message || 'Unable to load complaints'));
  useEffect(() => { load(); }, []);

  const create = async e => {
    e.preventDefault();
    try {
      await api.post('/complaints', form);
      setModal(false);
      setForm({ title: '', description: '', category: 'Maintenance' });
      load();
    } catch (e) { setErr(e.response?.data?.message || 'Could not submit complaint'); }
  };
  const update = async (id, status) => {
    try { await api.patch(`/complaints/${id}/status`, { status }); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Could not update complaint'); }
  };
  const sendReply = async c => {
    const text = (replies[c._id] ?? c.response ?? '').trim();
    try {
      await api.patch(`/complaints/${c._id}/status`, { response: text });
      setReplies(r => { const n = { ...r }; delete n[c._id]; return n; });
      setErr(''); load();
    } catch (e) { setErr(e.response?.data?.message || 'Could not save reply'); }
  };
  const removeComplaint = async c => {
    if (!window.confirm(`Delete the complaint "${c.title}"?`)) return;
    try { await api.delete(`/complaints/${c._id}`); setErr(''); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Could not delete complaint'); }
  };

  const count = s => items.filter(c => c.status === s).length;
  const shown = items.filter(c => {
    const text = `${c.title} ${c.description} ${c.category} ${c.studentId?.name || ''}`.toLowerCase();
    return text.includes(q.toLowerCase()) && (filter === 'All' || c.status === filter);
  });
  const stepIndex = s => (s === 'Resolved' ? 2 : s === 'In Progress' ? 1 : 0);
  const tone = s => (s === 'Resolved' ? 'success' : s === 'In Progress' ? 'warning' : 'danger');
  const dateOf = c => (c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : '');

  return (
    <>
      <PageHead tag="STUDENT SUPPORT" title="Complaints" desc="Record issues and follow their resolution progress."
        action={!can && <button className="primary" onClick={() => setModal(true)}><Plus size={17} /> New complaint</button>} />
      {err && <div className="error">{err}</div>}

      <div className="stat-grid">
        <Stat label="Total complaints" value={items.length} sub="All submitted requests" Icon={MessageSquare} tone="blue" />
        <Stat label="Open" value={count('Open')} sub="Waiting for action" Icon={AlertCircle} tone="orange" />
        <Stat label="In progress" value={count('In Progress')} sub="Being handled" Icon={Clock3} tone="purple" />
        <Stat label="Resolved" value={count('Resolved')} sub={items.length ? `${Math.round((count('Resolved') / items.length) * 100)}% resolution rate` : 'No complaints yet'} Icon={CheckCircle2} tone="green" />
      </div>

      <div className="room-toolbar">
        <div className="chips">
          {['All', 'Open', 'In Progress', 'Resolved'].map(x => (
            <button key={x} className={'chip ' + (filter === x ? 'active' : '')} onClick={() => setFilter(x)}>{x}</button>
          ))}
        </div>
        <div className="search"><Search size={16} /><input placeholder="Search complaints…" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>

      <div className="complaint-list">
        {shown.map(c => (
          <div className={`panel complaint-card status-${tone(c.status)}`} key={c._id}>
            <div className="complaint-head">
              <div>
                <span className="pill neutral">{c.category}</span>
                <h3>{c.title}</h3>
                <p>
                  {can && `${c.studentId?.name || 'Student'} • ${c.studentId?.rollNo || c.studentId?.email || ''}`}
                  {can && dateOf(c) && ' • '}
                  {dateOf(c) && `Submitted ${dateOf(c)}`}
                </p>
              </div>
              <span className={`pill ${tone(c.status)}`}>{c.status}</span>
            </div>
            <p className="complaint-desc">{c.description}</p>
            <div className="steps">
              {['Open', 'In Progress', 'Resolved'].map((s, i) => (
                <div key={s} className={'step ' + (i <= stepIndex(c.status) ? 'done' : '')}>{s}</div>
              ))}
            </div>
            {c.response && <div className="response"><b>Warden response</b><p>{c.response}</p></div>}
            {can && (
              <div className="complaint-actions">
                <label>Update status
                  <select value={c.status} onChange={e => update(c._id, e.target.value)}>
                    <option>Open</option><option>In Progress</option><option>Resolved</option>
                  </select>
                </label>
                <div className="reply-row">
                  <input placeholder="Write a response to the student…" value={replies[c._id] ?? c.response ?? ''} onChange={e => setReplies({ ...replies, [c._id]: e.target.value })} />
                  <button className="outline small-btn" onClick={() => sendReply(c)}>Save reply</button>
                  <button className="icon-danger" title="Delete complaint" onClick={() => removeComplaint(c)}><Trash2 size={14} /> Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {!shown.length && <div className="empty">{items.length ? 'No complaints match your filter.' : 'No complaints have been submitted.'}</div>}
      {modal && (
        <Modal title="Submit a complaint" onClose={() => setModal(false)}>
          <form className="form-grid" onSubmit={create}>
            <label className="span-two">Title<input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
            <label>Category
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {['Maintenance', 'Cleanliness', 'Food', 'Internet', 'Other'].map(x => <option key={x}>{x}</option>)}
              </select>
            </label>
            <label className="span-two">Description<textarea rows="4" required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
            <button className="primary full span-two">Submit complaint</button>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ---------------- ENQUIRIES (from the public website) ---------------- */
function Enquiries() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const load = () => api.get('/inquiries').then(r => setItems(r.data)).catch(e => setErr(e.response?.data?.message || 'Could not load enquiries'));
  useEffect(() => { load(); }, []);
  const setStatus = async (id, status) => {
    try { await api.patch(`/inquiries/${id}/status`, { status }); setErr(''); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Could not update status'); }
  };
  const remove = async i => {
    if (!window.confirm(`Delete the enquiry from ${i.name}?`)) return;
    try { await api.delete(`/inquiries/${i._id}`); setErr(''); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Could not delete enquiry'); }
  };
  const count = s => items.filter(i => i.status === s).length;
  const shown = items.filter(i => (filter === 'All' || i.status === filter) && (`${i.name} ${i.phone} ${i.course} ${i.email}`.toLowerCase().includes(q.toLowerCase())));
  const tone = { New: 'warning', Contacted: 'neutral', Admitted: 'success', Closed: 'neutral' };
  return (
    <>
      <PageHead tag="ADMISSION ENQUIRIES" title="Enquiries" desc="Visitors who contacted the hostel through the public website." />
      {err && <div className="error">{err}</div>}
      <div className="stat-grid">
        <Stat label="Total enquiries" value={items.length} sub="From the website" Icon={Inbox} tone="blue" />
        <Stat label="New" value={count('New')} sub="Waiting for a call" Icon={AlertCircle} tone="orange" />
        <Stat label="Contacted" value={count('Contacted')} sub="Follow-up in progress" Icon={Clock3} tone="purple" />
        <Stat label="Admitted" value={count('Admitted')} sub="Became residents" Icon={CheckCircle2} tone="green" />
      </div>
      <div className="room-toolbar">
        <div className="chips">
          {['All', 'New', 'Contacted', 'Admitted', 'Closed'].map(x => (
            <button key={x} className={'chip ' + (filter === x ? 'active' : '')} onClick={() => setFilter(x)}>{x}</button>
          ))}
        </div>
        <div className="search"><Search size={16} /><input placeholder="Search name, phone or course…" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>
      <div className="panel table-panel">
        <div className="table-toolbar">
          <div><h3>All enquiries</h3><p>Newest first</p></div>
          <span className="pill neutral">Showing {shown.length} of {items.length}</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>VISITOR</th><th>COURSE</th><th>ROOM TYPE</th><th>MESSAGE</th><th>DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {shown.map(i => (
                <tr key={i._id}>
                  <td><div className="table-person"><div className="avatar">{i.name[0]}</div><div><b>{i.name}</b><small className="block muted">{i.phone}{i.email ? ' · ' + i.email : ''}</small></div></div></td>
                  <td>{i.course || '—'}</td>
                  <td><span className="pill neutral">{i.roomType}</span></td>
                  <td>{i.message || '—'}</td>
                  <td>{new Date(i.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>
                    <select value={i.status} onChange={e => setStatus(i._id, e.target.value)}>
                      {['New', 'Contacted', 'Admitted', 'Closed'].map(x => <option key={x}>{x}</option>)}
                    </select>
                  </td>
                  <td><div className="row-actions"><span className={'pill ' + tone[i.status]}>{i.status}</span><button className="icon-danger" title="Delete enquiry" onClick={() => remove(i)}><Trash2 size={14} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!shown.length && <div className="empty">{items.length ? 'No enquiries match your filter.' : 'No enquiries yet. They appear here when visitors use the website form.'}</div>}
      </div>
    </>
  );
}

/* ---------------- WELCOME SCREEN
function WelcomeScreen({ user, onDone }) {
  const [leaving, setLeaving] = useState(false);
  const isOwner = user.role === 'admin';
  const displayName = isOwner ? OWNER_NAME : user.name;
  const roleText = isOwner ? 'Owner & Founder' : user.role === 'warden' ? 'Hostel Warden' : 'Resident';
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dateText = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const finish = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(onDone, 350);
  };

  useEffect(() => {
    const t = setTimeout(finish, 3200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={'welcome' + (leaving ? ' leaving' : '')}>
      <div className="welcome-card">
        <div className="welcome-logo">S</div>
        <span className="welcome-brand">{HOSTEL_NAME.toUpperCase()}</span>
        {isOwner
          ? <img className="welcome-photo" src="/raviraj.jpg" alt={OWNER_NAME} />
          : <div className="welcome-photo welcome-initial">{user.name?.[0]}</div>}
        <p className="welcome-greet">{greet},</p>
        <h1>{displayName}</h1>
        <span className="welcome-role">{roleText}</span>
        <p className="welcome-msg">
          {isOwner
            ? 'Your hostel is ready. Review rooms, residents, fees and complaints from one place.'
            : user.role === 'warden'
              ? 'Everything you need to manage rooms, residents and requests is ready.'
              : 'Check your room, fee status and complaints from your portal.'}
        </p>
        <button className="primary welcome-btn" onClick={finish}>Continue to dashboard →</button>
        <div className="welcome-progress"><span /></div>
        <small className="welcome-date">{dateText}</small>
      </div>
    </div>
  );
}

/* ---------------- APP ---------------- */
function App() {
  const [session, setSession] = useState(() => {
    const token = localStorage.getItem('hostel_token');
    const user = localStorage.getItem('hostel_user');
    return token && user ? JSON.parse(user) : null;
  });
  const [welcome, setWelcome] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const login = data => {
    localStorage.setItem('hostel_token', data.token);
    localStorage.setItem('hostel_user', JSON.stringify(data.user));
    setSession(data.user);
    setWelcome(true);
  };
  const logout = () => {
    localStorage.removeItem('hostel_token');
    localStorage.removeItem('hostel_user');
    setSession(null);
    setWelcome(false);
    navigate('/');
  };

  if (!session) return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login onLogin={login} />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );

  if (welcome) return <WelcomeScreen user={session} onDone={() => setWelcome(false)} />;

  return (
    <Shell user={session} onLogout={logout} active={location.pathname}>
      <Routes>
        <Route path="/" element={<Dashboard user={session} />} />
        <Route path="/rooms" element={<Rooms user={session} />} />
        <Route path="/students" element={session.role === 'student' ? <Navigate to="/" /> : <Students user={session} />} />
        <Route path="/fees" element={<Fees user={session} />} />
        <Route path="/complaints" element={<Complaints user={session} />} />
        <Route path="/enquiries" element={session.role === 'student' ? <Navigate to="/" /> : <Enquiries />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Shell>
  );
}

export default App;
