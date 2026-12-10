import { createRoot } from "react-dom/client";
import { WIN_VP } from "@archipelago/rules";
import { LobbyApp } from "./Lobby";

function App() {
  return (
    <main style={{ fontFamily: "sans-serif", padding: 24 }}>
      <h1>Settlers of the Archipelago</h1>
      <p>6 to 10 players, first to {WIN_VP} VP.</p>
      <LobbyApp />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
