import { useState } from 'react';
import { Ban, Plus, RotateCcw, Trash2 } from 'lucide-react';
import PageHeader from '../components/Navbar';
import {
  Confirm,
  Drawer,
  Fields,
  Notice,
  Status,
  Table,
  ViewButton,
} from '../components/AdminUI';
import useRecords from '../hooks/useRecords';
import api from '../services/api';
import { money } from '../services/format';

const blankForm = {
  street_address: '',
  hourly_rate: '',
  latitude: '',
  longitude: '',
};

function availability(schedule) {
  if (!schedule) return 'Unavailable';
  const days =
    schedule.days?.length === 7 ? 'Every day' : schedule.days?.join(', ');
  const hour = (value) => `${String(value).padStart(2, '0')}:00`;
  const range =
    schedule.start_hour == null || schedule.end_hour == null
      ? null
      : schedule.start_hour === 0 && schedule.end_hour === 24
        ? '24 hours'
        : `${hour(schedule.start_hour)} to ${hour(schedule.end_hour)}`;
  return [days, range].filter(Boolean).join(' · ') || 'Unavailable';
}

function coordinates(spot) {
  const [lng, lat] = spot.location?.coordinates || [];
  return typeof lat === 'number' && typeof lng === 'number'
    ? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
    : null;
}

