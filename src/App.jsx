import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";
import Navbar from "./Components/Navbar";
import Dashboard from "./pages/Dashboard";
import MiniSwap from "./pages/Miniswap";
import Liquidity from "./pages/liquidity";
import Vault from "./pages/Vault";
import History from "./pages/History";


function App() {
  return (
    <BrowserRouter>

      <div className="ev-app">

        <Navbar />

        <main className="ev-page-content">

          <Routes>

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/swap"
              element={<MiniSwap />}
            />

            <Route
              path="/liquidity"
              element={<Liquidity />}
            />

            <Route
              path="/vault"
              element={<Vault />}
            />

            <Route
              path="/history"
              element={<History />}
            />

          </Routes>

        </main>

      </div>

    </BrowserRouter>
  );
}

export default App;