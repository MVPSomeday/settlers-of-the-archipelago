import { createRoot } from "react-dom/client";
import { MIN_PLAYERS, MAX_PLAYERS, WIN_VP } from "@archipelago/rules";

function App() {
  return (
    <main style={{ fontFamily: "sans-serif", padding: 24 }}>
      <h1>Settlers of the Archipelago</h1>
      <p>
        {MIN_PLAYERS} to {MAX_PLAYERS} players, first to {WIN_VP} VP. Lobby and board coming next.
      </p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
