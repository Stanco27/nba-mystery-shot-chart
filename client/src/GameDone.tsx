interface GameDoneProps {
  playerName: string;
  correctGuess: boolean;
}

export default function GameDone({ playerName, correctGuess }: GameDoneProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
        <h2 className={`mb-3 text-2xl font-bold ${correctGuess ? 'text-emerald-400' : 'text-rose-400'}`}>
          {correctGuess ? 'Correct!' : 'Game Over'}
        </h2>
        <p className="mb-5 text-slate-300">
          The player was <strong className="text-white">{playerName}</strong>
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-white hover:bg-emerald-600"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}