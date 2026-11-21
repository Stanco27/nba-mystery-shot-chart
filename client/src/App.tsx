import GamePage from "./GamePage";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
      <GamePage />
      <p className="mt-2 text-slate-400">
        Tailwind CSS is live and working.
      </p>
    </div>
  );
}