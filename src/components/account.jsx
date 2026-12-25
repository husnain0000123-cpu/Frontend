import { cn } from '../utils/format';

/** Title of an account page, with an optional action on the right. */
export const AccountHeading = ({ title, text, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0"><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{text && <p className="mt-1.5 text-muted">{text}</p>}</div>
    {children}
  </div>
);

/** A settings block: what it is on the left, the form on the right when there is room. */
export const SettingsSection = ({ icon: Icon, title, text, children }) => (
  <section className="@container rounded-2xl border border-line bg-white shadow-card">
    <div className="grid gap-6 p-5 sm:p-8 @2xl:grid-cols-[14rem_1fr] @2xl:gap-10">
      <div className="flex gap-4 @2xl:block">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-royal"><Icon className="size-5" aria-hidden="true" /></span>
        <div className="@2xl:mt-4"><h2 className="text-lg font-bold">{title}</h2><p className="mt-1 text-sm leading-relaxed text-muted">{text}</p></div>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  </section>
);

/** Shown when a list is empty: text and a next step beside a picture. */
export const EmptyPanel = ({ image, imageClass, title, text, children }) => (
  <section className="grid overflow-hidden rounded-2xl border border-line bg-white shadow-card md:grid-cols-2">
    <div className="flex flex-col items-start justify-center p-6 sm:p-10">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-3 max-w-sm leading-relaxed text-muted">{text}</p>
      <div className="mt-7 flex flex-wrap gap-3">{children}</div>
    </div>
    <img src={image} alt="" loading="lazy" className={cn('h-52 w-full object-cover max-md:order-first md:h-full md:min-h-80', imageClass)} />
  </section>
);
