import { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, MapPinned, ReceiptText, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/Navbar';
import { Notice, Status, Table, ViewButton } from '../components/AdminUI';
import BookingDrawer from '../components/BookingDrawer';
import api from '../services/api';
import { dateTime, money, statusCounts } from '../services/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const loading = !data && !error;

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(['/admin/users', '/bookings', '/spots'].map((url) => api.get(url, { signal: controller.signal })))
      .then(([users, bookings, spots]) => setData({
        users: users.data?.users?.length || 0,
        bookings: bookings.data?.bookings || [],
        spots: spots.data?.spots?.length || 0,
      }))
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.response?.data?.message || 'Could not load the dashboard.');
      });
    return () => controller.abort();
  }, []);

  const bookings = data?.bookings || [];
  const recent = bookings.slice(0, 6);
  const distribution = statusCounts(bookings);
  const active = bookings.filter(({ booking_status }) => ['Confirmed', 'Active_Parking'].includes(booking_status)).length;
  const completedValue = bookings.filter(({ booking_status }) => booking_status === 'Completed')
    .reduce((total, booking) => total + (Number(booking.total_fee) || 0), 0);
  const metrics = [
    [MapPinned, 'Parking spots', data?.spots, 'Total listings'],
    [Activity, 'Active bookings', active, 'Confirmed or currently parking'],
    [Users, 'Users', data?.users, 'Registered accounts'],
    [ReceiptText, 'Completed booking value', money(completedValue), 'Total fees on completed bookings'],
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of parking activity and platform operations." />
      <section className="overview surface" aria-labelledby="booking-distribution">
        <div className="overview-header">
          <div><h2 id="booking-distribution">Booking status</h2><p>Reservations across the booking lifecycle</p></div>
          {data && <p className="overview-total"><strong>{bookings.length.toLocaleString()} bookings</strong></p>}
        </div>
        {loading && <p role="status" className="cell-sub">Loading booking activity…</p>}
        {error && <Notice>{error}</Notice>}
        {data && distribution.length > 0 && <>
          <div className="distribution" aria-hidden="true">
            {distribution.map(({ status, count, tone }) => <span key={status} className={`tone-${tone}`} style={{ flex: count }} />)}
          </div>
          <ul className="distribution-key">
            {distribution.map(({ status, count, tone }) => (
              <li key={status} className={`tone-${tone}`}><i aria-hidden="true" />{status.replaceAll('_', ' ')} <strong>{count.toLocaleString()}</strong></li>
            ))}
          </ul>
        </>}
        {data && bookings.length === 0 && <p className="cell-sub">No bookings have been recorded yet.</p>}
      </section>
      {!error && <section className="metric-grid" aria-label="Operational metrics" aria-busy={loading}>
        {metrics.map(([Icon, label, value, detail]) => (
          <article className="metric surface" key={label}>
            <h2 className="metric-label"><Icon aria-hidden="true" />{label}</h2>
            <p className="metric-value">{loading ? '…' : value.toLocaleString()}</p>
            <p className="metric-detail">{detail}</p>
          </article>
        ))}
      </section>}
      <Table title="Recent bookings" count={recent.length} loading={loading} error={error} empty="No bookings have been recorded yet."
        columns={['Parking spot', 'Driver', 'Status', 'Amount', 'Scheduled check-in', 'Actions']}
        toolbar={<Link className="button button-link" to="/bookings">All bookings <ArrowUpRight /></Link>}>
        {recent.map((booking) => (
          <tr key={booking._id}>
            <td className="cell-title">{booking.spot_id?.street_address || 'Unknown spot'}</td>
            <td>{booking.driver_id?.full_name || 'Unknown driver'}</td>
            <td><Status value={booking.booking_status} /></td>
            <td className="cell-number">{money(booking.total_fee)}</td>
            <td className="cell-date">{dateTime(booking.scheduled_checkin) || 'Unavailable'}</td>
            <td><div className="row-actions"><ViewButton label={`View booking ${booking._id}`} onClick={() => setSelected(booking)} /></div></td>
          </tr>
        ))}
      </Table>
      {selected && <BookingDrawer booking={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
