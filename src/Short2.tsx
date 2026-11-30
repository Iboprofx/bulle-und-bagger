import {Line} from './Cashflow';
import {ShortProps} from './Short';

const L = (src: string, speaker: 'Bulle' | 'Bagger', text: string, dur: number): Line => ({src, speaker, text, dur: dur + 0.1});
const F = (sec: number) => Math.ceil((sec + 0.1) * 30) + 6;

const b = {
  b1: L('vo/s2b1.mp3', 'Bagger', 'Die Bank hat mir 3,4 % angeboten – Sache geritzt!', 3.81),
  b2: L('vo/s2b2.mp3', 'Bulle', 'Vorsicht. Ist das schon geprüft – oder nur unverbindlich?', 3.6),
  b3: L('vo/s2b3.mp3', 'Bagger', 'Äh … unverbindlich.', 2.04),
  b4: L('vo/s2b4.mp3', 'Bulle', 'Dann ist es nur eine Indikation. Erst wenn die Bank Bonität und Objekt geprüft hat, steht der Zins.', 5.36),
  b5: L('vo/s2b5.mp3', 'Bulle', 'Bewertet sie die Wohnung niedriger, kommt ein Risikoaufschlag. Aus 3,4 werden schnell 3,6 %. Bei 200.000 € sind das rund 4.000 € in zehn Jahren.', 10.5),
  b6: L('vo/s2b6.mp3', 'Bagger', 'Also erst feiern, wenn’s unterschrieben ist?', 2.17),
  b7: L('vo/s2b7.mp3', 'Bulle', 'Genau. Und immer mehrere Banken vergleichen.', 2.8),
  b8: L('vo/s2b8.mp3', 'Bagger', 'Vergleiche deine Finanzierung in unserer App. Link im Profil.', 3.0),
};

export const short2: ShortProps = {
  url: 'immoevaluator.de',
  scenes: [
    {type: 'hook', lines: [b.b1], text: '3,4 % –\nSICHER?', clip: 'hf/bagger.mp4', clipStart: 3.2},
    {type: 'number', lines: [b.b2, b.b3, b.b4], label: 'Status deines Angebots:', value: 'INDIKATION', color: '#ffcc00', sub: '≠ verbindliche Zusage\nerst nach Prüfung von Bonität & Objekt', revealAt: F(3.6) + F(2.04) + 15},
    {
      type: 'compare',
      lines: [b.b5],
      title: 'Wenn die Bank\nnachträglich aufschlägt',
      items: [
        {label: 'Unverbindlich angeboten', value: '3,4 %', color: '#34d399', sub: '200.000 € Kredit', at: 30},
        {label: 'Nach Prüfung', value: '3,6 %', color: '#ff6b6b', sub: '+33 €/Monat · ≈ 4.000 € in 10 Jahren', at: 150},
      ],
    },
    {type: 'tip', lines: [b.b6, b.b7], title: 'Erst feiern,\nwenn’s unterschrieben ist', bullets: ['Geprüftes Angebot abwarten', 'Mehrere Banken anfragen', 'Erst nach Unterschrift feiern'], revealAt: F(2.17) + 10},
    {type: 'cta', lines: [b.b8], text: 'Vergleiche deine Finanzierung\nin unserer App.'},
  ],
};
