import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Crown, LayoutDashboard, LogOut, Menu, Search, User, X } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Logo from './Logo';
import { cn } from '../lib/utils';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/movies', label: 'Movies' },
  { to: '/subscription', label: 'Plans' },
  { to: '/faq', label: 'FAQ' },
];

const navLinkClass = ({ isActive }) =>
  cn('text-sm font-medium transition-colors hover:text-white', isActive ? 'text-white' : 'text-gray-400');

function SearchForm({ onDone, className }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
    setQuery('');
    onDone?.();
  };

  return (
    <form onSubmit={submit} role="search" className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search titles..."
        aria-label="Search movies"
        className="w-full rounded-full border border-white/10 bg-white/5 py-2 pl-9 pr-4 text-sm placeholder-gray-500 transition focus:border-primary/60 focus:bg-black/60 focus:outline-none"
      />
    </form>
  );
}

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const item = 'flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-200 transition hover:bg-white/5';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-white/5"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-primary to-red-800 text-sm font-bold">
          {user.name?.[0]?.toUpperCase() || 'U'}
        </span>
        <ChevronDown className={cn('h-4 w-4 text-gray-400 transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#181818]/95 py-2 shadow-2xl backdrop-blur-xl animate-fade-in">
          <div className="border-b border-white/10 px-4 pb-3 pt-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-gray-400">{user.email}</p>
            {user.subscribed && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold capitalize text-primary">
                <Crown className="h-3 w-3" /> {user.plan !== 'none' ? user.plan : 'Premium'} plan
              </span>
            )}
          </div>
          <Link role="menuitem" to="/profile" onClick={() => setOpen(false)} className={item}>
            <User className="h-4 w-4" /> My Account
          </Link>
          {user.isAdmin && (
            <Link role="menuitem" to="/admin" onClick={() => setOpen(false)} className={cn(item, 'text-amber-300')}>
              <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
            </Link>
          )}
          <button role="menuitem" type="button" onClick={() => { setOpen(false); onLogout(); }} className={cn(item, 'text-red-400')}>
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-[100] transition-all duration-300',
        scrolled || mobileOpen
          ? 'border-b border-white/10 bg-[#0b0b0f]/85 backdrop-blur-xl'
          : 'bg-gradient-to-b from-black/80 to-transparent'
      )}
    >
      <nav className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 md:px-8" aria-label="Main">
        <Logo onClick={closeMobile} />

        <div className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={navLinkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="ml-auto hidden items-center gap-4 md:flex">
          <SearchForm className="w-56 lg:w-72" />
          {user ? (
            <>
              {!user.subscribed && !user.isAdmin && (
                <Link to="/subscription" className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold transition hover:bg-red-700">
                  Subscribe
                </Link>
              )}
              <UserMenu user={user} onLogout={handleLogout} />
            </>
          ) : (
            <>
              <Link to="/signin" className="text-sm font-medium text-gray-300 transition hover:text-white">Sign In</Link>
              <Link to="/signup" className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold transition hover:bg-red-700">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="ml-auto grid h-10 w-10 place-items-center rounded-lg transition hover:bg-white/10 md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/10 px-4 pb-6 pt-4 md:hidden animate-fade-in">
          <SearchForm onDone={closeMobile} />
          <div className="mt-4 flex flex-col">
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} onClick={closeMobile} className={({ isActive }) => cn('rounded-lg px-3 py-3 font-medium', isActive ? 'bg-white/10 text-white' : 'text-gray-300')}>
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 border-t border-white/10 pt-4">
            {user ? (
              <div className="flex flex-col">
                <Link to="/profile" onClick={closeMobile} className="rounded-lg px-3 py-3 text-gray-300">My Account</Link>
                {user.isAdmin && <Link to="/admin" onClick={closeMobile} className="rounded-lg px-3 py-3 text-amber-300">Admin Dashboard</Link>}
                <button type="button" onClick={handleLogout} className="rounded-lg px-3 py-3 text-left text-red-400">Sign Out</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/signin" onClick={closeMobile} className="rounded-lg border border-white/15 py-2.5 text-center font-semibold">Sign In</Link>
                <Link to="/signup" onClick={closeMobile} className="rounded-lg bg-primary py-2.5 text-center font-semibold">Get Started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
