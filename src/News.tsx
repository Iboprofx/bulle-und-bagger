// Format „IMMONEWS“ (ab 05.12.2026): eine Figur als Nachrichtensprecher unten, oben pro Satz ein Bild + Schlagwort,
// heller Hintergrund, feste Kopfzeile mit Datum, Untertitel Wort für Wort. 20–30 s, eine Stimme.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {fr} from './Cashflow';

const FONT = '"Inter Display", "Inter", sans-serif';
const C = {ink: '#121a2e', muted: '#5b6478', green: '#12a36b', red: '#e23d3d', yellow: '#ffd23f', orange: '#ff8a2a', navy: '#1b2b5e', card: '#ffffff'};

export type Visual =
  | {type: 'number'; value: string; label?: string; color?: string; countFrom?: number; countTo?: number; suffix?: string; prefix?: string; decimals?: number}
  | {type: 'chart'; from: number; to: number; fromLabel: string; toLabel: string; unit?: string; color?: string}
  | {type: 'badge'; text: string; icon?: string; color?: string}
  | {type: 'checks'; items: string[]}
  | {type: 'arrow'; from: string; to: string; fromIcon?: string; toIcon?: string; label?: string}
  | {type: 'stamp'; text: string; sub?: string; color?: string};
export type Emph = {at: number; text: string; hold?: number};
export type NewsBeat = {src: string; text: string; dur: number; pose: string; talk?: string; visual: Visual; keyword?: string; emph?: Emph};
export type NewsProps = {date: string; title?: string; beats: NewsBeat[]; source?: string; music?: number; musicSrc?: string; speed?: number; sfx?: string; sfxLead?: number; hook?: {text: string; sub?: string}; loop?: boolean};

const GAP = 2;
const beatLen = (b: NewsBeat) => fr(b.dur) + GAP + fr(b.emph?.hold ?? 0);
export const newsDuration = (p: NewsProps) => p.beats.reduce((a, b) => a + beatLen(b), 0) + (p.loop ? 0 : 8);
const de = (v: number, d = 0) => v.toLocaleString('de-DE', {minimumFractionDigits: d, maximumFractionDigits: d});

