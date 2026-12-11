import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import { Bot, Calendar, Clock, CreditCard, Info, MessageSquareText, Play, ShieldCheck, Star } from 'lucide-react';
import useApi from '../hooks/useApi';
import useAuth from '../hooks/useAuth';
import MovieRow from '../components/MovieRow';
import EmptyState from '../components/EmptyState';
import { formatRuntime, onPosterError, posterOf, yearOf } from '../lib/utils';

const byRating = (a, b) => (b.ibm_rating || 0) - (a.ibm_rating || 0);
const byRelease = (a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0);

function HeroSlide({ movie }) {
  return (
    <div className="relative h-full w-full">
      <img src={posterOf(movie)} onError={onPosterError} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-[0.35]" />
      <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-dark/30" />

      <div className="relative mx-auto flex h-full max-w-[1600px] items-center gap-12 px-6 pt-16 md:px-12">
        <div className="max-w-2xl animate-fade-up">
          {movie.category?.name && (
            <span className="mb-4 inline-block rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-300">
              {movie.category.name}
            </span>
          )}
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight drop-shadow-lg sm:text-5xl md:text-7xl">{movie.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-gray-300">
            {movie.ibm_rating > 0 && (
              <span className="flex items-center gap-1 font-semibold text-yellow-400">
                <Star className="h-4 w-4 fill-current" /> {Number(movie.ibm_rating).toFixed(1)}
              </span>
            )}
            {yearOf(movie.release_date) && <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {yearOf(movie.release_date)}</span>}
            {movie.runtime_minutes > 0 && <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {formatRuntime(movie.runtime_minutes)}</span>}
            <span className="rounded border border-white/30 px-1.5 text-xs uppercase">{movie.language}</span>
          </div>
          <p className="mt-5 line-clamp-3 max-w-xl text-base leading-relaxed text-gray-300 md:text-lg">{movie.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/watch/${movie.movie_id}`} className="btn bg-white px-7 py-3 text-black hover:bg-gray-200">
              <Play className="h-5 w-5 fill-current" /> Watch Trailer
            </Link>
            <Link to={`/movie/${movie.movie_id}`} className="btn border border-white/20 bg-white/10 px-7 py-3 backdrop-blur hover:bg-white/20">
              <Info className="h-5 w-5" /> More Info
            </Link>
          </div>
        </div>

        <img
          src={posterOf(movie)}
          onError={onPosterError}
          alt={movie.title}
          className="ml-auto hidden aspect-[2/3] w-72 rotate-2 rounded-2xl object-cover shadow-2xl ring-1 ring-white/20 lg:block xl:w-80"
        />
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Bot, title: 'AI Movie Assistant', text: 'Ask our Gemini-powered assistant for recommendations in English or Sinhala.' },
  { icon: MessageSquareText, title: 'Reviews & Ratings', text: 'Rate titles and read what the community thinks before you watch.' },
  { icon: CreditCard, title: 'Secure Payments', text: 'Subscriptions are processed with Stripe - cancel anytime.' },
  { icon: ShieldCheck, title: 'Stream Anywhere', text: 'A fast, responsive experience on mobile, tablet and desktop.' },
];

export default function Home() {
  const { user } = useAuth();
  const { data: movies = [], loading, error, reload } = useApi('/movies');

  const rows = useMemo(() => {
    const films = movies.filter((m) => m.type !== 'series');
    return {
      hero: [...movies].sort(byRating).slice(0, 5),
      topRated: [...films].sort(byRating),
      latest: [...movies].sort(byRelease).slice(0, 15),
      series: movies.filter((m) => m.type === 'series'),
      free: movies.filter((m) => m.is_sample),
    };
  }, [movies]);

  return (
    <div>
      <section className="relative h-[88vh] min-h-[560px] w-full">
        {loading ? (
          <div className="h-full w-full animate-pulse bg-gradient-to-br from-white/[0.04] to-transparent" />
        ) : rows.hero.length > 0 ? (
          <Swiper
            className="hero-swiper h-full"
            modules={[Autoplay, EffectFade, Pagination]}
            effect="fade"
            loop={rows.hero.length > 1}
            autoplay={{ delay: 6000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
          >
            {rows.hero.map((movie) => (
              <SwiperSlide key={movie._id}>
                <HeroSlide movie={movie} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="mx-auto flex h-full max-w-[1600px] items-center px-6 md:px-12">
            <div className="max-w-2xl">
              <h1 className="text-5xl font-black tracking-tight md:text-7xl">
                Welcome to Movie<span className="text-primary">Hub</span>
              </h1>
              <p className="mt-4 text-lg text-gray-400">
                {error ? error : 'No titles have been added yet. Check back soon!'}
              </p>
              {error && <button type="button" onClick={reload} className="btn-primary mt-6">Try again</button>}
            </div>
          </div>
        )}
      </section>

      <div className="relative z-10 mx-auto -mt-16 max-w-[1600px] space-y-12 px-6 md:px-12">
        <MovieRow id="top-rated" title="Top Rated" movies={rows.topRated} loading={loading} />
        <MovieRow title="Latest Releases" movies={rows.latest} loading={loading} />
        <MovieRow title="Popular Series" movies={rows.series} />
        <MovieRow title="Free to Watch" movies={rows.free} />

        {!loading && !error && movies.length === 0 && (
          <EmptyState title="Library is empty" description="An admin can add movies from the dashboard." />
        )}

        <section className="grid gap-4 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6 transition hover:border-primary/40">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-400">{text}</p>
            </div>
          ))}
        </section>

        {!user?.subscribed && (
          <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/25 via-red-950/40 to-transparent p-8 md:p-12">
            <div className="max-w-xl">
              <h2 className="text-3xl font-black tracking-tight md:text-4xl">Unlimited entertainment from $4.99/month</h2>
              <p className="mt-3 text-gray-300">Pick a plan that suits you. Upgrade, downgrade or cancel at any time.</p>
              <Link to={user ? '/subscription' : '/signup'} className="btn-primary mt-6 px-7 py-3">
                {user ? 'View Plans' : 'Create Free Account'}
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
