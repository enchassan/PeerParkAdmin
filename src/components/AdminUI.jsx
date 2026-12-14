import { AlertCircle, ArrowUpRight, X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

const tones = {
  Pending: 'warning', Awaiting_Payment: 'warning', Confirmed: 'success',
  Active_Parking: 'info', Completed: 'complete', Approved: 'success',
  Declined: 'danger', Rejected: 'danger', Suspended: 'danger',
};

export function Status({ value, tone = tones[value] || 'neutral' }) {
  return <span className={`status tone-${tone}`}>{value?.replaceAll('_', ' ') || 'Unknown'}</span>;
}

export function Table({ title, count, toolbar, columns, children, loading, error, empty }) {
  const heading = useId();
  const state = loading ? 'Loading records…' : error || (count === 0 ? empty : null);
  return (
    <section className="surface table-surface" aria-labelledby={heading} aria-busy={loading}>
      <div className="table-heading">
        <div><h2 id={heading}>{title}</h2>{!loading && !error && <p>{count.toLocaleString()} shown</p>}</div>
        {toolbar}
      </div>
      {state ? <div className={`table-state${error ? ' table-error' : ''}`} role={error ? 'alert' : 'status'}>{state}</div> : (
        <div className="table-scroll" tabIndex={0} role="region" aria-labelledby={heading}>
          <table>
            <thead><tr>{columns.map((column) => (
              <th key={column} scope="col">{column === 'Actions' ? <span className="sr-only">Actions</span> : column}</th>
            ))}</tr></thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function ViewButton({ onClick, label }) {
  return (
    <button type="button" className="button button-icon" aria-label={label} title={label}
      onClick={(event) => {
        event.currentTarget.focus();
        onClick();
      }}>
      <ArrowUpRight />
    </button>
  );
}

export function Fields({ items }) {
  return (
    <dl className="facts">
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value == null || value === '' ? 'Unavailable' : value}</dd></div>
      ))}
    </dl>
  );
}

export function Notice({ children }) {
  if (!children) return null;
  return <p className="notice" role="alert"><AlertCircle aria-hidden="true" />{children}</p>;
}

export function Drawer({ title, subtitle, status, onClose, children, actions, busy = false, alert = false }) {
  const dialog = useRef(null);
  const closingTimer = useRef(null);
  const heading = useId();

  useEffect(() => {
    const panel = dialog.current;
    const opener = document.activeElement;
    panel.showModal();
    return () => {
      window.clearTimeout(closingTimer.current);
      closingTimer.current = null;
      panel.close();
      requestAnimationFrame(() => {
        if (document.querySelector('dialog[open]')) return;
        if (opener instanceof HTMLElement && opener.isConnected && !opener.matches(':disabled')) {
          opener.focus();
        } else {
          document.getElementById('page-title')?.focus();
        }
      });
    };
  }, []);

  function dismiss() {
    if (busy || closingTimer.current) return;
    dialog.current.close();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onClose();
    else closingTimer.current = window.setTimeout(onClose, 160);
  }

  return (
    <dialog ref={dialog} className={alert ? 'drawer confirm-dialog' : 'drawer'} aria-labelledby={heading}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="drawer-frame">
        <header className="drawer-header">
          <div>
            {status && <Status value={status} />}
            <h2 id={heading}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="button button-icon" type="button" aria-label="Close details" disabled={busy} onClick={dismiss}><X /></button>
        </header>
        <div className="drawer-body">{children}</div>
        {actions && <footer className="drawer-footer">{actions}</footer>}
      </div>
    </dialog>
  );
}

export function Confirm({ title, message, label, busy, onCancel, onConfirm, error }) {
  return (
    <Drawer title={title} onClose={onCancel} busy={busy} alert actions={<>
      <button className="button button-secondary" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      <button className="button button-danger" type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : label}</button>
    </>}>
      <p>{message}</p><Notice>{error}</Notice>
    </Drawer>
  );
}
