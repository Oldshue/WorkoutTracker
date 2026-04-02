import type { Workout, WeightUnit } from '../types';
import { format, parseISO, differenceInMinutes } from 'date-fns';

interface Props {
  workouts: Workout[];
  unit: WeightUnit;
  onView: (w: Workout) => void;
  onDelete: (id: string) => void;
}

function WorkoutCard({ workout, unit, onView, onDelete }: {
  workout: Workout; unit: WeightUnit;
  onView: () => void; onDelete: () => void;
}) {
  const totalSets = workout.exercises.reduce((a, ex) => a + ex.sets.length, 0);
  const totalVolume = workout.exercises.reduce((a, ex) =>
    a + ex.sets.reduce((b, s) => b + s.weight * s.reps, 0), 0
  );
  const duration = workout.endTime
    ? differenceInMinutes(parseISO(workout.endTime), parseISO(workout.startTime))
    : null;

  const muscleGroups = [...new Set(workout.exercises.map(e => e.muscle))].slice(0, 3);

  return (
    <div className="bg-ink-800 rounded-2xl border border-ink-600 overflow-hidden hover:border-ink-500 transition-colors cursor-pointer group" onClick={onView}>
      <div className="p-4">
        {/* Top row */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-steel bg-ink-700 px-2 py-0.5 rounded-md">
                {format(parseISO(workout.startTime), 'EEE, MMM d')}
              </span>
              {duration && (
                <span className="text-xs text-steel">{duration} min</span>
              )}
            </div>
            <h3 className="font-bold text-white text-base group-hover:text-lime transition-colors">{workout.name}</h3>
          </div>
          <button
            onClick={e => { e.stopPropagation(); onDelete(); }}
            className="text-steel/40 hover:text-red-hot transition-colors p-1 opacity-0 group-hover:opacity-100"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="bg-ink-700 rounded-xl p-2.5 text-center">
            <div className="text-lg font-bold stat-num text-white">{workout.exercises.length}</div>
            <div className="text-xs text-steel mt-0.5">exercises</div>
          </div>
          <div className="bg-ink-700 rounded-xl p-2.5 text-center">
            <div className="text-lg font-bold stat-num text-white">{totalSets}</div>
            <div className="text-xs text-steel mt-0.5">sets</div>
          </div>
          <div className="bg-ink-700 rounded-xl p-2.5 text-center">
            <div className="text-lg font-bold stat-num text-white">
              {totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : totalVolume.toFixed(0)}
            </div>
            <div className="text-xs text-steel mt-0.5">vol {unit}</div>
          </div>
        </div>

        {/* Muscle groups */}
        <div className="flex gap-1.5 flex-wrap">
          {muscleGroups.map(m => (
            <span key={m} className="text-xs bg-ink-600 text-steel-light px-2 py-0.5 rounded-full">{m}</span>
          ))}
          {workout.exercises.length > 3 && (
            <span className="text-xs text-steel">+{workout.exercises.length - 3} more</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function History({ workouts, unit, onView, onDelete }: Props) {
  const sorted = [...workouts]
    .filter(w => !w.isTemplate)
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  // Group by month
  const grouped: Record<string, Workout[]> = {};
  sorted.forEach(w => {
    const key = format(parseISO(w.startTime), 'MMMM yyyy');
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(w);
  });

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h3 className="text-lg font-bold text-white mb-2">No workouts yet</h3>
        <p className="text-steel text-sm">Log your first workout to see history here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {Object.entries(grouped).map(([month, monthWorkouts]) => (
        <div key={month}>
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-sm font-bold text-steel uppercase tracking-wider">{month}</h3>
            <div className="flex-1 h-px bg-ink-600" />
            <span className="text-xs text-steel">{monthWorkouts.length} workouts</span>
          </div>
          <div className="space-y-3">
            {monthWorkouts.map(w => (
              <WorkoutCard
                key={w.id}
                workout={w}
                unit={unit}
                onView={() => onView(w)}
                onDelete={() => onDelete(w.id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
