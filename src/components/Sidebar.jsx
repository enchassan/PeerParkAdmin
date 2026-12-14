import { useEffect, useRef, useState } from 'react';
import { CalendarRange, LayoutDashboard, LogOut, MapPinned, ShieldUser, UserRound } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import BrandMark from './BrandMark';

const items = [
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/spots', 'Spot Management', MapPinned],
  ['/verifications', 'Host Verifications', ShieldUser],
  ['/bookings', 'Bookings', CalendarRange],
];

export default function Sidebar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const profile = useRef(null);
  const trigger = useRef(null);

  let user;
  try { user = JSON.parse(localStorage.getItem('peerpark_admin_user') || 'null'); }
  catch { user = null; }

  useEffect(() => {
    if (!open) return;
    const onPointer = (event) => {
      if (!profile.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function logout() {
    localStorage.removeItem('peerpark_admin_token');
    localStorage.removeItem('peerpark_admin_user');
    navigate('/login');
  }

  return (
    <aside className="rail">
      <NavLink to="/dashboard" className="rail-brand" aria-label="PeerPark dashboard"><BrandMark /></NavLink>
      <nav className="rail-nav" aria-label="Admin navigation">
        {items.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className="rail-link" aria-label={label} onClick={() => setOpen(false)}>
            <Icon aria-hidden="true" />
            <span className="rail-tooltip" aria-hidden="true">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="rail-profile" ref={profile} onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
        <button className="rail-link profile-trigger" type="button" aria-label="Profile" aria-expanded={open}
          aria-controls={open ? 'admin-profile' : undefined} onClick={() => setOpen(!open)} ref={trigger}>
          <UserRound aria-hidden="true" />
          <span className="rail-tooltip" aria-hidden="true">Profile</span>
        </button>
        {open && (
          <section className="profile-popover" id="admin-profile" aria-label="Administrator account">
            <div className="profile-info">
              <strong>{user?.full_name || 'Administrator'}</strong>
              {user?.email && <span>{user.email}</span>}
              {user?.role && <span>{user.role === 'SuperAdmin' ? 'Super admin' : user.role}</span>}
            </div>
            <button className="button button-danger profile-logout" type="button" onClick={logout}><LogOut /> Logout</button>
          </section>
        )}
      </div>
    </aside>
  );
}
