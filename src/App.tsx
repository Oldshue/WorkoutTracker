import { useState, useCallback, type ReactNode } from 'react';
import type { Workout, AppView, WeightUnit } from './types';
import { loadWorkouts, saveWorkouts, loadUnit, saveUnit } from './store';
import { uid } from './data';
import Dashboard from './components/Dashboard';
import WorkoutLogger from './components/WorkoutLogger';
import History from './components/History';
import Progress from './components/Progress';
import WorkoutDetail from './components/WorkoutDetail';

// ─── Nav icons ────────────────────────────────────────────────────────────────
const NavIcons: Record<string, ReactNode> = {
  dashboard: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
    </svg>
  ),
  history: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
    </svg>
  ),
  progress: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <polyline strokeLinecap="round" strokeLinejoin="round" points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
};

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'dashboard', label: 'Home'     },
  { id: 'history',   label: 'History'  },
  { id: 'progress',  label: 'Progress' },
];

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView]               = useState<AppView>('dashboard');
  const [workouts, setWorkouts]       = useState<Workout[]>(loadWorkouts);
  const [unit, setUnit]               = useState<WeightUnit>(loadUnit);
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [detailWorkout, setDetailWorkout] = useState<Workout | null>(null);

  // ── Persist helpers ────────────────────────────────────────────────────────
  const persistWorkouts = useCallback((updated: Workout[]) => {
    setWorkouts(updated);
    saveWorkouts(updated);
  }, []);

  const toggleUnit = () => {
    const next: WeightUnit = unit === 'kg' ? 'lbs' : 'kg';
    setUnit(next);
    saveUnit(next);
  };

  // ── Workout actions ────────────────────────────────────────────────────────
  const startWorkout = (name: string) => {
    const w: Workout = {
      id: uid(),
      name,
      date: new Date().toISOString().slice(0, 10),
      startTime: new Date().toISOString(),
      exercises: [],
    };
    setActiveWorkout(w);
  };

  const finishWorkout = (w: Workout) => {
    persistWorkouts([w, ...workouts]);
    setActiveWorkout(null);
    setView('dashboard');
  };

  const discardWorkout = () => {
    setActiveWorkout(null);
  };

  const deleteWorkout = (id: string) => {
    persistWorkouts(workouts.filter(w => w.id !== id));
  };

  // ── Active workout logger (fullscreen) ────────────────────────────────────
  if (activeWorkout) {
    return (
      <WorkoutLogger
        workout={activeWorkout}
        unit={unit}
        onSave={finishWorkout}
        onDiscard={discardWorkout}
        previousWorkouts={workouts}
      />
    );
  }

  // ── Shell ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-ink-800/95 backdrop-blur border-b border-ink-600">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🏋️</span>
            <span className="font-black text-white tracking-tight text-lg">LIFT</span>
          </div>

          {/* Unit toggle */}
          <button
            onClick={toggleUnit}
            className="flex items-center gap-1 px-3 py-1 bg-ink-700 border border-ink-600 rounded-lg text-xs font-bold text-steel hover:text-white hover:border-ink-500 transition-all"
          >
            <span className={unit === 'kg' ? 'text-lime' : 'text-steel'}>kg</span>
            <span className="text-steel/40">/</span>
            <span className={unit === 'lbs' ? 'text-lime' : 'text-steel'}>lbs</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 pb-28">
        {view === 'dashboard' && (
          <Dashboard
            workouts={workouts}
            unit={unit}
            onStartWorkout={startWorkout}
            onViewWorkout={setDetailWorkout}
          />
        )}
        {view === 'history' && (
          <History
            workouts={workouts}
            unit={unit}
            onView={setDetailWorkout}
            onDelete={deleteWorkout}
          />
        )}
        {view === 'progress' && (
          <Progress workouts={workouts} unit={unit} />
        )}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 bg-ink-800/95 backdrop-blur border-t border-ink-600 safe-area-bottom">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-around h-16">
            {NAV_ITEMS.map(item => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`flex flex-col items-center gap-1 px-5 py-2 rounded-xl transition-all ${
                    active ? 'text-lime' : 'text-steel hover:text-white'
                  }`}
                >
                  <span className={active ? 'drop-shadow-[0_0_8px_rgba(200,255,0,0.6)]' : ''}>
                    {NavIcons[item.id]}
                  </span>
                  <span className={`text-xs font-semibold ${active ? 'font-bold' : ''}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}

            {/* Center CTA — Start Workout */}
            <button
              onClick={() => startWorkout('Workout')}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all group"
            >
              <div className="w-12 h-12 bg-lime rounded-2xl flex items-center justify-center group-hover:bg-lime-dim transition-colors shadow-lime-glow -mt-6">
                <svg className="w-6 h-6 text-ink" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
              </div>
              <span className="text-xs font-semibold text-steel group-hover:text-white transition-colors">Log</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Workout detail modal */}
      {detailWorkout && (
        <WorkoutDetail
          workout={detailWorkout}
          unit={unit}
          onClose={() => setDetailWorkout(null)}
        />
      )}
    </div>
  );
}
