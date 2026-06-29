'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';

export default function SearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    // Maintain tab param if existing
    const currentTab = searchParams.get('tab');
    if (currentTab) params.set('tab', currentTab);
    
    if (search) params.set('search', search);
    if (city) params.set('city', city);
    router.push(`/?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.formGrid}>
        {/* Line 1: Keyword Search */}
        <div className="form-group" style={{ margin: 0 }}>
          <label style={styles.fieldLabel}>Search Keywords</label>
          <div style={styles.inputWrapper}>
            <Search size={18} style={styles.icon} />
            <input
              type="text"
              placeholder="Search provider, name, or service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={styles.inputWithIcon}
            />
          </div>
        </div>

        {/* Line 2: City Filter */}
        <div className="form-group" style={{ margin: 0 }}>
          <label style={styles.fieldLabel}>Location City</label>
          <div style={styles.inputWrapper}>
            <MapPin size={18} style={styles.icon} />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="form-input"
              style={styles.selectWithIcon}
            >
              <option value="">All Cities</option>
              <option value="Chennai">Chennai</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Pune">Pune</option>
              <option value="Gurugram">Gurugram</option>
              <option value="Delhi">Delhi</option>
              <option value="Noida">Noida</option>
            </select>
          </div>
        </div>

        {/* Line 3: Search Button */}
        <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
          Perform Search
        </button>
      </div>
    </form>
  );
}

const styles = {
  form: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    boxShadow: 'var(--shadow-lg)',
    width: '100%',
    maxWidth: '550px',
    margin: '-2rem auto 2rem auto',
    position: 'relative',
    zIndex: 10,
  },
  formGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  fieldLabel: {
    fontSize: '0.8125rem',
    fontWeight: '600',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.375rem',
    display: 'block',
  },
  inputWrapper: {
    position: 'relative',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
  },
  icon: {
    position: 'absolute',
    left: '0.875rem',
    color: 'var(--muted)',
    pointerEvents: 'none',
  },
  inputWithIcon: {
    paddingLeft: '2.5rem',
    height: '2.75rem',
  },
  selectWithIcon: {
    paddingLeft: '2.5rem',
    height: '2.75rem',
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23454545' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 0.875rem center',
    backgroundSize: '1rem',
  },
  submitBtn: {
    width: '100%',
    height: '2.75rem',
    fontSize: '0.9375rem',
    fontWeight: '600',
    marginTop: '0.5rem',
  },
};

