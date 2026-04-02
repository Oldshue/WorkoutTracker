import type { ExerciseDefinition, Workout } from './types';
import { subDays, format } from 'date-fns';

export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export const EXERCISE_LIBRARY: ExerciseDefinition[] = [
  // Chest
  { id: 'bench-press',       name: 'Bench Press',            muscle: 'Chest',     equipment: 'Barbell' },
  { id: 'incline-bench',     name: 'Incline Bench Press',    muscle: 'Chest',     equipment: 'Barbell' },
  { id: 'db-fly',            name: 'Dumbbell Fly',           muscle: 'Chest',     equipment: 'Dumbbell' },
  { id: 'db-press',          name: 'Dumbbell Press',         muscle: 'Chest',     equipment: 'Dumbbell' },
  { id: 'cable-crossover',   name: 'Cable Crossover',        muscle: 'Chest',     equipment: 'Cable' },
  { id: 'pushup',            name: 'Push-up',                muscle: 'Chest',     equipment: 'Bodyweight' },
  // Back
  { id: 'deadlift',          name: 'Deadlift',               muscle: 'Back',      equipment: 'Barbell' },
  { id: 'pullup',            name: 'Pull-up',                muscle: 'Back',      equipment: 'Bodyweight' },
  { id: 'barbell-row',       name: 'Barbell Row',            muscle: 'Back',      equipment: 'Barbell' },
  { id: 'lat-pulldown',      name: 'Lat Pulldown',           muscle: 'Back',      equipment: 'Cable' },
  { id: 'seated-cable-row',  name: 'Seated Cable Row',       muscle: 'Back',      equipment: 'Cable' },
  { id: 'db-row',            name: 'Dumbbell Row',           muscle: 'Back',      equipment: 'Dumbbell' },
  // Shoulders
  { id: 'ohp',               name: 'Overhead Press',         muscle: 'Shoulders', equipment: 'Barbell' },
  { id: 'db-lateral-raise',  name: 'Lateral Raise',          muscle: 'Shoulders', equipment: 'Dumbbell' },
  { id: 'db-shoulder-press', name: 'Dumbbell Shoulder Press', muscle: 'Shoulders', equipment: 'Dumbbell' },
  { id: 'face-pull',         name: 'Face Pull',              muscle: 'Shoulders', equipment: 'Cable' },
  { id: 'front-raise',       name: 'Front Raise',            muscle: 'Shoulders', equipment: 'Dumbbell' },
  // Arms
  { id: 'barbell-curl',      name: 'Barbell Curl',           muscle: 'Arms',      equipment: 'Barbell' },
  { id: 'db-curl',           name: 'Dumbbell Curl',          muscle: 'Arms',      equipment: 'Dumbbell' },
  { id: 'hammer-curl',       name: 'Hammer Curl',            muscle: 'Arms',      equipment: 'Dumbbell' },
  { id: 'tricep-pushdown',   name: 'Tricep Pushdown',        muscle: 'Arms',      equipment: 'Cable' },
  { id: 'skull-crusher',     name: 'Skull Crusher',          muscle: 'Arms',      equipment: 'Barbell' },
  { id: 'dip',               name: 'Dip',                    muscle: 'Arms',      equipment: 'Bodyweight' },
  // Core
  { id: 'plank',             name: 'Plank',                  muscle: 'Core',      equipment: 'Bodyweight' },
  { id: 'crunch',            name: 'Crunch',                 muscle: 'Core',      equipment: 'Bodyweight' },
  { id: 'ab-rollout',        name: 'Ab Rollout',             muscle: 'Core',      equipment: 'Other' },
  { id: 'leg-raise',         name: 'Hanging Leg Raise',      muscle: 'Core',      equipment: 'Bodyweight' },
  // Legs
  { id: 'squat',             name: 'Back Squat',             muscle: 'Legs',      equipment: 'Barbell' },
  { id: 'front-squat',       name: 'Front Squat',            muscle: 'Legs',      equipment: 'Barbell' },
  { id: 'leg-press',         name: 'Leg Press',              muscle: 'Legs',      equipment: 'Machine' },
  { id: 'leg-curl',          name: 'Leg Curl',               muscle: 'Legs',      equipment: 'Machine' },
  { id: 'leg-ext',           name: 'Leg Extension',          muscle: 'Legs',      equipment: 'Machine' },
  { id: 'lunge',             name: 'Lunge',                  muscle: 'Legs',      equipment: 'Dumbbell' },
  { id: 'calf-raise',        name: 'Calf Raise',             muscle: 'Legs',      equipment: 'Machine' },
  // Glutes
  { id: 'hip-thrust',        name: 'Hip Thrust',             muscle: 'Glutes',    equipment: 'Barbell' },
  { id: 'rdl',               name: 'Romanian Deadlift',      muscle: 'Glutes',    equipment: 'Barbell' },
  { id: 'glute-bridge',      name: 'Glute Bridge',           muscle: 'Glutes',    equipment: 'Bodyweight' },
  { id: 'cable-kickback',    name: 'Cable Kickback',         muscle: 'Glutes',    equipment: 'Cable' },
  // Cardio
  { id: 'treadmill',         name: 'Treadmill',              muscle: 'Cardio',    equipment: 'Machine' },
  { id: 'rowing',            name: 'Rowing Machine',         muscle: 'Cardio',    equipment: 'Machine' },
  { id: 'jump-rope',         name: 'Jump Rope',              muscle: 'Cardio',    equipment: 'Other' },
  { id: 'burpee',            name: 'Burpee',                 muscle: 'Cardio',    equipment: 'Bodyweight' },
];

