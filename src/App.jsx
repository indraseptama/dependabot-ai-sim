import { Link, Redirect, Route, Switch } from 'react-router-dom';
import './index.css';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Settings from './pages/Settings';

/**
 * Main App using react-router-dom v5 API.
 * 
 * Breaking in v6:
 * - <Switch> → <Routes>
 * - <Route component={X}> → <Route element={<X />}>
 * - <Redirect> → <Navigate>
 * 
 * Note: BrowserRouter is applied in main.jsx so tests can use MemoryRouter.
 */
function App() {
  return (
    <>
      <nav className="nav">
        <h1 className="nav-title">📦 Dependabot AI Upgrade Demo</h1>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/settings" className="nav-link">Settings</Link>
        </div>
      </nav>

      <main className="main">
        <Switch>
          <Route exact path="/" component={Home} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/settings" component={Settings} />
          <Redirect from="/home" to="/" />
        </Switch>
      </main>

      <footer className="footer">
        <p>This app intentionally uses outdated packages to trigger Dependabot PRs.</p>
      </footer>
    </>
  );
}

export default App;
