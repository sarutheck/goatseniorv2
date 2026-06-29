'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect, useState } from 'react';
import { Plus, Eye, Home as HomeIcon, MapPin, Phone, Mail, FileText, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function PartnerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states for creating a new listing
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Gurugram');
  const [state, setState] = useState('Haryana');
  const [zipCode, setZipCode] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [transactionType, setTransactionType] = useState('Care');
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Authenticate user
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchListings();
    }
  }, [status, router]);

  const fetchListings = async () => {
    try {
      const res = await fetch('/api/partner/listings');
      const data = await res.json();
      if (res.ok) {
        setListings(data);
      }
    } catch (err) {
      console.error('Failed to load listings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      const res = await fetch('/api/partner/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          address,
          city,
          state,
          zipCode,
          contactPhone,
          contactEmail,
          transactionType,
          mainImageUrl
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSubmitSuccess(true);
        // Clear fields
        setTitle('');
        setDescription('');
        setAddress('');
        setZipCode('');
        setContactPhone('');
        setContactEmail('');
        setMainImageUrl('');
        setIsCreating(false);
        // Refresh listings list
        fetchListings();
      } else {
        setSubmitError(data.error || 'Failed to create listing');
      }
    } catch (err) {
      setSubmitError('Failed to submit listing. Please try again.');
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div style={styles.loadingContainer}>
        <div>Loading your partner account...</div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Header />

      <main className="container" style={styles.main}>
        <div style={styles.dashboardHeader}>
          <div>
            <h1 style={styles.pageTitle}>Partner Dashboard</h1>
            <p style={styles.pageSub}>
              Welcome back! Manage your senior care listings, track availabilities, and add properties.
            </p>
          </div>
          {!isCreating && (
            <button onClick={() => setIsCreating(true)} className="btn btn-primary">
              <Plus size={16} /> New Listing
            </button>
          )}
        </div>

        <div style={styles.layoutGrid}>
          
          {/* Main Listings Management Section */}
          <div style={styles.listingsSection}>
            {isCreating ? (
              <div style={styles.card} className="fade-in">
                <div style={styles.cardHeaderRow}>
                  <h2 style={styles.sectionTitle}>Add New Senior Living Space</h2>
                  <button onClick={() => setIsCreating(false)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem' }}>
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleCreateListing} style={styles.form}>
                  {submitError && <div style={styles.errorBanner}>{submitError}</div>}
                  
                  <div className="form-group">
                    <label className="form-label">Community / Facility Name *</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="form-input" placeholder="e.g. Primus Senior Living" />
                  </div>

                  <div className="form-group">
                    <label className="form-label">About the Community *</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} required className="form-input" rows="4" placeholder="Detail the medical care, facilities, security, rooms, etc." style={{ fontFamily: 'inherit' }}></textarea>
                  </div>

                  <div style={styles.formRow}>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Category *</label>
                      <select value={transactionType} onChange={(e) => setTransactionType(e.target.value)} className="form-input">
                        <option value="Care">Assisted Care</option>
                        <option value="Buy">Buy Option</option>
                        <option value="Rent">Rent Option</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Main Image URL</label>
                      <input type="text" value={mainImageUrl} onChange={(e) => setMainImageUrl(e.target.value)} className="form-input" placeholder="https://example.com/image.jpg" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Full Address *</label>
                    <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required className="form-input" placeholder="Street name, Sector, Landmark" />
                  </div>

                  <div style={styles.formRow}>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">City *</label>
                      <input type="text" value={city} onChange={(e) => setCity(e.target.value)} required className="form-input" />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">State *</label>
                      <input type="text" value={state} onChange={(e) => setState(e.target.value)} required className="form-input" />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Zip Code *</label>
                      <input type="text" value={zipCode} onChange={(e) => setZipCode(e.target.value)} required className="form-input" placeholder="122003" />
                    </div>
                  </div>

                  <div style={styles.formRow}>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Contact Phone</label>
                      <input type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="form-input" placeholder="+91 99999 99999" />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Contact Email</label>
                      <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="form-input" placeholder="info@community.com" />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                    Publish Listing
                  </button>
                </form>
              </div>
            ) : (
              <div style={styles.listingsContainer}>
                <h2 style={styles.sectionTitle}>Your Senior Living Listings</h2>

                {listings.length === 0 ? (
                  <div style={styles.emptyCard}>
                    <HomeIcon size={48} style={{ color: 'var(--muted)', marginBottom: '1rem' }} />
                    <h3>No Listings Published</h3>
                    <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                      Publish your first facility listing to make it visible on the web portal.
                    </p>
                    <button onClick={() => setIsCreating(true)} className="btn btn-primary">
                      <Plus size={16} /> Create a Listing
                    </button>
                  </div>
                ) : (
                  <div style={styles.grid}>
                    {listings.map((listing) => (
                      <div key={listing.id} style={styles.itemCard} className="fade-in">
                        <div style={styles.itemImageWrapper}>
                          <img src={listing.mainImageUrl || '/placeholder.jpg'} alt={listing.title} style={styles.itemImage} />
                        </div>
                        <div style={styles.itemDetails}>
                          <div style={styles.itemHeader}>
                            <h3 style={styles.itemTitle}>{listing.title}</h3>
                            <span className="badge badge-primary">{listing.transactionType}</span>
                          </div>
                          
                          <div style={styles.metaRow}>
                            <MapPin size={14} />
                            <span>{listing.address}</span>
                          </div>

                          <div style={styles.metaRow}>
                            <FileText size={14} />
                            <span>{listing.rooms?.length || 0} unit types configured</span>
                          </div>

                          <div style={styles.itemActions}>
                            <Link href={`/facility/${listing.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8125rem' }}>
                              <Eye size={14} /> View Page
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Account details */}
          <aside style={styles.sidebar}>
            <div style={styles.card}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                Account Settings
              </h3>
              <div style={styles.accountDetails}>
                <div style={styles.profileRow}>
                  {session.user.image && <img src={session.user.image} alt={session.user.name} style={styles.avatar} />}
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '0.9375rem' }}>{session.user.name}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{session.user.email}</div>
                  </div>
                </div>
                <div style={styles.accountMeta}>
                  <div style={styles.metaItem}>
                    <span style={{ fontWeight: '500' }}>Account Type:</span>
                    <span className="badge badge-success">{session.user.isAdmin ? 'Site Administrator' : 'Business Partner'}</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

        </div>
      </main>

      <Footer />
    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: 'var(--background)',
  },
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    fontSize: '1rem',
    color: 'var(--muted)',
    backgroundColor: 'var(--background)',
  },
  main: {
    paddingTop: '2.5rem',
    paddingBottom: '5rem',
  },
  dashboardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    marginBottom: '2.5rem',
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    letterSpacing: '-0.025em',
  },
  pageSub: {
    fontSize: '0.9375rem',
    color: 'var(--muted)',
  },
  layoutGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2.5rem',
  },
  listingsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    marginBottom: '1rem',
  },
  card: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    boxShadow: 'var(--shadow-sm)',
  },
  cardHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.75rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  formRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  errorBanner: {
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary)',
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
  listingsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  emptyCard: {
    backgroundColor: 'var(--card)',
    border: '1px dashed var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '4rem 2rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1.5rem',
  },
  itemCard: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  itemImageWrapper: {
    width: '100%',
    height: '160px',
    backgroundColor: 'var(--muted-background)',
  },
  itemImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  itemDetails: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    flex: 1,
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '0.75rem',
  },
  itemTitle: {
    fontSize: '1.125rem',
    fontWeight: '600',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    fontSize: '0.8125rem',
    color: 'var(--muted)',
  },
  itemActions: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.5rem',
  },
  sidebar: {
    display: 'none',
  },
  accountDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  profileRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: 'var(--radius-full)',
  },
  accountMeta: {
    borderTop: '1px solid var(--border)',
    paddingTop: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  metaItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.875rem',
  },
};

// Expose dashboard grid layouts on mount
if (typeof window !== 'undefined') {
  const adjustDashboardLayout = () => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const isLarge = window.matchMedia('(min-width: 1024px)').matches;

    const layout = document.querySelector('main > div:nth-child(2)');
    const grid = document.querySelector('main article')?.parentNode || document.querySelector('main h2')?.nextSibling;
    const sidebar = document.querySelector('aside');
    const formRow1 = document.querySelector('form > div:nth-child(3)');
    const formRow2 = document.querySelector('form > div:nth-child(5)');
    const formRow3 = document.querySelector('form > div:nth-child(6)');

    if (layout) {
      layout.style.gridTemplateColumns = isLarge ? '3fr 1fr' : '1fr';
    }
    if (grid && grid.classList && !grid.classList.contains('emptyCard')) {
      grid.style.gridTemplateColumns = isDesktop ? '1fr 1fr' : '1fr';
    }
    if (sidebar) {
      sidebar.style.display = isLarge ? 'block' : 'none';
    }
    [formRow1, formRow2, formRow3].forEach(row => {
      if (row) row.style.flexDirection = isDesktop ? 'row' : 'column';
    });
  };
  window.addEventListener('resize', adjustDashboardLayout);
  setTimeout(adjustDashboardLayout, 100);
}
