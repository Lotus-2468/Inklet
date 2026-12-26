import { useState } from "react";
import { sounds, getSettings, saveSettings, play, stop } from "../services/sound";

export default function SoundSettings() {
  const [s, setS] = useState(getSettings);
  const change = (changes) => {
    const next = { ...s, ...changes };
    setS(next);
    saveSettings(next);
  };

  return (
    <article>
      <h3>Reminder sound</h3>
      <div className="fields">
        <label htmlFor="tone">Tone</label>
        <select id="tone" value={s.type} onChange={(e) => change({ type: e.target.value })}>
          {Object.keys(sounds).map((n) => <option key={n}>{n}</option>)}
        </select>
        <label htmlFor="length">Length</label>
        <select id="length" value={s.seconds} onChange={(e) => change({ seconds: Number(e.target.value) })}>
          {[5, 15, 30, 60].map((n) => <option key={n} value={n}>{n} seconds</option>)}
        </select>
        <label htmlFor="volume">Volume</label>
        <input id="volume" type="range" min="0.1" max="1" step="0.1" value={s.volume}
          onChange={(e) => change({ volume: Number(e.target.value) })} />
      </div>
      <div className="row">
        <button onClick={() => play(s)}>Test</button>
        <button className="ghost" onClick={stop}>Stop</button>
      </div>
      <p>This sound plays while Inklet is open. When it’s closed, your phone’s calendar app controls the sound.</p>
    </article>
  );
}
