import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

const FONT = '"Inter Display", "Inter", sans-serif';
const C = {white: '#fff', muted: 'rgba(255,255,255,0.65)', orange: '#ff8a2a', green: '#34d399', red: '#ff6b6b', yellow: '#ffcc00', card: 'rgba(255,255,255,0.09)', bg1: '#0b1838'};
const eur = (v: number, signed = false) => {
  const s = Math.round(Math.abs(v)).toLocaleString('de-DE');
  return `${v < 0 ? '−' : signed ? '+' : ''}${s} €`;
};

export type PropCard = {label: string; value: string; sub?: string; color?: string; at: number};

// --- Szene: Bagger stellt die Beispiel-Immobilie vor ---
export const PropertyScene: React.FC<{title: string; cards: PropCard[]}> = ({title, cards}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ground = spring({frame: f, fps, config: {damping: 16}});
  const walls = spring({frame: f - 6, fps, config: {damping: 13}});
  const roof = spring({frame: f - 14, fps, config: {damping: 10, mass: 0.8}});
  const lights = interpolate(f, [24, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const titleIn = spring({frame: f - 4, fps, config: {damping: 14}});
  const bob = Math.sin(f / 12) * 6;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', opacity: titleIn, transform: `translateY(${(1 - titleIn) * 20}px)`}}>
        <span style={{background: C.yellow, color: '#141414', fontWeight: 800, fontSize: 36, padding: '8px 24px', borderRadius: 999}}>BEISPIEL</span>
        <div style={{color: C.white, fontSize: 58, fontWeight: 800, marginTop: 16}}>{title}</div>
      </div>

      {/* Haus */}
      <svg width="1080" height="560" viewBox="0 0 1080 560" style={{position: 'absolute', top: 560, transform: `translateY(${bob}px)`}}>
        <ellipse cx="540" cy="520" rx={320 * ground} ry="26" fill="rgba(0,0,0,0.35)" />
        <g transform={`translate(540 510) scale(1 ${walls}) translate(-540 -510)`}>
          <rect x="330" y="250" width="420" height="260" rx="18" fill="#f3efe6" />
          <rect x="330" y="250" width="420" height="30" fill="#e3ddd0" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={365 + i * 130} y="300" width="90" height="80" rx="10" fill={lights > 0.5 && (i + Math.floor(f / 20)) % 4 !== 0 ? '#ffd76a' : '#3b5aa8'} opacity={0.6 + 0.4 * lights} />
          ))}
          {[0, 2].map((i) => (
            <rect key={i} x={365 + i * 130} y="400" width="90" height="80" rx="10" fill={lights > 0.5 ? '#ffd76a' : '#3b5aa8'} opacity={0.6 + 0.4 * lights} />
          ))}
          <rect x="495" y="400" width="90" height="110" rx="10" fill={C.orange} />
          <circle cx="570" cy="458" r="6" fill="#7a3d0c" />
        </g>
        <g transform={`translate(0 ${(1 - roof) * -260})`} opacity={Math.min(1, roof * 1.5)}>
          <polygon points="300,262 540,90 780,262" fill="#c0392b" />
          <polygon points="300,262 540,90 560,104 330,262" fill="#a93226" />
          <rect x="650" y="120" width="44" height="90" fill="#8e2a1f" />
        </g>
      </svg>

      {/* Karten */}
      <div style={{position: 'absolute', top: 1120, left: 60, right: 60, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26}}>
        {cards.map((c, i) => {
          const p = spring({frame: f - c.at, fps, config: {damping: 12}});
          const glow = interpolate(f - c.at, [0, 6, 30], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{background: C.card, borderRadius: 34, padding: '26px 30px', opacity: p, transform: `scale(${0.7 + 0.3 * p}) translateY(${(1 - p) * 40}px)`, boxShadow: `0 0 ${50 * glow}px ${(c.color || C.white)}66`, border: `3px solid ${glow > 0.1 ? c.color || C.white : 'transparent'}`}}>
              <div style={{color: C.muted, fontSize: 32, fontWeight: 600}}>{c.label}</div>
              <div style={{color: c.color || C.white, fontSize: 62, fontWeight: 800, marginTop: 4}}>{c.value}</div>
              {c.sub && <div style={{color: C.muted, fontSize: 26, fontWeight: 500, marginTop: 2}}>{c.sub}</div>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// --- Szene: Diskussion "drauflegen vs. Vermögenszuwachs" ---
export const DebateScene: React.FC<{cost: number; tilgung: number; showTilgungAt: number; showResultAt: number}> = ({cost, tilgung, showTilgungAt, showResultAt}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 13}});
  const b = spring({frame: f - showTilgungAt, fps, config: {damping: 13}});
  const r = spring({frame: f - showResultAt, fps, config: {damping: 11}});
  const count = (to: number, start: number) =>
    interpolate(f, [start, start + 22], [0, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const net = tilgung - cost;
  // Waage kippt Richtung Tilgung
  const tilt = interpolate(b, [0, 1], [-8, 0]) + interpolate(r, [0, 1], [0, 5]);

  const Box: React.FC<{label: string; value: string; color: string; p: number; sub: string}> = ({label, value, color, p, sub}) => (
    <div style={{width: 430, background: C.card, borderRadius: 40, padding: '34px 20px', textAlign: 'center', border: `4px solid ${color}`, opacity: p, transform: `scale(${0.6 + 0.4 * p})`}}>
      <div style={{color: C.muted, fontSize: 34, fontWeight: 600}}>{label}</div>
      <div style={{color, fontSize: 92, fontWeight: 900}}>{value}</div>
      <div style={{color: C.muted, fontSize: 28, fontWeight: 500}}>{sub}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', color: C.white, fontSize: 60, fontWeight: 800, opacity: a}}>
        Wirklich ein Minusgeschäft?
      </div>
      <div style={{position: 'absolute', top: 620, display: 'flex', gap: 40, transform: `rotate(${tilt}deg)`, transformOrigin: '50% 100%'}}>
        <Box label="Du legst drauf" value={eur(-count(cost, 0))} color={C.red} p={a} sub="pro Monat" />
        <Box label="Davon Tilgung" value={eur(count(tilgung, showTilgungAt), true)} color={C.green} p={b} sub="= Vermögen, gehört dir" />
      </div>
      <div style={{position: 'absolute', top: 1060, width: 900, height: 10, background: 'rgba(255,255,255,0.3)', borderRadius: 5, transform: `rotate(${tilt}deg)`}} />
      <div style={{position: 'absolute', top: 1060, width: 0, height: 0, borderLeft: '40px solid transparent', borderRight: '40px solid transparent', borderBottom: '70px solid rgba(255,255,255,0.3)', marginTop: 10}} />
      <div style={{position: 'absolute', top: 1220, width: '100%', textAlign: 'center', opacity: r, transform: `scale(${0.7 + 0.3 * r})`}}>
        <div style={{color: C.muted, fontSize: 40, fontWeight: 600}}>Unterm Strich</div>
        <div style={{color: C.green, fontSize: 150, fontWeight: 900}}>{eur(count(net, showResultAt), true)}</div>
        <div style={{color: C.white, fontSize: 46, fontWeight: 700}}>Vermögen pro Monat</div>
        <div style={{color: C.muted, fontSize: 30, fontWeight: 500, marginTop: 10}}>vor Steuern · ohne Wertsteigerung · vereinfacht</div>
      </div>
    </AbsoluteFill>
  );
};
