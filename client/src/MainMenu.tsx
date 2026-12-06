import { Link } from 'react-router-dom'

const MainMenu = () => {
  const levels = [
    { label: 'Casual', path: 'casual' },
    { label: 'Intermediate', path: 'intermediate' },
    { label: 'Ball Knower', path: 'ball-knower' },
  ]

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-4xl font-bold text-orange-500">
        NBA Mystery Shot Chart
      </h1>

      <div className="flex flex-wrap justify-center gap-4">
        {levels.map((level) => (
          <Link
            key={level.path}
            to={`/game/${level.path}`}
            className="rounded-lg border border-orange-500 bg-orange-500/20 px-6 py-3 font-semibold text-orange-300 transition hover:-translate-y-0.5 hover:bg-orange-500/30"
          >
            {level.label}
          </Link>
        ))}
      </div>
    </main>
  )
}

export default MainMenu