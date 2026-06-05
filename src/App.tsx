import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import ElementZone from '@/pages/ElementZone';
import Market from '@/pages/Market';
import Arena from '@/pages/Arena';
import Guild from '@/pages/Guild';
import Events from '@/pages/Events';
import Leaderboard from '@/pages/Leaderboard';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/tower/:elementType" element={<ElementZone />} />
          <Route path="/market" element={<Market />} />
          <Route path="/arena" element={<Arena />} />
          <Route path="/guild" element={<Guild />} />
          <Route path="/events" element={<Events />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
        </Route>
      </Routes>
    </Router>
  );
}