// Generate realistic sample workout history for the last 4 weeks
export const generateSampleHistory = () => {
  const workouts: Workout[] = [];
  const today = new Date();

  const programs = [
    {
      name: 'Push Day',
      exercises: [
        { id: 'bench-press', sets: [{ w: 80, r: 5 }, { w: 85, r: 5 }, { w: 90, r: 3 }] },
        { id: 'incline-bench', sets: [{ w: 60, r: 8 }, { w: 65, r: 8 }, { w: 65, r: 7 }] },
        { id: 'db-shoulder-press', sets: [{ w: 22, r: 10 }, { w: 24, r: 10 }, { w: 24, r: 8 }] },
        { id: 'db-lateral-raise', sets: [{ w: 12, r: 15 }, { w: 12, r: 12 }, { w: 12, r: 12 }] },
        { id: 'tricep-pushdown', sets: [{ w: 35, r: 12 }, { w: 40, r: 10 }, { w: 40, r: 10 }] },
      ]
    },
    {
      name: 'Pull Day',
      exercises: [
        { id: 'deadlift', sets: [{ w: 120, r: 5 }, { w: 130, r: 5 }, { w: 140, r: 3 }] },
        { id: 'barbell-row', sets: [{ w: 80, r: 6 }, { w: 85, r: 6 }, { w: 85, r: 5 }] },
        { id: 'lat-pulldown', sets: [{ w: 65, r: 10 }, { w: 70, r: 10 }, { w: 70, r: 9 }] },
        { id: 'barbell-curl', sets: [{ w: 40, r: 10 }, { w: 42.5, r: 8 }, { w: 42.5, r: 8 }] },
        { id: 'hammer-curl', sets: [{ w: 16, r: 12 }, { w: 18, r: 10 }, { w: 18, r: 10 }] },
      ]
    },
    {
      name: 'Leg Day',
      exercises: [
        { id: 'squat', sets: [{ w: 100, r: 5 }, { w: 110, r: 5 }, { w: 120, r: 3 }] },
        { id: 'leg-press', sets: [{ w: 180, r: 10 }, { w: 200, r: 8 }, { w: 200, r: 8 }] },
        { id: 'rdl', sets: [{ w: 80, r: 8 }, { w: 90, r: 8 }, { w: 90, r: 7 }] },
        { id: 'leg-curl', sets: [{ w: 55, r: 12 }, { w: 60, r: 10 }, { w: 60, r: 10 }] },
        { id: 'calf-raise', sets: [{ w: 100, r: 15 }, { w: 100, r: 15 }, { w: 100, r: 12 }] },
      ]
    }
  ];

  // Spread workouts over last 28 days — Mon/Wed/Fri pattern
  const workoutDays = [27, 25, 22, 20, 18, 15, 13, 11, 8, 6, 4, 1];
  workoutDays.forEach((daysAgo, i) => {
    const prog = programs[i % 3];
    const d = subDays(today, daysAgo);
    const dateStr = format(d, 'yyyy-MM-dd');
    const startTs = d.toISOString();

    // Slight progressive overload: later workouts are slightly heavier
    const progressFactor = 1 + (i * 0.01);

    const workout = {
      id: uid(),
      name: prog.name,
      date: dateStr,
      startTime: startTs,
      endTime: new Date(d.getTime() + 65 * 60 * 1000).toISOString(),
      exercises: prog.exercises.map(ex => {
        const def = EXERCISE_LIBRARY.find(e => e.id === ex.id)!;
        return {
          id: uid(),
          exerciseId: ex.id,
          exerciseName: def.name,
          muscle: def.muscle,
          sets: ex.sets.map(s => ({
            id: uid(),
            weight: Math.round(s.w * progressFactor * 2) / 2,
            reps: s.r,
            completed: true,
          })),
        };
      }),
    };
    workouts.push(workout);
  });

  return workouts;
};
