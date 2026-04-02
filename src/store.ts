import type { Workout, WeightUnit } from './types';
import { generateSampleHistory } from './data';

const WORKOUTS_KEY = 'lift_workouts';
const UNIT_KEY     = 'lift_unit';

export const loadWorkouts = (): Workout[] => {
  try {
    const raw = localStorage.getItem(WORKOUTS_KEY);
    if (raw) return JSON.parse(raw);
    const sample = generateSampleHistory();
    saveWorkouts(sample);
    return sample;
  } catch { return []; }
};

export const saveWorkouts = (w: Workout[]) =>
  localStorage.setItem(WORKOUTS_KEY, JSON.stringify(w));

export const loadUnit = (): WeightUnit => {
  return (localStorage.getItem(UNIT_KEY) as WeightUnit) || 'kg';
};
export const saveUnit = (u: WeightUnit) =>
  localStorage.setItem(UNIT_KEY, u);
