import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const FONT = '"Inter Display", "Inter", sans-serif';

// Wechsel-Szene: "Jetzt redet der Bulle / Bagger"
export const Stinger: React.FC<{who: 'Bulle' | 'Bagger'; dur: number; tag?: string; tagText: string; clip?: string; clipStart?: number; tagAt?: number; sfxAt?: number; textAt?: number}> = (props) => {
  if (props.clip) return <ClipStinger {...props} />;
  return <GfxStinger {...props} />;
};

const ClipStinger: React.FC<{who: 'Bulle' | 'Bagger'; dur: number; tag?: string; tagText: string; clip?: string; clipStart?: number; tagAt?: number; sfxAt?: number; textAt?: number}> = ({who, dur, tag, tagText, clip, clipStart = 0, tagAt = 6, sfxAt = 0, textAt = 10}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const isBulle = who === 'Bulle';
  const tIn = spring({frame: f - textAt, fps, config: {damping: 11}});
  const fadeIn = interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(f, [dur - 8, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: Math.min(fadeIn, fadeOut), background: '#000'}}>
      <OffthreadVideo src={staticFile(clip!)} startFrom={Math.round(clipStart * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)'}} />
      <div style={{position: 'absolute', bottom: 230, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, transform: `scale(${tIn})`, opacity: tIn}}>
        <div style={{display: 'inline-block', background: isBulle ? '#ff8a2a' : '#ffcc00', color: '#141414', fontSize: 46, fontWeight: 800, padding: '10px 32px', borderRadius: 999, letterSpacing: 2}}>
          {isBulle ? 'FINANZEN' : 'IMMOBILIE'}
        </div>
        <div style={{color: '#fff', fontSize: 100, fontWeight: 900, lineHeight: 1.02, marginTop: 20, whiteSpace: 'pre-line', textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>{tagText}</div>
      </div>
      <Sequence from={sfxAt}><Audio src={staticFile(isBulle ? 'sfx/bulle_ding.wav' : 'sfx/bagger_slam.mp3')} volume={0.6} /></Sequence>
      {tag && <Sequence from={tagAt}><Audio src={staticFile(tag)} /></Sequence>}
    </AbsoluteFill>
  );
};

const GfxStinger: React.FC<{who: 'Bulle' | 'Bagger'; dur: number; tag?: string; tagText: string}> = ({who, dur, tag, tagText}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const isBulle = who === 'Bulle';
  const inP = spring({frame: f, fps, config: {damping: 14, mass: 0.7}});
  const out = interpolate(f, [dur - 8, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const slide = (1 - inP) * (isBulle ? -1 : 1) * 1100 + out * (isBulle ? 1 : -1) * 1100;
  const shake = !isBulle ? Math.sin(f * 2.2) * 14 * Math.max(0, 1 - Math.abs(f - 8) / 10) : 0;
  const titleIn = spring({frame: f - 6, fps, config: {damping: 11}});

  const bg = isBulle
    ? 'linear-gradient(160deg, #0b1838 0%, #1a3f9e 60%, #ff8a2a 140%)'
    : 'repeating-linear-gradient(135deg, #ffcc00 0 70px, #141414 70px 140px)';

  return (
    <AbsoluteFill style={{transform: `translate(${slide}px, ${shake}px)`, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: bg}} />
      {!isBulle && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(20,20,20,0.15), rgba(20,20,20,0.85) 75%)'}} />}
      {isBulle && (
        // Kurslinie im Hintergrund
        <svg width="1080" height="1920" style={{position: 'absolute', opacity: 0.35}}>
          <polyline
            points="0,1500 150,1420 260,1460 400,1250 520,1300 680,1050 820,1100 1080,760"
            fill="none" stroke="#34d399" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray="2000" strokeDashoffset={interpolate(f, [0, 25], [2000, 0], {extrapolateRight: 'clamp'})}
          />
        </svg>
      )}
      <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Img
          src={staticFile(isBulle ? 'bulle.png' : 'bagger.png')}
          style={{width: 640, borderRadius: 60, boxShadow: '0 30px 80px rgba(0,0,0,0.5)', border: `10px solid ${isBulle ? '#ff8a2a' : '#ffcc00'}`, transform: `rotate(${isBulle ? -3 : 3}deg) scale(${0.9 + 0.1 * inP})`}}
        />
      </div>
      <div style={{position: 'absolute', bottom: 230, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, transform: `scale(${titleIn})`}}>
        <div style={{display: 'inline-block', background: isBulle ? '#ff8a2a' : '#141414', color: isBulle ? '#0b1838' : '#ffcc00', fontSize: 50, fontWeight: 800, padding: '10px 34px', borderRadius: 999, letterSpacing: 2}}>
          {isBulle ? 'FINANZEN' : 'IMMOBILIE'}
        </div>
        <div style={{color: '#fff', fontSize: 104, fontWeight: 900, lineHeight: 1.02, marginTop: 24, whiteSpace: 'pre-line', textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
          {tagText}
        </div>
      </div>
      <Audio src={staticFile(isBulle ? 'sfx/bulle_ding.wav' : 'sfx/bagger_slam.mp3')} volume={0.55} />
      {tag && <Audio src={staticFile(tag)} />}
    </AbsoluteFill>
  );
};

// Intro-Platzhalter (wird später durch den Higgsfield-Clip ersetzt)
export const Intro: React.FC<{dur: number; clip?: string; clipStart?: number}> = ({dur, clip, clipStart = 0}) => {
  if (clip) return <ClipIntro dur={dur} clip={clip} clipStart={clipStart} />;
  return <GfxIntro dur={dur} />;
};

const ClipIntro: React.FC<{dur: number; clip: string; clipStart: number}> = ({dur, clip, clipStart}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const titleAt = dur - 40;
  const t1 = spring({frame: f - titleAt, fps, config: {damping: 10}});
  const t2 = spring({frame: f - titleAt - 10, fps, config: {damping: 12}});
  const out = interpolate(f, [dur - 6, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000', opacity: out}}>
      <OffthreadVideo src={staticFile(clip)} startFrom={Math.round(clipStart * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(5,11,28,0.85) 100%)'}} />
      <div style={{position: 'absolute', bottom: 260, width: '100%', textAlign: 'center', fontFamily: FONT}}>
        <div style={{color: '#fff', fontSize: 116, fontWeight: 900, letterSpacing: -2, whiteSpace: 'nowrap', transform: `scale(${t1})`, textShadow: '0 8px 30px rgba(0,0,0,0.7)'}}>
          BULLE <span style={{color: '#ff8a2a'}}>&amp;</span> BAGGER
        </div>
        <div style={{color: 'rgba(255,255,255,0.9)', fontSize: 48, fontWeight: 600, marginTop: 8, opacity: t2}}>Immobilien &amp; Finanzen – ehrlich gerechnet</div>
      </div>
      <Sequence from={12}><Audio src={staticFile('sfx/bagger_slam.mp3')} volume={0.5} /></Sequence>
      <Sequence from={titleAt - 4}><Audio src={staticFile('sfx/intro_boom.mp3')} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};

const GfxIntro: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const zoom = spring({frame: f, fps, config: {damping: 9, mass: 0.6}});
  const hit = Math.max(0, 1 - Math.abs(f - 10) / 8);
  const t1 = spring({frame: f - 10, fps, config: {damping: 10}});
  const t2 = spring({frame: f - 22, fps, config: {damping: 12}});
  const out = interpolate(f, [dur - 6, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #1a3f9e, #050b1c 75%)', opacity: out, transform: `translate(${Math.sin(f * 3) * 18 * hit}px, ${Math.cos(f * 2.5) * 18 * hit}px)`}}>
      <AbsoluteFill style={{background: '#fff', opacity: hit * 0.35}} />
      <div style={{position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Img src={staticFile('maskottchen_rund.png')} style={{width: 780, height: 780, borderRadius: 999, transform: `scale(${zoom * (1 + 0.04 * Math.sin(f / 6))})`, boxShadow: '0 0 0 14px #ff8a2a, 0 0 120px rgba(255,138,42,0.6)'}} />
      </div>
      <div style={{position: 'absolute', top: 1220, width: '100%', textAlign: 'center', fontFamily: FONT}}>
        <div style={{color: '#fff', fontSize: 116, fontWeight: 900, letterSpacing: -2, whiteSpace: 'nowrap', transform: `scale(${t1})`}}>
          BULLE <span style={{color: '#ff8a2a'}}>&amp;</span> BAGGER
        </div>
        <div style={{color: 'rgba(255,255,255,0.8)', fontSize: 50, fontWeight: 600, marginTop: 10, opacity: t2, transform: `translateY(${(1 - t2) * 30}px)`}}>
          Immobilien &amp; Finanzen – ehrlich gerechnet
        </div>
      </div>
      <Audio src={staticFile('sfx/intro_boom.mp3')} volume={0.8} />
    </AbsoluteFill>
  );
};
