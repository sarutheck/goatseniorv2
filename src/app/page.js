import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SearchForm from '@/components/SearchForm';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { 
  Star, 
  MapPin, 
  Sparkles, 
  Building, 
  Activity, 
  FileText, 
  Wrench, 
  Utensils, 
  ShoppingBag, 
  Laptop, 
  Tv, 
  Calendar 
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const TABS = [
  { id: 'REAL_ESTATE', label: 'Senior Living', listingType: 'REAL_ESTATE', icon: Building },
  { id: 'DIAGNOSTICS', label: 'Medical Diagnostics', listingType: 'HOME_SERVICE', serviceSubcategory: 'Diagnostics', icon: Activity },
  { id: 'ELDER_LAW', label: 'Elder Law & Advisory', listingType: 'HOME_SERVICE', serviceSubcategory: 'Elder Law', icon: FileText },
  { id: 'ACCESSIBILITY', label: 'Accessibility Renovation', listingType: 'HOME_SERVICE', serviceSubcategory: 'Accessibility', icon: Wrench },
  { id: 'MEAL_PLANS', label: 'Meal Plans', listingType: 'HOME_SERVICE', serviceSubcategory: 'Meal Plans', icon: Utensils },
  { id: 'EQUIPMENT_RENTALS', label: 'Equipment Rentals', listingType: 'HOME_SERVICE', serviceSubcategory: 'Equipment Rentals', icon: ShoppingBag },
  { id: 'DIGITAL_LITERACY', label: 'Digital Literacy', listingType: 'HOME_SERVICE', serviceSubcategory: 'Digital Literacy', icon: Laptop },
  { id: 'MEDIA', label: 'Media & Entertainment', listingType: 'MEDIA', isEvent: false, icon: Tv },
  { id: 'EVENTS', label: 'Community Events', listingType: 'MEDIA', isEvent: true, icon: Calendar },
];

export default async function Home({ searchParams }) {
  // Parse query parameters
  const resolvedSearchParams = await searchParams;
  const search = resolvedSearchParams?.search || '';
  const city = resolvedSearchParams?.city || '';
  const type = resolvedSearchParams?.type || '';
  const activeTab = resolvedSearchParams?.tab || 'REAL_ESTATE';

  const tabConfig = TABS.find(t => t.id === activeTab) || TABS[0];

  // Build filters dynamically
  const whereClause = {
    AND: [
      { listingType: { equals: tabConfig.listingType } },
      tabConfig.serviceSubcategory ? { serviceSubcategory: { equals: tabConfig.serviceSubcategory } } : {},
      tabConfig.isEvent === true ? { eventDate: { not: null } } : {},
      tabConfig.isEvent === false ? { eventDate: { equals: null } } : {},
      search ? { title: { contains: search } } : {},
      city ? { city: { equals: city } } : {},
      type ? { transactionType: { equals: type } } : {},
    ],
  };

  // Fetch listings from MariaDB
  const listings = await prisma.listing.findMany({
    where: whereClause,
    include: {
      rooms: true,
      reviews: true,
      serviceItems: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Category Tab styling helpers
  const getTabStyle = (tabId) => {
    const isActive = activeTab === tabId;
    return {
      ...styles.tabButton,
      backgroundColor: isActive ? 'var(--primary)' : 'transparent',
      color: isActive ? '#ffffff' : 'var(--muted)',
      border: isActive ? '1px solid var(--primary)' : '1px solid var(--border)',
    };
  };

  return (
    <div style={styles.page}>
      <Header />

      {/* Hero Banner Section */}
      <section style={styles.hero}>
        <div className="container" style={styles.heroContainer}>
          <h1 style={styles.heroTitle}>GOAT Senior Care Platform</h1>
          <p style={styles.heroSub}>
            Find retirement homes, medical diagnostics, home caretaker aid, equipment rentals, and local events.
          </p>
        </div>
      </section>

      {/* Interactive Search Bar Section */}
      <section className="container">
        <SearchForm />
      </section>

      {/* Vertical Navigation Tabs */}
      <section className="container" style={styles.tabsSection}>
        <div style={styles.tabsWrapper}>
          {TABS.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <Link 
                key={tab.id} 
                href={`/?tab=${tab.id}${city ? `&city=${city}` : ''}`} 
                style={getTabStyle(tab.id)}
              >
                <IconComponent size={16} /> {tab.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Advertisement Leaderboard Banner Slot */}
      <section className="container">
        <div className="ad-banner ad-leaderboard">
          <span>Google Ad Placement Placeholder</span>
        </div>
      </section>

      {/* Listing Content Main Grid */}
      <main className="container" style={styles.main}>
        <div style={styles.contentLayout}>
          
          {/* Main Listings Grid */}
          <div style={styles.listingsSection}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>
                {tabConfig.label} Listings
              </h2>
              <span style={styles.resultsCount}>{listings.length} listings found</span>
            </div>

            {listings.length === 0 ? (
              <div style={styles.noResultsCard}>
                <Building size={48} style={{ color: 'var(--muted)', marginBottom: '1rem' }} />
                <h3>No Listings Found</h3>
                <p>Try switching tabs or broadening your keyword query.</p>
              </div>
            ) : (
              <div style={styles.listingsGrid}>
                {listings.map((listing) => {
                  // Calculate ratings summary
                  const reviewCount = listing.reviews.length;
                  const averageRating = reviewCount > 0
                    ? (listing.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
                    : null;

                  // Find starting price for real estate or service items
                  let startingPrice = null;
                  let priceUnit = '/day';
                  let pricePrefix = 'From: ';

                  if (listing.listingType === 'REAL_ESTATE' && listing.rooms.length > 0) {
                    startingPrice = Math.min(...listing.rooms.map(r => r.basePrice));
                  } else if (listing.listingType === 'HOME_SERVICE' && listing.serviceItems.length > 0) {
                    startingPrice = Math.min(...listing.serviceItems.map(item => item.price));
                    priceUnit = ` ${listing.serviceItems[0].unit || '/session'}`;
                    pricePrefix = 'Starts at: ';
                  }

                  return (
                    <article key={listing.id} className="hover-lift" style={styles.card}>
                      <Link href={`/facility/${listing.id}`} style={{ display: 'block' }}>
                        <div style={styles.imageWrapper}>
                          <img
                            src={listing.mainImageUrl || '/placeholder.jpg'}
                            alt={listing.title}
                            style={styles.cardImage}
                          />
                          {listing.isMapsVerified && (
                            <div style={styles.verifiedBadge}>
                              <Sparkles size={12} /> Verified
                            </div>
                          )}
                          <div style={styles.transactionBadge}>
                            {listing.listingType === 'REAL_ESTATE' && (listing.transactionType === 'Care' ? 'Assisted Care' : listing.transactionType)}
                            {listing.listingType === 'HOME_SERVICE' && (listing.serviceSubcategory || 'Home Service')}
                            {listing.listingType === 'MEDIA' && (listing.serviceSubcategory || 'Entertainment')}
                          </div>
                        </div>

                        <div style={styles.cardContent}>
                          <div style={styles.cardHeaderRow}>
                            <h3 style={styles.cardTitle}>{listing.title}</h3>
                            {averageRating && (
                              <div style={styles.cardRating}>
                                <Star size={14} fill="var(--rating-star)" color="var(--rating-star)" />
                                <span style={styles.ratingScore}>{averageRating}</span>
                              </div>
                            )}
                          </div>

                          <div style={styles.cardAddress}>
                            <MapPin size={14} />
                            <span>{listing.address || 'Online Service'}</span>
                          </div>

                          <p style={styles.cardDesc}>{listing.description.substring(0, 120)}...</p>

                          <div style={styles.cardFooter}>
                            {listing.listingType === 'MEDIA' ? (
                              <span style={styles.priceLabel}>
                                {listing.eventDate 
                                  ? `Event Date: ${new Date(listing.eventDate).toLocaleDateString()}` 
                                  : 'Free Educational Content'}
                              </span>
                            ) : startingPrice ? (
                              <div>
                                <span style={styles.priceLabel}>{pricePrefix}</span>
                                <span style={styles.priceAmount}>₹{startingPrice}</span>
                                <span style={styles.priceUnit}>{priceUnit}</span>
                              </div>
                            ) : (
                              <span style={styles.priceLabel}>Price on Enquiry</span>
                            )}
                            <span style={styles.viewLink}>
                              {listing.listingType === 'MEDIA' ? 'View Content \u2192' : 'View Details \u2192'}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar Area (Contains sidebar advertisement block) */}
          <aside style={styles.sidebar}>
            <div style={styles.stickySidebar}>
              <h3 style={styles.sidebarTitle}>Sponsored Ads</h3>
              <div className="ad-banner ad-sidebar">
                <span>Google Ad Placeholder</span>
              </div>
              <div className="ad-banner ad-sidebar" style={{ height: '300px' }}>
                <span>Premium Featured Placement</span>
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
  },
  tabsSection: {
    paddingTop: '2rem',
    paddingBottom: '0.5rem',
  },
  tabsWrapper: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '1rem',
  },
  tabButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.875rem',
    fontWeight: '600',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
  },
  hero: {
    background: 'linear-gradient(135deg, HSL(220, 15%, 15%), HSL(220, 15%, 8%))',
    color: '#ffffff',
    paddingTop: '2rem',
    paddingBottom: '3.5rem',
    textAlign: 'center',
  },
  heroContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  heroTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: '-0.02em',
  },
  heroSub: {
    fontSize: '0.9375rem',
    color: 'var(--muted)',
    opacity: 0.9,
    maxWidth: '600px',
    margin: '0 auto',
  },
  main: {
    paddingBottom: '5rem',
  },
  contentLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2.5rem',
  },
  listingsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.75rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
  },
  resultsCount: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
  },
  noResultsCard: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: 'var(--muted)',
  },
  listingsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2rem',
  },
  card: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-sm)',
  },
  imageWrapper: {
    position: 'relative',
    height: '200px',
    backgroundColor: 'var(--muted-background)',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  verifiedBadge: {
    position: 'absolute',
    top: '1rem',
    left: '1rem',
    backgroundColor: 'var(--info)',
    color: '#ffffff',
    fontSize: '0.75rem',
    fontWeight: '600',
    padding: '0.375rem 0.75rem',
    borderRadius: 'var(--radius-full)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    boxShadow: 'var(--shadow-md)',
  },
  transactionBadge: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: '#ffffff',
    fontSize: '0.75rem',
    fontWeight: '600',
    padding: '0.375rem 0.75rem',
    borderRadius: 'var(--radius-full)',
    backdropFilter: 'blur(4px)',
  },
  cardContent: {
    padding: '1.5rem',
  },
  cardHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
    marginBottom: '0.5rem',
  },
  cardTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
  },
  cardRating: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: 'var(--primary-light)',
    padding: '0.25rem 0.5rem',
    borderRadius: 'var(--radius-sm)',
  },
  ratingScore: {
    fontSize: '0.8125rem',
    fontWeight: '600',
    color: 'var(--primary)',
  },
  cardAddress: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    fontSize: '0.8125rem',
    color: 'var(--muted)',
    marginBottom: '1rem',
  },
  cardDesc: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
    lineHeight: '1.5',
    marginBottom: '1.5rem',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid var(--border)',
    paddingTop: '1rem',
  },
  priceLabel: {
    fontSize: '0.8125rem',
    color: 'var(--muted)',
  },
  priceAmount: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: 'var(--primary)',
  },
  priceUnit: {
    fontSize: '0.8125rem',
    color: 'var(--muted)',
  },
  viewLink: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: 'var(--primary)',
  },
  sidebar: {
    display: 'none',
  },
  stickySidebar: {
    position: 'sticky',
    top: '6rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sidebarTitle: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.5rem',
  },
};

// Expose responsive layout for grid columns and sidebars on mount
if (typeof window !== 'undefined') {
  const adjustGridCols = () => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const isLarge = window.matchMedia('(min-width: 1024px)').matches;
    
    const layout = document.querySelector('main > div');
    const grid = document.querySelector('main article')?.parentNode;
    const sidebar = document.querySelector('aside');
    
    if (layout) {
      layout.style.gridTemplateColumns = isLarge ? '3fr 1fr' : '1fr';
    }
    if (grid) {
      grid.style.gridTemplateColumns = isDesktop ? '1fr 1fr' : '1fr';
    }
    if (sidebar) {
      sidebar.style.display = isLarge ? 'block' : 'none';
    }
  };
  window.addEventListener('resize', adjustGridCols);
  setTimeout(adjustGridCols, 100);
}
