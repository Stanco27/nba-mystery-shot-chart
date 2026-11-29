import { useCallback, useEffect, useState } from 'react';
import Court, { type CourtShot } from './Court';
import { getPlayer, type Player } from './api';

export default function GamePage() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMakes, setShowMakes] = useState(true);
  const [showMisses, setShowMisses] = useState(true);
  const [hints, setHints] = useState(3);
  const [guesses, setGuesses] = useState(0);
  const [guess, setGuess] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [guessResult, setGuessResult] = useState<string | null>(null);

  const changeHints = (amount: number) => {
    setHints((current) => Math.min(3, Math.max(0, current + amount)));
  };

  const handleGuessSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const normalizedGuess = guess.trim();
    if (!normalizedGuess || !player || gameOver) return;

    setGuesses((current) => current + 1);

    if (normalizedGuess.toLowerCase() === player.name.toLowerCase()) {
      setGuessResult('Correct!');
      setGameOver(true);
    } else {
      setGuessResult('Incorrect guess.');
    }

    setGuess('');
  };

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

        <div className="flex items-center rounded-full border border-slate-800 bg-slate-900">
          <button
            type="button"
            onClick={() => changeHints(-1)}
            disabled={hints === 0}
            aria-label="Remove one hint"
            className="px-3 py-1.5 text-slate-300 disabled:cursor-not-allowed disabled:text-slate-600"
          >
            −
          </button>
          <span className="min-w-20 px-2 py-1.5 text-center text-xs font-mono text-slate-300">
            Hints ({hints})
          </span>
          <button
            type="button"
            onClick={() => changeHints(1)}
            disabled={hints === 3}
            aria-label="Add one hint"
            className="px-3 py-1.5 text-slate-300 disabled:cursor-not-allowed disabled:text-slate-600"
          >
            +
          </button>
        </div>
      </div>

      <Court shots={courtShots} />
      <form
        onSubmit={handleGuessSubmit}
        className="mt-5 flex flex-col items-center gap-3 w-full max-w-sm"
      >
        <input
          type="text"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Enter your guess..."
          disabled={gameOver}
          className="w-full rounded-lg px-4 py-2 bg-slate-800 text-slate-300 placeholder:text-slate-500 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={gameOver || guess.trim().length === 0}
          className="rounded-lg border border-orange-500 bg-orange-500/20 px-4 py-2 text-sm font-medium text-orange-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Submit Guess
        </button>
        {guessResult && (
          <p className={gameOver ? 'text-emerald-300' : 'text-rose-300'}>
            {guessResult} {guesses > 0 && `(${guesses} ${guesses === 1 ? 'guess' : 'guesses'})`}
          </p>
        )}
      </form>
    </div>
  );
}