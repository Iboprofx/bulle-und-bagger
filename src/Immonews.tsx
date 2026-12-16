// Format „IMMONEWS 2" (ab 08.12.2026), angelehnt an den Aufbau großer Finanz-News-Accounts:
// 40–60 s, eine Figur als Sprecher, neue Pose + Icon alle ~2–3 s, Zoom-Wechsel, Wort-für-Wort-Untertitel,
// große Zahlen-Karten. Alles aus JSON (content/immonews/*.json) → voll automatisierbar ohne Lipsync.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EMOJI} from './emojiList';

const FONT = '"Inter Display", "Inter", sans-serif';
const C = {ink: '#121a2e', muted: '#5b6478', green: '#12a36b', red: '#e23d3d', yellow: '#ffd23f', navy: '#1b2b5e'};
const COLORS: Record<string, string> = {red: C.red, green: C.green, navy: C.navy, yellow: '#e0a800'};

export type Big = {value: string; label?: string; color?: string; arrow?: 'up' | 'down'};
export type IBeat = {t: number; pose: string; icon?: string; label?: string; big?: Big; zoom?: number; note?: string};
export type IWord = {w: string; s: number; e: number};
export type ImmonewsProps = {date: string; series?: string; audio: string; speed?: number; musicSrc?: string; music?: number; source?: string; words: IWord[]; beats: IBeat[]; end: number};

const FPS = 30;
export const immonewsDuration = (p: ImmonewsProps) => Math.ceil((p.end / (p.speed ?? 1)) * FPS) + 12;

// alte Posen sind weiter herausgezoomt (mehr Oberkörper) → größer darstellen, damit der Kopf gleich groß wirkt
const POSE_H: Record<string, [number, number]> = {bulle_down: [1330, -270], bulle_point: [1330, -270], bulle_shock: [1330, -270], bulle_talk: [1330, -270], bulle_think: [1330, -270], bulle_up: [1650, -430]};
const poseH = (p: string) => POSE_H[p] ?? [1080, -40];

export const emojiFile = (e: string) => {
  const n = Array.from(e).map((c) => c.codePointAt(0)!.toString(16)).filter((h) => h !== 'fe0f').join('-');
  if (EMOJI.has(n)) return `emoji/${n}.webp`;
  if (EMOJI.has(n + '-fe0f')) return `emoji/${n}-fe0f.webp`;
  const first = Array.from(e)[0].codePointAt(0)!.toString(16);
  return EMOJI.has(first) ? `emoji/${first}.webp` : `emoji/${first}-fe0f.webp`;
};

