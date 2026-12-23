import '@/styles/admin.css';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '@/components/shared/Portrait';
import {
  SignOut, ArrowUpRight, ArrowRight, Tray, CalendarBlank, Stack, Files,
  Eye, EyeSlash, SquaresFour, ArrowLeft, CaretRight, ArrowClockwise,
} from '@phosphor-icons/react';
import { api, useSite } from '@/lib/business';
import { Inbox, type RequestEntry } from '@/components/admin/Inbox';
import { PageEditor } from '@/components/admin/PageEditor';
import { PageLibrary } from '@/components/admin/PageLibrary';
import { library, pageKeys, type LibraryKey } from '@/components/admin/library';

const icons = {
  Overview: SquaresFour,
  Inquiries: Tray,
  Bookings: CalendarBlank,
  Pages: Files,
  Services: Stack,
};
type Tab = keyof typeof icons;
const tabs = Object.keys(icons) as Tab[];

export function Admin() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<RequestEntry[] | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('Overview');
  const [page, setPage] = useState<LibraryKey | null>(null);
  const { site } = useSite();
  function navigate(next: Tab, key: LibraryKey | null = null) {
    setTab(next);
    setPage(key);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    let current = true;
    api<RequestEntry[]>('requests')
      .then((data) => {
        if (current) setEntries(data);
      })
      .catch(() => {})
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, []);
  async function refresh() {
    try {
      setEntries(await api<RequestEntry[]>('requests'));
      setError('');
    } catch (error) {
      setEntries(null);
      setError((error as Error).message);
    }
  }
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get('password');
    try {
      await api('login', 'POST', { password });
      await refresh();
    } catch (error) {
      setError((error as Error).message);
    }
  }
  async function logout() {
    try {
      await api('logout', 'POST', {});
      setEntries(null);
      setError('');
    } catch (error) {
      setError((error as Error).message);
    }
  }
  const inquiries = entries?.filter((item) => !item.slot) ?? [];
  const bookings = entries?.filter((item) => item.slot) ?? [];
  const counts = {
    Inquiries: inquiries.length,
    Bookings: bookings.length,
    Pages: pageKeys.length,
    Services: site.services.length,
  };

  const viewSite = <Link className="view-site" to="/" target="_blank" rel="noreferrer">View site <ArrowUpRight /></Link>;
  if (loading) return <main className="admin admin-auth" role="status">Loading dashboard…</main>;
  if (!entries) return (
    <main className="admin admin-auth">
      <form className="business-form login" onSubmit={login}>
        <Brand />
        <h1>Admin sign in</h1>
        <p>Sign in to manage your portfolio.</p>
        <label htmlFor="password">Password</label>
        <div className="password-field">
          <input id="password" name="password" required autoComplete="current-password"
            type={visible ? 'text' : 'password'} />
          <button type="button" aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}>
            {visible ? <EyeSlash /> : <Eye />}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="pill">Sign in <ArrowRight /></button>
        <Link to="/"><ArrowLeft /> Back to portfolio</Link>
      </form>
    </main>
  );

  return (
    <main className="admin workspace">
      <aside>
        <Brand />
        <nav aria-label="Dashboard">
          {tabs.map((name) => {
            const Icon = icons[name];
            return (
              <button key={name} aria-current={tab === name ? 'page' : undefined}
                onClick={() => navigate(name)}>
                <Icon size={20} weight={tab === name ? 'fill' : 'regular'} /> {name}
                {(name === 'Inquiries' || name === 'Bookings') && <span>{counts[name]}</span>}
              </button>
            );
          })}
        </nav>
        <button className="sign-out" onClick={logout}><SignOut /> Sign out</button>
      </aside>
      <div className="admin-main">
        <div className="admin-top">
          <span>Dashboard</span><CaretRight />{tab}
          {viewSite}
        </div>
        <div className="admin-content">
          {page && <button className="back-pages" onClick={() => navigate('Pages')}><ArrowLeft /> All pages</button>}
          <div className="admin-heading">
            <h1>{page ? library[page].name : tab}</h1>
            {page && <a href={library[page].url} target="_blank" rel="noreferrer">View published page <ArrowUpRight /></a>}
            {tab === 'Overview' && <button onClick={refresh}><ArrowClockwise /> Refresh</button>}
          </div>
          {error && <p role="alert">{error}</p>}
          {tab === 'Overview' && (
            <>
              <div className="admin-stats">
                {tabs.map((name) => {
                  if (name === 'Overview') return null;
                  const Icon = icons[name];
                  return (
                    <button key={name} onClick={() => navigate(name)}>
                      <Icon weight="duotone" /> {name}
                      <strong>{counts[name]}</strong>
                    </button>
                  );
                })}
              </div>
              <div className="recent">
                <h2>Recent requests</h2>
                {!entries.length && <p>New inquiries and bookings will appear here.</p>}
                {entries.slice(0, 6).map((item) => (
                  <button key={item.id} onClick={() => navigate(item.slot ? 'Bookings' : 'Inquiries')}>
                    <b>{item.name}</b>
                    <span>{item.slot ? 'Booking' : 'Inquiry'}</span>
                    <small>{item.status}</small>
                    <CaretRight />
                  </button>
                ))}
              </div>
            </>
          )}
          {tab === 'Bookings' && <p>Email the customer to confirm a time. Status changes are private.</p>}
          {(tab === 'Inquiries' || tab === 'Bookings') && (
            <Inbox key={tab} entries={tab === 'Bookings' ? bookings : inquiries} refresh={refresh} />
          )}
          {tab === 'Pages' && !page && <PageLibrary edit={(key) => navigate('Pages', key)} />}
          {(page || tab === 'Services') && <PageEditor key={page ?? 'services'} page={page ?? 'services'} />}
        </div>
      </div>
    </main>
  );
}
