import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';

/**
 * Split auth screen: photo panel on the left (desktop only), form on the right.
 * `switchPrompt` / `switchLabel` / `switchTo` render the "Log in" / "Create account" link in the header.
 */
export function AuthLayout({ children, visualPanel, switchPrompt, switchLabel, switchTo }) {
  return (
    <div className="min-h-screen bg-surface lg:grid lg:h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:overflow-hidden">
      <aside className="hidden p-3 lg:block lg:h-screen">
        {visualPanel}
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-16 lg:py-8">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          {switchTo && (
            <p className="text-sm text-text-muted">
              <span className="hidden sm:inline">{switchPrompt} </span>
              <Link
                to={switchTo}
                className="rounded-md font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {switchLabel}
              </Link>
            </p>
          )}
        </header>

        <div className="flex flex-1 items-center py-10 lg:py-8">
          <div className="mx-auto w-full max-w-[400px]">
            {children}
          </div>
        </div>

        <footer className="text-xs text-text-placeholder">
          © {new Date().getFullYear()} Aido Care
        </footer>
      </main>
    </div>
  );
}
