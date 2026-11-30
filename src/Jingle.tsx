import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from './Cashflow';

// Sonic Logo: „Bulle rechnet, Bagger checkt – Bulle und Bagger!“ (6 s, 120 BPM)
const FONT = '"Inter Display", "Inter", sans-serif';
export type JingleProps = {audio: string; t1: number; t2: number; t3: number};
export const jingleDefaults: JingleProps = {audio: 'jingle/jingle_v1.mp3', t1: 0.0, t2: 0.88, t3: 3.28};

const Half: React.FC<{img: string; label: string; color: string; side: 'left' | 'right'; at: number}> = ({img, label, color, side, at}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - at + 5, fps, config: {damping: 11, mass: 0.7}});
  const x = interpolate(p, [0, 1], [side === 'left' ? -700 : 700, 0]);
  const beat = 1 + 0.04 * Math.max(0, Math.cos(((f - at) / 15) * Math.PI)); // Puls auf jedem Beat (0,5 s)
  return (
    <div style={{position: 'absolute', top: side === 'left' ? 260 : 900, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, transform: `translateX(${x}px) scale(${f >= at ? beat : 1})`, opacity: f >= at ? 1 : 0}}>
      <Img src={staticFile(img)} style={{width: 380, height: 380, objectFit: 'cover', objectPosition: 'top', borderRadius: 999, border: `12px solid ${color}`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}} />
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 110, color, textShadow: '0 8px 30px rgba(0,0,0,0.6)', letterSpacing: -2}}>{label}</div>
    </div>
  );
};

export const Jingle: React.FC<JingleProps> = ({audio, t1, t2, t3}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const A = Math.round(t1 * fps), B = Math.round(t2 * fps), C = Math.round(t3 * fps);
  const out = interpolate(f, [C - 6, C], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fin = spring({frame: f - C, fps, config: {damping: 9, mass: 0.8}});
  const flash = f < C ? 0 : interpolate(f, [C, C + 5], [0.5, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{opacity: out}}>
        <Half img="bulle.png" label="Bulle rechnet," color="#ff8a2a" side="left" at={A} />
        <Half img="bagger.png" label="Bagger checkt." color="#ffcc00" side="right" at={B} />
      </AbsoluteFill>
      {f >= C - 2 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 40, transform: `scale(${interpolate(fin, [0, 1], [2.2, 1])})`, opacity: Math.min(1, fin * 2)}}>
          <Img src={staticFile('maskottchen_rund.png')} style={{width: 620, height: 620, borderRadius: 999, border: '14px solid #ff8a2a', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}} />
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 132, color: '#fff', letterSpacing: -3, textAlign: 'center', lineHeight: 1}}>
            <span style={{color: '#ff8a2a'}}>Bulle</span> & <span style={{color: '#ffcc00'}}>Bagger</span>
          </div>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: '#141414', background: '#ff8a2a', padding: '12px 36px', borderRadius: 999}}>immoevaluator.de</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <Audio src={staticFile(audio)} volume={0.47} />
    </AbsoluteFill>
  );
};

// Kurzer Stinger: nur „… Bulle und Bagger!“ mit Logo-Pop (für den Übergang nach der Hook)
export const JingleStinger: React.FC<{audio?: string; from?: number}> = ({audio = jingleDefaults.audio, from = jingleDefaults.t3 - 0.12}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fin = spring({frame: f, fps, config: {damping: 9, mass: 0.8}});
  const flash = interpolate(f, [0, 5], [0.45, 0], {extrapolateRight: 'clamp'});
  const vol = (fr: number) => interpolate(fr, [durationInFrames - 8, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 36, transform: `scale(${interpolate(fin, [0, 1], [2, 1])})`, opacity: Math.min(1, fin * 2)}}>
        <Img src={staticFile('maskottchen_rund.png')} style={{width: 560, height: 560, borderRadius: 999, border: '14px solid #ff8a2a', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}} />
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 132, color: '#fff', letterSpacing: -3, lineHeight: 1}}>
          <span style={{color: '#ff8a2a'}}>Bulle</span> & <span style={{color: '#ffcc00'}}>Bagger</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <Audio src={staticFile(audio)} startFrom={Math.round(from * fps)} volume={(fr) => 0.47 * vol(fr)} />
    </AbsoluteFill>
  );
};
