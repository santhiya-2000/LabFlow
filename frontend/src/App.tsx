
import { BrowserRouter, NavLink, Navigate, Route, Routes } from "react-router";
import Workbench from "./Workbench";
import "./App.css";
import Analytics from "./Analytics";

function App() {
  return (
    <BrowserRouter>
      <main>
        <h1>LabFlow</h1>
        <p>Scientific Research Workbench</p>

        <nav>
          <NavLink to="/experiments">Workbench</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
        </nav>

        <Routes>
          <Route path="/" element={<Navigate to="/experiments" replace />} />
          <Route path="/experiments" element={<Workbench />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="*" element={<h2>Page not found</h2>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
