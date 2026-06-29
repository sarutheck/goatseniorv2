'use client';

import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect } from 'react';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // If already logged in, redirect to partner dashboard
  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/partner');
    }
  }, [status, router]);

  return (
    <div style={styles.page}>
      <Header />

      <main style={styles.main}>
        <div style={styles.loginCard} className="fade-in">
          <div style={styles.cardHeader}>
            <h1 style={styles.cardTitle}>Partner Login</h1>
            <p style={styles.cardSub}>
              Manage your senior living listings, room availabilities, and promote special offers.
            </p>
          </div>

          <div style={styles.divider}></div>

          {status === 'loading' ? (
            <div style={styles.loading}>Checking session status...</div>
          ) : (
            <div style={styles.actionArea}>
              <button onClick={() => signIn('google', { callbackUrl: '/partner' })} className="btn btn-primary" style={styles.googleBtn}>
                <LogIn size={18} />
                Sign in with Google
              </button>
              <p style={styles.note}>
                Access is limited to verified senior living listing providers and site administrators.
              </p>
            </div>
          )}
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
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem 1.5rem',
  },
  loginCard: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '450px',
    boxShadow: 'var(--shadow-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  cardHeader: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  cardTitle: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: 'var(--foreground)',
  },
  cardSub: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
    lineHeight: '1.5',
  },
  divider: {
    height: '1px',
    backgroundColor: 'var(--border)',
  },
  actionArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  googleBtn: {
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.9375rem',
  },
  note: {
    fontSize: '0.75rem',
    color: 'var(--muted)',
    textAlign: 'center',
    lineHeight: '1.4',
    opacity: 0.8,
  },
  loading: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
    textAlign: 'center',
    padding: '1rem 0',
  },
};