export default function Spots() {
  const {
    records: spots,
    setRecords: setSpots,
    loading,
    error,
  } = useRecords('/spots', 'spots', 'Could not load parking spots.');
  const [selectedId, setSelectedId] = useState(null);
  const [deleteSpot, setDeleteSpot] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(blankForm);
  const [busy, setBusy] = useState('');
  const [actionError, setActionError] = useState('');
  const selected = spots.find((spot) => spot._id === selectedId);
  const photos = selected?.spot_images?.filter(Boolean) || [];

  function startAction(key) {
    setActionError('');
    setBusy(key);
  }

  async function suspend(id) {
    if (busy) return;
    startAction(id);
    try {
      const { data } = await api.patch(`/admin/spots/${id}/suspend`);
      setSpots((previous) =>
        previous.map((spot) =>
          spot._id === id
            ? {
                ...spot,
                spot_status: data?.spot?.spot_status || 'Suspended',
                is_active: false,
              }
            : spot,
        ),
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Unable to suspend the spot.',
      );
    } finally {
      setBusy('');
    }
  }

  async function unsuspend(id) {
    if (busy) return;
    startAction(id);
    try {
      const { data } = await api.patch(`/admin/spots/${id}/unsuspend`);
      setSpots((previous) =>
        previous.map((spot) =>
          spot._id === id
            ? {
                ...spot,
                spot_status: data?.spot?.spot_status || 'Approved',
                is_active: true,
              }
            : spot,
        ),
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Unable to restore the spot.',
      );
    } finally {
      setBusy('');
    }
  }

  async function remove() {
    if (busy || !deleteSpot) return;
    const id = deleteSpot._id;
    startAction(id);
    try {
      await api.delete(`/spots/${id}`);
      setSpots((previous) => previous.filter((spot) => spot._id !== id));
      setDeleteSpot(null);
      if (selectedId === id) setSelectedId(null);
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Unable to delete the spot.',
      );
    } finally {
      setBusy('');
    }
  }

  async function create(event) {
    event.preventDefault();
    if (busy) return;
    startAction('create');
    try {
      const { data } = await api.post('/spots/create', {
        street_address: form.street_address,
        hourly_rate: Number(form.hourly_rate),
        location: {
          coordinates: [Number(form.longitude), Number(form.latitude)],
        },
      });
      setSpots((previous) => [data.spot, ...previous]);
      setCreating(false);
      setForm(blankForm);
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Unable to create the spot.',
      );
    } finally {
      setBusy('');
    }
  }

  function openDetails(spot) {
    setActionError('');
    setSelectedId(spot._id);
  }

  return (
    <>
      <PageHeader
        title="Spot Management"
        description="Review parking listings, availability, and host details."
        actions={
          <button
            className="button button-primary"
            type="button"
            onClick={() => {
              setActionError('');
              setCreating(true);
            }}
          >
            <Plus aria-hidden="true" /> Add spot
          </button>
        }
      />
      {!selected && !creating && !deleteSpot && <Notice>{actionError}</Notice>}
      <Table
        title="Parking listings"
        count={spots.length}
        loading={loading}
        error={error}
        empty="No parking spots have been listed yet."
        columns={['Parking spot', 'Host', 'Hourly rate', 'Status', 'Actions']}
      >
        {spots.map((spot) => (
          <tr key={spot._id}>
            <td>
              <div className="entity-cell">
                {spot.spot_images?.[0] && (
                  <img
                    className="entity-thumb"
                    src={spot.spot_images[0]}
                    alt=""
                    loading="lazy"
                  />
                )}
                <div>
                  <span className="cell-title">{spot.street_address}</span>
                  {typeof spot.is_active === 'boolean' && (
                    <span className="cell-sub">
                      {spot.is_active ? 'Active listing' : 'Inactive listing'}
                    </span>
                  )}
                </div>
              </div>
            </td>
            <td>
              <span>{spot.host_id?.full_name || 'Unknown host'}</span>
              {spot.host_id?.email && (
                <span className="cell-sub">{spot.host_id.email}</span>
              )}
            </td>
            <td className="cell-number">{money(spot.hourly_rate)}</td>
            <td>
              <Status value={spot.spot_status} />
            </td>
            <td>
              <div className="row-actions">
                <ViewButton
                  label={`View spot at ${spot.street_address}`}
                  onClick={() => openDetails(spot)}
                />
                {spot.spot_status !== 'Suspended' ? (
                  <button
                    className="button button-icon button-warning"
                    type="button"
                    aria-label={`Suspend spot at ${spot.street_address}`}
                    title="Suspend spot"
                    disabled={!!busy}
                    onClick={() => suspend(spot._id)}
                  >
                    <Ban />
                  </button>
                ) : (
                  <button
                    className="button button-icon button-success"
                    type="button"
                    aria-label={`Restore spot at ${spot.street_address}`}
                    title="Restore spot"
                    disabled={!!busy}
                    onClick={() => unsuspend(spot._id)}
                  >
                    <RotateCcw />
                  </button>
                )}
                <button
                  className="button button-icon button-danger"
                  type="button"
                  aria-label={`Delete spot at ${spot.street_address}`}
                  title="Delete spot"
                  disabled={!!busy}
                  onClick={() => {
                    setActionError('');
                    setDeleteSpot(spot);
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>
      {selected && (
        <Drawer
          title={selected.street_address}
          subtitle="Parking listing"
          status={selected.spot_status}
          onClose={() => setSelectedId(null)}
          busy={!!busy}
          actions={
            selected.spot_status !== 'Suspended' ? (
              <button
                className="button button-warning"
                type="button"
                disabled={!!busy}
                onClick={() => suspend(selected._id)}
              >
                <Ban /> {busy ? 'Suspending…' : 'Suspend listing'}
              </button>
            ) : (
              <button
                className="button button-success"
                type="button"
                disabled={!!busy}
                onClick={() => unsuspend(selected._id)}
              >
                <RotateCcw /> {busy ? 'Restoring…' : 'Restore listing'}
              </button>
            )
          }
        >
          <Notice>{actionError}</Notice>
          {photos.length > 0 && (
            <div className="drawer-media">
              <img
                src={photos[0]}
                alt={`Parking space at ${selected.street_address}`}
              />
              {photos.length > 1 && (
                <div className="media-strip">
                  {photos.slice(1).map((url, index) => (
                    <img
                      key={`${url}-${index}`}
                      src={url}
                      alt={`Parking space, photo ${index + 2}`}
                      loading="lazy"
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="detail-amount">
            <p>Hourly rate</p>
            <strong>{money(selected.hourly_rate)}</strong>
          </div>
          <section className="drawer-section">
            <h3>Listing information</h3>
            <Fields
              items={[
                ['Availability', availability(selected.availability)],
                [
                  'Listing state',
                  selected.is_active == null
                    ? null
                    : selected.is_active
                      ? 'Active'
                      : 'Inactive',
                ],
                ['Host', selected.host_id?.full_name],
                ['Host email', selected.host_id?.email],
                ['Latitude, longitude', coordinates(selected)],
              ]}
            />
          </section>
          <section className="drawer-section">
            <h3>Parking instructions</h3>
            <p>
              {selected.special_instructions ||
                'No parking instructions were supplied.'}
            </p>
          </section>
        </Drawer>
      )}
      {creating && (
        <Drawer
          title="Add parking spot"
          subtitle="Enter the listing address, rate, and map coordinates."
          busy={!!busy}
          onClose={() => setCreating(false)}
          actions={
            <button
              className="button button-primary"
              type="submit"
              form="create-spot"
              disabled={!!busy}
            >
              {busy ? 'Saving…' : 'Save spot'}
            </button>
          }
        >
          <form className="drawer-form" id="create-spot" onSubmit={create}>
            <Notice>{actionError}</Notice>
            {[
              ['street_address', 'Street address', 'text'],
              ['hourly_rate', 'Hourly rate in PKR', 'number'],
            ].map(([name, label, type]) => (
              <label className="field-group" key={name}>
                {label}
                <input
                  className="field"
                  type={type}
                  min={type === 'number' ? '0' : undefined}
                  step={type === 'number' ? 'any' : undefined}
                  value={form[name]}
                  onChange={(event) =>
                    setForm({ ...form, [name]: event.target.value })
                  }
                  required
                />
              </label>
            ))}
            <div className="form-grid">
              {[
                ['latitude', 'Latitude'],
                ['longitude', 'Longitude'],
              ].map(([name, label]) => (
                <label className="field-group" key={name}>
                  {label}
                  <input
                    className="field"
                    type="number"
                    step="any"
                    value={form[name]}
                    onChange={(event) =>
                      setForm({ ...form, [name]: event.target.value })
                    }
                    required
                  />
                </label>
              ))}
            </div>
          </form>
        </Drawer>
      )}
      {deleteSpot && (
        <Confirm
          title="Delete parking spot?"
          message={`This permanently removes the listing at ${deleteSpot.street_address}.`}
          label="Delete spot"
          busy={!!busy}
          error={actionError}
          onCancel={() => {
            setActionError('');
            setDeleteSpot(null);
          }}
          onConfirm={remove}
        />
      )}
    </>
  );
}
