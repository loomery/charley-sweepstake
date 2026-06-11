import { useState, useEffect } from "react";

// ============================================================
// WORLD CUP SWEEPSTAKE 2026 — ONE-SHOT EDITION
// Ceefax / teletext style · stateless · no storage
// One person runs the draw, screenshots it, shares it.
// Refresh = gone. That's the point.
// ============================================================

const TEAMS = [
  { id: "MEX", name: "MEXICO", g: "A" }, { id: "RSA", name: "SOUTH AFRICA", g: "A" },
  { id: "KOR", name: "KOREA REPUBLIC", g: "A" }, { id: "CZE", name: "CZECHIA", g: "A" },
  { id: "CAN", name: "CANADA", g: "B" }, { id: "BIH", name: "BOSNIA & HERZ.", g: "B" },
  { id: "QAT", name: "QATAR", g: "B" }, { id: "SUI", name: "SWITZERLAND", g: "B" },
  { id: "BRA", name: "BRAZIL", g: "C" }, { id: "MAR", name: "MOROCCO", g: "C" },
  { id: "HAI", name: "HAITI", g: "C" }, { id: "SCO", name: "SCOTLAND", g: "C" },
  { id: "USA", name: "USA", g: "D" }, { id: "PAR", name: "PARAGUAY", g: "D" },
  { id: "AUS", name: "AUSTRALIA", g: "D" }, { id: "TUR", name: "TURKIYE", g: "D" },
  { id: "GER", name: "GERMANY", g: "E" }, { id: "CUW", name: "CURACAO", g: "E" },
  { id: "CIV", name: "COTE D'IVOIRE", g: "E" }, { id: "ECU", name: "ECUADOR", g: "E" },
  { id: "NED", name: "NETHERLANDS", g: "F" }, { id: "JPN", name: "JAPAN", g: "F" },
  { id: "SWE", name: "SWEDEN", g: "F" }, { id: "TUN", name: "TUNISIA", g: "F" },
  { id: "BEL", name: "BELGIUM", g: "G" }, { id: "EGY", name: "EGYPT", g: "G" },
  { id: "IRN", name: "IR IRAN", g: "G" }, { id: "NZL", name: "NEW ZEALAND", g: "G" },
  { id: "ESP", name: "SPAIN", g: "H" }, { id: "CPV", name: "CABO VERDE", g: "H" },
  { id: "KSA", name: "SAUDI ARABIA", g: "H" }, { id: "URU", name: "URUGUAY", g: "H" },
  { id: "FRA", name: "FRANCE", g: "I" }, { id: "SEN", name: "SENEGAL", g: "I" },
  { id: "IRQ", name: "IRAQ", g: "I" }, { id: "NOR", name: "NORWAY", g: "I" },
  { id: "ARG", name: "ARGENTINA", g: "J" }, { id: "ALG", name: "ALGERIA", g: "J" },
  { id: "AUT", name: "AUSTRIA", g: "J" }, { id: "JOR", name: "JORDAN", g: "J" },
  { id: "POR", name: "PORTUGAL", g: "K" }, { id: "COD", name: "CONGO DR", g: "K" },
  { id: "UZB", name: "UZBEKISTAN", g: "K" }, { id: "COL", name: "COLOMBIA", g: "K" },
  { id: "ENG", name: "ENGLAND", g: "L" }, { id: "CRO", name: "CROATIA", g: "L" },
  { id: "GHA", name: "GHANA", g: "L" }, { id: "PAN", name: "PANAMA", g: "L" },
];
const GROUP_LETTERS = ["A","B","C","D","E","F","G","H","I","J","K","L"];

const C = {
  bg: "#000000", w: "#FFFFFF", y: "#FFFF00", c: "#00FFFF",
  g: "#00FF00", m: "#FF00FF", r: "#FF0000", b: "#0000C8",
};

