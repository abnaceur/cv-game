import { useEffect, useState } from "react";

export default function GameStatus() {
  const [status, setStatus] = useState({ collectibles: 0, momentum: 0 });
  useEffect(() => {
    const update = ({ detail }) => setStatus({ collectibles: detail.collectibles ?? 0, momentum: Math.round((detail.progress ?? 0) * 100) });
    window.addEventListener("journey-engine-state", update);
    return () => window.removeEventListener("journey-engine-state", update);
  }, []);
  return <aside className="game-status" aria-live="polite"><span><i>◆</i> System nodes <strong>{status.collectibles}</strong></span><span>Momentum <strong>{status.momentum}%</strong></span></aside>;
}
