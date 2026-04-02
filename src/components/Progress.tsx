import { useState, useMemo } from 'react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import type { Workout, WeightUnit } from '../types';
import { EXERCISE_LIBRARY } from '../data';
import { format, parseISO } from 'date-fns';

interface Props {
  workouts: Workout[];
  unit: WeightUnit;
}

type Metric = 'maxWeight' | 'volume' | 'sets';

const METRIC_LABELS: Record<Metric, string> = {
  maxWeight: 'Max Weight',
  volume: 'Total Volume',
  sets: 'Total Sets',
};

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="bg-ink-800 rounded-2xl p-4 border border-ink-600">
      <div className="text-xs text-steel uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-2xl font-bold stat-num ${accent ? 'text-lime' : 'text-white'}`}>{value}</div>
      {sub && <div className="text-xs text-steel mt-0.5">{sub}</div>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label, unit }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; unit: WeightUnit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-ink-700 border border-ink-500 rounded-xl px-3 py-2 shadow-lg">
      <div className="text-xs text-steel mb-1">{label}</div>
      <div className="text-base font-bold text-lime stat-num">{payload[0].value} {unit}</div>
    </div>
  );
};

export default function Progress({ workouts, unit }: Props) {
  const [selectedExercise, setSelectedExercise] = useState('bench-press');
  const [metric, setMetric] = useState<Metric>('maxWeight');
  const [search, setSearch] = useState('');

  // All exercises that appear in workouts
  const trackedExercises = useMemo(() => {
    const ids = new Set<string>();
    workouts.forEach(w => w.exercises.forEach(e => ids.add(e.exerciseId)));
    return EXERCISE_LIBRARY.filter(e => ids.has(e.id));
  }, [workouts]);

  const filteredExercises = trackedExercises.filter(e =>
    !search || e.name.toLowerCase().includes(search.toLowerCase())
  );

  // Chart data for selected exercise
  const chartData = useMemo(() => {
    const points = workouts
      .filter(w => w.exercises.some(e => e.exerciseId === selectedExercise))
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .map(w => {
        const ex = w.exercises.find(e => e.exerciseId === selectedExercise)!;
        const maxW = Math.max(...ex.sets.map(s => s.weight));
        const vol = ex.sets.reduce((a, s) => a + s.weight * s.reps, 0);
        const sets = ex.sets.length;
        return {
          date: format(parseISO(w.startTime), 'MMM d'),
          maxWeight: maxW,
          volume: Math.round(vol),
          sets,
        };
      });
    return points;
  }, [workouts, selectedExercise]);

  // PR detection
  const pr = useMemo(() => {
    if (!chartData.length) return null;
    return Math.max(...chartData.map(d => d.maxWeight));
  }, [chartData]);

  // Overall stats
  const stats = useMemo(() => {
    const totalWorkouts = workouts.filter(w => !w.isTemplate).length;
    const totalSets = workouts.reduce((a, w) => a + w.exercises.reduce((b, e) => b + e.sets.length, 0), 0);
    const totalVol = workouts.reduce((a, w) =>
      a + w.exercises.reduce((b, e) => b + e.sets.reduce((c, s) => c + s.weight * s.reps, 0), 0), 0
    );
    return { totalWorkouts, totalSets, totalVol };
  }, [workouts]);

  const exDef = EXERCISE_LIBRARY.find(e => e.id === selectedExercise);

  return (
    <div className="space-y-6">
      {/* Overall stats */}
      <div>
        <h3 className="text-xs font-bold text-steel uppercase tracking-wider mb-3">All Time</h3>
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Workouts" value={String(stats.totalWorkouts)} />
          <StatCard label="Total Sets" value={stats.totalSets.toLocaleString()} />
          <StatCard
            label="Total Volume"
            value={stats.totalVol >= 1000000
              ? `${(stats.totalVol / 1000000).toFixed(1)}M`
              : stats.totalVol >= 1000
              ? `${(stats.totalVol / 1000).toFixed(0)}k`
              : String(stats.totalVol)}
            sub={unit}
            accent
          />
        </div>
      </div>

      {/* Exercise progress chart */}
      <div>
        <h3 className="text-xs font-bold text-steel uppercase tracking-wider mb-3">Exercise Progress</h3>

        {/* Exercise search/list */}
        <div className="bg-ink-800 rounded-2xl border border-ink-600 mb-4">
          <div className="p-3 border-b border-ink-600">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tracked exercises..."
              className="w-full bg-ink-700 border border-ink-500 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-lime/40 placeholder-steel transition-colors"
            />
          </div>
          <div className="max-h-40 overflow-y-auto">
            {filteredExercises.map(ex => (
              <button
                key={ex.id}
                onClick={() => setSelectedExercise(ex.id)}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors border-b border-ink-700 last:border-0 ${
                  selectedExercise === ex.id ? 'bg-lime/10 text-lime' : 'text-white hover:bg-ink-700'
                }`}
              >
                <span className="text-sm font-semibold">{ex.name}</span>
                <span className="text-xs text-steel">{ex.muscle}</span>
              </button>
            ))}
            {filteredExercises.length === 0 && (
              <div className="py-6 text-center text-steel text-sm">No exercises logged yet</div>
            )}
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="bg-ink-800 rounded-2xl border border-ink-600 p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-bold text-white">{exDef?.name}</h4>
                {pr !== null && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xs text-steel">PR:</span>
                    <span className="text-sm font-bold text-lime stat-num">{pr} {unit}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-1.5">
                {(['maxWeight', 'volume', 'sets'] as Metric[]).map(m => (
                  <button
                    key={m}
                    onClick={() => setMetric(m)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      metric === m ? 'bg-lime text-ink' : 'bg-ink-600 text-steel hover:text-white'
                    }`}
                  >
                    {METRIC_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>

            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="limeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C8FF00" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#C8FF00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2E2E2E" />
                <XAxis dataKey="date" tick={{ fill: '#8A8A8A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8A8A8A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip unit={unit} />} />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke="#C8FF00"
                  strokeWidth={2.5}
                  fill="url(#limeGrad)"
                  dot={{ fill: '#C8FF00', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#C8FF00', stroke: '#0F0F0F', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartData.length === 0 && filteredExercises.length > 0 && (
          <div className="bg-ink-800 rounded-2xl border border-ink-600 p-8 text-center">
            <p className="text-steel text-sm">No data for this exercise yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
