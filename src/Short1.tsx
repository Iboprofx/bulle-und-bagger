import {Line} from './Cashflow';
import {ShortProps} from './Short';

const L = (src: string, speaker: 'Bulle' | 'Bagger', text: string, dur: number): Line => ({src, speaker, text, dur: dur + 0.1});
const F = (sec: number) => Math.ceil((sec + 0.1) * 30) + 6; // Länge einer Zeile inkl. Pause

const a = {
  a1: L('vo/s1a1.mp3', 'Bulle', 'Mehr Tilgung ist immer besser? Nicht, wenn du noch eine zweite Wohnung kaufen willst.', 4.49),
  a2: L('vo/s1a2.mp3', 'Bagger', 'Wieso? Je schneller abbezahlt, desto besser!', 2.72),
  a3: L('vo/s1a3.mp3', 'Bulle', 'Die Bank rechnet anders. Von 700 € Miete zählt sie oft nur rund 525 €.', 5.62),
  a4: L('vo/s1a4.mp3', 'Bulle', 'Bei 150.000 € Kredit und 4 % Tilgung zahlst du 938 € Rate. Die Bank sieht eine Lücke von 413 € – jeden Monat.', 9.93),
  a5: L('vo/s1a5.mp3', 'Bulle', 'Mit 2 % Tilgung sind es nur noch 163 € Lücke. Mehr Spielraum für die nächste Wohnung.', 5.51),
  a6: L('vo/s1a6.mp3', 'Bagger', 'Und wenn ich trotzdem schneller abbezahlen will?', 2.01),
  a7: L('vo/s1a7.mp3', 'Bulle', 'Dann nimm niedrige Tilgung plus Sondertilgungsrecht. So zahlst du extra, wann du willst – und schonst deine Bonität.', 6.27),
  a8: L('vo/s1a8.mp3', 'Bagger', 'Rechne beide Varianten in unserer App durch. Link im Profil.', 3.16),
};

export const short1: ShortProps = {
  url: 'immoevaluator.de',
  scenes: [
    {type: 'hook', lines: [a.a1], text: '4 % TILGUNG\n= CLEVER?', clip: 'hf/bulle.mp4', clipStart: 1.2},
    {type: 'number', lines: [a.a2, a.a3], label: 'Davon rechnet die Bank an:', from: '700 € Miete', value: '525 €', color: '#ff8a2a', sub: 'oft nur ca. 75 % der Kaltmiete', revealAt: F(2.72) + 60},
    {
      type: 'compare',
      lines: [a.a4, a.a5],
      title: 'Lücke, die die Bank\njeden Monat gegen dich rechnet',
      items: [
        {label: '4 % Tilgung · Rate 938 €', value: '−413 €', color: '#ff6b6b', sub: '150.000 € Kredit · 3,5 % Zins', at: 70},
        {label: '2 % Tilgung · Rate 688 €', value: '−163 €', color: '#34d399', sub: 'mehr Spielraum für Wohnung Nr. 2', at: F(9.93) + 25},
      ],
    },
    {type: 'tip', lines: [a.a6, a.a7], title: 'Flexibel statt\nstarr tilgen', bullets: ['Niedrige Regeltilgung', 'Sondertilgungsrecht vereinbaren', 'Bonität für Wohnung Nr. 2 schonen'], revealAt: F(2.01) + 20},
    {type: 'cta', lines: [a.a8], text: 'Rechne beide Varianten\nin unserer App durch.'},
  ],
};
