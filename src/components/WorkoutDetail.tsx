import type { Workout, WeightUnit } from '../types';
import { format, parseISO, differenceInMinutes } from 'date-fns';

interface Props {
  workout: Workout;
  unit: WeightUnit;
  onClose: () => void;
}

export default function WorkoutDetail({ workout, unit, onClose }: Props) {
  const duration = workout.endTime
    ? differenceInMinutes(parseISO(workout.endTime), parseISO(workout.startTime))
    : null;

  const totalSets = workout.exercises.reduce((a, ex) => a + ex.sets.length, 0);
  const totalVol = workout.exercises.reduce((a, ex) =>
    a + ex.sets.reduce((b, s) => b + s.weight * s.reps, 0), 0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center fade-in">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg bg-ink-800 rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden slide-up" style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
        {/* Header */}
        <div className="p-5 border-b border-ink-600 flex-shrink-0">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="text-xs text-steel mb-1">{format(parseISO(workout.startTime), 'EEEE, MMMM d, yyyy')}</div>
              <h2 className="text-xl font-bold text-white">{workout.name}</h2>
            </div>
            <button onClick={onClose} className="text-steel hover:text-white p-1 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {duration && (
              <div className="bg-ink-700 rounded-xl p-2.5 text-center">
                <div className="text-lg font-bold stat-num text-white">{duration}</div>
                <div className="text-xs text-steel">min</div>
              </div>
            )}
            <div className="bg-ink-700 rounded-xl p-2.5 text-center">
              <div className="text-lg font-bold stat-num text-white">{totalSets}</div>
              <div className="text-xs text-steel">sets</div>
            </div>
            <div className="bg-ink-700 rounded-xl p-2.5 text-center">
              <div className="text-lg font-bold stat-num text-lime">
                {totalVol >= 1000 ? `${(totalVol / 1000).toFixed(1)}k` : totalVol.toFixed(0)}
              </div>
              <div className="text-xs text-steel">vol {unit}</div>
            </div>
          </div>
        </div>

        {/* Exercise list */}
        <div className="overflow-y-auto flex-1 p-4 space-y-4">
          {workout.exercises.map(ex => (
            <div key={ex.id} className="bg-ink-700 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-ink-600">
                <div className="font-semibold text-white text-sm">{ex.exerciseName}</div>
                <div className="text-xs text-steel mt-0.5">{ex.muscle}</div>
              </div>
              <div className="px-4 py-2">
                <div className="grid grid-cols-3 text-xs text-steel pb-1.5 border-b border-ink-600">
                  <span>Set</span>
                  <span className="text-center">Weight</span>
                  <span className="text-center">Reps</span>
                </div>
                {ex.sets.map((set, idx) => (
                  <div key={set.id} className="grid grid-cols-3 py-1.5 text-sm">
                    <span className="text-steel">{idx + 1}</span>
                    <span className="text-center font-bold stat-num text-white">{set.weight} {unit}</span>
                    <span className="text-center font-bold stat-num text-white">{set.reps}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {workout.notes && (
            <div className="bg-ink-700 rounded-xl p-4">
              <div className="text-xs text-steel uppercase tracking-wider mb-1">Notes</div>
              <p className="text-sm text-white">{workout.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
