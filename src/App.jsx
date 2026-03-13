import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import GuardianPOV from './pages/GuardianPOV';
import SeniorPOV from './pages/SeniorPOV';
import YouthPOV from './pages/YouthPOV';
import DualPOV from './pages/DualPOV';
import './App.css';

function Home() {
  return (
    <div className="landing-page">
      <h1>TrustNet AI Prototype</h1>
      <p>Select a Point of View to Present:</p>
      <div className="pov-links">
        <Link to="/guardian" className="pov-card">
          <h2>👨‍💻 POV 1: The Guardian</h2>
          <p>Dashboard for the tech-savvy protector.</p>
        </Link>
        <Link to="/senior" className="pov-card">
          <h2>👴 POV 2: The Senior</h2>
          <p>Zero-friction protection and panic button.</p>
        </Link>
        <Link to="/youth" className="pov-card">
          <h2>🧑‍🎓 POV 3: The Youth</h2>
          <p>Reality check against FOMO crypto ads.</p>
        </Link>
      </div>

      <div style={{ marginTop: '4rem' }}>
        <Link to="/dual" className="btn-primary" style={{ padding: '16px 32px', fontSize: '1.2rem', background: 'linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)', boxShadow: '0 10px 25px rgba(139, 92, 246, 0.4)' }}>
          🚀 Start Live Presentation Mode (Split Screen)
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/guardian" element={<GuardianPOV />} />
        <Route path="/senior" element={<SeniorPOV />} />
        <Route path="/youth" element={<YouthPOV />} />
        <Route path="/dual" element={<DualPOV />} />
      </Routes>
    </Router>
  );
}

export default App;
