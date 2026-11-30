import React from 'react';
import {Stinger, Intro} from './Stinger';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  Audio,
} from 'remotion';

// ---- Daten: kommen später automatisch aus dem Skript ----
export type Line = {src: string; text: string; speaker: 'Bulle' | 'Bagger'; dur: number; capTop?: number};
export type Step = {label: string; sub?: string; value: number; line: Line};
export type CashflowProps = {
  hookLine: Line;
  resultLine: Line;
  questionLine: Line;
  insightLine: Line;
  ctaLine: Line;
  hookValue: number;
  hookText: string;
  steps: Step[];
  resultLabel: string;
  insightValue: number;
  insightText: string;
  ctaText: string;
  url: string;
};

export const defaultCashflowProps: CashflowProps = {
  hookLine: {src: 'vo/l1.mp3', speaker: 'Bagger', text: 'Meine Wohnung bringt 900 € Miete im Monat. Läuft, oder?', dur: 3.47},
  resultLine: {src: 'vo/l5.mp3', speaker: 'Bulle', text: 'Macht minus 333 €. Jeden Monat.', dur: 4.05},
  questionLine: {src: 'vo/l6.mp3', speaker: 'Bagger', text: 'Also ein Verlustgeschäft?', dur: 1.62},
  insightLine: {src: 'vo/l7.mp3', speaker: 'Bulle', text: 'Nicht ganz. 367 € davon sind Tilgung – das ist dein Vermögen.', dur: 4.96},
  ctaLine: {src: 'vo/l8.mp3', speaker: 'Bagger', text: 'Rechne dein Objekt durch, bevor du kaufst. Link im Profil.', dur: 3.40},
  hookValue: 900,
  hookText: 'Miete im Monat.\nLäuft, oder?',
  steps: [
    {label: 'Miete', sub: 'Kaltmiete', value: 900, line: {src: 'vo/l2.mp3', speaker: 'Bulle', text: 'Lass mal rechnen. 900 € kommen rein.', dur: 2.98}},
    {label: 'Kreditrate', sub: '220.000 € · 3,8 % Zins · 2 % Tilgung', value: -1063, line: {src: 'vo/l3.mp3', speaker: 'Bulle', text: 'Die Bank will 1.063 € Rate. 3,8 % Zins, 2 % Tilgung.', dur: 5.69}},
    {label: 'Kosten', sub: 'nicht umlagefähig + Rücklage', value: -170, line: {src: 'vo/l4.mp3', speaker: 'Bulle', text: 'Dazu 170 € Kosten, die du nicht auf den Mieter umlegen kannst.', dur: 4.18}},
  ],
  resultLabel: 'Cashflow pro Monat',
  insightValue: 367,
  insightText: 'davon Tilgung –\ndas ist dein Vermögen',
  ctaText: 'Rechne dein Objekt durch,\nbevor du kaufst.',
  url: 'immoevaluator.de',
};

// ---- Stil ----
const C = {
  bg1: '#0b1838',
  bg2: '#1a3f9e',
  white: '#ffffff',
  muted: 'rgba(255,255,255,0.62)',
  orange: '#ff8a2a',
  green: '#34d399',
  red: '#ff6b6b',
  card: 'rgba(255,255,255,0.07)',
};
const FONT = '"Inter Display", "Inter", "Roboto", sans-serif';

const eur = (v: number, signed = false) => {
  const s = Math.round(Math.abs(v)).toLocaleString('de-DE');
  const sign = v < 0 ? '−' : signed ? '+' : '';
  return `${sign}${s} €`;
};

