import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {Background, Badge, WaterfallWrap, Cta, Fade, Voice, fr, PAD, stepStart, Line, defaultCashflowProps, CashflowProps} from './Cashflow';
import {Stinger, Intro} from './Stinger';
import {PropertyScene, DebateScene} from './Scenes2';

const L = (src: string, speaker: 'Bulle' | 'Bagger', text: string, dur: number): Line => ({src, speaker, text, dur});

export type V1Props = {
  base: CashflowProps;
  tagBagger: Line;
  tagBulle: Line;
  property: Line[]; // 3 Zeilen Bagger
  debate: Line[]; // Bagger, Bulle, Bagger, Bulle
  cta: Line;
};

export const v1Defaults: V1Props = {
  base: {
    ...defaultCashflowProps,
    resultLine: L('vo/b4.mp3', 'Bulle', 'Heißt: Du legst jeden Monat 333 € drauf.', 4.02),
    ctaText: 'Rechne dein eigenes Objekt durch –\nmit unserer App.',
  },
  tagBagger: L('vo/tag_bagger.mp3', 'Bagger', 'Platz da – jetzt baggert der Bagger!', 2.64),
  tagBulle: L('vo/tag_bulle.mp3', 'Bulle', 'Achtung – jetzt rechnet der Bulle.', 2.4),
  property: [
    L('vo/p1.mp3', 'Bagger', 'Schau mal, diese Wohnung hier: 250.000 € Kaufpreis.', 4.20),
    L('vo/p2.mp3', 'Bagger', '220.000 davon finanziert. Die Bank will 1.063 € im Monat.', 5.09),
    L('vo/p3.mp3', 'Bagger', 'Und der Mieter zahlt 900 € Kaltmiete. Läuft, oder?', 3.23),
  ],
  debate: [
    L('vo/g1.mp3', 'Bagger', '333 € drauflegen? Dann lass ich’s lieber!', 3.42),
    L('vo/b5.mp3', 'Bulle', 'Nicht wirklich. 367 € davon sind Tilgung – das ist Vermögenszuwachs.', 5.48),
    L('vo/g2.mp3', 'Bagger', 'Moment … dann wächst mein Vermögen ja sogar?', 2.89),
    L('vo/b6.mp3', 'Bulle', 'Genau. Unterm Strich plus 34 € im Monat – und die Steuer haben wir noch gar nicht gerechnet.', 5.69),
  ],
  cta: L('vo/cta2.mp3', 'Bagger', 'Rechne dein eigenes Objekt durch – mit unserer App. Link im Profil.', 3.70),
};

const INTRO = 114; // 3,8 s Higgsfield-Intro
const BAGGER_STING = 117; // 3,9 s Higgsfield-Bagger
const BULLE_STING = 120; // 4 s Higgsfield-Bulle
const GAP = 6;
const seqLen = (ls: Line[]) => ls.reduce((a, l) => a + fr(l.dur) + GAP, 0);
const starts = (ls: Line[]) => ls.map((_, i) => seqLen(ls.slice(0, i)));

export const timeline = (p: V1Props) => {
  const sB = BAGGER_STING;
  const prop = seqLen(p.property) + PAD;
  const sU = BULLE_STING;
  const wf = stepStart(p.base, p.base.steps.length) + fr(p.base.resultLine.dur) + PAD + 6;
  const deb = seqLen(p.debate) + PAD + 10;
  const cta = fr(p.cta.dur) + 36;
  const t = {intro: 0, stBagger: INTRO, prop: INTRO + sB, stBulle: 0, wf: 0, deb: 0, cta: 0, total: 0, sB, sU, propLen: prop, wfLen: wf, debLen: deb, ctaLen: cta};
  t.stBulle = t.prop + prop;
  t.wf = t.stBulle + sU;
  t.deb = t.wf + wf;
  t.cta = t.deb + deb;
  t.total = t.cta + cta;
  return t;
};
export const v1Duration = (p: V1Props) => timeline(p).total;

export const Video1: React.FC<V1Props> = (p) => {
  const t = timeline(p);
  const ps = starts(p.property);
  const ds = starts(p.debate);
  const tRes = t.wf + stepStart(p.base, p.base.steps.length);
  const cards = [
    {label: 'Kaufpreis', value: '250.000 €', at: ps[0] + 25, color: '#ffffff'},
    {label: 'Kredit', value: '220.000 €', sub: '3,8 % Zins · 2 % Tilgung', at: ps[1] + 8, color: '#ffffff'},
    {label: 'Bankrate', value: '1.063 €', sub: 'pro Monat', at: ps[1] + Math.round(fr(p.property[1].dur) * 0.55), color: '#ff6b6b'},
    {label: 'Kaltmiete', value: '900 €', sub: 'pro Monat', at: ps[2] + 18, color: '#34d399'},
  ];
  return (
    <AbsoluteFill>
      <Background />
      <Badge />
      <Sequence from={t.prop} durationInFrames={t.propLen}>
        <Fade dur={t.propLen}>
          <PropertyScene title="2-Zimmer-Wohnung, vermietet" cards={cards} />
        </Fade>
      </Sequence>
      <Sequence from={t.wf} durationInFrames={t.wfLen}>
        <Fade dur={t.wfLen}>
          <WaterfallWrap p={p.base} />
        </Fade>
      </Sequence>
      <Sequence from={t.deb} durationInFrames={t.debLen}>
        <Fade dur={t.debLen}>
          <DebateScene cost={333} tilgung={367} showTilgungAt={ds[1] + 20} showResultAt={ds[3] + 15} />
        </Fade>
      </Sequence>
      <Sequence from={t.cta} durationInFrames={t.ctaLen}>
        <Cta p={p.base} />
      </Sequence>

      <Sequence from={0} durationInFrames={INTRO}>
        <Intro dur={INTRO} clip="hf/intro.mp4" clipStart={0.2} />
      </Sequence>
      <Sequence from={t.stBagger} durationInFrames={t.sB}>
        <Stinger who="Bagger" dur={t.sB} tag={p.tagBagger.src} clip="hf/bagger.mp4" clipStart={1.0} tagAt={8} sfxAt={42} textAt={50} tagText={'JETZT BAGGERT\nDER BAGGER'} />
      </Sequence>
      <Sequence from={t.stBulle} durationInFrames={t.sU}>
        <Stinger who="Bulle" dur={t.sU} tag={p.tagBulle.src} clip="hf/bulle.mp4" clipStart={0.6} tagAt={10} sfxAt={58} textAt={70} tagText={'JETZT RECHNET\nDER BULLE'} />
      </Sequence>

      <Sequence from={INTRO - 10}>
        <Audio
          src={staticFile('music.mp3')}
          loop
          volume={(f) => 0.1 * interpolate(f, [0, 15, t.total - INTRO - 35, t.total - INTRO + 10], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      </Sequence>
      {p.property.map((l, i) => <Voice key={'p' + i} line={l} from={t.prop + ps[i] + 4} />)}
      {p.base.steps.map((s, i) => <Voice key={'s' + i} line={s.line} from={t.wf + stepStart(p.base, i) + 4} />)}
      <Voice line={p.base.resultLine} from={tRes + 6} />
      {p.debate.map((l, i) => <Voice key={'d' + i} line={l} from={t.deb + ds[i] + 4} />)}
      <Voice line={p.cta} from={t.cta + 4} />
    </AbsoluteFill>
  );
};
