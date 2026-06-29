'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect, useState, useRef } from 'react';
import { Shield, Play, Terminal, History, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Scraper execution states
  const [isTriggering, setIsTriggering] = useState(false);
  const [activeRunId, setActiveRunId] = useState(null);
  const [activeRun, setActiveRun] = useState(null);
  const [targetUrl, setTargetUrl] = useState('');
  const [localPath, setLocalPath] = useState('C:\\Users\\Saravanan\\.gemini\\antigravity-ide\\brain\\06d93553-c662-443a-87b7-f603d4d9032b\\.system_generated\\steps\\70\content.md');
  const [isLocalMode, setIsLocalMode] = useState(true);
  
  const terminalEndRef = useRef(null);

  // Auth Guard: Only Admins can access
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      if (!session.user.isAdmin) {
        // If not admin, redirect to partner dashboard
        router.push('/partner');
      } else {
        fetchRuns();
      }
    }
  }, [status, session, router]);

  // Poll status if there is an active running scraper
  useEffect(() => {
    let interval = null;
    if (activeRunId) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/scraper/status?id=${activeRunId}`);
          const data = await res.json();
          if (res.ok) {
            setActiveRun(data);
            if (data.status === 'COMPLETED' || data.status === 'FAILED') {
              setActiveRunId(null);
              fetchRuns(); // Refresh runs list
            }
          }
        } catch (err) {
          console.error('Failed to poll scraper status:', err);
        }
      }, 2000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeRunId]);

  // Scroll to bottom of logs on update
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeRun?.logOutput]);

  const fetchRuns = async () => {
    try {
      const res = await fetch('/api/scraper/status');
      const data = await res.json();
      if (res.ok) {
        setRuns(data);
      }
    } catch (err) {
      console.error('Failed to load runs history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerScraper = async (e) => {
    e.preventDefault();
    setIsTriggering(true);
    setActiveRun(null);
    
    try {
      const body = isLocalMode 
        ? { localPath } 
        : { url: targetUrl || undefined };

      const res = await fetch('/api/scraper/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActiveRunId(data.runId);
        // Set initial run preview
        setActiveRun({
          status: 'RUNNING',
          logOutput: 'Initializing crawler process...\n'
        });
      } else {
        alert(data.error || 'Failed to trigger scraper');
      }
    } catch (err) {
      alert('Failed to execute scraper trigger API');
    } finally {
      setIsTriggering(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div style={styles.loadingContainer}>
        <div>Authenticating Admin privileges...</div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Header />

      <main className="container" style={styles.main}>
        <div style={styles.dashboardHeader}>
          <div>
            <h1 style={styles.pageTitle}>
              <Shield size={28} style={{ color: 'var(--primary)', inlineSize: 'auto' }} />
              Admin Control Panel
            </h1>
            <p style={styles.pageSub}>
              Trigger the senior living directory scraper manually and monitor parsing logs in real-time.
            </p>
          </div>
        </div>

        <div style={styles.layoutGrid}>
          {/* Scraper Trigger Card */}
          <div style={styles.sectionCol}>
            <div style={styles.card}>
              <h2 style={styles.sectionTitle}>Manual Crawler Control</h2>
              
              <form onSubmit={handleTriggerScraper} style={styles.form}>
                <div style={styles.modeToggle}>
                  <label style={styles.radioLabel}>
                    <input
                      type="radio"
                      checked={isLocalMode}
                      onChange={() => setIsLocalMode(true)}
                    />
                    Test Local Backup File (Safe Seeding)
                  </label>
                  <label style={styles.radioLabel}>
                    <input
                      type="radio"
                      checked={!isLocalMode}
                      onChange={() => setIsLocalMode(false)}
                    />
                    Scrape Live Site URL (Production)
                  </label>
                </div>

                {isLocalMode ? (
                  <div className="form-group">
                    <label className="form-label">Local Content File Path</label>
                    <input
                      type="text"
                      value={localPath}
                      onChange={(e) => setLocalPath(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                ) : (
                  <div className="form-group">
                    <label className="form-label">Live Directory URL to Crawl</label>
                    <input
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      className="form-input"
                      placeholder="e.g. https://www.goatsenior.com/facility/antara-senior-care/"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isTriggering || !!activeRunId}
                  className="btn btn-primary"
                  style={styles.triggerBtn}
                >
                  {isTriggering || activeRunId ? (
                    <>
                      <RefreshCw size={16} className="spin" style={styles.spinIcon} />
                      Scraper Running...
                    </>
                  ) : (
                    <>
                      <Play size={16} />
                      Start Scraper Run
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Terminal Logs Output */}
            {activeRun && (
              <div style={styles.terminalCard}>
                <div style={styles.terminalHeader}>
                  <div style={styles.terminalTitleRow}>
                    <Terminal size={16} />
                    <span>Real-time Scraper Log Output</span>
                  </div>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: activeRun.status === 'RUNNING' ? 'var(--primary-light)' : activeRun.status === 'COMPLETED' ? 'HSL(142, 70%, 95%)' : 'HSL(0, 80%, 95%)',
                    color: activeRun.status === 'RUNNING' ? 'var(--primary)' : activeRun.status === 'COMPLETED' ? 'var(--success)' : 'var(--primary)'
                  }}>
                    {activeRun.status}
                  </span>
                </div>
                <div style={styles.terminalBody}>
                  <pre style={styles.pre}>{activeRun.logOutput}</pre>
                  <div ref={terminalEndRef} />
                </div>
              </div>
            )}
          </div>

          {/* Scraper Runs History */}
          <div style={styles.sidebarCol}>
            <div style={styles.card}>
              <h2 style={styles.sidebarTitle}>
                <History size={16} /> Run History
              </h2>
              
              <div style={styles.historyList}>
                {runs.length === 0 ? (
                  <div style={styles.emptyHistory}>No crawler logs found in database.</div>
                ) : (
                  runs.map((run) => (
                    <div key={run.id} style={styles.historyItem}>
                      <div style={styles.historyItemHead}>
                        <span style={styles.historyDate}>{new Date(run.startedAt).toLocaleString()}</span>
                        <span style={{
                          ...styles.historyBadge,
                          color: run.status === 'COMPLETED' ? 'var(--success)' : run.status === 'FAILED' ? 'var(--primary)' : 'var(--muted)'
                        }}>
                          {run.status === 'COMPLETED' ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                          {run.status}
                        </span>
                      </div>
                      <div style={styles.historyMeta}>
                        <div>Items Scraped: {run.recordsScraped}</div>
                        <div style={styles.adminUser}>By: {run.partner?.email || 'Admin'}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Inline styles for spinner animation */}
      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1.2s linear infinite;
        }
      `}</style>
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
    marginBottom: '2.5rem',
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    letterSpacing: '-0.025em',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  pageSub: {
    fontSize: '0.9375rem',
    color: 'var(--muted)',
    marginTop: '0.25rem',
  },
  layoutGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2.5rem',
  },
  sectionCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  card: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    boxShadow: 'var(--shadow-sm)',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    marginBottom: '1.5rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.5rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  modeToggle: {
    display: 'flex',
    gap: '1.5rem',
    flexWrap: 'wrap',
    marginBottom: '0.25rem',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  triggerBtn: {
    padding: '0.75rem',
    width: '100%',
    maxWidth: '220px',
  },
  spinIcon: {
    marginRight: '0.25rem',
  },
  terminalCard: {
    backgroundColor: '#1e1e1e',
    color: '#00ff00',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid #333333',
  },
  terminalHeader: {
    backgroundColor: '#2d2d2d',
    padding: '0.75rem 1.25rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #1a1a1a',
  },
  terminalTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#cccccc',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
  statusBadge: {
    fontSize: '0.75rem',
    fontWeight: '600',
    padding: '0.25rem 0.625rem',
    borderRadius: 'var(--radius-full)',
  },
  terminalBody: {
    padding: '1.25rem',
    height: '350px',
    overflowY: 'auto',
    fontFamily: 'Courier New, Courier, monospace',
    fontSize: '0.8125rem',
    lineHeight: '1.5',
  },
  pre: {
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
  sidebarCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  sidebarTitle: {
    fontSize: '1.125rem',
    fontWeight: '600',
    marginBottom: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  emptyHistory: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
    textAlign: 'center',
    padding: '1rem 0',
  },
  historyItem: {
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
  },
  historyItemHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {
    fontSize: '0.8125rem',
    fontWeight: '600',
  },
  historyBadge: {
    fontSize: '0.75rem',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  historyMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: 'var(--muted)',
  },
  adminUser: {
    maxWidth: '120px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
};

// Expose responsive grid layouts on mount
if (typeof window !== 'undefined') {
  const adjustAdminLayout = () => {
    const isLarge = window.matchMedia('(min-width: 1024px)').matches;
    const layout = document.querySelector('main > div:nth-child(2)');
    if (layout) {
      layout.style.gridTemplateColumns = isLarge ? '2fr 1fr' : '1fr';
    }
  };
  window.addEventListener('resize', adjustAdminLayout);
  setTimeout(adjustAdminLayout, 100);
}
