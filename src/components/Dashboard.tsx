import type { Workout, WeightUnit } from '../types';
import { format, parseISO, isToday, isYesterday, differenceInDays, differenceInMinutes } from 'date-fns';

interface Props {
  workouts: Workout[];
  unit: WeightUnit;
  onStartWorkout: (name: string) => void;
  onViewWorkout: (w: Workout) => void;
}

const QUICK_STARTS = [
  { name: 'Push Day',   emoji: '💪', desc: 'Chest, shoulders, triceps' },
  { name: 'Pull Day',   emoji: '🔙', desc: 'Back, biceps, rear delts' },
  { name: 'Leg Day',    emoji: '🦵', desc: 'Quads, hamstrings, glutes' },
  { name: 'Upper Body', emoji: '🏋️', desc: 'Chest, back, arms' },
  { name: 'Lower Body', emoji: '⬇️', desc: 'Full legs & glutes' },
  { name: 'Full Body',  emoji: '🔥', desc: 'Total body workout' },
];

function WorkoutStreak({ workouts }: { workouts: Workout[] }) {
  const sorted = [...workouts]
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  let streak = 0;
  const today = new Date();
  const checkedDays = new Set<string>();

  for (const w of sorted) {
    const d = parseISO(w.startTime);
    const dayKey = format(d, 'yyyy-MM-dd');
    if (checkedDays.has(dayKey)) continue;
    const daysAgo = differenceInDays(today, d);
    if (daysAgo === streak || (streak === 0 && daysAgo <= 1)) {
      checkedDays.add(dayKey);
      streak++;
    } else {
      break;
    }
  }
  return (
    <div className="flex items-center gap-2">
      <span className="text-2xl">🔥</span>
      <div>
        <div className="text-2xl font-bold stat-num text-lime leading-none">{streak}</div>
        <div className="text-xs text-steel">day streak</div>
      </div>
    </div>
  );
}

export default function Dashboard({ workouts, unit, onStartWorkout, onViewWorkout }: Props) {
  const sorted = [...workouts]
    .filter(w => !w.isTemplate)
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  const recent = sorted.slice(0, 3);
  const thisWeek = sorted.filter(w => differenceInDays(new Date(), parseISO(w.startTime)) < 7).length;
  const totalVol = sorted.reduce((a, w) =>
    a + w.exercises.reduce((b, e) => b + e.sets.reduce((c, s) => c + s.weight * s.reps, 0), 0), 0
  );

  const formatWhenLabel = (w: Workout) => {
    const d = parseISO(w.startTime);
    if (isToday(d)) return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'EEE, MMM d');
  };

  return (
    <div className="space-y-8">
      {/* Hero stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-ink-800 border border-ink-600 rounded-2xl p-4">
          <WorkoutStreak workouts={sorted} />
        </div>
        <div className="bg-ink-800 border border-ink-600 rounded-2xl p-4">
          <div className="text-2xl font-bold stat-num text-white leading-none">{thisWeek}</div>
          <div className="text-xs text-steel mt-1">workouts this week</div>
        </div>
        <div className="bg-ink-800 border border-ink-600 rounded-2xl p-4">
          <div className="text-2xl font-bold stat-num text-white leading-none">{sorted.length}</div>
          <div className="text-xs text-steel mt-1">total workouts</div>
        </div>
        <div className="bg-ink-800 border border-ink-600 rounded-2xl p-4">
          <div className="text-2xl font-bold stat-num text-lime leading-none">
            {totalVol >= 1000000
              ? `${(totalVol / 1000000).toFixed(1)}M`
              : totalVol >= 1000
              ? `${(totalVol / 1000).toFixed(0)}k`
              : totalVol.toFixed(0)}
          </div>
          <div className="text-xs text-steel mt-1">total vol {unit}</div>
        </div>
      </div>

      {/* Quick start */}
      <div>
        <h3 className="text-xs font-bold text-steel uppercase tracking-wider mb-3">Quick Start</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {QUICK_STARTS.map(qs => (
            <button
              key={qs.name}
              onClick={() => onStartWorkout(qs.name)}
              className="bg-ink-800 border border-ink-600 rounded-xl p-3.5 text-left hover:border-lime/40 hover:bg-ink-700 transition-all group"
            >
              <div className="text-xl mb-2">{qs.emoji}</div>
              <div className="font-bold text-white text-sm group-hover:text-lime transition-colors">{qs.name}</div>
              <div className="text-xs text-steel mt-0.5 leading-snug">{qs.desc}</div>
            </button>
          ))}
        </div>
        <button
          onClick={() => onStartWorkout('Workout')}
          className="mt-2.5 w-full py-3 border border-dashed border-ink-500 rounded-xl text-sm font-bold text-steel hover:text-lime hover:border-lime/40 transition-all"
        >
          + Empty Workout
        </button>
      </div>

      {/* Recent workouts */}
      {recent.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-steel uppercase tracking-wider mb-3">Recent</h3>
          <div className="space-y-2.5">
            {recent.map(w => {
              const duration = w.endTime
                ? differenceInMinutes(parseISO(w.endTime), parseISO(w.startTime))
                : null;
              const totalSets = w.exercises.reduce((a, e) => a + e.sets.length, 0);
              const topLifts = w.exercises.slice(0, 3).map(e => e.exerciseName);
              return (
                <button
                  key={w.id}
                  onClick={() => onViewWorkout(w)}
                  className="w-full bg-ink-800 border border-ink-600 rounded-xl p-4 text-left hover:border-ink-500 transition-colors group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-white group-hover:text-lime transition-colors">{w.name}</div>
                      <div className="text-xs text-steel mt-0.5">
                        {formatWhenLabel(w)}
                        {duration && ` · ${duration} min`}
                        {` · ${totalSets} sets`}
                      </div>
                      <div className="text-xs text-steel/60 mt-1.5 truncate">
                        {topLifts.join(' · ')}{w.exercises.length > 3 && ` · +${w.exercises.length - 3}`}
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-steel mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                    </svg>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sorted.length === 0 && (
        <div className="py-12 text-center">
          <div className="text-5xl mb-4">🏋️</div>
          <h3 className="font-bold text-white text-lg mb-2">Time to lift</h3>
          <p className="text-steel text-sm">Pick a quick start above to begin your first workout.</p>
        </div>
      )}
    </div>
  );
}
