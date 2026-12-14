import { useState } from 'react';
import { Check, UserRound, X } from 'lucide-react';
import PageHeader from '../components/Navbar';
import { Confirm, Drawer, Fields, Notice, Status, Table, ViewButton } from '../components/AdminUI';
import useRecords from '../hooks/useRecords';
import api from '../services/api';

export default function Verifications() {
  const { records: users, setRecords: setUsers, loading, error } = useRecords('/admin/verifications', 'users', 'Could not load host verifications.');
  const [selected, setSelected] = useState(null);
  const [reject, setReject] = useState(null);
  const [busy, setBusy] = useState('');
  const [actionError, setActionError] = useState('');

  async function decide(user, approve) {
    if (busy) return;
    setActionError('');
    setBusy(user._id);
    try {
      if (approve) await api.patch(`/admin/users/${user._id}/approve`);
      else await api.delete(`/admin/users/${user._id}`);
      setUsers((previous) => previous.filter((item) => item._id !== user._id));
      if (selected?._id === user._id) setSelected(null);
      if (reject?._id === user._id) setReject(null);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Unable to update the verification.');
    } finally {
      setBusy('');
    }
  }

  function beginReject(user) {
    setActionError('');
    setReject(user);
  }

  return (
    <>
      <PageHeader title="Host Verifications" description="Review identity documents before granting host privileges." />
      {!selected && !reject && <Notice>{actionError}</Notice>}
      <Table title="Pending reviews" count={users.length} loading={loading} error={error}
        columns={['Host', 'Phone', 'CNIC', 'Status', 'Actions']} empty="No host verifications are waiting for review.">
        {users.map((user) => (
          <tr key={user._id}>
            <td><div className="entity-cell">
              <span className="person-mark"><UserRound aria-hidden="true" /></span>
              <div><span className="cell-title">{user.full_name}</span><span className="cell-sub">{user.email}</span></div>
            </div></td>
            <td>{user.phone_number || 'Not supplied'}</td>
            <td>{user.cnic_matrix?.cnic_number || 'Not supplied'}</td>
            <td><Status value="Pending" /></td>
            <td><div className="row-actions">
              <ViewButton label={`Review CNIC for ${user.full_name}`} onClick={() => { setActionError(''); setSelected(user); }} />
              <button className="button button-secondary button-icon" type="button" aria-label={`Approve ${user.full_name}`} title="Approve host"
                disabled={!!busy} onClick={() => decide(user, true)}><Check /></button>
              <button className="button button-danger button-icon" type="button" aria-label={`Reject ${user.full_name}`} title="Reject host"
                disabled={!!busy} onClick={() => beginReject(user)}><X /></button>
            </div></td>
          </tr>
        ))}
      </Table>
      {selected && (
        <Drawer title={selected.full_name} subtitle="Host identity review" status="Pending" busy={!!busy} onClose={() => setSelected(null)}
          actions={<>
            <button className="button button-danger" type="button" disabled={!!busy} onClick={() => beginReject(selected)}>Reject host</button>
            <button className="button button-primary" type="button" disabled={!!busy} onClick={() => decide(selected, true)}><Check /> {busy ? 'Approving…' : 'Approve host'}</button>
          </>}>
          {!reject && <Notice>{actionError}</Notice>}
          <section className="drawer-section">
            <h3>Submitted documents</h3>
            <div className="document-grid">
              {[['CNIC front', selected.cnic_matrix?.cnic_front_url], ['CNIC back', selected.cnic_matrix?.cnic_back_url]].map(([label, url]) => (
                <figure key={label}>
                  {url ? <img src={url} alt={label} /> : <div className="document-empty">Image not supplied</div>}
                  <figcaption>{label}</figcaption>
                </figure>
              ))}
            </div>
          </section>
          <section className="drawer-section">
            <h3>Identity and contact</h3>
            <Fields items={[
              ['CNIC number', selected.cnic_matrix?.cnic_number],
              ['Requested role', selected.role],
              ['Email address', selected.email],
              ['Phone number', selected.phone_number],
            ]} />
          </section>
        </Drawer>
      )}
      {reject && (
        <Confirm title="Reject host verification?" message={`Rejecting ${reject.full_name} permanently deletes their account.`}
          label="Reject and delete account" busy={!!busy} error={actionError}
          onCancel={() => { setActionError(''); setReject(null); }} onConfirm={() => decide(reject, false)} />
      )}
    </>
  );
}
