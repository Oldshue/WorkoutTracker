import { useState, useEffect, useRef } from 'react';
import type { Workout, WorkoutExercise, LoggedSet, WeightUnit } from '../types';
import { EXERCISE_LIBRARY, uid } from '../data';
import { differenceInSeconds } from 'date-fns';

interface Props {
  workout: Workout;
  unit: WeightUnit;
  onSave: (w: Workout) => void;
  onDiscard: () => void;
  previousWorkouts: Workout[];
}

function ExercisePicker({ onPick, onClose }: { onPick: (id: string, name: string, muscle: string) => void; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const groups = ['All', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Legs', 'Glutes', 'Cardio'];

  const results = EXERCISE_LIBRARY.filter(e =>
    (filter === 'All' || e.muscle === filter) &&
    (!search || e.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center fade-in">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative w-full sm:w-[480px] bg-ink-800 rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col slide-up" style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
        <div className="p-5 border-b border-ink-600">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Add Exercise</h2>
            <button onClick={onClose} className="text-steel hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <input
            autoFocus
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search exercises..."
            className="w-full bg-ink-700 border border-ink-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-lime/50 placeholder-steel transition-colors"
          />
          <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1 scrollbar-none">
            {groups.map(g => (
              <button
                key={g}
                onClick={() => setFilter(g)}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  filter === g
                    ? 'bg-lime text-ink font-bold'
                    : 'bg-ink-600 text-steel hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-y-auto flex-1">
          {results.map(ex => (
            <button
              key={ex.id}
              onClick={() => { onPick(ex.id, ex.name, ex.muscle); onClose(); }}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-ink-700 transition-colors text-left border-b border-ink-700 last:border-0"
            >
              <div>
                <div className="font-semibold text-sm text-white">{ex.name}</div>
                <div className="text-xs text-steel mt-0.5">{ex.muscle} · {ex.equipment}</div>
              </div>
              <svg className="w-4 h-4 text-steel" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          ))}
          {results.length === 0 && (
            <div className="py-12 text-center text-steel text-sm">No exercises found</div>
          )}
        </div>
      </div>
    </div>
  );
}

function SetRow({
  set, idx, unit, onUpdate, onDelete, prevSet
}: {
  set: LoggedSet; idx: number; unit: WeightUnit;
  onUpdate: (id: string, field: 'weight' | 'reps', val: number) => void;
  onDelete: (id: string) => void;
  prevSet?: LoggedSet;
}) {
  const [w, setW] = useState(set.weight > 0 ? String(set.weight) : '');
  const [r, setR] = useState(set.reps > 0 ? String(set.reps) : '');

  const commitW = () => { const n = parseFloat(w); if (!isNaN(n)) onUpdate(set.id, 'weight', n); };
  const commitR = () => { const n = parseInt(r); if (!isNaN(n)) onUpdate(set.id, 'reps', n); };

  return (
    <div className={`flex items-center gap-3 py-2.5 transition-all ${set.completed ? 'opacity-100' : 'opacity-90'}`}>
      {/* Set number */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
        set.completed ? 'bg-lime text-ink' : 'bg-ink-600 text-steel'
      }`}>
        {idx + 1}
      </div>

      {/* Previous */}
      <div className="w-16 text-center text-xs text-steel hidden sm:block">
        {prevSet ? `${prevSet.weight}×${prevSet.reps}` : '—'}
      </div>

      {/* Weight input */}
      <div className="flex-1">
        <div className="relative">
          <input
            type="number"
            value={w}
            onChange={e => setW(e.target.value)}
            onBlur={commitW}
            placeholder={prevSet ? String(prevSet.weight) : '0'}
            className="w-full bg-ink-700 border border-ink-500 rounded-lg px-3 py-2 text-center text-sm font-bold stat-num text-white outline-none focus:border-lime/60 transition-colors"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-steel pointer-events-none">{unit}</span>
        </div>
      </div>

      {/* × */}
      <span className="text-steel text-sm">×</span>

      {/* Reps input */}
      <div className="flex-1">
        <input
          type="number"
          value={r}
          onChange={e => setR(e.target.value)}
          onBlur={commitR}
          placeholder={prevSet ? String(prevSet.reps) : '0'}
          className="w-full bg-ink-700 border border-ink-500 rounded-lg px-3 py-2 text-center text-sm font-bold stat-num text-white outline-none focus:border-lime/60 transition-colors"
        />
      </div>

      {/* Done / Delete */}
      <button
        onClick={() => onDelete(set.id)}
        className="w-7 h-7 flex-shrink-0 flex items-center justify-center text-steel hover:text-red-hot transition-colors"
        title="Remove set"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>
  );
}

export default function WorkoutLogger({ workout, unit, onSave, onDiscard, previousWorkouts }: Props) {
  const [exercises, setExercises] = useState<WorkoutExercise[]>(workout.exercises);
  const [showPicker, setShowPicker] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState(workout.notes ?? '');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const start = new Date(workout.startTime).getTime();
    timerRef.current = setInterval(() => {
      setElapsed(differenceInSeconds(new Date(), new Date(start)));
    }, 1000);
    return () => { if (timerRef.current !== null) clearInterval(timerRef.current); };
  }, [workout.startTime]);

  const fmtElapsed = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const addExercise = (exId: string, exName: string, muscle: string) => {
    const newEx: WorkoutExercise = {
      id: uid(),
      exerciseId: exId,
      exerciseName: exName,
      muscle: muscle as WorkoutExercise['muscle'],
      sets: [{ id: uid(), weight: 0, reps: 0, completed: false }],
    };
    setExercises(prev => [...prev, newEx]);
  };

  const addSet = (exId: string) => {
    setExercises(prev => prev.map(ex => {
      if (ex.id !== exId) return ex;
      const last = ex.sets[ex.sets.length - 1];
      return {
        ...ex,
        sets: [...ex.sets, {
          id: uid(),
          weight: last?.weight || 0,
          reps: last?.reps || 0,
          completed: false,
        }],
      };
    }));
  };

  const updateSet = (exId: string, setId: string, field: 'weight' | 'reps', val: number) => {
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : {
        ...ex,
        sets: ex.sets.map(s =>
          s.id !== setId ? s : { ...s, [field]: val, completed: s.weight > 0 && s.reps > 0 }
        )
      }
    ));
  };

  const deleteSet = (exId: string, setId: string) => {
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : { ...ex, sets: ex.sets.filter(s => s.id !== setId) }
    ).filter(ex => ex.sets.length > 0));
  };

  const deleteExercise = (exId: string) => {
    setExercises(prev => prev.filter(ex => ex.id !== exId));
  };

  // Get previous workout data for an exercise
  const getPrevData = (exerciseId: string, setIdx: number): LoggedSet | undefined => {
    for (const w of [...previousWorkouts].reverse()) {
      const ex = w.exercises.find(e => e.exerciseId === exerciseId);
      if (ex && ex.sets[setIdx]) return ex.sets[setIdx];
    }
    return undefined;
  };

  const totalSets = exercises.reduce((a, ex) => a + ex.sets.length, 0);
  const completedSets = exercises.reduce((a, ex) => a + ex.sets.filter(s => s.completed).length, 0);

  const handleFinish = () => {
    const done: Workout = {
      ...workout,
      exercises,
      notes: notes.trim() || undefined,
      endTime: new Date().toISOString(),
    };
    onSave(done);
  };

  return (
    <div className="min-h-screen bg-ink pb-32">
      {/* Sticky header */}
      <div className="sticky top-0 z-30 bg-ink-800/95 backdrop-blur-md border-b border-ink-600">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-white text-base leading-none">{workout.name}</h2>
            <div className="text-lime text-sm font-mono font-bold mt-0.5 stat-num">{fmtElapsed(elapsed)}</div>
          </div>

          {/* Progress */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs text-steel">Sets done</div>
              <div className="text-sm font-bold stat-num text-white">{completedSets} / {totalSets}</div>
            </div>
            <div className="w-16 h-2 bg-ink-600 rounded-full overflow-hidden">
              <div
                className="h-full bg-lime rounded-full transition-all duration-500"
                style={{ width: totalSets > 0 ? `${(completedSets / totalSets) * 100}%` : '0%' }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onDiscard}
              className="px-3 py-1.5 text-sm text-steel hover:text-white transition-colors"
            >
              Discard
            </button>
            <button
              onClick={handleFinish}
              className="px-4 py-1.5 bg-lime hover:bg-lime-dim text-ink text-sm font-bold rounded-lg transition-colors"
            >
              Finish
            </button>
          </div>
        </div>
      </div>

      {/* Exercise list */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {exercises.length === 0 && (
          <div className="py-16 text-center">
            <div className="text-5xl mb-4">🏋️</div>
            <p className="text-steel text-sm">No exercises yet.</p>
            <p className="text-steel/60 text-xs mt-1">Tap below to add your first exercise.</p>
          </div>
        )}

        {exercises.map(ex => (
          <div key={ex.id} className="bg-ink-800 rounded-2xl overflow-hidden border border-ink-600 slide-up">
            {/* Exercise header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-ink-600">
              <div>
                <div className="font-bold text-white">{ex.exerciseName}</div>
                <div className="text-xs text-steel mt-0.5">{ex.muscle}</div>
              </div>
              <button
                onClick={() => deleteExercise(ex.id)}
                className="text-steel hover:text-red-hot transition-colors p-1"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
              </button>
            </div>

            {/* Column headers */}
            <div className="flex items-center gap-3 px-4 pt-2.5 pb-1 text-xs text-steel">
              <div className="w-7 text-center">Set</div>
              <div className="w-16 text-center hidden sm:block">Prev</div>
              <div className="flex-1 text-center">Weight</div>
              <span className="invisible text-sm">×</span>
              <div className="flex-1 text-center">Reps</div>
              <div className="w-7" />
            </div>

            {/* Sets */}
            <div className="px-4 pb-2">
              {ex.sets.map((set, idx) => (
                <SetRow
                  key={set.id}
                  set={set}
                  idx={idx}
                  unit={unit}
                  onUpdate={(id, field, val) => updateSet(ex.id, id, field, val)}
                  onDelete={(id) => deleteSet(ex.id, id)}
                  prevSet={getPrevData(ex.exerciseId, idx)}
                />
              ))}
            </div>

            <div className="px-4 pb-4">
              <button
                onClick={() => addSet(ex.id)}
                className="w-full py-2 border border-dashed border-ink-500 rounded-lg text-xs font-semibold text-steel hover:text-lime hover:border-lime/40 transition-colors"
              >
                + Add Set
              </button>
            </div>
          </div>
        ))}

        {/* Add exercise */}
        <button
          onClick={() => setShowPicker(true)}
          className="w-full py-4 border-2 border-dashed border-ink-500 rounded-2xl text-sm font-bold text-steel hover:text-lime hover:border-lime/50 transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
          </svg>
          Add Exercise
        </button>

        {/* Notes */}
        <div>
          <label className="text-xs text-steel uppercase tracking-wider font-semibold block mb-2">Workout Notes</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="How did it feel today?"
            rows={2}
            className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-sm text-white outline-none resize-none focus:border-lime/40 transition-colors placeholder-ink-500"
          />
        </div>
      </div>

      {showPicker && (
        <ExercisePicker
          onPick={addExercise}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
