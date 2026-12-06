import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Court, { type CourtShot } from './Court';
import { getPlayer, type Player } from './api';
import GameDone from './GameDone';

export default function GamePage() {
  const { level } = useParams<{ level: string }>();
  const levelName = level
    ? level.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ')
    : 'Unknown';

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
  const [revealedStats, setRevealedStats] = useState<string[]>(['PTS', 'FG%']);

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
      setGameOver(guesses + 1 >= 3);
    }

    setGuess('');
  };

  const loadPlayer = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      setPlayer(await getPlayer(signal));
      setRevealedStats(['PPG', 'FG%']);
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
        <p className="text-slate-400 mt-2">
          Level: <span className="font-semibold text-white">{levelName}</span>
        </p>
        <p className="text-slate-400 mt-4">
          {loading ? 'Loading player…' : error}
        </p>
        <Link
          to="/"
          className="mt-6 rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:border-orange-500"
        >
          Back to Menu
        </Link>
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

  const revealStat = (statName: string) => {
    if (hints === 0 || revealedStats.includes(statName)) return;

    setRevealedStats((current) => [...current, statName]);
    setHints((current) => Math.max(0, current - 1));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold tracking-tight text-orange-500">
        NBA Mystery Shot Chart
      </h1>
      <p className="text-slate-400 text-sm mt-1 mb-4">
        Level: <span className="font-semibold text-white">{levelName}</span>
      </p>
      <Link
        to="/"
        className="mb-4 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-orange-500 hover:text-orange-300"
      >
        Back to Menu
      </Link>

      <p className="text-slate-400 text-sm mb-4">
        Played for the {player.team_name} in the {player.season} season.
      </p>
      {error && <p className="text-rose-300 text-sm mb-4">{error}</p>}

      <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
        <button
          onClick={() => setShowMakes(!showMakes)}
          className={`cursor-pointer px-4 py-1.5 rounded-full text-sm font-medium border transition duration-200 hover:-translate-y-0.5 ${showMakes
            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
            : 'bg-slate-900 border-slate-700 text-slate-500'}`}
        >
          ● Makes ({madeCount})
        </button>

        <button
          onClick={() => setShowMisses(!showMisses)}
          className={`cursor-pointer px-4 py-1.5 rounded-full text-sm font-medium border transition duration-200 hover:-translate-y-0.5 ${showMisses
            ? 'bg-rose-500/20 border-rose-500 text-rose-300'
            : 'bg-slate-900 border-slate-700 text-slate-500'}`}
        >
          ✕ Misses ({missedCount})
        </button>

        <div className="flex items-center rounded-full border border-slate-800 bg-slate-900">
          <span className="px-4 py-1.5 rounded-full text-sm font-medium border transition">
            Hints ({hints})
          </span>
        </div>
      </div>

      <div className="grid w-full max-w-7xl grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
        <div className="h-full w-full min-w-0">
          <Court shots={courtShots} />
        </div>

        <aside className="flex h-full w-full flex-col rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-300">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Season Stats
          </h2>
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-5 gap-2 lg:grid-cols-2">
            { [
              { name: 'PPG', value: player.stats[0].points },
              { name: 'FG%', value: `${player.stats[0].field_goal_pct}%` },
              { name: '3P%', value: `${player.stats[0].three_point_pct}%` },
              { name: 'FT%', value: `${player.stats[0].free_throw_pct}%` },
              { name: 'APG', value: player.stats[0].assists },
              { name: 'RPG', value: player.stats[0].rebounds },
              { name: 'STL', value: player.stats[0].steals },
              { name: 'BLK', value: player.stats[0].blocks },
              { name: 'TOV', value: player.stats[0].turnovers },
              { name: 'MIN', value: player.stats[0].minutes },
            ].map((stat) => {
              const isRevealed = revealedStats.includes(stat.name);

              return (
                <button
                  type="button"
                  key={stat.name}
                  onClick={() => revealStat(stat.name)}
                  disabled={isRevealed || hints === 0}
                  aria-label={isRevealed ? `${stat.name}: ${stat.value}` : `Reveal ${stat.name} for one hint`}
                  className={`flex h-full min-h-12 items-center justify-between rounded-lg border px-3 py-2 text-left transition duration-200 ${
                    isRevealed
                      ? 'cursor-default border-emerald-500/50 bg-emerald-500/10'
                      : 'cursor-pointer border-slate-700 bg-slate-800 hover:-translate-y-0.5 hover:border-orange-500 hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-50'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {stat.name}
                  </span>
                  <strong className={isRevealed ? 'text-base text-white' : 'text-slate-600'}>
                    {isRevealed ? stat.value : '•••'}
                  </strong>
                </button>
              );
            }) }
          </div>
        </aside>
      </div>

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
          <p className={gameOver && guessResult === 'Correct!' ? 'text-emerald-400' : 'text-rose-400' }>
            {guessResult} {guesses > 0 && `(${guesses} ${guesses === 1 ? 'guess' : 'guesses'})`}
          </p>
        )}
      </form>
      {gameOver && (
        <GameDone
          playerName={player.name}
          correctGuess={guessResult === 'Correct!'}
        />
      )}
    </div>
  );
}