// Format „STORY“: kleine Alltagsgeschichte als Werbung für immoevaluator.de.
// Weißer Hintergrund, Text erscheint Wort für Wort zur Stimme, darunter nachgebaute UI-Karten.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {emojiFile} from './Immonews';

const FONT = '"Inter Display", "Inter", sans-serif';
const BLUE = '#1a3f9e';
const INK = '#111827';
const MUTED = '#6b7280';
const RED = '#d93636';
const GREEN = '#139a5b';
const FPS = 30;

export type SWord = {w: string; s: number; e: number};
export type SSentence = {text: string; words: SWord[]};
export type Scene = {from: number; to: number; type: string; data?: any};
export type StoryProps = {audio: string; musicSrc?: string; music?: number; musicDelay?: number; sfx?: {at: number; src: string; volume?: number}[]; sentences: SSentence[]; scenes: Scene[]; end: number; footnote?: string};

export const storyDuration = (p: StoryProps) => Math.ceil(p.end * FPS) + 15;

const sp = (f: number, fps: number, d = 14, s = 170) => spring({frame: f, fps, config: {damping: d, stiffness: s}});

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; at?: number}> = ({children, style, at = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = sp(f - at, fps);
  return (
    <div style={{background: '#fff', borderRadius: 36, boxShadow: '0 18px 50px rgba(17,24,39,0.10), 0 2px 6px rgba(17,24,39,0.05)', padding: 40, fontFamily: FONT, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 60}px) scale(${0.96 + 0.04 * p})`, ...style}}>
      {children}
    </div>
  );
};

const Emoji: React.FC<{e: string; size: number; at?: number; style?: React.CSSProperties}> = ({e, size, at = 0, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = sp(f - at, fps, 9, 200);
  return <Img src={staticFile(emojiFile(e))} style={{width: size, height: size, transform: `scale(${p})`, ...style}} />;
};

// ---------- Szenen ----------
const SceneView: React.FC<{sc: Scene; t: (i: number) => number; f: number}> = ({sc, t, f}) => {
  const d = sc.data ?? {};
  const local = (i: number) => f - t(i); // Frames seit Satz i begonnen hat
  switch (sc.type) {
    case 'grid':
      return (
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 250px)', gap: 36, justifyContent: 'center'}}>
          {d.emojis.map((e: string, i: number) => (
            <Card key={i} at={(i < 3 ? t(sc.from) : t(d.second ?? sc.from)) + (i % 3) * 5} style={{width: 250, height: 250, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Emoji e={e} size={150} at={(i < 3 ? t(sc.from) : t(d.second ?? sc.from)) + (i % 3) * 5 + 3} />
            </Card>
          ))}
        </div>
      );
    case 'listing':
      return (
        <Card at={t(sc.from)} style={{width: 860, padding: 0, overflow: 'hidden'}}>
          <div style={{height: 380, background: 'linear-gradient(135deg,#dfe7f7,#f3f6fc)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Emoji e={d.emoji ?? "🏢"} size={230} at={t(sc.from) + 6} /></div>
          <div style={{padding: 40}}>
            <div style={{fontSize: 30, color: MUTED, fontWeight: 600, letterSpacing: 2}}>{d.kind ?? 'MIETWOHNUNG'}</div>
            <div style={{fontSize: 52, fontWeight: 800, color: INK, marginTop: 8}}>{d.title ?? '2 Zimmer · 58 m²'}</div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24}}>
              <div style={{fontSize: 60, fontWeight: 900, color: INK}}>{d.price ?? '890 €'} <span style={{fontSize: 34, color: MUTED, fontWeight: 600}}>{d.unit ?? 'kalt'}</span></div>
              <div style={{background: BLUE, color: '#fff', fontSize: 30, fontWeight: 700, padding: '18px 30px', borderRadius: 999}}>{d.cta ?? 'Anfragen'}</div>
            </div>
          </div>
        </Card>
      );
    case 'chat': {
      const replyAt = d.reply ? t(d.replyAt) : 1e9;
      const shown = f >= replyAt;
      const typed = shown ? Math.min(d.reply.length, Math.floor((f - replyAt) * 0.9)) : 0;
      return (
        <div style={{width: 900, fontFamily: FONT}}>
          <div style={{fontSize: 26, fontWeight: 700, color: MUTED, letterSpacing: 3, marginBottom: 14}}>{d.label ?? 'JEMAND'}</div>
          <Card at={t(sc.from)} style={{display: 'inline-block', background: '#eef0f4', boxShadow: 'none', borderRadius: 34, padding: '34px 44px', fontSize: 58, fontWeight: 600, color: INK}}>{d.msg}</Card>
          {d.msg2 && f >= t(d.msg2At) && <div style={{marginTop: 24}}><Card at={t(d.msg2At)} style={{display: 'inline-block', background: '#eef0f4', boxShadow: 'none', borderRadius: 34, padding: '34px 44px', fontSize: 58, fontWeight: 800, color: INK}}>{d.msg2}</Card></div>}
          {shown && (
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginTop: 70}}>
              <div style={{background: INK, color: '#fff', borderRadius: 34, padding: '34px 44px', fontSize: 62, fontWeight: 700}}>{d.reply.slice(0, typed)}<span style={{color: RED, opacity: Math.floor(f / 8) % 2}}>|</span></div>
              <div style={{display: 'flex', gap: 18, marginTop: 34}}>
                {(d.chips ?? []).map((c: string, i: number) => (
                  <Card key={i} at={replyAt + 10 + i * 4} style={{padding: '16px 30px', borderRadius: 999, fontSize: 32, fontWeight: 700, background: i === 0 ? INK : '#fff', color: i === 0 ? '#fff' : INK}}>{c}</Card>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }
    case 'confused':
      return (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40}}>
          <Card at={t(sc.from)} style={{width: 820, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <div style={{fontSize: 30, color: MUTED, fontWeight: 700, letterSpacing: 2}}>KREDITRATE</div>
              <div style={{fontSize: 80, fontWeight: 900, color: INK}}>850 € <span style={{fontSize: 36, color: MUTED}}>/ Monat</span></div>
            </div>
            <Emoji e="🏦" size={140} at={t(sc.from) + 6} />
          </Card>
          <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
            <Card at={t(d.second)} style={{fontSize: 50, fontWeight: 800, color: INK}}>Steuern sparen</Card>
            <div style={{fontSize: 120, fontWeight: 900, color: RED, transform: `scale(${sp(local(d.second) - 6, 30, 8, 200)})`}}>?</div>
          </div>
          <Emoji e="🤔" size={200} at={t(d.second) + 10} />
        </div>
      );
    case 'big':
      return <Emoji e={d.emoji} size={380} at={t(sc.from) + 4} />;
    case 'check': {
      const items: {label: string; ok: boolean; at: number; sub?: string}[] = d.items;
      return (
        <Card at={t(sc.from)} style={{width: 880}}>
          <div style={{fontSize: 28, fontWeight: 700, color: MUTED, letterSpacing: 3, marginBottom: 20}}>{d.title ?? 'WAS DU ABSETZEN KANNST'}</div>
          {items.map((it, i) => {
            const p = sp(local(it.at), 30, 12, 180);
            if (f < t(it.at)) return null;
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, padding: '22px 0', borderTop: i ? '2px solid #eef0f4' : 'none', opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
                <div style={{width: 84, height: 84, borderRadius: 999, background: it.ok ? '#e3f5ec' : '#fde8e8', color: it.ok ? GREEN : RED, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{it.ok ? '✓' : '✕'}</div>
                <div>
                  <div style={{fontSize: 64, fontWeight: 900, color: it.ok ? INK : '#9ca3af', textDecoration: it.ok ? 'none' : 'line-through'}}>{it.label}</div>
                  {it.sub && <div style={{fontSize: 32, color: MUTED, fontWeight: 600}}>{it.sub}</div>}
                </div>
              </div>
            );
          })}
          {d.badgeAt !== undefined && f >= t(d.badgeAt) && (
            <div style={{marginTop: 24, display: 'flex', justifyContent: 'center'}}>
              <div style={{background: BLUE, color: '#fff', fontSize: 38, fontWeight: 800, padding: '18px 36px', borderRadius: 999, transform: `scale(${sp(local(d.badgeAt), 30, 9, 200)})`}}>{d.badge}</div>
            </div>
          )}
        </Card>
      );
    }
    case 'calc': {
      const rows: {label: string; value: string; color?: string; at: number; bold?: boolean; big?: boolean}[] = d.rows;
      return (
        <Card at={t(sc.from)} style={{width: 900, boxSizing: 'border-box'}}>
          <div style={{display: 'flex', gap: 16, marginBottom: 26}}>
            {(d.chips ?? []).map((c: string, i: number) => (
              <div key={i} style={{background: '#eef2fb', color: BLUE, fontSize: 32, fontWeight: 800, padding: '12px 24px', borderRadius: 999}}>{c}</div>
            ))}
          </div>
          {rows.map((r, i) => {
            if (f < t(r.at)) return null;
            const p = sp(local(r.at), 30, 12, 180);
            return (
              <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: r.big ? '26px 0 6px' : '16px 0', borderTop: r.big ? `4px solid ${INK}` : '2px solid #eef0f4', opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
                <div style={{flex: 1, minWidth: 0, fontSize: r.big ? 44 : 36, fontWeight: r.bold || r.big ? 800 : 600, color: r.big ? INK : MUTED}}>{r.label}</div>
                <div style={{marginLeft: 24, whiteSpace: 'nowrap', fontSize: r.big ? 96 : 52, fontWeight: 900, color: r.color ?? INK, transform: r.big ? `scale(${0.8 + 0.2 * p})` : undefined}}>{r.value}</div>
              </div>
            );
          })}
        </Card>
      );
    }
    case 'app':
      return (
        <div style={{width: 900, borderRadius: 44, background: '#f7f8fb', boxShadow: '0 30px 80px rgba(17,24,39,0.18)', overflow: 'hidden', fontFamily: FONT, transform: `translateY(${(1 - sp(local(sc.from), 30, 15, 140)) * 200}px)`}}>
          <div style={{background: '#fff', padding: '28px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eef0f4'}}>
            <div style={{fontSize: 40, fontWeight: 900, color: BLUE}}>immoevaluator</div>
            <div style={{fontSize: 26, color: MUTED, fontWeight: 600}}>Objekt 1</div>
          </div>
          <div style={{padding: 36, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24}}>
            {(d.tiles ?? [
              ['Kaltmiete', '750 €', INK],
              ['Kreditrate', '850 €', INK],
              ['Cashflow nach Steuer', '−86 €', RED],
              ['Steuerersparnis', '+1.126 € / Jahr', GREEN],
            ]).map(([l, v, c], i) => (
              <Card key={i} at={t(sc.from) + 8 + i * 5} style={{padding: 30, borderRadius: 28, boxShadow: '0 6px 20px rgba(17,24,39,0.06)'}}>
                <div style={{fontSize: 26, color: MUTED, fontWeight: 700}}>{l}</div>
                <div style={{fontSize: 46, fontWeight: 900, color: c as string, marginTop: 8, whiteSpace: 'nowrap'}}>{v}</div>
              </Card>
            ))}
            <Card at={t(sc.from) + 30} style={{gridColumn: '1 / 3', padding: 34, borderRadius: 28, background: BLUE, color: '#fff'}}>
              <div style={{fontSize: 28, fontWeight: 700, opacity: 0.8}}>{d.bigLabel ?? 'Vermögenszuwachs'}</div>
              <div style={{fontSize: d.bigSize ?? 84, fontWeight: 900}}>{d.bigValue ?? '+164 €'} <span style={{fontSize: 36, fontWeight: 700}}>{d.bigUnit ?? '/ Monat'}</span></div>
            </Card>
          </div>
        </div>
      );
    case 'reveal': {
      const hit = d.hitAt ?? t(sc.from);
      const p = sp(f - hit, 30, 7, 220);
      const glow = d.color ?? RED;
      return (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT}}>
          {d.old && <div style={{fontSize: 110, fontWeight: 900, color: '#6b7280', textDecoration: f >= hit ? 'line-through' : 'none', textDecorationColor: glow, opacity: f >= hit ? 0.5 : 1, marginBottom: 30}}>{d.old}</div>}
          {f >= hit && <div style={{fontSize: 230, fontWeight: 900, color: glow, letterSpacing: -6, transform: `scale(${0.6 + 0.4 * p})`, textShadow: `0 0 40px ${glow}, 0 0 90px ${glow}aa, 0 0 160px ${glow}66`}}>{d.value}</div>}
          {f >= hit && d.sub && <div style={{fontSize: 56, fontWeight: 800, color: '#e5e7eb', marginTop: 10, opacity: p}}>{d.sub}</div>}
        </div>
      );
    }
    case 'end':
      return (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50}}>
          <Emoji e="🧮" size={320} at={t(sc.from) + 4} />
          <Card at={t(sc.from) + 14} style={{padding: '26px 54px', borderRadius: 999, background: BLUE, color: '#fff', fontSize: 54, fontWeight: 900}}>immoevaluator.de</Card>
        </div>
      );
  }
  return null;
};

const Subtitle: React.FC<{s: SSentence; f: number; dark?: boolean}> = ({s, f, dark}) => {
  const words = s.text.split(' ');
  const len = s.text.length;
  const fs = len > 70 ? 66 : len > 40 ? 76 : 92;
  return (
    <div style={{fontFamily: FONT, fontSize: fs, fontWeight: 800, color: dark ? '#fff' : INK, lineHeight: 1.18, textAlign: 'center', letterSpacing: -1}}>
      {words.map((w, i) => {
        const st = Math.round((s.words[i]?.s ?? 0) * FPS);
        const p = interpolate(f, [st - 2, st + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const em = w.includes('*');
        const clean = w.replace(/\*/g, '');
        const pop = em ? interpolate(f, [st, st + 4, st + 10], [1, 1.18, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
        return (
          <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 18}px) scale(${pop})`, marginRight: '0.25em', color: em ? (dark ? '#ff5d5d' : BLUE) : undefined}}>{clean}</span>
        );
      })}
    </div>
  );
};

