import Logo from './Logo';

const BACKGROUND = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=2000';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative grid min-h-screen place-items-center px-4 py-24">
      <div className="absolute inset-0 -z-10">
        <img src={BACKGROUND} alt="" aria-hidden="true" className="h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-dark/70 via-dark/80 to-dark" />
      </div>

      <div className="w-full max-w-md animate-fade-up rounded-3xl border border-white/10 bg-black/60 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
        <Logo className="mb-8 justify-center" />
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-gray-400">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-8 text-center text-sm text-gray-400">{footer}</div>}
      </div>
    </div>
  );
}
