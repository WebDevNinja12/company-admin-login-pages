'use client';

import { useEffect } from 'react';
import Link from 'next/link';

type Props = {
  title: string;
  subtitle: string;
  href: string;
  accent: 'orange' | 'amber' | 'emerald' | 'sky' | 'violet' | 'teal' | 'indigo' | 'rose';
};

const accentMap = {
  orange: {
    spin: 'border-orange-500',
    btn: 'bg-orange-500 hover:bg-orange-400 text-slate-900',
  },
  amber: {
    spin: 'border-amber-500',
    btn: 'bg-amber-500 hover:bg-amber-400 text-slate-900',
  },
  emerald: {
    spin: 'border-emerald-500',
    btn: 'bg-emerald-500 hover:bg-emerald-400 text-slate-900',
  },
  sky: {
    spin: 'border-sky-500',
    btn: 'bg-sky-500 hover:bg-sky-400 text-slate-900',
  },
  violet: {
    spin: 'border-violet-500',
    btn: 'bg-violet-500 hover:bg-violet-400 text-white',
  },
  teal: {
    spin: 'border-teal-500',
    btn: 'bg-teal-500 hover:bg-teal-400 text-slate-900',
  },
  indigo: {
    spin: 'border-indigo-500',
    btn: 'bg-indigo-500 hover:bg-indigo-400 text-white',
  },
  rose: {
    spin: 'border-rose-500',
    btn: 'bg-rose-500 hover:bg-rose-400 text-white',
  },
};

export default function SsoLoading({ title, subtitle, href, accent }: Props) {
  const styles = accentMap[accent];

  useEffect(() => {
    window.location.href = href;
  }, [href]);

  return (
    <div className="portal-bg min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center shadow-2xl shadow-black/40">
        <div
          className={`mx-auto mb-5 h-11 w-11 rounded-full border-2 ${styles.spin} border-t-transparent animate-spin`}
        />
        <h1 className="text-lg font-semibold text-white">{title}</h1>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">{subtitle}</p>
        <a
          href={href}
          className={`inline-block mt-7 rounded-xl ${styles.btn} text-sm font-semibold px-5 py-2.5 transition`}
        >
          Continue
        </a>
        <div className="mt-5">
          <Link href="/dashboard" className="text-xs text-slate-500 hover:text-slate-300 transition">
            ← Back to portal
          </Link>
        </div>
      </div>
    </div>
  );
}
