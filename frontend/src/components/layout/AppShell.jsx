import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell() {
  return (
    <div className="mx-auto flex min-h-screen max-w-[1500px] gap-4 p-4">
      <Sidebar />
      <div className="w-full rounded-3xl border bg-card p-4 shadow-sm md:p-5">
        <Topbar />
        <main className="pt-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
