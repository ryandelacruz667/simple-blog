import { Link, Outlet, useLocation } from 'react-router-dom'

const navLinkClass = (active: boolean) =>
  `min-h-11 inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    active
      ? 'bg-violet-600 text-white'
      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`

export function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-white"
          >
            Simple Blog
          </Link>
          <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
            <Link to="/" className={navLinkClass(pathname === '/')}>
              Home
            </Link>
            <Link to="/write" className={navLinkClass(pathname === '/write')}>
              Write
            </Link>
            <Link
              to="/export"
              className={navLinkClass(pathname === '/export')}
            >
              Export PDF
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        Open to anyone with the link
      </footer>
    </div>
  )
}
