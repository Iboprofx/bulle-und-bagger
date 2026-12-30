// Format „DUO" (ab 19.12.2026) – Aufbau 1:1 nach den erfolgreichsten finanz.lehre-Reels (100–200 Tsd. Aufrufe):
// - Sek. 0: Nahaufnahme auf den ahnungslosen Fragesteller (Bagger) + große Frage/Zahl oben, letztes Wort gelb
// - Bagger stellt die Frage, die der Zuschauer hat → Kamera fährt raus auf beide Figuren
// - Bulle (Experte mit Mikro) erklärt in nummerierten Punkten („NUMMER 1 …"), Bagger reagiert
// - heller, ruhiger Hintergrund; oben immer eine Überschrift + Icons/Zahlen; Untertitel ein Wort, schwarz, schräg, über dem Sprecher
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {emojiFile} from './Immonews';
import {POSE_META} from './poseMeta';

const FPS = 30;
const OSWALD = 'Oswald700';
const fontCss = `@font-face{font-family:'${OSWALD}';src:url('${staticFile('fonts/oswald-latin-700-normal.woff2')}') format('woff2');font-weight:700;}`;
const INK = '#2b2b2e';
const GOLD = '#f2b200';
const TONES: Record<string, string> = {gold: GOLD, red: '#e03a3a', green: '#16a34a', ink: INK, blue: '#2563eb'};

export type DuoIcon = {e: string; label?: string; tone?: string};
export type DuoBeat = {t: number; head: [string, string?]; tone?: string; icons?: DuoIcon[]; big?: {value: string; label?: string; tone?: string; count?: boolean}; locks?: DuoLock[]; cam?: 'bagger' | 'bulle' | 'duo'; bagger: string; bulle: string};
export type DuoLock = {title: string; sub?: string; value?: string; open?: boolean; tone?: string};
export type DuoWord = {w: string; s: number; e: number; who: 'bagger' | 'bulle'};
export type DuoProps = {audio: string; musicSrc?: string; music?: number; musicStart?: number; words: DuoWord[]; beats: DuoBeat[]; end: number; note?: string};
export const duoDuration = (p: DuoProps) => Math.ceil(p.end * FPS) + 15;

// Platzierung der Figuren im 1080×1920-Bild (Gesichtsmitte, Augenhöhe, Zielbreite des Gesichts)
const SLOT = {bagger: {cx: 285, ey: 1380, fw: 440}, bulle: {cx: 785, ey: 1240, fw: 162}};
const faceOf = (who: 'bagger' | 'bulle', pose: string) => {
  const m = POSE_META[pose];
  const pp = placePose(who, pose);
  return [pp.left + m.c * pp.w, pp.top + m.ey * pp.h];
};
const camOf = (b: DuoBeat) => {
  const c = b.cam ?? 'duo';
  if (c === 'duo') return {s: 1, fx: 540, fy: 960, tx: 540, ty: 960};
  const [x, y] = faceOf(c, b[c]);
  return {s: c === 'bagger' ? 1.7 : 1.75, fx: x, fy: y, tx: 540, ty: 1200};
};

const placePose = (who: 'bagger' | 'bulle', pose: string) => {
  const m = POSE_META[pose];
  const sl = SLOT[who];
  const sc = sl.fw / (m.w * m.W);
  const h = m.H * sc, w = m.W * sc;
  let top = sl.ey - m.ey * h;
  if (top + h < 1960) top = 1960 - h; // unten nie Lücke
  return {left: sl.cx - m.c * w, top, w, h};
};

const Figure: React.FC<{who: 'bagger' | 'bulle'; pose: string; since: number; talk: number}> = ({who, pose, since, talk}) => {
  const {fps} = useVideoConfig();
  const pp = placePose(who, pose);
  const pop = spring({frame: since, fps, config: {damping: 12, stiffness: 240}});
  const breathe = Math.sin((since + (who === 'bulle' ? 20 : 0)) / 15) * 0.005;
  return (
    <Img src={staticFile(`poses/${pose}.png`)} style={{position: 'absolute', left: pp.left, top: pp.top, width: pp.w, height: pp.h, transformOrigin: '50% 100%', transform: `scale(${0.96 + 0.04 * pop + breathe}, ${0.96 + 0.04 * pop + breathe + talk})`, filter: 'drop-shadow(0 16px 26px rgba(30,30,40,0.22))'}} />
  );
};