export const Story: React.FC<StoryProps> = (p) => {
  const f = useCurrentFrame();
  const total = storyDuration(p);
  const t = (i: number) => Math.round(p.sentences[i].words[0].s * FPS);
  const si = Math.max(0, p.sentences.findIndex((s, i) => t(i) <= f && (i === p.sentences.length - 1 || t(i + 1) > f)));
  const scIdx = Math.max(0, p.scenes.findIndex((s) => si >= s.from && si <= s.to));
  const sc = p.scenes[scIdx];
  const scStart = t(sc.from);
  const enter = spring({frame: f - scStart, fps: FPS, config: {damping: 16, stiffness: 120}});
  const drift = 1 + Math.min(0.035, (f - scStart) * 0.0004);
  const dark = sc.type === 'reveal';
  const musicVol = (p.music ?? 0.08) * interpolate(f, [total - 25, total], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: dark ? 'radial-gradient(ellipse at 50% 50%, #1a1f2e 0%, #07090f 70%)' : 'radial-gradient(ellipse at 50% 40%, #ffffff 0%, #f6f7fa 60%, #eceef3 100%)'}}>
      {/* feine Kreuz-Markierungen wie ein Raster */}
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(17,24,39,0.10) 2px, transparent 2.5px)', backgroundSize: '180px 180px', backgroundPosition: '90px 90px', opacity: 0.6}} />
      <div style={{position: 'absolute', top: 250, left: 70, right: 70, minHeight: 330, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Subtitle s={p.sentences[si]} f={f} dark={dark} />
      </div>
      <div style={{position: 'absolute', top: 700, left: 0, right: 0, bottom: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - enter) * 120}px) scale(${(0.92 + 0.08 * enter) * drift})`, opacity: Math.min(1, enter * 1.3)}}>
        <SceneView sc={sc} t={t} f={f} />
      </div>
      {(sc.type === 'calc' || (sc.data?.footnote && sc.type !== 'reveal')) && p.footnote && <div style={{position: 'absolute', bottom: 190, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontSize: 24, color: MUTED, fontWeight: 600, lineHeight: 1.35}}>{p.footnote}</div>}
      <div style={{position: 'absolute', top: 120, right: 60, fontFamily: FONT, fontSize: 24, fontWeight: 700, color: MUTED, background: 'rgba(255,255,255,0.85)', padding: '6px 14px', borderRadius: 10}}>KI-Stimme</div>
      <Audio src={staticFile(p.audio)} />
      {p.musicSrc && (
        <Sequence from={Math.max(0, Math.round((p.musicDelay ?? 0) * FPS))}>
          <Audio src={staticFile(p.musicSrc)} volume={musicVol} startFrom={Math.max(0, Math.round(-(p.musicDelay ?? 0) * FPS))} />
        </Sequence>
      )}
      {(p.sfx ?? []).map((x, i) => (
        <Sequence key={i} from={x.at}>
          <Audio src={staticFile(x.src)} volume={x.volume ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