const teamById = (id) => TEAMS.find((t) => t.id === id);
const pad = (s, n) => String(s).slice(0, n).padEnd(n, " ");
const shuffled = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---- the draw ----
// All 48 teams dealt round-robin to shuffled players.
// If 48 doesn't divide evenly, the remainder means some
// (randomly lucky) players get one extra team.
function runDraw(people) {
  const ids = shuffled(TEAMS.map((t) => t.id));
  const order = shuffled(people);
  const assign = {}; // teamId -> person
  ids.forEach((id, i) => { assign[id] = order[i % order.length]; });
  return assign;
}

// ---- atoms ----
function Row({ children, style }) {
  return <div style={{ whiteSpace: "pre", ...style }}>{children}</div>;
}
function DH({ color = C.y, children }) {
  return (
    <div style={{
      color, transform: "scaleY(1.9)", transformOrigin: "top left",
      marginBottom: "1.1em", whiteSpace: "pre", display: "inline-block",
      fontWeight: "bold",
    }}>{children}</div>
  );
}
function Mosaic({ color = C.b }) {
  return <Row style={{ color, overflow: "hidden" }}>{"▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄"}</Row>;
}
function linkStyle(color) {
  return {
    background: "transparent", border: "none", color, cursor: "pointer",
    fontFamily: "inherit", fontSize: "inherit", fontWeight: "bold", padding: 0,
  };
}
function btnStyle(bg) {
  return {
    background: bg, color: C.bg, border: "none", cursor: "pointer",
    fontFamily: "inherit", fontSize: "inherit", fontWeight: "bold",
    padding: "0.35em 0.9em",
  };
}
const inputStyle = {
  background: "#101010", color: C.y, border: `1px solid ${C.b}`,
  fontFamily: "inherit", fontSize: "inherit", fontWeight: "bold",
  padding: "0.15em 0.4em", width: "100%", boxSizing: "border-box",
  textTransform: "uppercase", outline: "none",
};

function FlickerText({ text, delay = 0, color = C.w }) {
  const CHARS = "▓▒░█▄▀■□#@%&*+=?";
  const [out, setOut] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    let frame = 0, timer;
    const total = 22;
    const start = Date.now() + delay;
    const tick = () => {
      if (Date.now() < start) { timer = setTimeout(tick, 40); return; }
      frame++;
      const settled = Math.floor((frame / total) * text.length);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        if (i < settled) s += text[i];
        else s += text[i] === " " ? " " : CHARS[Math.floor(Math.random() * CHARS.length)];
      }
      setOut(s);
      if (frame >= total) { setOut(text); setDone(true); return; }
      timer = setTimeout(tick, 40);
    };
    tick();
    return () => clearTimeout(timer);
  }, [text, delay]);
  return <span style={{ color: done ? color : C.g }}>{out || "\u00A0"}</span>;
}

