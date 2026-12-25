import { PageHero } from "./SiteChrome";

export function PolicyPage({ title, home, children }: { title: string; home: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero homeLabel={home} crumb={title} title={title} />
      <div className="container-x relative z-10 -mt-8">
        <article className="card prose-sm max-w-none space-y-4 p-6 text-[15px] leading-relaxed text-slate-700 sm:p-10 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </article>
      </div>
    </>
  );
}
