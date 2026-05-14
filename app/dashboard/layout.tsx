import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 p-5 space-y-3">
        <h2 className="text-xl font-bold mb-4">AI Legal Assistant</h2>
        <nav className="flex flex-col space-y-2">
          <Link href="/dashboard" className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            🏠 Dashboard
          </Link>
          <Link href="/dashboard/chat" className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            💬 Chat
          </Link>
          <Link href="/dashboard/profile" className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            👤 Profile
          </Link>
          <Link href="/dashboard/settings" className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            ⚙️ Settings
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}

