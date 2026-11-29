import { Compass, Home } from 'lucide-react';
import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import DiscoverView from './components/DiscoverView';

export default function App() {
  return (
    <div className="min-h-screen bg-[#FAF8F6] text-stone-900 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-white font-display font-extrabold text-lg shadow-sm">
              c
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight text-stone-900">
              coy
            </span>
          </div>

          {/* Desktop primary navigation tabs */}
          <nav
            aria-label="Primary navigation"
            className="hidden sm:flex items-center gap-1 rounded-2xl bg-stone-100 p-1"
          >
            <NavLink
              to="/home"
              className={({ isActive }) =>
                `inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`
              }
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </NavLink>

            <NavLink
              to="/discover"
              className={({ isActive }) =>
                `inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`
              }
            >
              <Compass className="h-4 w-4 text-rose-500" />
              <span>Discover</span>
            </NavLink>
          </nav>

          <div className="w-9 sm:w-20 flex justify-end">
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600">
              Beta
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Navigate to="/discover" replace />} />
          {/* Home tab intentionally kept blank as a placeholder per assignment spec */}
          <Route
            path="/home"
            element={<div aria-label="Home placeholder" className="min-h-[60vh]" />}
          />
          <Route path="/discover" element={<DiscoverView />} />
          <Route path="*" element={<Navigate to="/discover" replace />} />
        </Routes>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden fixed inset-x-0 bottom-0 z-30 border-t border-stone-200/80 bg-white/95 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-md grid-cols-2">
          <NavLink
            to="/home"
            className={({ isActive }) =>
              `flex cursor-pointer flex-col items-center justify-center gap-1 py-2.5 text-xs font-semibold transition ${
                isActive ? 'text-stone-900' : 'text-stone-400'
              }`
            }
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/discover"
            className={({ isActive }) =>
              `flex cursor-pointer flex-col items-center justify-center gap-1 py-2.5 text-xs font-semibold transition ${
                isActive ? 'text-rose-600' : 'text-stone-400'
              }`
            }
          >
            <Compass className="h-5 w-5" />
            <span>Discover</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
