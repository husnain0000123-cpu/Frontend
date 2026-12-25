import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import scene from '../assets/auth-scene.webp';
import Brandmark from '../components/Brandmark';
import { cn } from '../utils/format';

/** Full-screen product scene with a glass panel on top. */
export default function AuthLayout({ title, text, centered, children, footer }) {
  return (
    <main className="on-dark relative isolate flex min-h-dvh flex-col overflow-hidden bg-navy text-white">
      <img src={scene} alt="" className={cn('absolute inset-0 -z-20 size-full object-cover', centered ? 'object-[78%_50%]' : 'object-[88%_50%] lg:object-right')} />
      <div className={cn('absolute inset-0 -z-10', centered ? 'bg-navy/60' : 'bg-linear-to-r from-navy/80 via-navy/25 to-transparent max-lg:bg-navy/45')} />
      <div aria-hidden="true" className={cn('absolute -z-10 size-[34rem] rounded-full bg-royal/60 blur-[110px]', centered ? 'left-1/2 top-[8%] -translate-x-[85%]' : '-left-40 -top-32')} />
      <div aria-hidden="true" className={cn('absolute -z-10 size-72 rounded-full bg-gold/35 blur-[100px]', centered ? 'bottom-[6%] left-1/2 translate-x-1/4' : '-bottom-20 left-[24%]')} />

      <div className={cn('mx-auto flex w-full max-w-[88rem] flex-1 flex-col justify-center px-4 py-8 sm:px-8 lg:px-16', centered && 'items-center')}>
        <div className="w-full max-w-md animate-rise max-lg:mx-auto">
          <div className="glass rounded-3xl p-6 sm:p-9">
            <Link to="/" aria-label="Back to the store" className="inline-block rounded-lg"><Brandmark light className="h-14" /></Link>
            <h1 className="mt-7 text-3xl font-bold">{title}</h1>
            {text && <p className="mt-2 text-sm leading-relaxed text-slate-200">{text}</p>}
            <div className="mt-6">{children}</div>
            {footer && <p className="mt-6 text-center text-sm text-slate-200">{footer}</p>}
          </div>
          <p className="mt-5 text-center text-sm"><Link to="/" className="inline-flex items-center gap-2 rounded-lg px-2 py-1 font-medium text-slate-100 hover:text-white hover:underline"><ArrowLeft className="size-4" />Back to the store</Link></p>
        </div>
      </div>
    </main>
  );
}