const Header: React.FC<{date: string; series: string}> = ({date, series}) => (
  <div style={{position: 'absolute', top: 230, left: 50, right: 50, height: 92, background: 'rgba(255,255,255,0.95)', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', boxShadow: '0 8px 30px rgba(20,30,60,0.12)', fontFamily: FONT}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
      <Img src={staticFile('maskottchen_rund.png')} style={{width: 60, height: 60, borderRadius: 999, objectFit: 'cover'}} />
      <div style={{fontSize: 34, fontWeight: 800, color: C.ink}}>Bulle & Bagger</div>
    </div>
    <div style={{fontSize: 34, fontWeight: 900, color: C.ink, letterSpacing: 1}}>{series} <span style={{color: C.muted, fontWeight: 600}}>{date}</span></div>
  </div>
);

const BgPattern: React.FC<{icon?: string; seed: number}> = ({icon, seed}) => {
  const f = useCurrentFrame();
  if (!icon) return null;
  const items = Array.from({length: 9}, (_, i) => {
    const x = ((i * 137 + seed * 61) % 1000) + 40;
    const y0 = ((i * 271 + seed * 97) % 1900) - 100;
    const y = ((y0 + f * 2.2) % 2000) - 100;
    const s = 90 + ((i * 53) % 70);
    return <Img key={i} src={staticFile(emojiFile(icon))} style={{position: 'absolute', left: x - s / 2, top: y, width: s, height: s, opacity: 0.09, transform: `rotate(${(i * 37) % 60 - 30}deg)`, filter: 'grayscale(0.3)'}} />;
  });
  return <AbsoluteFill>{items}</AbsoluteFill>;
};

const IconBlock: React.FC<{icon: string; label?: string; instant?: boolean}> = ({icon, label, instant}) => {
  const f = useCurrentFrame() + (instant ? 30 : 0);
  const {fps} = useVideoConfig();
  const p = spring({frame: f, fps, config: {damping: 9, stiffness: 180}});
  const lp = spring({frame: f - 4, fps, config: {damping: 12, stiffness: 160}});
  const float = Math.sin(f / 9) * 8;
  return (
    <>
      <Img src={staticFile(emojiFile(icon))} style={{position: 'absolute', left: 540 - 140, top: 370 + float, width: 280, height: 280, transform: `scale(${p}) rotate(${(1 - p) * -25}deg)`, filter: 'drop-shadow(0 18px 24px rgba(20,30,60,0.25))'}} />
      {label && (
        <div style={{position: 'absolute', top: 668, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${lp})`}}>
          <div style={{background: C.ink, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: label.length > 18 ? 40 : 48, padding: '12px 30px', borderRadius: 18, letterSpacing: 1, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(0,0,0,0.25)'}}>{label}</div>
        </div>
      )}
    </>
  );
};

const BigCard: React.FC<{b: Big; instant?: boolean}> = ({b, instant}) => {
  const f = useCurrentFrame() + (instant ? 30 : 0);
  const {fps} = useVideoConfig();
  const p = spring({frame: f, fps, config: {damping: 10, stiffness: 170}});
  const col = COLORS[b.color ?? 'red'] ?? b.color ?? C.red;
  const arrowP = spring({frame: f - 6, fps, config: {damping: 8, stiffness: 200}});
  const fs = Math.min(190, Math.floor(1500 / Math.max(4, b.value.length)));
  return (
    <div style={{position: 'absolute', top: 360, left: 70, right: 70, height: 400, background: '#fff', borderRadius: 40, boxShadow: '0 20px 50px rgba(20,30,60,0.18)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.5), borderBottom: `14px solid ${col}`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{fontSize: fs, fontWeight: 900, color: col, letterSpacing: -3, lineHeight: 1}}>{b.value}</div>
        {b.arrow && <div style={{fontSize: 130, fontWeight: 900, color: col, transform: `scale(${arrowP}) translateY(${b.arrow === 'up' ? -10 : 10}px)`}}>{b.arrow === 'up' ? '▲' : '▼'}</div>}
      </div>
      {b.label && <div style={{marginTop: 18, fontSize: b.label.length > 18 ? 40 : 50, fontWeight: 800, color: C.ink, letterSpacing: 2}}>{b.label}</div>}
    </div>
  );
};

const Anchor: React.FC<{pose: string; zoom: number; localF: number; talkBounce: number}> = ({pose, zoom, localF, talkBounce}) => {
  const {fps} = useVideoConfig();
  const enter = spring({frame: localF, fps, config: {damping: 13, stiffness: 220}});
  const [h, bot] = poseH(pose);
  const breathe = Math.sin(localF / 14) * 0.006;
  const z = 1 + (zoom - 1) * spring({frame: localF - 2, fps, config: {damping: 16, stiffness: 120}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1920, transformOrigin: '540px 960px', transform: `scale(${z})`}}>
      <Img src={staticFile(`poses/${pose}.png`)} style={{position: 'absolute', left: '50%', bottom: bot, height: h, transformOrigin: '50% 100%', transform: `translateX(-50%) translateY(${(1 - enter) * 60}px) scale(${0.94 + 0.06 * enter + breathe}, ${0.94 + 0.06 * enter + breathe + talkBounce})`, filter: 'drop-shadow(0 20px 30px rgba(20,30,60,0.25))'}} />
    </div>
  );
};

const Caption: React.FC<{w: string; localF: number}> = ({w, localF}) => {
  const {fps} = useVideoConfig();
  const p = spring({frame: localF, fps, config: {damping: 10, stiffness: 260}});
  const txt = w.replace(/[.,:!]+$/, '').toUpperCase();
  const fs = Math.min(120, Math.floor(1450 / Math.max(5, txt.length)));
  return (
    <div style={{position: 'absolute', top: 1450, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${0.75 + 0.25 * p})`}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, color: C.yellow, WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', letterSpacing: 1, whiteSpace: 'nowrap', textShadow: '0 8px 18px rgba(0,0,0,0.35)'}}>{txt}</div>
    </div>
  );
};

export const Immonews: React.FC<ImmonewsProps> = (p) => {
  const f = useCurrentFrame();
  const sp = p.speed ?? 1;
  const toF = (t: number) => Math.round((t / sp) * FPS);
  const total = immonewsDuration(p);
  const bi = Math.max(0, p.beats.findIndex((b, i) => toF(b.t) <= f && (i === p.beats.length - 1 || toF(p.beats[i + 1].t) > f)));
  const beat = p.beats[bi];
  const bStart = toF(beat.t);
  const wi = p.words.findIndex((w, i) => toF(w.s) <= f && (i === p.words.length - 1 || toF(p.words[i + 1].s) > f));
  const word = wi >= 0 && f <= toF(p.words[wi].e) + 8 ? p.words[wi] : null;
  const sinceWord = word ? f - toF(word.s) : 99;
  const talkBounce = word ? interpolate(sinceWord, [0, 2, 5], [0, 0.012, 0], {extrapolateRight: 'clamp'}) : 0;
  const musicVol = (p.music ?? 0.12) * interpolate(f, [total - 20, total], [1, 0], {extrapolateLeft: 'clamp'});
  const bgIcon = beat.icon ?? p.beats.slice(0, bi).reverse().find((b) => b.icon)?.icon ?? '🏠';
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #ffffff 0%, #eef1f7 45%, #d7dde9 100%)', overflow: 'hidden'}}>
      <BgPattern icon={bgIcon} seed={bi} />
      <Anchor pose={beat.pose} zoom={beat.zoom ?? 1} localF={f - bStart} talkBounce={talkBounce} />
      {p.beats.map((b, i) => {
        const from = toF(b.t);
        const to = i < p.beats.length - 1 ? toF(p.beats[i + 1].t) : total;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
            {b.big ? <BigCard b={b.big} instant={from === 0} /> : b.icon ? <IconBlock icon={b.icon} label={b.label} instant={from === 0} /> : null}
            {b.big && <Audio src={staticFile('sfx/hit.mp3')} volume={0.35} />}
          </Sequence>
        );
      })}
      <Header date={p.date} series={p.series ?? 'IMMONEWS'} />
      <div style={{position: 'absolute', top: 334, right: 56, fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.muted, background: 'rgba(255,255,255,0.8)', padding: '4px 12px', borderRadius: 10}}>KI-generiert</div>
      {word && <Caption w={word.w} localF={sinceWord} />}
      {beat.note && <div style={{position: 'absolute', top: 1620, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: '#fff'}}><span style={{background: 'rgba(18,26,46,0.75)', padding: '6px 16px', borderRadius: 10}}>{beat.note}</span></div>}
      {p.source && bi >= p.beats.length - 2 && <div style={{position: 'absolute', top: 1620, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 600, color: '#fff'}}><span style={{background: 'rgba(18,26,46,0.7)', padding: '6px 14px', borderRadius: 10}}>{p.source}</span></div>}
      <Audio src={staticFile(p.audio)} />
      {p.musicSrc && <Audio src={staticFile(p.musicSrc)} volume={musicVol} />}
    </AbsoluteFill>
  );
};
