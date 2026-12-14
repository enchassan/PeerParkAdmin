import { useRef, useState } from 'react';
import PageHeader from '../components/Navbar';
import { Status, Table, ViewButton } from '../components/AdminUI';
import BookingDrawer from '../components/BookingDrawer';
import useRecords from '../hooks/useRecords';
import { bookingStatuses, dateTime, money } from '../services/format';

export default function Bookings() {
  const { records: bookings, loading, error } = useRecords('/bookings', 'bookings', 'Could not load bookings.');
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const results = useRef(null);

  const query = search.toLowerCase();
  const visible = bookings.filter((booking) => (status === 'All' || booking.booking_status === status) &&
    `${booking.driver_id?.full_name || ''} ${booking.spot_id?.street_address || ''}`.toLowerCase().includes(query));

  return (
    <>
      <PageHeader title="Bookings" description="Find parking reservations and review their session details." search={{
        label: 'Search by driver or parking spot',
        placeholder: 'Search driver or parking spot',
        value: search,
        onChange: setSearch,
        onSubmit: () => results.current?.focus(),
      }} />
      <div ref={results} tabIndex={-1}>
        <Table title="All bookings" count={visible.length} loading={loading} error={error}
          empty={search || status !== 'All' ? 'No bookings match these filters.' : 'No bookings have been recorded yet.'}
          columns={['Parking spot', 'Driver', 'Status', 'Check-in', 'Check-out', 'Amount', 'Actions']}
          toolbar={<select className="select" aria-label="Booking status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="All">All statuses</option>
            {bookingStatuses.map(([value]) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
          </select>}>
          {visible.map((booking) => (
            <tr key={booking._id}>
              <td><span className="cell-title">{booking.spot_id?.street_address || 'Unknown spot'}</span>
                <span className="cell-sub">#{booking._id?.slice(-8)}</span></td>
              <td>{booking.driver_id?.full_name || 'Unknown driver'}</td>
              <td><Status value={booking.booking_status} /></td>
              <td className="cell-date">{dateTime(booking.scheduled_checkin) || 'Unavailable'}</td>
              <td className="cell-date">{dateTime(booking.scheduled_checkout) || 'Unavailable'}</td>
              <td className="cell-number">{money(booking.total_fee)}</td>
              <td><div className="row-actions"><ViewButton label={`View booking ${booking._id}`} onClick={() => setSelected(booking)} /></div></td>
            </tr>
          ))}
        </Table>
      </div>
      {selected && <BookingDrawer booking={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
