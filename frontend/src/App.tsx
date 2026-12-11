
import { BrowserRouter, NavLink, Navigate, Route, Routes } from "react-router";
import Workbench from "./Workbench";
import Analytics from "./Analytics";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">L</div>
            <div>
              <div className="brand-name">LabFlow</div>
              <div className="brand-caption">SCIENTIFIC WORKBENCH</div>
            </div>
          </div>

          <div className="sidebar-label">RESEARCH WORKSPACE</div>

          <nav className="sidebar-nav">
            <NavLink to="/experiments">
              <span className="nav-symbol">▦</span>
              Experiment Workbench
            </NavLink>

            <NavLink to="/analytics">
              <span className="nav-symbol">◫</span>
              Scientific Analytics
            </NavLink>
          </nav>

          <div className="sidebar-bottom">
            <div className="system-status">
              <span className="status-dot" />
              Research environment
            </div>
            <div className="sidebar-footnote">
              Scientific Data Solutions
              <span>LabFlow v1.0 · Prototype</span>
            </div>
          </div>
        </aside>

        <div className="workspace">
          <header className="topbar">
            <div className="breadcrumb">
              Research Platforms <span>/</span> LabFlow
            </div>

            <div className="topbar-right">
              <span className="environment-tag">DEVELOPMENT</span>
              <div className="avatar">LF</div>
            </div>
          </header>

          <main className="main-content">
            <div className="hero">
              <div className="hero-content">
                <div className="hero-eyebrow">
                  SCIENTIFIC RESEARCH OPERATIONS
                </div>
                <h1>Research Data Workbench</h1>
                <p>
                  Manage experiments, connect scientific measurements,
                  and transform laboratory data into actionable insights.
                </p>
              </div>
              <div className="hero-graphic" aria-hidden="true">
                <div className="molecule-circle circle-one" />
                <div className="molecule-circle circle-two" />
                <div className="molecule-circle circle-three" />
                <div className="molecule-line line-one" />
                <div className="molecule-line line-two" />
              </div>
            </div>

            <Routes>
              <Route
                path="/"
                element={<Navigate to="/experiments" replace />}
              />
              <Route path="/experiments" element={<Workbench />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="*" element={<h2>Page not found</h2>} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