const Headline: React.FC<{head: [string, string?]; tone?: string; since: number; animate: boolean}> = ({head, tone, since, animate}) => {
  const {fps} = useVideoConfig();
  const p = animate ? spring({frame: since, fps, config: {damping: 11, stiffness: 200}}) : 1;
  const [a, b] = head;
  const fa = Math.min(b ? 100 : 160, Math.floor(1750 / Math.max(6, a.length)));
  const fb = b ? Math.min(200, Math.floor(1650 / Math.max(4, b.length))) : 0;
  return (
    <div style={{position: 'absolute', top: 175, left: 40, right: 40, textAlign: 'center', fontFamily: OSWALD, textTransform: 'uppercase', lineHeight: 1.08, transform: `scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.4)}}>
      <div style={{fontSize: fa, color: b ? INK : TONES[tone ?? 'gold'] ?? GOLD, letterSpacing: 1}}>{a}</div>
      {b && <div style={{fontSize: fb, color: TONES[tone ?? 'gold'] ?? GOLD, letterSpacing: 1, marginTop: 4}}>{b}</div>}
    </div>
  );
};

const Icons: React.FC<{icons: DuoIcon[]; since: number; instant: boolean}> = ({icons, since, instant}) => {
  const {fps} = useVideoConfig();
  const n = icons.length;
  const size = n === 1 ? 260 : n === 2 ? 210 : n === 3 ? 180 : 150;
  return (
    <div style={{position: 'absolute', top: 500, left: 30, right: 30, display: 'flex', justifyContent: 'center', gap: n > 3 ? 26 : 60}}>
      {icons.map((ic, i) => {
        const p = instant ? 1 : spring({frame: since - i * 5, fps, config: {damping: 9, stiffness: 190}});
        const fl = Math.sin((since + i * 13) / 10) * 6;
        const col = TONES[ic.tone ?? 'ink'] ?? INK;
        return (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${p}) translateY(${fl}px)`}}>
            <Img src={staticFile(emojiFile(ic.e))} style={{width: size, height: size, filter: 'drop-shadow(0 12px 16px rgba(30,30,40,0.2))'}} />
            {ic.label && (ic.tone && ic.tone !== 'ink'
              ? <div style={{marginTop: 12, fontFamily: OSWALD, fontSize: n > 3 ? 34 : 44, color: '#fff', background: col, padding: '2px 16px', borderRadius: 8, whiteSpace: 'nowrap'}}>{ic.label}</div>
              : <div style={{marginTop: 10, fontFamily: OSWALD, fontSize: n > 3 ? 34 : 48, color: INK, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{ic.label}</div>)}
          </div>
        );
      })}
    </div>
  );
};

// Zahl zählt hoch (Standard). "count": false schaltet es ab.
const countUp = (value: string, k: number) => {
  const m = value.match(/^([^0-9]*)([0-9][0-9.]*)(,[0-9]+)?(.*)$/);
  if (!m || k >= 1) return value;
  const n = parseInt(m[2].replace(/\./g, ''), 10);
  const cur = Math.round(n * k);
  return m[1] + cur.toLocaleString('de-DE') + (m[3] && k >= 1 ? m[3] : '') + m[4];
};

