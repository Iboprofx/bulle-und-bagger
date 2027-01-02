// Format „LESE-REEL“ (ab 18.12.2026): 6–8 s, keine Stimme. Rote Warn-Hook oben, dichte Vergleichstabelle mit
// echten Rechenwerten, Hintergrund: Person/Figur nachdenklich. Zuschauer pausieren & schauen mehrfach → hohe Sehdauer.
// Vorbild-Muster aus den erfolgreichsten Immobilien-Reels (Vergleichstabelle + Warnzeile), eigenes Design & eigene Zahlen.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';

const FONT = '"Inter Display", "Inter", sans-serif';
const RED = '#e02424';
const BLUE = '#1a3f9e';

export type LRow = [string, string, string]; // Label, links, rechts
export type LBlock = {title?: string; rows: LRow[]};
export type LeseProps = {
  hook: [string, string]; // [rot hinterlegter Teil, Rest] Zeile 1 / Zeile 2 im Bild
  hook2?: string;
  left: string; right: string;
  blocks: LBlock[];
  highlight?: [number, number]; // [blockIndex, rowIndex] wird farbig hervorgehoben
  footnote: string;
  bg: string; bgIsVideo?: boolean;
  musicSrc?: string; musicStart?: number; music?: number;
  seconds?: number;
};
export const leseDuration = (p: LeseProps) => Math.round((p.seconds ?? 7) * 30);

const Cell: React.FC<{children: React.ReactNode; align?: 'left' | 'right'; bold?: boolean; color?: string}> = ({children, align = 'left', bold, color}) => (
  <div style={{textAlign: align, fontWeight: bold ? 900 : 700, color: color ?? '#111', whiteSpace: 'nowrap'}}>{children}</div>
);

export const LeseReel: React.FC<LeseProps> = (p) => {
  const f = useCurrentFrame();
  const total = leseDuration(p);
  const zoom = interpolate(f, [0, total], [1.04, 1.12]);
  // Sofort Bewegung: Hook knallt in den ersten 6 Frames rein, kurzer Wackler, danach Puls auf der Pointe
  const hookScale = interpolate(f, [0, 6], [1.28, 1], {extrapolateRight: 'clamp'});
  const hookShake = f < 18 ? Math.sin(f * 1.9) * interpolate(f, [0, 18], [10, 0]) : 0;
  const pulse = 1 + 0.04 * Math.max(0, Math.sin(f / 6));
  const col = (side: 0 | 1) => (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 14}}>
      <div style={{background: side === 0 ? RED : BLUE, color: '#fff', textAlign: 'center', fontSize: 44, fontWeight: 900, padding: '10px 8px', borderRadius: 10}}>{side === 0 ? p.left : p.right}</div>
      {p.blocks.map((b, bi) => (
        <div key={bi} style={{background: 'rgba(255,255,255,0.94)', borderRadius: 12, padding: '12px 16px', fontSize: 29, lineHeight: 1.28, boxShadow: '0 6px 18px rgba(0,0,0,0.25)'}}>
          {b.title && <div style={{fontWeight: 900, fontSize: 28, marginBottom: 2}}>{b.title}</div>}
          {b.rows.map((r, ri) => {
            const hl = p.highlight && p.highlight[0] === bi && p.highlight[1] === ri;
            return (
              <div key={ri} style={{display: 'flex', justifyContent: 'space-between', gap: 10, background: hl ? (side === 0 ? '#fde2e2' : '#dfe8ff') : undefined, margin: hl ? '0 -8px' : 0, padding: hl ? '0 8px' : 0, borderRadius: 6}}>
                <Cell>{r[0]}</Cell>
                <div style={{transform: hl ? `scale(${pulse})` : undefined, transformOrigin: 'right center'}}><Cell align="right" bold={hl} color={hl ? (side === 0 ? RED : BLUE) : undefined}>{r[side + 1]}</Cell></div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#222', fontFamily: FONT, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, filter: 'blur(1.5px) brightness(0.78)'}}>
        {p.bgIsVideo ? <OffthreadVideo src={staticFile(p.bg)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Img src={staticFile(p.bg)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
      </AbsoluteFill>
      {/* Hook */}
      <div style={{position: 'absolute', top: 250, left: 70, right: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, transform: `translateX(${hookShake}px) scale(${hookScale})`}}>
        <div style={{background: '#fff', padding: '10px 22px', fontSize: 56, fontWeight: 900, color: '#111', textAlign: 'center', lineHeight: 1.15}}>
          <span style={{color: RED}}>{p.hook[0]}</span> {p.hook[1]}
        </div>
        {p.hook2 && <div style={{background: RED, color: '#fff', padding: '8px 22px', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.15}}>{p.hook2}</div>}
      </div>
      {/* Tabelle */}
      <div style={{position: 'absolute', top: 560, left: 50, right: 50, display: 'flex', gap: 22}}>
        {col(0)}
        {col(1)}
      </div>
      <div style={{position: 'absolute', bottom: 300, left: 70, right: 70, color: '#fff', fontSize: 22, fontWeight: 600, textAlign: 'center', lineHeight: 1.35, textShadow: '0 2px 6px rgba(0,0,0,0.8)'}}>{p.footnote}</div>
      <div style={{position: 'absolute', top: 160, right: 60, color: 'rgba(255,255,255,0.85)', fontSize: 22, fontWeight: 700}}>@bulleundbagger · immoevaluator.de</div>
      {p.musicSrc && <Audio src={staticFile(p.musicSrc)} startFrom={Math.round((p.musicStart ?? 0) * 30)} volume={(fr) => (p.music ?? 0.5) * interpolate(fr, [0, 8, total - 10, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />}
    </AbsoluteFill>
  );
};
