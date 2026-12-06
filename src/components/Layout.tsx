import { ArrowLeft, Dumbbell, Settings, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import DashboardTab from './tabs/DashboardTab';
import WorkoutsTab from './tabs/WorkoutsTab';
import ProgressTab from './tabs/ProgressTab';
import SettingsTab from './tabs/SettingsTab';

// Today is the app. Everything else is one tap away in the header and comes back to Today.
const SECONDARY = [
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

type Screen = 'today' | (typeof SECONDARY)[number]['id'];

export default function Layout() {
  const [screen, setScreen] = useState<Screen>('today');
  const [workoutId, setWorkoutId] = useState<string | null>(null);

  const open = (next: Screen) => {
    setWorkoutId(null);
    setScreen(next);
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#09090b] font-sans text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-[#09090b]/80 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between px-4">
          {screen === 'today' ? (
            <div className="flex items-center gap-3">
              <img
                src="/icon.svg"
                alt=""
                className="h-9 w-9 rounded-xl shadow-[0_0_18px_rgba(16,185,129,0.28)]"
              />
              <h1 className="text-base font-semibold tracking-tight text-white">V-Fit Planner</h1>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => open('today')}
              className="-ml-2 flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-semibold text-emerald-400 hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Today
            </button>
          )}
          <nav className="flex items-center gap-1">
            {SECONDARY.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => open(id)}
                aria-label={label}
                aria-current={screen === id ? 'page' : undefined}
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                  screen === id
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto w-full max-w-4xl p-4 sm:p-6 lg:p-8">
          {screen === 'today' && (
            <DashboardTab
              onOpenWorkout={id => {
                setWorkoutId(id);
                setScreen('workouts');
              }}
            />
          )}
          {screen === 'workouts' && <WorkoutsTab key={workoutId ?? 'list'} initialWorkoutId={workoutId} />}
          {screen === 'progress' && <ProgressTab />}
          {screen === 'settings' && <SettingsTab />}
        </div>
      </main>
    </div>
  );
}