// ============================================================
export default function App() {
  const [phase, setPhase] = useState("setup1"); // setup1 | setup2 | drawn
  const [view, setView] = useState("sheet"); // sheet | groups | rules
  const [now, setNow] = useState(new Date());
  const [sweepName, setSweepName] = useState("");
  const [count, setCount] = useState(8);
  const [names, setNames] = useState([]);
  const [err, setErr] = useState("");
  const [draw, setDraw] = useState(null); // { assign, people }
  const [groupIdx, setGroupIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const days = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const dateStr = `${days[now.getDay()]} ${String(now.getDate()).padStart(2,"0")} ${months[now.getMonth()]}`;
  const banner = (sweepName.trim().toUpperCase() || "WC26 SWEEP").slice(0, 14);
  const pageNo = phase !== "drawn" ? "100" : view === "sheet" ? "200" : view === "groups" ? "300" : "500";

  const header = (
    <Row style={{ color: C.w }}>
      <span>P{pad(pageNo, 3)}</span>
      <span style={{ color: C.g }}> {pad(banner, 15)}</span>
      <span>{dateStr} </span>
      <span style={{ color: C.y }}>{hh}:{mm}/{ss}</span>
    </Row>
  );

  // ---------- setup ----------
  const each = Math.floor(48 / count);
  const leftover = 48 - each * count;

  const toNames = () => {
    setNames(Array.from({ length: count }, (_, i) => names[i] || ""));
    setErr("");
    setPhase("setup2");
  };

  const launch = () => {
    const clean = names.map((n) => n.trim()).filter(Boolean);
    if (clean.length !== count) { setErr("EVERY PLAYER NEEDS A NAME"); return; }
    if (new Set(clean.map((n) => n.toUpperCase())).size !== clean.length) {
      setErr("NAMES MUST BE UNIQUE"); return;
    }
    const assign = runDraw(clean);
    setDraw({ assign, people: clean });
    setView("sheet");
    setPhase("drawn");
  };

  const restart = () => {
    setDraw(null); setNames([]); setErr(""); setConfirmRestart(false);
    setPhase("setup1"); setView("sheet");
  };

  // ---------- drawn helpers ----------
  const teamsOf = (p) => TEAMS.filter((t) => draw.assign[t.id] === p);

  const drawAsText = () => {
    let s = `*** ${banner} ***\nWORLD CUP 2026 SWEEPSTAKE\n\n`;
    for (const p of draw.people) {
      s += `${p.toUpperCase()}\n`;
      for (const t of teamsOf(p)) s += ` GRP ${t.g} ${t.name}\n`;
      s += `\n`;
    }
    return s;
  };

  const copyDraw = async () => {
    const text = drawAsText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch (e) {
      // fallback for older browsers / blocked clipboard
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); setCopied(true); } catch (e2) { setErr("COPY FAILED — SCREENSHOT INSTEAD"); }
      document.body.removeChild(ta);
    }
    setTimeout(() => setCopied(false), 2000);
  };

  // ============================================================
  // RENDER
  // ============================================================

  // ---------- setup step 1 ----------
  if (phase === "setup1") {
    return (
      <Screen header={header}>
        <DH color={C.y}>NEW SWEEPSTAKE</DH>
        <Row style={{ color: C.c, marginBottom: "0.3em" }}>NAME YOUR SWEEP (OPTIONAL):</Row>
        <input style={inputStyle} maxLength={14} value={sweepName}
          placeholder="E.G. OFFICE SWEEP"
          onChange={(e) => setSweepName(e.target.value)} />
        <Row style={{ color: C.c, margin: "1em 0 0.3em" }}>HOW MANY PLAYERS?</Row>
        <div style={{ display: "flex", alignItems: "center", gap: "0.8em" }}>
          <button style={btnStyle(C.c)} onClick={() => setCount(Math.max(2, count - 1))}>-</button>
          <span style={{ color: C.y, fontSize: "1.4em" }}>{String(count).padStart(2, "0")}</span>
          <button style={btnStyle(C.c)} onClick={() => setCount(Math.min(48, count + 1))}>+</button>
        </div>
        <Mosaic />
        <Row style={{ color: C.w, marginTop: "0.5em" }}>
          {each} TEAM{each === 1 ? "" : "S"} EACH{leftover > 0 ? ` · ${leftover} LEFT OVER` : " · CLEAN SPLIT"}
        </Row>
        {leftover > 0 && (
          <>
            <Row style={{ color: C.m, marginTop: "0.3em" }}>
              LEFTOVERS ARE DEALT OUT AT RANDOM:
            </Row>
            <Row style={{ color: C.m }}>
              {leftover} LUCKY PLAYER{leftover === 1 ? " GETS" : "S GET"} {each + 1} TEAMS,
            </Row>
            <Row style={{ color: C.m }}>
              THE REST GET {each}. THAT'S FOOTBALL.
            </Row>
          </>
        )}
        <div style={{ marginTop: "1em" }}>
          <button style={btnStyle(C.g)} onClick={toNames}>NEXT: ENTER NAMES &gt;&gt;</button>
        </div>
      </Screen>
    );
  }

  // ---------- setup step 2 ----------
  if (phase === "setup2") {
    return (
      <Screen header={header}>
        <DH color={C.y}>NEW SWEEPSTAKE</DH>
        <Row style={{ color: C.c, marginBottom: "0.5em" }}>ENTER {count} PLAYER NAMES:</Row>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.35em 0.8em" }}>
          {Array.from({ length: count }, (_, i) => (
            <input key={i} style={inputStyle} maxLength={22}
              placeholder={`PLAYER ${i + 1}`} value={names[i] || ""}
              onChange={(e) => {
                const next = [...names]; next[i] = e.target.value; setNames(next);
              }} />
          ))}
        </div>
        {err && <Row style={{ color: C.r, marginTop: "0.6em" }}>{err}</Row>}
        <div style={{ marginTop: "1em", display: "flex", gap: "1em", flexWrap: "wrap" }}>
          <button style={btnStyle(C.c)} onClick={() => setPhase("setup1")}>&lt;&lt; BACK</button>
          <button style={btnStyle(C.y)} onClick={launch}>*** RUN THE DRAW ***</button>
        </div>
        <Row style={{ color: C.m, marginTop: "0.8em" }}>THE DRAW IS PURE RANDOM CHAOS.</Row>
        <Row style={{ color: C.m }}>NO PREVIEWS. NO RE-ROLLS. GOOD LUCK.</Row>
      </Screen>
    );
  }

  // ---------- drawn: nav + screenshot banner ----------
  const FastBtn = ({ color, label, to, active }) => (
    <button onClick={to} style={{ ...linkStyle(color), marginRight: "0.5em" }}>
      <span style={{ background: color, color: C.bg }}>{"\u00A0\u00A0"}</span>
      {" "}<span style={{ textDecoration: active ? "underline" : "none" }}>{label}</span>
    </button>
  );
  const fastext = (
    <div style={{ marginTop: "0.8em", display: "flex", flexWrap: "wrap" }}>
      <FastBtn color={C.r} label="THE DRAW" active={view === "sheet"} to={() => setView("sheet")} />
      <FastBtn color={C.g} label="GROUPS" active={view === "groups"} to={() => setView("groups")} />
      <FastBtn color={C.y} label="RULES" active={view === "rules"} to={() => setView("rules")} />
    </div>
  );

  const screenshotBanner = (
    <>
      <div style={{ margin: "0.2em 0 0.8em" }}>
        <Row style={{ color: C.bg, background: C.r, animation: "ttxBlink 1.2s step-end infinite" }}>
          {" ◤ SCREENSHOT THIS PAGE + SHARE IT ◢"}
        </Row>
        <Row style={{ color: C.r }}>{"REFRESH = DRAW LOST FOREVER"}</Row>
      </div>
      <style>{`
        @keyframes ttxBlink { 50% { opacity: 0.35; } }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; }
        }
      `}</style>
    </>
  );

  // ---------- drawn: the draw sheet ----------
  let rowDelay = 0;
  const sheet = (
    <>
      <DH color={C.y}>THE DRAW</DH>
      {screenshotBanner}
      {draw.people.map((p) => {
        const ts = teamsOf(p);
        const block = (
          <div key={p} style={{ marginBottom: "0.7em" }}>
            <Row style={{ color: C.y }}>
              <FlickerText text={p.toUpperCase()} delay={rowDelay} color={C.y} />
            </Row>
            {ts.map((t) => {
              rowDelay += 180;
              return (
                <Row key={t.id}>
                  <span style={{ color: C.c }}> GRP {t.g} </span>
                  <FlickerText text={t.name} delay={rowDelay} color={C.w} />
                </Row>
              );
            })}
          </div>
        );
        rowDelay += 180;
        return block;
      })}
      <div style={{ marginTop: "1em", display: "flex", gap: "1em", flexWrap: "wrap" }}>
        <button style={btnStyle(copied ? C.g : C.c)} onClick={copyDraw}>
          {copied ? "COPIED!" : "COPY DRAW AS TEXT"}
        </button>
        {!confirmRestart ? (
          <button style={btnStyle(C.r)} onClick={() => setConfirmRestart(true)}>NEW DRAW</button>
        ) : (
          <>
            <button style={btnStyle(C.r)} onClick={restart}>SURE? WIPE IT</button>
            <button style={btnStyle(C.c)} onClick={() => setConfirmRestart(false)}>KEEP</button>
          </>
        )}
      </div>
    </>
  );

  // ---------- drawn: groups ----------
  const gl = GROUP_LETTERS[groupIdx];
  const groups = (
    <>
      <DH color={C.g}>{`GROUP ${gl}`}</DH>
      <Row style={{ color: C.c }}>{pad("TEAM", 17)}{pad("OWNER", 20)}</Row>
      <Mosaic />
      {TEAMS.filter((t) => t.g === gl).map((t) => (
        <Row key={t.id} style={{ color: C.w }}>
          {pad(t.name, 17)}
          <span style={{ color: C.c }}>{pad(draw.assign[t.id].toUpperCase(), 20)}</span>
        </Row>
      ))}
      <Mosaic />
      <div style={{ marginTop: "0.6em", display: "flex", gap: "1.5em" }}>
        <button style={linkStyle(C.y)} onClick={() => setGroupIdx((groupIdx + 11) % 12)}>
          {"<< GRP " + GROUP_LETTERS[(groupIdx + 11) % 12]}
        </button>
        <button style={linkStyle(C.y)} onClick={() => setGroupIdx((groupIdx + 1) % 12)}>
          {"GRP " + GROUP_LETTERS[(groupIdx + 1) % 12] + " >>"}
        </button>
      </div>
      <div style={{ marginTop: "0.5em", display: "flex", flexWrap: "wrap", gap: "0.35em" }}>
        {GROUP_LETTERS.map((l, i) => (
          <button key={l} onClick={() => setGroupIdx(i)}
            style={{
              ...linkStyle(i === groupIdx ? C.bg : C.c),
              background: i === groupIdx ? C.c : "transparent", padding: "0 0.3em",
            }}>{l}</button>
        ))}
      </div>
    </>
  );

  // ---------- drawn: rules ----------
  const rules = (
    <>
      <DH color={C.c}>THE RULES</DH>
      <Row style={{ color: C.y }}>HOW TO WIN</Row>
      <Row style={{ color: C.w }}> OWN THE WORLD CUP WINNERS.</Row>
      <Row style={{ color: C.w }}> THAT'S IT. THAT'S THE GAME.</Row>
      <Row style={{ color: C.y, marginTop: "0.6em" }}>OPTIONAL EXTRAS</Row>
      <Row style={{ color: C.w }}> RUNNER-UP'S OWNER: SMALL PRIZE.</Row>
      <Row style={{ color: C.w }}> FIRST TEAM OUT: BUYS THE DRINKS.</Row>
      <Row style={{ color: C.y, marginTop: "0.6em" }}>EXTRA TEAMS</Row>
      <Row style={{ color: C.w }}> IF 48 DIDN'T SPLIT EVENLY, SOME</Row>
      <Row style={{ color: C.w }}> PLAYERS HAVE ONE MORE TEAM.</Row>
      <Row style={{ color: C.w }}> THEY WERE CHOSEN AT RANDOM.</Row>
      <Row style={{ color: C.m, marginTop: "0.8em" }}>THE DRAW WAS PURE RANDOM CHAOS.</Row>
      <Row style={{ color: C.m }}>COMPLAINTS: PAGE DOES NOT EXIST.</Row>
    </>
  );

  return (
    <Screen header={header} fastext={fastext}>
      {view === "sheet" ? sheet : view === "groups" ? groups : rules}
    </Screen>
  );
}

// ---------- the CRT shell ----------
function Screen({ header, fastext, children }) {
  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0a", display: "flex",
      justifyContent: "center", padding: "12px 4px",
    }}>
      <div style={{ position: "relative", width: "100%", maxWidth: 560 }}>
        <div style={{
          background: C.bg, color: C.w,
          fontFamily: "'Courier New', Courier, monospace",
          fontWeight: "bold",
          fontSize: "clamp(11px, 2.9vw, 16px)",
          lineHeight: 1.35, letterSpacing: "0.02em",
          padding: "14px 12px 18px",
          textShadow: "0 0 4px rgba(120,255,120,0.25)",
          minHeight: 480,
        }}>
          {header}
          <Row>{"\u00A0"}</Row>
          {children}
          {fastext}
        </div>
        <div style={{
          pointerEvents: "none", position: "absolute", inset: 0,
          background:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 1px, transparent 3px)",
        }} />
        <div style={{
          pointerEvents: "none", position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.5) 100%)",
        }} />
      </div>
    </div>
  );
}