const useCount = (to: number, start: number, dur = 20) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [0, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
};

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const shift = interpolate(f, [0, 720], [0, 30]);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% ${20 + shift}%, ${C.bg2} 0%, ${C.bg1} 70%)`,
      }}
    />
  );
};

export const Badge: React.FC = () => (
  <div style={{position: 'absolute', top: 90, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        background: C.card,
        borderRadius: 999,
        padding: '12px 30px 12px 12px',
      }}
    >
      <Img src={staticFile('maskottchen_rund.png')} style={{width: 72, height: 72, borderRadius: 999}} />
      <span style={{fontFamily: FONT, fontSize: 34, fontWeight: 600, color: C.white}}>
        Bulle &amp; Bagger rechnen
      </span>
    </div>
  </div>
);

// ---- Szene 1: Hook ----
const Hook: React.FC<{p: CashflowProps}> = ({p}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = useCount(p.hookValue, 0, 25);
  const pop = spring({frame: f, fps, config: {damping: 12}});
  const textIn = interpolate(f, [20, 35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
      <div style={{fontSize: 260, fontWeight: 800, color: C.green, transform: `scale(${0.6 + 0.4 * pop})`}}>
        {eur(v)}
      </div>
      <div
        style={{
          fontSize: 76,
          fontWeight: 600,
          color: C.white,
          textAlign: 'center',
          whiteSpace: 'pre-line',
          opacity: textIn,
          transform: `translateY(${(1 - textIn) * 30}px)`,
          lineHeight: 1.15,
        }}
      >
        {p.hookText}
      </div>
    </AbsoluteFill>
  );
};

// ---- Szene 2+3: Wasserfall ----
export const FPS = 30;
export const fr = (sec: number) => Math.ceil(sec * FPS);
export const PAD = 12;
export const stepFrames = (s: Step) => fr(s.line.dur) + PAD;
export const stepStart = (p: CashflowProps, i: number) => p.steps.slice(0, i).reduce((a, s) => a + stepFrames(s), 0);
export const Waterfall: React.FC<{p: CashflowProps; showResult: boolean}> = ({p, showResult}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  // kumulierte Stände
  const levels: {from: number; to: number}[] = [];
  let acc = 0;
  for (const s of p.steps) {
    levels.push({from: acc, to: acc + s.value});
    acc += s.value;
  }
  const result = acc;
  const all = [0, ...levels.map((l) => l.to), ...levels.map((l) => l.from)];
  const max = Math.max(...all);
  const min = Math.min(...all);

  // Chartfläche
  const top = 430;
  const height = 700;
  const scale = height / (max - min);
  const y = (v: number) => top + (max - v) * scale;

  const n = p.steps.length + 1;
  const left = 70;
  const width = 940;
  const slot = width / n;
  const barW = slot * 0.62;

  const resultStart = stepStart(p, p.steps.length);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {/* Nulllinie */}
      <div style={{position: 'absolute', left: left - 20, width: width + 40, top: y(0), height: 4, background: 'rgba(255,255,255,0.35)', borderRadius: 2}} />

      {p.steps.map((s, i) => {
        const start = stepStart(p, i);
        const grow = spring({frame: f - start, fps, config: {damping: 16, mass: 0.8}});
        const {from, to} = levels[i];
        const cur = from + (to - from) * grow;
        const y1 = y(Math.max(from, cur));
        const y2 = y(Math.min(from, cur));
        const color = s.value >= 0 ? C.green : C.red;
        const x = left + i * slot + (slot - barW) / 2;
        const labelIn = interpolate(f - start, [5, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const shown = f >= start;
        const isActive = f >= start && f < start + stepFrames(s) && !showResult;
        return (
          <React.Fragment key={i}>
            {shown && (
              <>
                <div style={{position: 'absolute', left: x, width: barW, top: y1, height: Math.max(4, y2 - y1), background: color, borderRadius: 22, boxShadow: isActive ? `0 0 60px ${color}88` : 'none'}} />
                {/* Verbindungslinie zum nächsten Balken */}
                {i < p.steps.length && grow > 0.95 && (
                  <div style={{position: 'absolute', left: x + barW, width: slot - barW, top: y(to) - 2, height: 4, background: 'rgba(255,255,255,0.25)'}} />
                )}
                {/* Wert */}
                <div
                  style={{
                    position: 'absolute',
                    left: x - 40,
                    width: barW + 80,
                    textAlign: 'center',
                    top: s.value >= 0 ? y1 - 78 : y2 + 14,
                    color,
                    fontSize: 50,
                    fontWeight: 800,
                    opacity: labelIn,
                  }}
                >
                  {eur(s.value * grow, true)}
                </div>
                {/* Label unten */}
                <div style={{position: 'absolute', left: x - 50, width: barW + 100, top: y(min) + 100, textAlign: 'center', color: C.white, fontSize: 36, fontWeight: 700, opacity: labelIn}}>
                  {s.label}
                </div>
              </>
            )}
          </React.Fragment>
        );
      })}

      {/* Detailzeile für aktiven Schritt */}
      {!showResult &&
        p.steps.map((s, i) => {
          const start = stepStart(p, i);
          const SF = stepFrames(s);
          const o = interpolate(f - start, [10, 22, SF - 8, SF], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return s.sub ? (
            <div key={i} style={{position: 'absolute', bottom: 330, width: '100%', textAlign: 'center', color: C.muted, fontSize: 40, fontWeight: 500, opacity: o}}>
              {s.sub}
            </div>
          ) : null;
        })}

      {/* Ergebnisbalken */}
      {showResult &&
        (() => {
          const rf = f - resultStart;
          const grow = spring({frame: rf, fps, config: {damping: 14}});
          const x = left + p.steps.length * slot + (slot - barW) / 2;
          const cur = result * grow;
          const y1 = y(Math.max(0, cur));
          const y2 = y(Math.min(0, cur));
          const pulse = 1 + 0.04 * Math.sin(rf / 5) * interpolate(rf, [20, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <>
              <div style={{position: 'absolute', left: x, width: barW, top: y1, height: Math.max(4, y2 - y1), background: 'transparent', border: `6px solid ${C.red}`, borderRadius: 22}} />
              <div style={{position: 'absolute', left: x - 50, width: barW + 100, top: y(min) + 100, textAlign: 'center', color: C.orange, fontSize: 36, fontWeight: 800}}>
                Ergebnis
              </div>
              <div style={{position: 'absolute', bottom: 170, width: '100%', textAlign: 'center'}}>
                <div style={{color: C.muted, fontSize: 42, fontWeight: 600}}>{p.resultLabel}</div>
                <div style={{color: C.red, fontSize: 150, fontWeight: 800, transform: `scale(${pulse})`}}>{eur(cur)}</div>
              </div>
            </>
          );
        })()}
    </AbsoluteFill>
  );
};

// ---- Szene 4: Einordnung ----
const Insight: React.FC<{p: CashflowProps; delay: number}> = ({p, delay}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = useCount(p.insightValue, delay + 5, 25);
  const pop = spring({frame: f - delay, fps, config: {damping: 13}});
  const q = interpolate(f, [0, 8, delay - 4, delay + 4], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (f < delay) {
    return (
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
        <div style={{color: C.white, fontSize: 110, fontWeight: 800, textAlign: 'center', opacity: q}}>Verlust­geschäft?</div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
      <div style={{background: C.card, borderRadius: 60, padding: '70px 80px', textAlign: 'center', transform: `scale(${0.8 + 0.2 * pop})`, opacity: pop}}>
        <div style={{color: C.muted, fontSize: 46, fontWeight: 600, marginBottom: 10}}>Aber:</div>
        <div style={{color: C.green, fontSize: 190, fontWeight: 800}}>{eur(v)}</div>
        <div style={{color: C.white, fontSize: 64, fontWeight: 700, whiteSpace: 'pre-line', lineHeight: 1.2}}>{p.insightText}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---- Szene 5: CTA ----
export const Cta: React.FC<{p: CashflowProps}> = ({p}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12}});
  const urlIn = spring({frame: f - 12, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT, gap: 50}}>
      <Img src={staticFile('maskottchen_rund.png')} style={{width: 520, height: 520, borderRadius: 999, transform: `scale(${pop})`, boxShadow: `0 0 0 10px ${C.orange}`}} />
      <div style={{color: C.white, fontSize: 70, fontWeight: 700, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.2, opacity: pop}}>{p.ctaText}</div>
      {p.url ? <div style={{background: C.orange, color: C.bg1, fontSize: 62, fontWeight: 800, padding: '22px 56px', borderRadius: 999, transform: `scale(${urlIn})`}}>{p.url}</div> : null}
    </AbsoluteFill>
  );
};

export const Fade: React.FC<{dur: number; noIn?: boolean; children: React.ReactNode}> = ({dur, noIn, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, dur - 8, dur], [noIn ? 1 : 0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const sceneFrames = (p: CashflowProps) => {
  const hook = fr(p.hookLine.dur) + PAD;
  const wf = stepStart(p, p.steps.length) + fr(p.resultLine.dur) + PAD + 6;
  const insight = fr(p.questionLine.dur) + 6 + fr(p.insightLine.dur) + PAD;
  const cta = fr(p.ctaLine.dur) + 36;
  return {hook, wf, insight, cta};
};
export const INTRO = 75;
const TAG_BAGGER = {src: 'vo/tag_bagger.mp3', dur: 2.64, text: 'JETZT BAGGERT\nDER BAGGER'};
const TAG_BULLE = {src: 'vo/tag_bulle.mp3', dur: 2.4, text: 'JETZT RECHNET\nDER BULLE'};
const stingF = (d: number) => fr(d) + 10;
export const cashflowDuration = (p: CashflowProps) => {
  const s = sceneFrames(p);
  return INTRO + stingF(TAG_BAGGER.dur) + s.hook + stingF(TAG_BULLE.dur) + s.wf + s.insight + s.cta;
};

// Untertitel oben (unten liegt die Plattform-UI)
// Große Untertitel: 3–4 Wörter gleichzeitig, zeitlich grob an der Stimme (Silben ≈ Zeichen), Zahlen gelb
const chunkWords = (text: string, max = 4) => {
  const w = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let cur: string[] = [];
  w.forEach((x) => {
    cur.push(x);
    const end = /[.!?:;,–]$/.test(x) || x === '–';
    if (cur.length >= max || (end && cur.length >= 2)) { out.push(cur.join(' ')); cur = []; }
  });
  if (cur.length) out.push(cur.join(' '));
  return out;
};
export const Caption: React.FC<{line: Line; dur: number}> = ({line, dur}) => {
  const f = useCurrentFrame();
  const chunks = chunkWords(line.text);
  const weights = chunks.map((c) => c.replace(/\s/g, '').length + 3);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0, idx = chunks.length - 1;
  for (let k = 0; k < chunks.length; k++) { acc += weights[k]; if (f < (acc / total) * dur) { idx = k; break; } }
  const startK = (weights.slice(0, idx).reduce((a, b) => a + b, 0) / total) * dur;
  const pop = interpolate(f - startK, [0, 4], [0.85, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const o = interpolate(f, [dur - 3, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: line.capTop ?? 1360, left: 50, right: 50, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: FONT, textAlign: 'center', fontSize: 82, fontWeight: 900, lineHeight: 1.08, color: C.white, transform: `scale(${pop})`,
        textShadow: '0 0 6px #000, 0 6px 18px rgba(0,0,0,0.9), 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000'}}>
        {chunks[idx].split(' ').map((w, k) => (
          <span key={k} style={{color: /\d/.test(w) ? '#ffd23f' : C.white}}>{w}{' '}</span>
        ))}
      </div>
    </div>
  );
};

export const Voice: React.FC<{line: Line; from: number}> = ({line, from}) => (
  <Sequence from={from} durationInFrames={fr(line.dur) + 2}>
    <Audio src={staticFile(line.src)} />
    <Caption line={line} dur={fr(line.dur) + 2} />
  </Sequence>
);

export const Cashflow: React.FC<CashflowProps> = (p) => {
  const S = sceneFrames(p);
  const sB = stingF(TAG_BAGGER.dur);
  const sU = stingF(TAG_BULLE.dur);
  const tStBagger = INTRO;
  const tHook = tStBagger + sB;
  const tStBulle = tHook + S.hook;
  const tWf = tStBulle + sU;
  const tRes = tWf + stepStart(p, p.steps.length);
  const tIns = tWf + S.wf;
  const tCta = tIns + S.insight;
  const total = cashflowDuration(p);
  return (
    <AbsoluteFill>
      <Background />
      <Badge />
      <Sequence from={tHook} durationInFrames={S.hook}>
        <Fade dur={S.hook}>
          <Hook p={p} />
        </Fade>
      </Sequence>
      <Sequence from={tWf} durationInFrames={S.wf}>
        <Fade dur={S.wf}>
          <WaterfallWrap p={p} />
        </Fade>
      </Sequence>
      <Sequence from={tIns} durationInFrames={S.insight}>
        <Fade dur={S.insight}>
          <Insight p={p} delay={fr(p.questionLine.dur) + 6} />
        </Fade>
      </Sequence>
      <Sequence from={tCta} durationInFrames={S.cta}>
        <Cta p={p} />
      </Sequence>

      <Sequence from={0} durationInFrames={INTRO}>
        <Intro dur={INTRO} />
      </Sequence>
      <Sequence from={tStBagger} durationInFrames={sB}>
        <Stinger who="Bagger" dur={sB} tag={TAG_BAGGER.src} tagText={TAG_BAGGER.text.replace('\\n', '\n')} />
      </Sequence>
      <Sequence from={tStBulle} durationInFrames={sU}>
        <Stinger who="Bulle" dur={sU} tag={TAG_BULLE.src} tagText={TAG_BULLE.text.replace('\\n', '\n')} />
      </Sequence>

      <Sequence from={INTRO - 10}>
        <Audio
          src={staticFile('music.mp3')}
          volume={(f) => 0.1 * interpolate(f, [0, 15, total - INTRO - 35, total - INTRO + 10], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      </Sequence>
      <Voice line={p.hookLine} from={tHook + 4} />
      {p.steps.map((s, i) => (
        <Voice key={i} line={s.line} from={tWf + stepStart(p, i) + 4} />
      ))}
      <Voice line={p.resultLine} from={tRes + 6} />
      <Voice line={p.questionLine} from={tIns + 2} />
      <Voice line={p.insightLine} from={tIns + fr(p.questionLine.dur) + 6} />
      <Voice line={p.ctaLine} from={tCta + 4} />
    </AbsoluteFill>
  );
};

export const WaterfallWrap: React.FC<{p: CashflowProps}> = ({p}) => {
  const f = useCurrentFrame();
  return <Waterfall p={p} showResult={f >= stepStart(p, p.steps.length)} />;
};
