import { Drawer, Fields } from './AdminUI';
import { bookingDuration, dateTime, money } from '../services/format';

export default function BookingDrawer({ booking, onClose }) {
  const { driver_id: driver, host_id: host, spot_id: spot } = booking;
  return (
    <Drawer title={spot?.street_address || 'Parking booking'} subtitle={booking._id} status={booking.booking_status} onClose={onClose}>
      <div className="detail-amount"><p>Booking amount</p><strong>{money(booking.total_fee)}</strong></div>
      <section className="drawer-section">
        <h3>Reservation</h3>
        <Fields items={[
          ['Booked on', dateTime(booking.createdAt)],
          ['Scheduled check-in', dateTime(booking.scheduled_checkin)],
          ['Scheduled check-out', dateTime(booking.scheduled_checkout)],
          ['Scheduled duration', bookingDuration(booking.scheduled_checkin, booking.scheduled_checkout)],
          ['Actual check-in', dateTime(booking.actual_checkin)],
          ['Actual check-out', dateTime(booking.actual_checkout)],
        ]} />
      </section>
      <section className="drawer-section">
        <h3>Booking contacts</h3>
        <Fields items={[
          ['Driver', driver?.full_name], ['Host', host?.full_name],
          ...(driver?.email ? [['Driver email', driver.email]] : []),
          ...(host?.email ? [['Host email', host.email]] : []),
          ...(driver?.phone_number ? [['Driver phone', driver.phone_number]] : []),
          ...(host?.phone_number ? [['Host phone', host.phone_number]] : []),
        ]} />
      </section>
      {(booking.transaction_id || booking.overstay_fee > 0) && (
        <section className="drawer-section">
          <h3>Transaction and charges</h3>
          <Fields items={[
            ...(booking.transaction_id ? [['Transaction ID', booking.transaction_id], ['Payment gateway', booking.payment_gateway]] : []),
            ...(booking.overstay_fee > 0 ? [['Overstay fee', money(booking.overstay_fee)]] : []),
          ]} />
        </section>
      )}
      {spot?.special_instructions && <section className="drawer-section"><h3>Parking instructions</h3><p>{spot.special_instructions}</p></section>}
    </Drawer>
  );
}
