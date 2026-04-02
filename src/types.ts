export type MuscleGroup =
  | 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Core'
  | 'Legs' | 'Glutes' | 'Cardio' | 'Full Body';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest', 'Back', 'Shoulders', 'Arms', 'Core',
  'Legs', 'Glutes', 'Cardio', 'Full Body',
];

export const MUSCLE_ICONS: Record<MuscleGroup, string> = {
  Chest: '🫁', Back: '🔙', Shoulders: '🏋️', Arms: '💪',
  Core: '⚡', Legs: '🦵', Glutes: '🍑', Cardio: '🏃', 'Full Body': '🔥',
};

export interface ExerciseDefinition {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: 'Barbell' | 'Dumbbell' | 'Machine' | 'Cable' | 'Bodyweight' | 'Other';
}

export interface LoggedSet {
  id: string;
  weight: number;   // kg or lbs
  reps: number;
  completed: boolean;
  note?: string;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscle: MuscleGroup;
  sets: LoggedSet[];
  note?: string;
}

export interface Workout {
  id: string;
  name: string;
  date: string;        // ISO date string YYYY-MM-DD
  startTime: string;   // ISO timestamp
  endTime?: string;
  exercises: WorkoutExercise[];
  notes?: string;
  isTemplate?: boolean;
}

export type AppView = 'dashboard' | 'workout' | 'history' | 'progress' | 'exercises';
export type WeightUnit = 'kg' | 'lbs';
