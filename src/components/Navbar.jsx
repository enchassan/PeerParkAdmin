import { Search } from 'lucide-react';

export default function PageHeader({ title, description, actions, search }) {
  return (
    <header className="page-header">
      <div>
        <h1 id="page-title" tabIndex={-1}>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {(search || actions) && (
        <div className="header-actions">
          {search && (
            <form className="search-control" role="search" onSubmit={(event) => {
              event.preventDefault();
              search.onSubmit?.();
            }}>
              <input type="search" aria-label={search.label} placeholder={search.placeholder}
                value={search.value} onChange={(event) => search.onChange(event.target.value)} />
              <button type="submit" className="search-button" aria-label="Search bookings"><Search /></button>
            </form>
          )}
          {actions}
        </div>
      )}
    </header>
  );
}
