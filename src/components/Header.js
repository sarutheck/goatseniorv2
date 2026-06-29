'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { LogOut, User, Shield, Menu, X, PlusCircle } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header style={styles.header}>
      <div className="container" style={styles.container}>
        {/* Logo */}
        <Link href="/" style={styles.logo}>
          <span style={styles.logoText}>GOAT</span>
          <span style={styles.logoSubtext}>Senior</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="header-desktop-nav" style={styles.desktopNav}>
          <Link href="/" style={styles.navLink}>Find Homes</Link>
          <Link href="/learn" style={styles.navLink}>Learn</Link>
          
          {session ? (
            <>
              {session.user.isAdmin && (
                <Link href="/admin" style={styles.adminLink}>
                  <Shield size={16} /> Admin Panel
                </Link>
              )}
              <Link href="/partner" style={styles.navLink}>
                <User size={16} /> Partner Dashboard
              </Link>
              <div style={styles.userInfo}>
                <span style={styles.userEmail}>{session.user.email}</span>
                <button onClick={() => signOut({ callbackUrl: '/' })} style={styles.btnSignout} title="Sign Out">
                  <LogOut size={16} />
                </button>
              </div>
            </>
          ) : (
            <Link href="/login" className="btn btn-primary" style={styles.loginBtn}>Partner Login</Link>
          )}
        </nav>

        {/* Mobile menu trigger */}
        <button className="header-mobile-trigger" style={styles.mobileTrigger} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div style={styles.mobileDrawer} className="fade-in">
          <Link href="/" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>Find Homes</Link>
          <Link href="/learn" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>Learn</Link>
          {session ? (
            <>
              <Link href="/partner" style={styles.mobileNavLink} onClick={() => setMobileMenuOpen(false)}>Partner Dashboard</Link>
              {session.user.isAdmin && (
                <Link href="/admin" style={styles.mobileAdminLink} onClick={() => setMobileMenuOpen(false)}>Admin Panel</Link>
              )}
              <div style={styles.mobileUserInfo}>
                <span style={styles.mobileUserEmail}>{session.user.email}</span>
                <button onClick={() => signOut({ callbackUrl: '/' })} style={styles.mobileSignoutBtn}>
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            </>
          ) : (
            <Link href="/login" style={styles.mobileLoginBtn} onClick={() => setMobileMenuOpen(false)}>Partner Login</Link>
          )}
        </div>
      )}
    </header>
  );
}

const styles = {
  header: {
    backgroundColor: 'var(--card)',
    borderBottom: '1px solid var(--border)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    backdropFilter: 'var(--glass-blur)',
    backgroundColor: 'var(--glass-background)',
  },
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '4.5rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.125rem',
    fontSize: '1.5rem',
    fontWeight: '700',
  },
  logoText: {
    color: 'var(--foreground)',
  },
  logoSubtext: {
    color: 'var(--primary)',
  },
  desktopNav: {
    alignItems: 'center',
    gap: '1.5rem',
  },
  navLink: {
    fontSize: '0.9375rem',
    fontWeight: '500',
    color: 'var(--foreground)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.375rem',
  },
  adminLink: {
    fontSize: '0.9375rem',
    fontWeight: '600',
    color: 'var(--primary)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.375rem',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    paddingLeft: '0.75rem',
    borderLeft: '1px solid var(--border)',
  },
  userEmail: {
    fontSize: '0.8125rem',
    color: 'var(--muted)',
  },
  btnSignout: {
    background: 'none',
    border: 'none',
    color: 'var(--muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.25rem',
    borderRadius: 'var(--radius-sm)',
    transition: 'var(--transition-fast)',
  },
  loginBtn: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
  },
  mobileTrigger: {
    background: 'none',
    border: 'none',
    color: 'var(--foreground)',
    cursor: 'pointer',
  },
  mobileDrawer: {
    position: 'absolute',
    top: '4.5rem',
    left: 0,
    right: 0,
    backgroundColor: 'var(--card)',
    borderBottom: '1px solid var(--border)',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxShadow: 'var(--shadow-lg)',
  },
  mobileNavLink: {
    fontSize: '1rem',
    fontWeight: '500',
    padding: '0.5rem 0',
  },
  mobileAdminLink: {
    fontSize: '1rem',
    fontWeight: '600',
    color: 'var(--primary)',
    padding: '0.5rem 0',
  },
  mobileLoginBtn: {
    display: 'block',
    textAlign: 'center',
    backgroundColor: 'var(--primary)',
    color: '#ffffff',
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '500',
  },
  mobileUserInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--border)',
  },
  mobileUserEmail: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
  },
  mobileSignoutBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    width: '100%',
    padding: '0.625rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--muted-background)',
    color: 'var(--foreground)',
    fontSize: '0.875rem',
    cursor: 'pointer',
  },
};

