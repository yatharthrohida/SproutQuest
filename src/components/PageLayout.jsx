import Sidebar from './Sidebar';
import PageHeader from './PageHeader';

export default function PageLayout({ eyebrow, title, description, action, children }) {
  return (
    <div className="sq-page-backdrop flex min-h-screen overflow-x-hidden text-[var(--sq-text)]">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-9 lg:py-8 md:pb-8">
        <div className="mx-auto max-w-[1320px] space-y-7">
          <PageHeader
            eyebrow={eyebrow}
            title={title}
            description={description}
            action={action}
          />
          {children}
        </div>
      </main>
    </div>
  );
}
