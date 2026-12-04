// Format v2 (ab 04.12.2026): 25–30 s, harte Schnitte, 3D-Figurenclips vollflächig,
// große animierte Zahlen statt Textkarten, kein Jingle, kein Stempel-Intro.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Voice, fr, Line} from './Cashflow';

const FONT = '"Inter Display", "Inter", sans-serif';
const C = {white: '#fff', muted: 'rgba(255,255,255,0.7)', green: '#34d399', red: '#ff5a5a', yellow: '#ffd23f', orange: '#ff8a2a', navy: '#0b1838'};
const STROKE = '0 0 8px #000, 0 8px 24px rgba(0,0,0,0.85), 4px 4px 0 #000, -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000';

export type Row = {label: string; value: number; at: number}; // at = Frame relativ zum Beat
export type Beat = {
  line: Line;
  clip?: string; clipStart?: number; zoom?: number; rate?: number; // vollflächiger 3D-Clip (public/hf/…)
  dim?: number; // Abdunkelung 0…1
  top?: string; // kurzer Text oben (max. 6 Wörter)
  big?: {value: string; color?: string; sub?: string; at?: number; slam?: boolean; countFrom?: number; countTo?: number; unit?: string; strike?: boolean};
  checks?: {text: string; at: number}[];
  stack?: {title?: string; start: number; startLabel: string; rows: Row[]; resultLabel?: string; unknown?: boolean};
  note?: string; // z. B. „Rechenbeispiel, vor Steuern“
};
export type ReelProps = {beats: Beat[]; music?: number};

const GAP = 3;
const beatLen = (b: Beat) => fr(b.line.dur) + GAP;
export const reelDuration = (p: ReelProps) => p.beats.reduce((a, b) => a + beatLen(b), 0) + 6;
const eur = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('de-DE') + ' €';

const Bg: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${30 + Math.sin(f / 40) * 8}%, #1d3a8a 0%, ${C.navy} 72%)`}} />;
};

