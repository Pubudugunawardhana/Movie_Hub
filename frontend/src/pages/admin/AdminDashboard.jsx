import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart3, Clapperboard, Inbox, LayoutDashboard, Tags, Users } from 'lucide-react';
import useApi from '../../hooks/useApi';
import { cn } from '../../lib/utils';
import { PageLoader } from '../../components/Spinner';
import OverviewTab from './OverviewTab';
import MoviesTab from './MoviesTab';
import UsersTab from './UsersTab';
import EnquiriesTab from './EnquiriesTab';
import MetadataTab from './MetadataTab';

// Charts library is only downloaded when the analytics tab is opened
const AnalyticsTab = lazy(() => import('./AnalyticsTab'));

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'movies', label: 'Movies', icon: Clapperboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'analytics', label: 'Revenue', icon: BarChart3 },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'metadata', label: 'Genres & Cast', icon: Tags },
];

export default function AdminDashboard() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'overview';
  const setTab = (id) => setParams({ tab: id }, { replace: true });

  const movies = useApi('/movies');
  const users = useApi('/users');
  const transactions = useApi('/transactions');
  const enquiries = useApi('/enquiries');
  const categories = useApi('/categories');
  const actors = useApi('/actors');

  const data = {
    movies: movies.data || [],
    users: users.data || [],
    transactions: transactions.data || [],
    enquiries: enquiries.data || [],
    categories: categories.data || [],
    actors: actors.data || [],
  };
  const pendingEnquiries = data.enquiries.filter((e) => e.status === 'pending').length;

  return (
    <div className="mx-auto max-w-[1400px] px-6 pt-28 md:px-12">
      <header className="mb-8">
        <h1 className="text-3xl font-black tracking-tight md:text-4xl">Admin Dashboard</h1>
        <p className="mt-1 text-gray-400">Manage content, members and revenue.</p>
      </header>

      <div role="tablist" className="mb-8 flex gap-1 overflow-x-auto border-b border-white/10 scrollbar-hide">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              '-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition',
              tab === id ? 'border-primary text-white' : 'border-transparent text-gray-400 hover:text-white'
            )}
          >
            <Icon className="h-4 w-4" /> {label}
            {id === 'enquiries' && pendingEnquiries > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-[10px] font-bold">{pendingEnquiries}</span>
            )}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === 'overview' && <OverviewTab {...data} loading={movies.loading || users.loading} onNavigate={setTab} />}
        {tab === 'movies' && (
          <MoviesTab movies={data.movies} categories={data.categories} actors={data.actors} loading={movies.loading} reload={movies.reload} />
        )}
        {tab === 'users' && <UsersTab users={data.users} loading={users.loading} reload={users.reload} />}
        {tab === 'analytics' && (
          <Suspense fallback={<PageLoader />}>
            <AnalyticsTab users={data.users} transactions={data.transactions} reload={transactions.reload} />
          </Suspense>
        )}
        {tab === 'enquiries' && <EnquiriesTab enquiries={data.enquiries} loading={enquiries.loading} reload={enquiries.reload} />}
        {tab === 'metadata' && (
          <MetadataTab categories={data.categories} actors={data.actors} reloadCategories={categories.reload} reloadActors={actors.reload} reloadMovies={movies.reload} />
        )}
      </div>
    </div>
  );
}
