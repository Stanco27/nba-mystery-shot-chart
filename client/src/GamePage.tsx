import { useCallback, useEffect, useState } from 'react';
import Court, { type CourtShot } from './Court';
import { getPlayer, type Player } from './api';

export default function GamePage() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMakes, setShowMakes] = useState(true);
  const [showMisses, setShowMisses] = useState(true);

  const loadPlayer = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      setPlayer(await getPlayer(signal));
    } catch {
      if (!signal?.aborted) {
        setError('Could not load a player. Check that the backend is running, then try again.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadPlayer(controller.signal);
    return () => controller.abort();
  }, [loadPlayer]);

  if (!player) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-6 flex flex-col items-center">
        <h1 className="text-3xl font-bold tracking-tight text-orange-500">
          NBA Mystery Shot Chart
        </h1>
        <p className="text-slate-400 mt-4">
          {loading ? 'Loading player…' : error}
        </p>
      </div>
    );
  }

  const madeCount = player.shots.filter((shot) => shot.shot_made_flag === 1).length;
  const missedCount = player.shots.length - madeCount;
  const calculatedFg = player.shots.length
    ? ((madeCount / player.shots.length) * 100).toFixed(1)
    : '0.0';

  const courtShots: CourtShot[] = player.shots
    .filter((shot) =>
      shot.shot_made_flag === 1 ? showMakes : showMisses
    )
    .map((shot) => ({
      loc_x: shot.loc_x,
      loc_y: shot.loc_y,
      shot_made_flag: shot.shot_made_flag,
      action_type: shot.action_type,
      shot_distance: shot.shot_distance,
      shot_zone_basic: shot.shot_zone_basic,
    }));

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold tracking-tight text-orange-500">
        NBA Mystery Shot Chart
      </h1>
      <p className="text-slate-400 text-sm mt-1 mb-4">
        {player.name} · {player.season}
      </p>
      {error && <p className="text-rose-300 text-sm mb-4">{error}</p>}

      <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
        <button
          onClick={() => setShowMakes(!showMakes)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
            showMakes
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          ● Makes ({madeCount})
        </button>

        <button
          onClick={() => setShowMisses(!showMisses)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
            showMisses
              ? 'bg-rose-500/20 border-rose-500 text-rose-300'
              : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}
        >
          ✕ Misses ({missedCount})
        </button>

        <span className="px-3 py-1.5 rounded-full text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300">
          FG%: {madeCount}/{player.shots.length} ({calculatedFg}%)
        </span>
      </div>

      <Court shots={courtShots} />
    </div>
  );
}