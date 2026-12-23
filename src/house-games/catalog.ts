import dame from './covers/dame.svg?no-inline'
import haldenhelden from './covers/haldenhelden.svg?no-inline'
import ludo from './covers/ludo.svg?no-inline'
import muehle from './covers/muehle.svg?no-inline'
import schattenwacht from './covers/schattenwacht.svg?no-inline'
import vier from './covers/vier.svg?no-inline'

export type HouseGameId = 'vier' | 'muehle' | 'dame' | 'ludo' | 'schattenwacht' | 'haldenhelden'

export interface HouseGame {
  id: HouseGameId
  group: 'classic' | 'own'
  title: string
  players: string
  duration: string
  tagline: string
  /** Womit man spielen kann. */
  modes: string
  /** Farbe der Schachtel. */
  color: string
  cover: string
}

/** Fest eingebaute Spiele mit Regelprüfung und Computergegnern. Anders als Spielpakete sind sie Teil des Programms. */
export const houseGames: readonly HouseGame[] = [
  {
    id: 'vier',
    group: 'classic',
    title: 'Vier in einer Reihe',
    players: '2 Personen',
    duration: 'ca. 10 Min.',
    tagline: 'Steine fallen lassen und vier in eine Reihe bringen: waagerecht, senkrecht oder schräg.',
    modes: 'Gegen den Computer, zu zweit an einem Gerät oder live',
    color: '#2c5a4c',
    cover: vier,
  },
  {
    id: 'muehle',
    group: 'classic',
    title: 'Mühle',
    players: '2 Personen',
    duration: 'ca. 15 Min.',
    tagline: 'Neun Steine, drei Phasen: setzen, ziehen, springen. Jede Mühle kostet den Gegner einen Stein.',
    modes: 'Gegen den Computer, zu zweit an einem Gerät oder live',
    color: '#24814a',
    cover: muehle,
  },
  {
    id: 'dame',
    group: 'classic',
    title: 'Dame',
    players: '2 Personen',
    duration: 'ca. 20 Min.',
    tagline: 'Diagonal ziehen, schlagen, durchkommen. Die Dame fliegt über das ganze Brett.',
    modes: 'Gegen den Computer, zu zweit an einem Gerät oder live',
    color: '#262b28',
    cover: dame,
  },
  {
    id: 'ludo',
    group: 'classic',
    title: 'Ludo',
    players: '2 bis 4 Personen',
    duration: 'ca. 30 Min.',
    tagline: 'Würfeln, rausziehen, rauswerfen. Wer alle vier Figuren ins Ziel bringt, gewinnt.',
    modes: 'Mit Computergegnern, an einem Gerät oder live',
    color: '#c03a2a',
    cover: ludo,
  },
  {
    id: 'schattenwacht',
    group: 'own',
    title: 'Schattenwacht',
    players: '2 bis 4 Helden, ab 1 Person',
    duration: '25 bis 60 Min.',
    tagline: 'Kooperatives Deckbuilding in einer finsteren Artuswelt. Haltet Logres gegen das, was aus Nebel, Tiefe und Asche kommt.',
    modes: 'Kampagne und freies Spiel an einem Gerät, freie Plätze übernimmt der Computer',
    color: '#2b2236',
    cover: schattenwacht,
  },
  {
    id: 'haldenhelden',
    group: 'own',
    title: 'Haldenhelden',
    players: '1 bis 4 Personen',
    duration: '25 bis 65 Min.',
    tagline: 'Kooperatives Schrott-Deckbuilding auf dem Müllplaneten Kippe. Rettet das Dorf Rostbeule vor dem Räumkommando.',
    modes: 'Kampagne und freies Spiel an einem Gerät, freie Plätze übernimmt der Computer',
    color: '#b34a25',
    cover: haldenhelden,
  },
]

/** Seite, auf der diese Spiele laufen, vom Regal aus gesehen. */
export const houseGamePage = 'spielen.html'
export const houseGameLink = (id: HouseGameId) => `${houseGamePage}#${id}`
