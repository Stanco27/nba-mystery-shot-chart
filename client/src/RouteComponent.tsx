import { Navigate, Route, Routes } from 'react-router-dom';
import MainMenu from './MainMenu';
import GamePage from './GamePage';

export default function RouteComponent() {
  return (
    <Routes>
      <Route path="/" element={<MainMenu />} />
      <Route path="/game/:level" element={<GamePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
