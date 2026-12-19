import React from 'react';
import {Composition} from 'remotion';
import {Cashflow, defaultCashflowProps, cashflowDuration} from './Cashflow';
import {Video1, v1Defaults, v1Duration} from './Video1';
import {Short, shortDuration} from './Short';
import {Reel, reelDuration} from './Reel';
import {News, newsDuration} from './News';
import {Immonews, immonewsDuration} from './Immonews';
import im25 from '../content/immonews/bb025.json';
import {Story, storyDuration} from './Story';
import {LeseReel, leseDuration} from './LeseReel';
import {Duo, duoDuration} from './Duo';
import duoPrev from '../content/duo/preview.json';
import le1 from '../content/lese/le001.json';
import st1 from '../content/story/st001.json';
import newsDemo from '../content/shorts/news-demo.json';
import reelDemo from '../content/shorts/v2-demo.json';
import {short1} from './Short1';
import {short2} from './Short2';
import {Jingle, jingleDefaults} from './Jingle';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="Duo" component={Duo as any} width={1080} height={1920} fps={30} durationInFrames={duoDuration(duoPrev as any)} defaultProps={duoPrev as any} calculateMetadata={({props}) => ({durationInFrames: duoDuration(props as any)})} />
  <Composition id="LeseReel" component={LeseReel as any} width={1080} height={1920} fps={30} durationInFrames={leseDuration(le1 as any)} defaultProps={le1 as any} calculateMetadata={({props}) => ({durationInFrames: leseDuration(props as any)})} />
  <Composition id="Story" component={Story as any} width={1080} height={1920} fps={30} durationInFrames={storyDuration(st1 as any)} defaultProps={st1 as any} calculateMetadata={({props}) => ({durationInFrames: storyDuration(props as any)})} />
  <Composition id="Immonews" component={Immonews as any} width={1080} height={1920} fps={30} durationInFrames={immonewsDuration(im25 as any)} defaultProps={im25 as any} calculateMetadata={({props}) => ({durationInFrames: immonewsDuration(props as any)})} />
  <Composition id="News" component={News as any} width={1080} height={1920} fps={30} durationInFrames={newsDuration(newsDemo as any)} defaultProps={newsDemo as any} calculateMetadata={({props}) => ({durationInFrames: newsDuration(props as any)})} />
  <Composition id="Reel" component={Reel as any} width={1080} height={1920} fps={30} durationInFrames={reelDuration(reelDemo as any)} defaultProps={reelDemo as any} calculateMetadata={({props}) => ({durationInFrames: reelDuration(props as any)})} />
  <Composition id="Short" component={Short as any} width={1080} height={1920} fps={30} durationInFrames={shortDuration(short1)} defaultProps={short1 as any} calculateMetadata={({props}) => ({durationInFrames: shortDuration(props as any)})} />
  <Composition id="Jingle" component={Jingle as any} width={1080} height={1920} fps={30} durationInFrames={181} defaultProps={jingleDefaults as any} />
  <Composition id="Short2" component={Short as any} width={1080} height={1920} fps={30} durationInFrames={shortDuration(short2)} defaultProps={short2 as any} />
  <Composition id="Short1" component={Short as any} width={1080} height={1920} fps={30} durationInFrames={shortDuration(short1)} defaultProps={short1 as any} />
  <Composition
    id="Video1"
    component={Video1 as any}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={v1Duration(v1Defaults)}
    defaultProps={v1Defaults as any}
    calculateMetadata={({props}) => ({durationInFrames: v1Duration(props as any)})}
  />
  <Composition
    id="Cashflow"
    component={Cashflow}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={cashflowDuration(defaultCashflowProps)}
    defaultProps={defaultCashflowProps}
    calculateMetadata={({props}) => ({durationInFrames: cashflowDuration(props as any)})}
  />
  </>
);
