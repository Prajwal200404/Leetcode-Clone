import { Code2, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router';

function AuthLayout({ children, mode }) {
  const isSignup = mode === 'signup';

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1a1a1a] px-4 py-8 text-[#f5f5f5]">
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#ffa116]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#ffa116]/10 blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#222222] shadow-2xl shadow-black/40 lg:grid-cols-[1fr_440px]">
        <section className="hidden flex-col justify-between bg-gradient-to-br from-[#272727] to-[#1d1d1d] p-12 lg:flex">
          <NavLink to="/signup" className="flex items-center gap-3 text-lg font-semibold text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffa116] text-[#1a1a1a]">
              <Code2 size={24} strokeWidth={2.5} />
            </span>
            <span>Leet<span className="text-[#ffa116]">Code</span></span>
          </NavLink>
          <div className="pb-8">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300">
              <Sparkles size={14} className="text-[#ffa116]" /> Practice with purpose
            </span>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white">
              Build skills.
              <br />
              <span className="text-[#ffa116]">Solve what’s next.</span>
            </h1>
            <p className="mt-5 max-w-sm text-base leading-7 text-zinc-400">
              A focused space to practice coding, track your progress, and become a stronger problem solver.
            </p>
          </div>
          <p className="text-xs text-zinc-500">Your next challenge is one sign-in away.</p>
        </section>

        <section className="p-7 sm:p-10 lg:p-11">
          <NavLink to="/signup" className="mb-9 flex items-center justify-center gap-2 text-lg font-semibold text-white lg:hidden">
            <Code2 size={23} className="text-[#ffa116]" /> LeetCode
          </NavLink>
          <div className="mb-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#ffa116]">
              {isSignup ? 'GET STARTED' : 'WELCOME BACK'}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              {isSignup ? 'Create your account' : 'Sign in'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              {isSignup ? 'Start practicing and make progress every day.' : 'Continue your coding practice.'}
            </p>
          </div>
          {children}
          <div className="mt-7 border-t border-white/10 pt-5 text-center text-sm text-zinc-400">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <NavLink to={isSignup ? '/login' : '/signup'} className="font-semibold text-[#ffa116] hover:text-[#ffbd59]">
              {isSignup ? 'Sign in' : 'Sign up'}
            </NavLink>
          </div>
        </section>
      </div>
    </main>
  );
}

export default AuthLayout;
