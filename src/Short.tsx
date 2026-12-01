import React from 'react';
import {AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Background, Cta, Fade, Voice, fr, Line} from './Cashflow';
import {Jingle, JingleStinger, jingleDefaults} from './Jingle';

const FONT = '"Inter Display", "Inter", sans-serif';
const C = {white: '#fff', muted: 'rgba(255,255,255,0.65)', orange: '#ff8a2a', green: '#34d399', red: '#ff6b6b', yellow: '#ffcc00', card: 'rgba(255,255,255,0.09)', bg1: '#0b1838'};

export type Scene =
  | {type: 'hook'; lines: Line[]; text: string; clip: string; clipStart?: number; kicker?: string; kickerColor?: string; kickerAt?: number; tag?: string; sfx?: string; contract?: {bank?: string; title: string; rows: [string, string][]; highlightRow?: number; highlightAt?: number; signLabel?: string}}
  | {type: 'number'; lines: Line[]; label: string; from?: string; value: string; color?: string; sub?: string; revealAt?: number}
  | {type: 'compare'; lines: Line[]; title: string; items: {label: string; value: string; color: string; sub?: string; at: number}[]}
  | {type: 'tip'; lines: Line[]; title: string; bullets: string[]; revealAt?: number; badge?: string; badgeColor?: string; icon?: string}
  | {type: 'jingle'; lines: Line[]; variant: 'stinger' | 'full'; dur: number}
  | {type: 'debt'; lines: Line[]; title: string; start: number; from: number; to: number; a: DebtSide; b: DebtSide; note?: string; mode?: 'paid' | 'sum'}
  | {type: 'cta'; lines: Line[]; text: string};

export type DebtSide = {label: string; values: number[]; color: string; dig: number};
export type ShortProps = {scenes: Scene[]; url: string};

const GAP = 6;
const PAD = 10;
const sceneLen = (s: Scene) => s.type === 'jingle' ? fr(s.dur) : s.lines.reduce((a, l) => a + fr(l.dur) + GAP, 0) + PAD + (s.type === 'cta' ? 30 : 0);
const lineStarts = (s: Scene) => s.lines.map((_, i) => s.lines.slice(0, i).reduce((a, l) => a + fr(l.dur) + GAP, 0));
export const shortDuration = (p: ShortProps) => p.scenes.reduce((a, s) => a + sceneLen(s), 0);

// Kleiner Sprecher-Avatar, der bei jedem Sprecherwechsel einblendet
const SpeakerTag: React.FC<{who: 'Bulle' | 'Bagger'}> = ({who}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f, fps, config: {damping: 12}});
  const isB = who === 'Bulle';
  return (
    <div style={{position: 'absolute', bottom: 200, [isB ? 'left' : 'right']: 50, display: 'flex', alignItems: 'center', gap: 14, flexDirection: isB ? 'row' : 'row-reverse', transform: `scale(${p})`, transformOrigin: isB ? 'left center' : 'right center'}}>
      <Img src={staticFile(isB ? 'bulle.png' : 'bagger.png')} style={{width: 150, height: 150, objectFit: 'cover', objectPosition: 'top', borderRadius: 999, border: `6px solid ${isB ? C.orange : C.yellow}`}} />
      <div style={{fontFamily: FONT, background: isB ? C.orange : C.yellow, color: '#141414', fontWeight: 800, fontSize: 34, padding: '8px 22px', borderRadius: 999}}>{isB ? 'BULLE · FINANZEN' : 'BAGGER · IMMOBILIE'}</div>
    </div>
  );
};

