import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={styles.footer}>
      <div className="container" style={styles.container}>
        <div style={styles.topSection}>
          <div style={styles.brand}>
            <Link href="/" style={styles.logo}>
              <span>GOAT</span><span style={{ color: 'var(--primary)' }}>Senior</span>
            </Link>
            <p style={styles.tagline}>
              Listing premium, verified commercial old age homes, assisted living care facilities, and senior living communities.
            </p>
          </div>
          
          <div style={styles.linksGroup}>
            <h4 style={styles.linksTitle}>Platform</h4>
            <Link href="/" style={styles.link}>Find Homes</Link>
            <Link href="/login" style={styles.link}>Partner Login</Link>
            <Link href="/admin" style={styles.link}>Admin Panel</Link>
          </div>

          <div style={styles.linksGroup}>
            <h4 style={styles.linksTitle}>Legal</h4>
            <Link href="/privacy" style={styles.link}>Privacy Policy</Link>
            <Link href="/terms" style={styles.link}>Terms & Conditions</Link>
            <Link href="/contact" style={styles.link}>Support Contact</Link>
          </div>
        </div>

        <div style={styles.divider}></div>

        <div style={styles.bottomSection}>
          <p style={styles.copyright}>
            &copy; {currentYear} GOAT Senior Living Listing. All rights reserved.
          </p>
          <p style={styles.disclaimer}>
            Verified locations are subject to community availability and booking checks.
          </p>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    backgroundColor: 'var(--card)',
    borderTop: '1px solid var(--border)',
    paddingTop: '3.5rem',
    paddingBottom: '2rem',
    marginTop: 'auto',
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  topSection: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2.5rem',
  },
  brand: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    maxWidth: '400px',
  },
  logo: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: 'var(--foreground)',
  },
  tagline: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
    lineHeight: '1.5',
  },
  linksGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  linksTitle: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: 'var(--foreground)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.25rem',
  },
  link: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
  },
  divider: {
    height: '1px',
    backgroundColor: 'var(--border)',
  },
  bottomSection: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '1rem',
    alignItems: 'center',
  },
  copyright: {
    fontSize: '0.8125rem',
    color: 'var(--muted)',
  },
  disclaimer: {
    fontSize: '0.75rem',
    color: 'var(--muted)',
    opacity: 0.8,
    textAlign: 'center',
  },
};

// Insert dynamic CSS Grid for footer responsive layout on mount
if (typeof window !== 'undefined') {
  const adjustGrid = () => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const top = document.querySelector('footer div > div');
    const bottom = document.querySelector('footer div > div:last-child');
    if (top && bottom) {
      top.style.gridTemplateColumns = isDesktop ? '2fr 1fr 1fr' : '1fr';
      bottom.style.flexDirection = isDesktop ? 'row' : 'column';
      bottom.style.textAlign = isDesktop ? 'left' : 'center';
    }
  };
  window.addEventListener('resize', adjustGrid);
  setTimeout(adjustGrid, 100);
}