const Header: React.FC<{date: string; title?: string}> = ({date, title}) => (
  <div style={{position: 'absolute', top: 250, left: 50, right: 50, height: 96, background: 'rgba(255,255,255,0.92)', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', boxShadow: '0 8px 30px rgba(20,30,60,0.12)', fontFamily: FONT}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <Img src={staticFile('maskottchen_rund.png')} style={{width: 64, height: 64, borderRadius: 999, objectFit: 'cover'}} />
      <div style={{fontSize: 36, fontWeight: 800, color: C.ink}}>Bulle & Bagger</div>
    </div>
    <div style={{fontSize: 34, fontWeight: 800, color: C.ink, letterSpacing: 1}}>{title ?? 'IMMONEWS'} <span style={{color: C.muted, fontWeight: 600}}>{date}</span></div>
  </div>
);

const VisualView: React.FC<{v: Visual; len: number}> = ({v, len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - 1, fps, config: {damping: 11, stiffness: 160}});
  const wrap: React.CSSProperties = {position: 'absolute', top: 390, left: 60, right: 60, height: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.6)};
  if (v.type === 'number') {
    let text = v.value;
    if (v.countFrom !== undefined && v.countTo !== undefined) {
      const x = interpolate(f, [2, 26], [v.countFrom, v.countTo], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
      text = (v.prefix ?? '') + de(x, v.decimals ?? 0) + (v.suffix ?? '');
    }
    return (
      <div style={{...wrap, flexDirection: 'column'}}>
        {v.label && <div style={{fontSize: 54, fontWeight: 700, color: C.muted}}>{v.label}</div>}
        <div style={{fontSize: text.length > 7 ? 170 : 220, fontWeight: 900, color: v.color ?? C.ink, letterSpacing: -6, lineHeight: 1, whiteSpace: 'nowrap'}}>{text}</div>
      </div>
    );
  }
  if (v.type === 'chart') {
    const W = 880, H = 340, x0 = 60, x1 = W - 60;
    const lo = Math.min(v.from, v.to), hi = Math.max(v.from, v.to);
    const y = (val: number) => H - 70 - ((val - lo) / (hi - lo || 1)) * (H - 170);
    const t = interpolate(f, [4, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
    const pts = Array.from({length: 13}, (_, i) => {const k = i / 12; const val = v.from + (v.to - v.from) * k + Math.sin(i * 1.7) * (hi - lo) * 0.06 * (i > 0 && i < 12 ? 1 : 0); return [x0 + (x1 - x0) * k, y(val)];});
    const n = Math.max(1, Math.round(t * 12));
    const d = pts.slice(0, n + 1).map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');
    const col = v.color ?? (v.to > v.from ? C.red : C.green);
    return (
      <div style={wrap}>
        <div style={{background: C.card, borderRadius: 32, padding: 20, boxShadow: '0 12px 40px rgba(20,30,60,0.15)'}}>
          <svg width={W} height={H}>
            <path d={d} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={pts[0][0]} cy={pts[0][1]} r={14} fill={C.ink} />
            {t > 0.98 && <circle cx={pts[12][0]} cy={pts[12][1]} r={18} fill={col} />}
            <text x={pts[0][0] - 10} y={pts[0][1] - 34} fontSize={48} fontWeight={800} fill={C.ink} fontFamily="Inter">{de(v.from, 1)}{v.unit ?? ''}</text>
            <text x={pts[0][0]} y={H - 8} fontSize={30} fontWeight={600} fill={C.muted} fontFamily="Inter">{v.fromLabel}</text>
            {t > 0.98 && <text x={pts[12][0] - 190} y={pts[12][1] - 30} fontSize={64} fontWeight={900} fill={col} fontFamily="Inter">{de(v.to, 1)}{v.unit ?? ''}</text>}
            <text x={x1 - 190} y={H - 8} fontSize={30} fontWeight={600} fill={C.muted} fontFamily="Inter">{v.toLabel}</text>
          </svg>
        </div>
      </div>
    );
  }
  if (v.type === 'badge') {
    return (
      <div style={{...wrap, flexDirection: 'column', gap: 10}}>
        {v.icon && <div style={{fontSize: 150, lineHeight: 1}}>{v.icon}</div>}
        <div style={{fontSize: v.text.length > 6 ? 120 : 170, fontWeight: 900, whiteSpace: "nowrap", color: v.color ?? C.navy, lineHeight: 1}}>{v.text}</div>
      </div>
    );
  }
  if (v.type === 'arrow') {
    const a = spring({frame: f - 3, fps, config: {damping: 12}});
    const b = spring({frame: f - 16, fps, config: {damping: 10, stiffness: 180}});
    const box = (icon: string | undefined, t: string, col: string, k: number) => (
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: C.card, borderRadius: 32, padding: '26px 30px', minWidth: 300, boxShadow: '0 12px 36px rgba(20,30,60,0.15)', transform: `scale(${0.5 + 0.5 * k})`, opacity: k}}>
        {icon && <div style={{fontSize: 110, lineHeight: 1}}>{icon}</div>}
        <div style={{fontSize: 56, fontWeight: 900, color: col}}>{t}</div>
      </div>
    );
    return (
      <div style={{...wrap, flexDirection: 'column', gap: 24}}>
        {v.label && <div style={{fontSize: 50, fontWeight: 800, color: C.muted}}>{v.label}</div>}
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          {box(v.fromIcon, v.from, C.navy, a)}
          <div style={{fontSize: 130, fontWeight: 900, color: C.red, transform: `translateX(${(1 - b) * -80}px)`, opacity: b}}>→</div>
          {box(v.toIcon, v.to, C.red, b)}
        </div>
      </div>
    );
  }
  if (v.type === 'stamp') {
    const s2 = interpolate(f, [2, 9], [2.4, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
    const op = interpolate(f, [2, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const col = v.color ?? C.red;
    return (
      <div style={{...wrap, transform: 'none', opacity: 1, flexDirection: 'column', gap: 18}}>
        <div style={{border: `14px solid ${col}`, borderRadius: 30, padding: '18px 44px', color: col, fontSize: Math.min(150, Math.floor(1050 / v.text.length)), fontWeight: 900, letterSpacing: 4, transform: `rotate(-8deg) scale(${s2})`, opacity: op, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.85)'}}>{v.text}</div>
        {v.sub && <div style={{fontSize: 56, fontWeight: 800, color: C.ink, marginTop: 50, opacity: interpolate(f, [12, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{v.sub}</div>}
      </div>
    );
  }
  return (
    <div style={{...wrap, flexDirection: 'column', alignItems: 'stretch', gap: 30}}>
      {v.items.map((it, i) => {
        const q = spring({frame: f - 4 - i * 22, fps, config: {damping: 12}});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, background: C.card, borderRadius: 28, padding: '28px 34px', boxShadow: '0 10px 30px rgba(20,30,60,0.12)', transform: `translateX(${(1 - q) * -400}px)`, opacity: q}}>
            <div style={{width: 80, height: 80, borderRadius: 999, background: C.green, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
            <div style={{fontSize: 58, fontWeight: 800, color: C.ink}}>{it}</div>
          </div>
        );
      })}
    </div>
  );
};

// Ein Wort zur Zeit, grob nach Silben/Zeichen verteilt
const WordCaption: React.FC<{text: string; dur: number}> = ({text, dur}) => {
  const f = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  const w = words.map((x) => x.replace(/[^\p{L}\p{N}]/gu, '').length + 2);
  const tot = w.reduce((a, b) => a + b, 0);
  let acc = 0, idx = words.length - 1;
  for (let k = 0; k < words.length; k++) { acc += w[k]; if (f < (acc / tot) * dur) { idx = k; break; } }
  const word = words[idx].replace(/[.,:;!?]+$/, '');
  return (
    <div style={{position: 'absolute', top: 905, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 76, fontWeight: 900, color: C.yellow, textTransform: 'uppercase',
      textShadow: '0 0 6px #000, 4px 4px 0 #000, -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 0 6px 14px rgba(0,0,0,0.5)'}}>{word}</div>
  );
};

const TalkAnchor: React.FC<{src: string; rate?: number}> = ({src, rate}) => (
  <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 1000, overflow: 'hidden',
    WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 100%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 100%)'}}>
    <OffthreadVideo src={staticFile(src)} muted playbackRate={rate ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 8%'}} />
  </div>
);

const Anchor: React.FC<{pose: string; len: number}> = ({pose, len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 10, stiffness: 200}});
  const bob = 1 + Math.sin(f / 3.2) * 0.006;
  return (
    <div style={{position: 'absolute', bottom: -40, left: 0, right: 0, height: 880, display: 'flex', justifyContent: 'center', alignItems: 'flex-end'}}>
      <div style={{position: 'absolute', bottom: 20, width: 560, height: 60, borderRadius: '50%', background: 'rgba(20,30,60,0.18)', filter: 'blur(14px)'}} />
      <Img src={staticFile(`poses/${pose}.png`)} style={{maxHeight: 860, maxWidth: 980, objectFit: 'contain', transform: `scale(${(0.92 + 0.08 * pop) * bob})`, transformOrigin: 'bottom center'}} />
    </div>
  );
};

export const News: React.FC<NewsProps> = (p) => {
  const f = useCurrentFrame();
  const total = newsDuration(p);
  let t = 0;
  const blocks = p.beats.map((b) => {const from = t; const len = beatLen(b); t += len; return {b, from, len};});
  if (!p.loop) blocks[blocks.length - 1].len += 8;
  const hookEnd = p.hook ? blocks[0].len : 0;
  const chromeOp = p.hook ? interpolate(f, [hookEnd - 4, hookEnd + 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const wins = blocks.filter(({b}) => b.emph).map(({b, from, len}) => [from + fr(b.emph!.at) - 2, from + len] as const);
  const duck = (x: number) => {for (const [a, e] of wins) {if (x >= a - 4 && x <= e + 6) return interpolate(x, [a - 4, a, e, e + 6], [1, 0.15, 0.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});} return 1;};
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #f4f6fa 0%, #e4e8f0 70%, #d8dde8 100%)`}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(27,43,94,0.07) 2px, transparent 2px)', backgroundSize: '44px 44px', transform: `translateY(${(f * 0.4) % 44}px)`}} />
      {blocks.map(({b, from, len}, i) => (
        <Sequence key={i} from={from} durationInFrames={len}>
          <Punch at={b.emph ? fr(b.emph.at) + 1 : undefined}>{b.talk ? <TalkAnchor src={b.talk} rate={p.speed} /> : <Anchor pose={b.pose} len={len} />}</Punch>
          <VisualView v={b.visual} len={len} />
          {b.keyword && <KeywordView text={b.keyword} />}
          {b.emph && <Sequence from={fr(b.emph.at) + 1}><QuestionOverlay text={b.emph.text} /></Sequence>}
          {b.emph && <Sequence from={Math.max(0, fr(b.emph.at) + 1 - (p.sfxLead ?? 0))}><Audio src={staticFile(p.sfx ?? 'sfx/hit.mp3')} volume={0.9} /></Sequence>}
          <Sequence from={1}><Audio src={staticFile(b.src)} /></Sequence>
          <Sequence from={1} durationInFrames={fr(b.dur)}><WordCaption text={b.text} dur={fr(b.dur)} /></Sequence>
        </Sequence>
      ))}
      {p.hook && <Sequence from={0} durationInFrames={hookEnd}><HookOverlay text={p.hook.text} sub={p.hook.sub} /></Sequence>}
      {p.hook && <Audio src={staticFile(p.sfx ?? 'sfx/hit.mp3')} volume={(x) => x < 40 ? 0.8 : 0} />}
      <div style={{opacity: chromeOp}}><Header date={p.date} title={p.title} /></div>
      {p.source && <div style={{opacity: chromeOp, position: 'absolute', top: 360, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 600, color: C.muted}}>{p.source}</div>}
      <Audio src={staticFile(p.musicSrc ?? 'music.mp3')} loop volume={(fr2) => (p.music ?? 0.07) * duck(fr2) * interpolate(fr2, [0, 6, total - 20, total], [0.6, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};

const KeywordView: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [3, 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', top: 845, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 50, fontWeight: 900, color: C.ink, letterSpacing: 2, opacity: o}}>{text}</div>;
};

const Punch: React.FC<{at?: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useCurrentFrame();
  if (at === undefined) return <>{children}</>;
  const k = interpolate(f, [at - 1, at + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const shake = f >= at && f < at + 8 ? Math.sin(f * 2.7) * (8 - (f - at)) * 2.2 : 0;
  return <AbsoluteFill style={{transform: `scale(${1 + 0.14 * k}) translate(${shake}px, ${shake * 0.6}px)`, transformOrigin: '50% 75%'}}>{children}</AbsoluteFill>;
};

const QuestionOverlay: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dim = interpolate(f, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
  const pop = spring({frame: f, fps, config: {damping: 9, stiffness: 220}});
  const flash = interpolate(f, [0, 1, 5], [0, 0.9, 0], {extrapolateRight: 'clamp'});
  const q = 1 + Math.sin(f / 2.2) * 0.08;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,14,30,1) 0%, rgba(10,14,30,1) 46%, rgba(10,14,30,0) 58%)', opacity: dim}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: C.yellow, whiteSpace: 'nowrap', fontSize: Math.min(124, Math.floor(1300 / text.length)), lineHeight: 1.05, transform: `scale(${0.4 + 0.6 * pop})`,
        textShadow: '0 8px 30px rgba(0,0,0,0.6)', padding: '0 50px'}}>{text}</div>
      <div style={{position: 'absolute', top: 580, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: C.red, fontSize: 220, lineHeight: 1, transform: `scale(${pop * q}) rotate(${Math.sin(f / 3) * 6}deg)`}}>?</div>
    </AbsoluteFill>
  );
};

const HookOverlay: React.FC<{text: string; sub?: string}> = ({text, sub}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 10, stiffness: 260}});
  const pulse = 1 + Math.sin(f / 3) * 0.02;
  const out = interpolate(f, [0, 1], [1, 1]);
  return (
    <AbsoluteFill style={{opacity: out}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,14,30,1) 0%, rgba(10,14,30,1) 54%, rgba(10,14,30,0) 64%)'}} />
      <div style={{position: 'absolute', top: 190, left: 50, right: 50, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: C.yellow, fontSize: 118, lineHeight: 1.04, textTransform: 'uppercase',
        transform: `scale(${(0.6 + 0.4 * pop) * pulse})`, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>{text}</div>
      {sub && <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', fontSize: 56,
        opacity: interpolate(f, [6, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}><span style={{background: C.red, padding: '6px 22px', borderRadius: 14}}>{sub}</span></div>}
    </AbsoluteFill>
  );
};