const BigValue: React.FC<{big: NonNullable<DuoBeat['big']>; since: number}> = ({big, since}) => {
  const {fps} = useVideoConfig();
  const p = spring({frame: since, fps, config: {damping: 9, stiffness: 200}});
  const col = TONES[big.tone ?? 'red'] ?? big.tone ?? TONES.red;
  const k = big.count === false ? 1 : Math.min(1, 1 - Math.pow(1 - Math.min(1, since / 24), 3));
  const shown = countUp(big.value, k);
  const done = k >= 1 ? spring({frame: since - 24, fps, config: {damping: 8, stiffness: 260}}) : 0;
  return (
    <div style={{position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center', fontFamily: OSWALD, transform: `scale(${0.6 + 0.4 * p + 0.06 * Math.sin(done * Math.PI)})`, opacity: Math.min(1, p * 1.5)}}>
      <div style={{fontSize: Math.min(230, Math.floor(1700 / Math.max(4, big.value.length))), color: col, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{shown}</div>
      {big.label && <div style={{fontSize: 52, color: INK, textTransform: 'uppercase', marginTop: 8}}>{big.label}</div>}
    </div>
  );
};

// Schloss-Vorschau: Karten mit Schloss, die nacheinander "aufgeschlossen" werden (open: true im späteren Beat)
const Locks: React.FC<{locks: DuoLock[]; since: number; openSince: number; prevOpen: boolean[]}> = ({locks, since, openSince, prevOpen}) => {
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 470, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 22}}>
      {locks.map((l, i) => {
        const enter = spring({frame: since - i * 6, fps, config: {damping: 12, stiffness: 200}});
        const justOpened = l.open && !prevOpen[i];
        const o = l.open ? (justOpened ? spring({frame: openSince, fps, config: {damping: 10, stiffness: 220}}) : 1) : 0;
        const col = TONES[l.tone ?? 'gold'] ?? GOLD;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 22, padding: '18px 26px', borderLeft: `14px solid ${col}`, boxShadow: '0 12px 26px rgba(30,30,40,0.14)', transform: `translateX(${(1 - enter) * 120}px) scale(${1 + 0.05 * Math.sin(o * Math.PI)})`, opacity: enter}}>
            <div style={{flex: 1}}>
              <div style={{fontFamily: OSWALD, fontSize: 54, color: INK, textTransform: 'uppercase', lineHeight: 1.05}}>{l.title}</div>
              {l.sub && <div style={{fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: 30, color: '#666', marginTop: 4}}>{l.sub}</div>}
            </div>
            <div style={{position: 'relative', width: 190, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'flex-end'}}>
              <div style={{position: 'absolute', right: 0, fontFamily: OSWALD, fontSize: 64, color: col, opacity: o, transform: `scale(${0.6 + 0.4 * o})`, whiteSpace: 'nowrap'}}>{l.value ?? '✓'}</div>
              <div style={{position: 'absolute', right: 0, fontSize: 70, opacity: 1 - o, transform: `translateY(${-o * 40}px) rotate(${o * 25}deg)`}}>🔒</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Duo: React.FC<DuoProps> = (p) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = duoDuration(p);
  const toF = (t: number) => Math.round(t * FPS);
  const bi = Math.max(0, p.beats.findIndex((b, i) => toF(b.t) <= f && (i === p.beats.length - 1 || toF(p.beats[i + 1].t) > f)));
  const beat = p.beats[bi];
  const bStart = toF(beat.t);
  const prev = bi > 0 ? p.beats[bi - 1] : null;

  // Kamera: weicher Übergang vom vorherigen Beat
  const camTo = camOf(beat);
  const camFrom = prev ? camOf(prev) : camTo;
  const k = prev ? spring({frame: f - bStart, fps, config: {damping: 18, stiffness: 110}}) : 1;
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const cs = lerp(camFrom.s, camTo.s), fx = lerp(camFrom.fx, camTo.fx), fy = lerp(camFrom.fy, camTo.fy), tx = lerp(camFrom.tx, camTo.tx), ty = lerp(camFrom.ty, camTo.ty);
  const toScreen = (x: number, y: number) => [(x - fx) * cs + tx, (y - fy) * cs + ty];

  // aktuelles Wort / Sprecher
  const wi = p.words.findIndex((w, i) => toF(w.s) <= f && (i === p.words.length - 1 || toF(p.words[i + 1].s) > f));
  const word = wi >= 0 && f <= toF(p.words[wi].e) + 6 ? p.words[wi] : null;
  const sinceW = word ? f - toF(word.s) : 99;
  const bounce = word ? interpolate(sinceW, [0, 2, 5], [0, 0.014, 0], {extrapolateRight: 'clamp'}) : 0;

  // seit wann hat jede Figur ihre aktuelle Pose?
  const poseSince = (who: 'bagger' | 'bulle') => {
    let j = bi;
    while (j > 0 && p.beats[j - 1][who] === beat[who]) j--;
    return f - toF(p.beats[j].t);
  };
  // Überschrift nur animieren, wenn sie sich ändert
  let hj = bi;
  while (hj > 0 && JSON.stringify(p.beats[hj - 1].head) === JSON.stringify(beat.head)) hj--;
  const headSince = f - toF(p.beats[hj].t);
  let ij = bi;
  while (ij > 0 && JSON.stringify(p.beats[ij - 1].icons) === JSON.stringify(beat.icons) && !beat.big) ij--;
  const iconSince = f - toF(p.beats[ij].t);

  let lj = bi;
  while (lj > 0 && p.beats[lj - 1].locks && beat.locks) lj--;
  const lockSince = (beat.locks && prev?.locks) ? bStart - 60 : toF(p.beats[lj].t);

  // Untertitel über dem Kopf des Sprechers
  let cap: React.ReactNode = null;
  if (word) {
    const [hx, hy] = faceOf(word.who, beat[word.who]);
    const [sx, sy] = toScreen(hx, hy - (word.who === 'bulle' ? 290 : 300));
    const txt = word.w.replace(/[.,:;!]+$/, '').toUpperCase();
    const fs = Math.min(92, Math.floor(1250 / Math.max(5, txt.length)));
    const pc = spring({frame: sinceW, fps, config: {damping: 10, stiffness: 280}});
    const x = Math.max(60 + txt.length * fs * 0.3, Math.min(1020 - txt.length * fs * 0.3, sx));
    const y = Math.max(960, Math.min(1500, sy));
    cap = <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) skewX(-9deg) scale(${0.8 + 0.2 * pc})`, fontFamily: OSWALD, fontSize: fs, color: '#111', whiteSpace: 'nowrap', letterSpacing: 1, textShadow: '0 0 18px rgba(255,255,255,0.9), 0 0 6px rgba(255,255,255,0.9)'}}>{txt}</div>;
  }

  const musicVol = (p.music ?? 0.1) * interpolate(f, [total - 25, total], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#f7f7f8 0%,#ececef 55%,#d9dadf 100%)', overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${tx - fx * cs}px, ${ty - fy * cs}px) scale(${cs})`}}>
        <Figure who="bagger" pose={beat.bagger} since={poseSince('bagger')} talk={word?.who === 'bagger' ? bounce : 0} />
        <Figure who="bulle" pose={beat.bulle} since={poseSince('bulle')} talk={word?.who === 'bulle' ? bounce : 0} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 900, background: 'linear-gradient(180deg, rgba(247,247,248,0.92) 0%, rgba(247,247,248,0.75) 70%, rgba(247,247,248,0) 100%)'}} />
      <Headline head={beat.head} tone={beat.tone} since={headSince} animate={hj > 0} />
      {p.beats.map((b, i) => {
        const from = toF(b.t);
        const to = i < p.beats.length - 1 ? toF(p.beats[i + 1].t) : total;
        return b.big ? (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
            <Audio src={staticFile('sfx/hit.mp3')} volume={0.3} />
          </Sequence>
        ) : null;
      })}
      {beat.locks ? <Locks locks={beat.locks} since={f - lockSince} openSince={f - bStart} prevOpen={(prev?.locks ?? []).map((x) => !!x.open)} /> : beat.big ? <BigValue big={beat.big} since={f - bStart} /> : beat.icons ? <Icons icons={beat.icons} since={iconSince} instant={ij === 0 && bi === 0} /> : null}
      {cap}
      <div style={{position: 'absolute', top: 120, right: 50, fontFamily: '"Inter", sans-serif', fontSize: 24, fontWeight: 700, color: '#777'}}>KI-generiert</div>
      {p.note && bi === p.beats.length - 1 && <div style={{position: 'absolute', bottom: 70, left: 60, right: 60, textAlign: 'center', fontFamily: '"Inter", sans-serif', fontSize: 26, fontWeight: 600, color: '#fff'}}><span style={{background: 'rgba(30,30,40,0.7)', padding: '6px 14px', borderRadius: 10}}>{p.note}</span></div>}
      <Audio src={staticFile(p.audio)} />
      {p.musicSrc && <Audio src={staticFile(p.musicSrc)} startFrom={Math.round((p.musicStart ?? 0) * FPS)} volume={musicVol} />}
    </AbsoluteFill>
  );
};