// *Wort* im Hook-Text wird gelb hervorgehoben
const Highlight: React.FC<{text: string}> = ({text}) => (
  <>
    {text.split(/(\*[^*]+\*)/g).map((part, i) =>
      part.startsWith('*') && part.endsWith('*') ? (
        <span key={i} style={{color: C.yellow}}>{part.slice(1, -1)}</span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    )}
  </>
);

// Szenen-Hook: Vertrag liegt zur Unterschrift bereit, Unterschrift wird gezogen – STOPP-Stempel knallt drauf
const ContractHook: React.FC<{s: Extract<Scene, {type: 'hook'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const c = s.contract!;
  const K = s.kickerAt ?? 10;
  const H = c.highlightAt ?? 9999;
  const sign = interpolate(f, [0, K], [0.15, 0.85], {extrapolateRight: 'clamp'});
  const st = spring({frame: f - K, fps, config: {damping: 10, mass: 0.7}});
  const stampScale = f < K ? 0 : interpolate(st, [0, 1], [3.2, 1]);
  const shakeAmt = interpolate(f, [K, K + 12], [22, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sx = f >= K ? Math.sin(f * 2.7) * shakeAmt : 0;
  const sy = f >= K ? Math.cos(f * 3.3) * shakeAmt : 0;
  const flash = f < K ? 0 : interpolate(f, [K, K + 4], [0.5, 0], {extrapolateRight: 'clamp'});
  const push = interpolate(f, [0, durationInFrames], [1.0, 1.08]);
  const hl = spring({frame: f - H, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{background: '#000', transform: `translate(${sx}px, ${sy}px)`, fontFamily: FONT}}>
      <AbsoluteFill style={{transform: 'scale(1.1)', filter: 'blur(10px) brightness(0.45)'}}>
        <Loop durationInFrames={Math.round((5 - (s.clipStart || 0)) * fps) - 2}>
          <OffthreadVideo src={staticFile(s.clip)} startFrom={Math.round((s.clipStart || 0) * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Loop>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${push})`}}>
        <div style={{width: 860, background: '#f6f1e6', borderRadius: 14, padding: '56px 60px 50px', transform: 'rotate(-2deg)', boxShadow: '0 40px 90px rgba(0,0,0,0.7)', color: '#1d2433', position: 'relative', marginTop: -170}}>
          <div style={{fontSize: 30, letterSpacing: 6, fontWeight: 800, color: '#6b7280'}}>{c.bank || 'BANK'}</div>
          <div style={{fontSize: 62, fontWeight: 900, marginTop: 6, marginBottom: 30}}>{c.title}</div>
          {c.rows.map(([k, v], i) => {
            const isHl = c.highlightRow === i;
            return (
              <div key={i} style={{display: 'flex', justifyContent: 'space-between', fontSize: 44, padding: '16px 14px', borderBottom: '2px solid #d9d2c2', borderRadius: 10,
                background: isHl ? `rgba(255,204,0,${0.55 * hl})` : 'transparent', transform: isHl ? `scale(${1 + 0.05 * hl})` : undefined}}>
                <span style={{color: '#4b5563', fontWeight: 600}}>{k}</span>
                <span style={{fontWeight: 900}}>{v}</span>
              </div>
            );
          })}
          <div style={{marginTop: 70, position: 'relative', height: 110}}>
            <svg width="600" height="110" viewBox="0 0 600 110" style={{position: 'absolute', left: 0, top: 0}}>
              <path d="M10 80 C 60 10, 90 100, 130 55 S 190 20, 210 70 S 270 95, 300 40 S 360 30, 380 75 S 450 90, 470 50 L 560 60" fill="none" stroke="#1e3a8a" strokeWidth="6" strokeLinecap="round"
                pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sign} />
            </svg>
            <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, borderTop: '3px solid #1d2433', paddingTop: 8, fontSize: 26, color: '#6b7280'}}>{c.signLabel || 'Unterschrift Darlehensnehmer'}</div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: '74%', display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: `scale(${stampScale}) rotate(-9deg)`, border: '14px solid #e11d2e', color: '#e11d2e', fontSize: 140, fontWeight: 900, letterSpacing: 8, padding: '0 40px', borderRadius: 24, background: 'rgba(246,241,230,0.55)', lineHeight: 1.15}}>
              {s.kicker || 'STOPP'}
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {s.sfx !== '' && (
        <Sequence from={K}>
          <Audio src={staticFile(s.sfx || 'sfx/bagger_slam.mp3')} volume={0.6} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const Hook: React.FC<{s: Extract<Scene, {type: 'hook'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  if (s.contract) return <ContractHook s={s} />;
  if (!s.kicker) {
    // Alte Variante (für ältere Specs)
    const t = spring({frame: f - 4, fps, config: {damping: 10}});
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <OffthreadVideo src={staticFile(s.clip)} startFrom={Math.round((s.clipStart || 0) * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.0) 40%, rgba(5,11,28,0.9) 100%)'}} />
        <div style={{position: 'absolute', bottom: 330, left: 50, right: 50, textAlign: 'center', fontFamily: FONT, transform: `scale(${t})`}}>
          <div style={{color: C.white, fontSize: 104, fontWeight: 900, lineHeight: 1.02, whiteSpace: 'pre-line', textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>{s.text}</div>
        </div>
      </AbsoluteFill>
    );
  }
  // Neue Hook: Text steht ab Frame 0 (starkes erstes Bild), Kicker-Zahl knallt rein, Kamera-Push + Shake
  const K = s.kickerAt ?? 9;
  const stamp = interpolate(f, [0, 6], [1.12, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  const kick = spring({frame: f - K, fps, config: {damping: 9, mass: 0.8}});
  const kickScale = f < K ? 0 : interpolate(kick, [0, 1], [2.4, 1]);
  const shakeAmt = interpolate(f, [K, K + 10], [16, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sx = f >= K ? Math.sin(f * 2.7) * shakeAmt : 0;
  const sy = f >= K ? Math.cos(f * 3.3) * shakeAmt : 0;
  const push = interpolate(f, [0, durationInFrames], [1.05, 1.2]);
  const flash = f < K ? 0 : interpolate(f, [K, K + 4], [0.5, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000', transform: `translate(${sx}px, ${sy}px)`}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <OffthreadVideo src={staticFile(s.clip)} startFrom={Math.round((s.clipStart || 0) * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.0) 30%, rgba(5,11,28,0.92) 85%)'}} />
      <div style={{position: 'absolute', bottom: 300, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        {s.tag && (
          <div style={{background: C.red, color: C.white, fontWeight: 900, fontSize: 40, letterSpacing: 2, padding: '10px 28px', borderRadius: 12, transform: `scale(${stamp}) rotate(-2deg)`}}>{s.tag}</div>
        )}
        <div style={{color: C.white, fontSize: 112, fontWeight: 900, lineHeight: 1.0, whiteSpace: 'pre-line', textShadow: '0 8px 30px rgba(0,0,0,0.9)', transform: `scale(${stamp})`}}>
          <Highlight text={s.text} />
        </div>
        <div style={{color: s.kickerColor || C.red, fontSize: (s.kicker.length > 10 ? 120 : 170), fontWeight: 900, lineHeight: 1, letterSpacing: -4, textShadow: '0 10px 40px rgba(0,0,0,0.9)', transform: `scale(${kickScale}) rotate(-3deg)`}}>{s.kicker}</div>
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {s.sfx !== '' && (
        <Sequence from={K}>
          <Audio src={staticFile(s.sfx || 'sfx/bagger_slam.mp3')} volume={0.55} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const NumberScene: React.FC<{s: Extract<Scene, {type: 'number'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 12}});
  const R = s.revealAt ?? 25;
  const b = spring({frame: f - R, fps, config: {damping: 11}});
  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{color: C.muted, fontSize: 52, fontWeight: 700, opacity: a, marginTop: -200}}>{s.label}</div>
      {s.from && (
        <div style={{color: C.white, fontSize: 130, fontWeight: 800, opacity: a, position: 'relative', marginTop: 20}}>
          {s.from}
          <div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 12, background: C.red, transform: `scaleX(${interpolate(f, [R - 8, R + 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`, transformOrigin: 'left', borderRadius: 6}} />
        </div>
      )}
      <div style={{color: s.color || C.green, fontSize: s.value.length > 7 ? 130 : 210, fontWeight: 900, transform: `scale(${s.from || s.revealAt ? b : a})`, opacity: s.from || s.revealAt ? b : a}}>{s.value}</div>
      {s.sub && <div style={{color: C.white, fontSize: 46, fontWeight: 600, textAlign: 'center', maxWidth: 900, whiteSpace: 'pre-line', opacity: s.from || s.revealAt ? b : a}}>{s.sub}</div>}
    </AbsoluteFill>
  );
};

const Compare: React.FC<{s: Extract<Scene, {type: 'compare'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', color: C.white, fontSize: 60, fontWeight: 800, whiteSpace: 'pre-line'}}>{s.title}</div>
      <div style={{position: 'absolute', top: 690, display: 'flex', flexDirection: 'column', gap: 40, width: 920}}>
        {s.items.map((it, i) => {
          const p = spring({frame: f - it.at, fps, config: {damping: 13}});
          return (
            <div key={i} style={{background: C.card, borderRadius: 40, padding: '30px 40px', border: `4px solid ${it.color}`, opacity: p, transform: `translateX(${(1 - p) * (i % 2 ? 300 : -300)}px)`}}>
              <div style={{color: C.muted, fontSize: 40, fontWeight: 700}}>{it.label}</div>
              <div style={{color: it.color, fontSize: 110, fontWeight: 900, lineHeight: 1.05}}>{it.value}</div>
              {it.sub && <div style={{color: C.white, fontSize: 34, fontWeight: 500}}>{it.sub}</div>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Tip: React.FC<{s: Extract<Scene, {type: 'tip'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 500, textAlign: 'center', opacity: a}}>
        <span style={{background: s.badgeColor || C.green, color: s.badgeColor ? C.white : '#0b1838', fontWeight: 900, fontSize: 40, padding: '10px 28px', borderRadius: 999}}>{s.badge || 'PROFI-TIPP'}</span>
        <div style={{color: C.white, fontSize: 72, fontWeight: 900, marginTop: 24, whiteSpace: 'pre-line', lineHeight: 1.1}}>{s.title}</div>
      </div>
      <div style={{position: 'absolute', top: 900, width: 900, display: 'flex', flexDirection: 'column', gap: 26}}>
        {s.bullets.map((b, i) => {
          const p = spring({frame: f - (s.revealAt ?? 15) - i * 18, fps, config: {damping: 13}});
          return (
            <div key={i} style={{display: 'flex', gap: 22, alignItems: 'center', background: C.card, borderRadius: 30, padding: '24px 30px', opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
              <div style={{width: 56, height: 56, borderRadius: 999, background: s.badgeColor || C.green, color: s.badgeColor ? C.white : '#0b1838', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{s.icon || '✓'}</div>
              <div style={{color: C.white, fontSize: 44, fontWeight: 700}}>{b}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};


// Bagger-Duell: wie viel vom Schuldenberg ist schon abgetragen? Balken wachsen Jahr für Jahr, Bagger baggert oben drauf (dig = Größe/Tempo)
const eur = (v: number) => Math.round(v).toLocaleString('de-DE') + ' €';
const Debt: React.FC<{s: Extract<Scene, {type: 'debt'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = s.a.values.length - 1;
  const t = interpolate(f, [s.from, s.to], [0, n], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const yr = Math.floor(t);
  const val = (v: number[]) => v[Math.min(yr, n)] + (v[Math.min(yr + 1, n)] - v[Math.min(yr, n)]) * (t - yr);
  const a0 = spring({frame: f, fps, config: {damping: 12}});
  const sum = s.mode === 'sum';
  const amount = (v: number) => (sum ? v : s.start - v);
  const maxPaid = Math.max(amount(s.a.values[n]), amount(s.b.values[n]));
  const H = 390, BOTTOM = 1170;
  const side = (d: DebtSide, x: number) => {
    const rest = val(d.values);
    const paid = amount(rest);
    const h = Math.max(8, (paid / maxPaid) * H);
    const wob = Math.sin(f * (0.3 + 0.35 * d.dig)) * (3 + 8 * d.dig);
    const size = 100 + 110 * d.dig;
    return (
      <div style={{position: 'absolute', left: x - 170, width: 340, top: 0, height: '100%'}}>
        <div style={{position: 'absolute', top: BOTTOM - h, left: 50, width: 240, height: h, background: `linear-gradient(180deg, ${d.color}, rgba(255,255,255,0.08))`, borderRadius: '24px 24px 12px 12px', boxShadow: `0 0 50px ${d.color}55`}} />
        <Img src={staticFile('bagger.png')} style={{position: 'absolute', left: 170 - size / 2, top: BOTTOM - h - size + 14, width: size, height: size, borderRadius: 999, objectFit: 'cover', objectPosition: 'top', border: `5px solid ${C.yellow}`, transform: `rotate(${wob}deg)`}} />
        <div style={{position: 'absolute', top: BOTTOM - h - size - 72, width: 340, textAlign: 'center', color: d.color, fontSize: 58, fontWeight: 900}}>{eur(paid)}</div>
        <div style={{position: 'absolute', top: BOTTOM + 16, width: 340, textAlign: 'center', color: C.white, fontSize: 34, fontWeight: 800, whiteSpace: 'nowrap'}}>{d.label}</div>
        {!sum && <div style={{position: 'absolute', top: BOTTOM + 64, width: 340, textAlign: 'center', color: C.muted, fontSize: 32, fontWeight: 600}}>Rest: {eur(rest)}</div>}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: a0}}>
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', color: C.white, fontSize: 58, fontWeight: 800, whiteSpace: 'pre-line'}}>{s.title}</div>
      <div style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center', color: C.yellow, fontSize: 84, fontWeight: 900}}>Jahr {Math.min(n, Math.round(t))}</div>
      {side(s.a, 290)}
      {side(s.b, 790)}
      {s.note && <div style={{position: 'absolute', top: BOTTOM + 70, width: '100%', textAlign: 'center', color: C.muted, fontSize: 34, fontWeight: 600}}>{s.note}</div>}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{s: Scene; url: string}> = ({s, url}) => {
  if (s.type === 'debt') return <Debt s={s} />;
  if (s.type === 'jingle') return s.variant === 'full' ? <Jingle {...jingleDefaults} /> : <JingleStinger />;
  if (s.type === 'hook') return <Hook s={s} />;
  if (s.type === 'number') return <NumberScene s={s} />;
  if (s.type === 'compare') return <Compare s={s} />;
  if (s.type === 'tip') return <Tip s={s} />;
  return <Cta p={{ctaText: s.text, url} as any} />;
};

export const Short: React.FC<ShortProps> = (p) => {
  let t = 0;
  const total = shortDuration(p);
  const blocks = p.scenes.map((s) => {
    const from = t;
    const len = sceneLen(s);
    t += len;
    return {s, from, len};
  });
  let lastSpeaker: string | null = null;
  return (
    <AbsoluteFill>
      <Background />
      {blocks.map(({s, from, len}, i) => (
        <Sequence key={i} from={from} durationInFrames={len}>
          <Fade dur={len} noIn={i === 0}>
            <SceneView s={s} url={p.url} />
          </Fade>
        </Sequence>
      ))}
      {blocks.map(({s, from}, i) =>
        lineStarts(s).map((ls, j) => {
          const line = s.lines[j];
          const showTag = s.type !== 'hook' && s.type !== 'cta' && line.speaker !== lastSpeaker;
          lastSpeaker = line.speaker;
          return (
            <React.Fragment key={`${i}-${j}`}>
              <Voice line={s.type === 'cta' ? {...line, capTop: 1480} : line} from={from + ls + 4} />
              {showTag && (
                <Sequence from={from + ls} durationInFrames={fr(line.dur) + GAP + 4}>
                  <SpeakerTag who={line.speaker} />
                </Sequence>
              )}
            </React.Fragment>
          );
        })
      )}
      <Audio src={staticFile('music.mp3')} loop volume={(f) => (blocks.some(({s, from, len}) => s.type === 'jingle' && f >= from - 4 && f < from + len) ? 0 : 1) * 0.09 * interpolate(f, [0, 10, total - 30, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};
