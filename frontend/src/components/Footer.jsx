import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import Logo from './Logo';
import { GITHUB_URL } from '../lib/constants';

const GithubIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M12 .5C5.73.5.5 5.74.5 12.02c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.53 11.53 0 0 0 23.5 12C23.5 5.74 18.27.5 12 .5Z" />
  </svg>
);

const links = [
  { to: '/movies', label: 'Browse' },
  { to: '/subscription', label: 'Plans & Pricing' },
  { to: '/faq', label: 'FAQ' },
  { to: '/faq#contact', label: 'Contact' },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-black/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4 md:px-12">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-400">
            Discover blockbusters, regional favourites and binge-worthy series. Stream trailers, write reviews and get
            AI-powered recommendations - all in one place.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-300">Explore</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-300">Connect</h4>
          <div className="flex gap-3">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="Source code on GitHub" className="grid h-10 w-10 place-items-center rounded-full bg-white/5 transition hover:bg-primary">
              <GithubIcon className="h-5 w-5" />
            </a>
            <Link to="/faq#contact" aria-label="Contact us" className="grid h-10 w-10 place-items-center rounded-full bg-white/5 transition hover:bg-primary">
              <Mail className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} MovieHub. Built with the MERN stack. Trailers belong to their respective owners.
      </div>
    </footer>
  );
}