const ClipBg: React.FC<{b: Beat; len: number}> = ({b, len}) => {
  const f = useCurrentFrame();
  const z = (b.zoom ?? 1.08) + interpolate(f, [0, len], [0, 0.06]);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(b.clip!)} startFrom={Math.round((b.clipStart ?? 0) * 30)} playbackRate={b.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(5,10,30,${0.35 + (b.dim ?? 0.25)}) 0%, rgba(5,10,30,${b.dim ?? 0.25}) 40%, rgba(5,10,30,${0.45 + (b.dim ?? 0.25)}) 100%)`}} />
    </AbsoluteFill>
  );
};

const Big: React.FC<{d: NonNullable<Beat['big']>}> = ({d}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const at = d.at ?? 2;
  const p = spring({frame: f - at, fps, config: {damping: 9, stiffness: 180}});
  const shake = d.slam ? Math.sin((f - at) * 2.3) * interpolate(f - at, [0, 10], [14, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  let text = d.value;
  if (d.countFrom !== undefined && d.countTo !== undefined) {
    const v = interpolate(f - at, [0, 24], [d.countFrom, d.countTo], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    text = eur(v) + (d.unit ?? '');
  }
  return (
    <div style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', fontFamily: FONT, transform: `translateX(${shake}px) scale(${0.4 + 0.6 * p})`, opacity: Math.min(1, p * 1.5)}}>
      <div style={{fontSize: 230, fontWeight: 900, color: d.color ?? C.yellow, textShadow: STROKE, letterSpacing: -6, position: 'relative', display: 'inline-block'}}>
        {text}
        {d.strike && <div style={{position: 'absolute', left: -20, right: -20, top: '52%', height: 22, background: C.red, transform: `rotate(-8deg) scaleX(${interpolate(f - at, [18, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`, borderRadius: 12}} />}
      </div>
      {d.sub && <div style={{fontSize: 64, fontWeight: 800, color: C.white, textShadow: STROKE, marginTop: -10}}>{d.sub}</div>}
    </div>
  );
};

const Checks: React.FC<{items: NonNullable<Beat['checks']>}> = ({items}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 560, left: 90, right: 90, fontFamily: FONT, display: 'flex', flexDirection: 'column', gap: 34}}>
      {items.map((it, i) => {
        const p = spring({frame: f - it.at, fps, config: {damping: 11}});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 28, transform: `translateX(${(1 - p) * -500}px)`, opacity: p, background: 'rgba(8,16,44,0.82)', borderRadius: 28, padding: '26px 34px', border: '3px solid rgba(255,255,255,0.15)'}}>
            <div style={{width: 84, height: 84, borderRadius: 999, background: C.green, color: C.navy, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
            <div style={{fontSize: 60, fontWeight: 800, color: C.white}}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

const Stack: React.FC<{s: NonNullable<Beat['stack']>}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const shown = s.rows.filter((r) => f >= r.at);
  const target = s.start + shown.reduce((a, r) => a + r.value, 0);
  const last = shown.length ? shown[shown.length - 1].at : 0;
  const prev = s.start + shown.slice(0, -1).reduce((a, r) => a + r.value, 0);
  const total = shown.length ? interpolate(f - last, [0, 12], [prev, target], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : s.start;
  const col = total >= 0 ? C.green : C.red;
  const punch = shown.length ? interpolate(f - last, [0, 4, 10], [1, 1.12, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{position: 'absolute', top: 330, left: 70, right: 70, fontFamily: FONT}}>
      {s.title && <div style={{fontSize: 54, fontWeight: 800, color: C.muted, textAlign: 'center', marginBottom: 10}}>{s.title}</div>}
      <div style={{fontSize: 170, fontWeight: 900, color: col, textAlign: 'center', textShadow: STROKE, transform: `scale(${punch})`}}>{eur(total)}</div>
      <div style={{marginTop: 30, background: 'rgba(8,16,44,0.85)', borderRadius: 30, padding: '20px 36px', border: '3px solid rgba(255,255,255,0.12)'}}>
        <RowView label={s.startLabel} value={s.start} p={1} />
        {s.rows.map((r, i) => {
          const p = spring({frame: f - r.at, fps, config: {damping: 12}});
          if (s.unknown && f < r.at) return <RowView key={i} label="? ? ?" value={null} p={1} pulse={f} />;
          return f >= r.at ? <RowView key={i} label={r.label} value={r.value} p={p} /> : <div key={i} style={{height: 96}} />;
        })}
      </div>
    </div>
  );
};
const RowView: React.FC<{label: string; value: number | null; p: number; pulse?: number}> = ({label, value, p, pulse}) => (
  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 96, borderBottom: '2px solid rgba(255,255,255,0.08)', transform: `translateX(${(1 - p) * 300}px)`, opacity: pulse !== undefined ? 0.45 + 0.35 * Math.sin(pulse / 4) : p}}>
    <div style={{fontSize: 48, fontWeight: 700, color: C.white}}>{label}</div>
    <div style={{fontSize: 56, fontWeight: 900, color: value === null ? C.yellow : value >= 0 ? C.green : C.red}}>{value === null ? '?' : eur(value)}</div>
  </div>
);

const BeatView: React.FC<{b: Beat; len: number}> = ({b, len}) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 5], [1.06, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{transform: `scale(${punch})`}}>
      {b.clip ? <ClipBg b={b} len={len} /> : <Bg />}
      {b.top && <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontSize: 76, fontWeight: 900, color: C.white, textShadow: STROKE, lineHeight: 1.05}}>{b.top}</div>}
      {b.big && <Big d={b.big} />}
      {b.checks && <Checks items={b.checks} />}
      {b.stack && <Stack s={b.stack} />}
      {b.note && <div style={{position: 'absolute', top: 1240, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: C.muted, textShadow: STROKE}}>{b.note}</div>}
    </AbsoluteFill>
  );
};

export const Reel: React.FC<ReelProps> = (p) => {
  const total = reelDuration(p);
  let t = 0;
  const blocks = p.beats.map((b) => {const from = t; const len = beatLen(b); t += len; return {b, from, len};});
  blocks[blocks.length - 1].len += 6;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      {blocks.map(({b, from, len}, i) => (
        <Sequence key={i} from={from} durationInFrames={len}>
          <BeatView b={b} len={len} />
          {b.big?.slam && <Sequence from={b.big.at ?? 2}><Audio src={staticFile('sfx/bagger_slam.mp3')} volume={0.35} /></Sequence>}
        </Sequence>
      ))}
      {blocks.map(({b, from}, i) => <Voice key={`v${i}`} line={{...b.line, capTop: b.line.capTop ?? 1380}} from={from + 1} />)}
      <Audio src={staticFile('music.mp3')} loop volume={(f) => (p.music ?? 0.08) * interpolate(f, [0, 6, total - 20, total], [0.6, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};
