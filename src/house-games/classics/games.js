import { houseGames } from '../catalog.ts'
import { Boards } from './boards.js'
import { Logic } from './logic.js'

const catalog = Object.fromEntries(houseGames.map((game) => [game.id, game]))
const ludoColors = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] }
const ludoColorNames = ['Rot', 'Blau', 'Grün', 'Gelb']
const stones = { colors: ['stone-l', 'stone-d'], colorNames: ['Weiß', 'Schwarz'] }

/** Regeln, Brett und Farben der Klassiker. Titel und Schachtelfarbe stehen im Katalog. */
export const classics = {
  vier: {
    ...catalog.vier,
    logic: Logic.fourInARow,
    board: Boards.vier,
    colors: ['red', 'stone-l'],
    colorNames: ['Rot', 'Weiß'],
    rules: [
      'Abwechselnd wird ein Stein in eine Spalte geworfen. Er fällt nach ganz unten.',
      'Wer zuerst vier eigene Steine in einer Linie hat, gewinnt.',
      'Ist das Brett voll ohne Viererreihe, endet die Partie unentschieden.',
    ],
  },
  muehle: {
    ...catalog.muehle,
    ...stones,
    logic: Logic.muehle,
    board: Boards.muehle,
    rules: [
      'Setzphase: Abwechselnd setzt jeder seine 9 Steine auf freie Punkte.',
      'Zugphase: Steine ziehen entlang der Linien auf einen freien Nachbarpunkt.',
      'Drei eigene Steine in einer Linie sind eine Mühle: Du nimmst dem Gegner einen Stein, aber keinen aus einer geschlossenen Mühle, solange es andere gibt.',
      'Mit nur noch 3 Steinen darfst du auf jeden freien Punkt springen.',
      'Verloren hat, wer weniger als 3 Steine hat oder nicht mehr ziehen kann. Nach 60 Zügen ohne Schlagen gibt es Remis.',
    ],
  },
  dame: {
    ...catalog.dame,
    ...stones,
    logic: Logic.dame,
    board: Boards.dame,
    rules: [
      'Weiß beginnt. Steine ziehen ein Feld diagonal vorwärts.',
      'Es herrscht Schlagzwang: Kannst du schlagen, musst du. Steine schlagen vorwärts und rückwärts, auch mehrfach hintereinander.',
      'Wer die gegnerische Grundreihe erreicht, bekommt eine Dame (Krone). Sie zieht und schlägt beliebig weit diagonal.',
      'Wer keinen Zug mehr hat, verliert. Nach 50 Damenzügen ohne Schlagen gibt es Remis.',
    ],
  },
  ludo: {
    ...catalog.ludo,
    logic: Logic.ludo,
    board: Boards.ludo,
    rules: [
      'Mit einer 6 kommt eine Figur aus dem Haus auf das Startfeld. Das ist dann Pflicht.',
      'Nach einer 6 wird noch einmal gewürfelt.',
      'Stehen alle Figuren im Haus, hast du drei Versuche für eine 6.',
      'Das Startfeld muss geräumt werden, solange noch Figuren im Haus warten.',
      'Wer auf eine gegnerische Figur trifft, wirft sie zurück ins Haus. Eigene Figuren blockieren.',
      'Ins Ziel geht es nur mit passender Augenzahl, im Ziel wird nicht übersprungen.',
    ],
  },
}

/** Name der Farbe eines Platzes, z. B. „Rot“. */
export const colorName = (game, players, seat) => (game === 'ludo' ? ludoColorNames[ludoColors[players][seat]] : classics[game].colorNames[seat])

/** CSS-Variable der Farbe eines Platzes, z. B. „red“. */
export const colorVariable = (game, players, seat) => (game === 'ludo' ? Boards.MCOL[ludoColors[players][seat]] : classics[game].colors[seat])
