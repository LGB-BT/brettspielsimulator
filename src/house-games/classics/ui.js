/* Einrichtung und Spieltisch der Klassiker: an einem Gerät, gegen den Computer oder live. */
import { webNetwork } from '../../net/web-network.ts'
import { esc, store, toast } from '../page.js'
import { Boards } from './boards.js'
import { classics, colorName, colorVariable } from './games.js'
import { Logic } from './logic.js'
import { createMatchCode, formatMatchCode, matchHash } from './match-code.ts'
import { createMatch, MatchGuest, MatchHost } from './match.ts'

const levelNames = { leicht: 'leicht', mittel: 'mittel', schwer: 'schwer' }
const isOver = (state) => state.winner !== null && state.winner !== undefined
const swatch = (variable) => `<span class="swatch" style="--c:var(--${variable})"></span>`

/* ---------------- Gespeicherte Partien ---------------- */

const localKey = (game) => `partie-${game}`
const liveMatches = () => store('live-partien') ?? []
const liveMatch = (code) => liveMatches().find((match) => match.code === code)
/** Neueste zuerst. Mehr als zehn hebt der Browser nicht auf. */
const saveLive = (match) => store('live-partien', [match, ...liveMatches().filter(({ code }) => code !== match.code)].slice(0, 10))
const forgetLive = (code) => store('live-partien', liveMatches().filter((match) => match.code !== code))

/** Schlüssel zum eigenen Platz in fremden Partien. */
function ownToken() {
  const known = store('live-schluessel')
  if (typeof known === 'string') return known
  const token = Array.from(crypto.getRandomValues(new Uint8Array(20)), (byte) => byte.toString(16).padStart(2, '0')).join('')
  store('live-schluessel', token)
  return token
}

/* ---------------- Einrichtung ---------------- */

/** Öffnet ein Spiel in der Einrichtung. Gibt die Funktion zum Verlassen zurück. */
export function openClassic(app, game) {
  const root = document.createElement('div')
  app.append(root)
  let closeTable = () => {}
  const start = (session) => {
    window.scrollTo(0, 0)
    closeTable = openTable(root, session, setUp)
  }
  const setUp = () => {
    closeTable()
    closeTable = () => {}
    showSetup(root, game, start)
  }
  setUp()
  return () => {
    closeTable()
    root.remove()
  }
}

function defaultSetup(game) {
  const saved = store(`einrichtung-${game}`)
  if (saved?.seats?.length === 4) return saved
  return { mode: 'ai', players: 4, level: 'mittel', side: 0, names: ['', ''], ownName: store('spitzname') ?? '', seats: [0, 1, 2, 3].map((seat) => ({ name: '', type: seat === 0 ? 'human' : 'ai' })) }
}

function showSetup(root, game, onStart) {
  const setup = defaultSetup(game)
  const info = classics[game]
  const isPair = game !== 'ludo'
  const count = () => (isPair ? 2 : setup.players)
  const save = () => store(`einrichtung-${game}`, setup)

  const choice = (name, options, label) =>
    `<div class="seg" role="group" aria-label="${label}">${options
      .map(([value, text]) => `<button type="button" data-choice="${name}" data-value="${value}" aria-pressed="${String(setup[name]) === String(value)}">${text}</button>`)
      .join('')}</div>`
  const nameField = (bind, placeholder, value, label) => `<input class="input" data-bind="${bind}" maxlength="20" autocomplete="off" aria-label="${esc(label)}" placeholder="${esc(placeholder)}" value="${esc(value)}">`

  function pairFields() {
    if (setup.mode === 'local') {
      const seats = [0, 1].map((seat) => {
        const color = info.colorNames[seat]
        return `<div class="seat">${swatch(info.colors[seat])}${nameField(`names.${seat}`, color, setup.names[seat], `Name für ${color}`)}<span class="note">${color}</span></div>`
      })
      return `<div class="field"><span class="label">Spieler</span><div class="seats">${seats.join('')}</div></div>`
    }
    const sides = info.colorNames.map((color, seat) => [seat, color + (seat === 0 ? ' (beginnt)' : '')])
    return `<div class="field"><span class="label">Du spielst</span>${choice('side', sides, 'Deine Farbe')}</div>
      <div class="field"><span class="label">Dein Spitzname</span>${nameField('ownName', 'Du', setup.ownName, 'Dein Spitzname')}</div>`
  }

  function groupFields() {
    const isLive = setup.mode === 'live'
    let seats = ''
    for (let seat = 0; seat < count(); seat++) {
      const { type, name } = setup.seats[seat]
      const color = colorName(game, count(), seat)
      const isOwn = isLive && seat === 0
      const nameInput = isOwn
        ? nameField('ownName', color, setup.ownName, 'Dein Spitzname')
        : isLive
          ? `<span class="note">${type === 'ai' ? 'Computer' : 'Platz für einen Mitspieler'}</span>`
          : nameField(`seats.${seat}.name`, type === 'ai' ? `Computer ${color}` : color, name, `Name für ${color}`)
      const select = `<select class="input" data-bind="seats.${seat}.type" aria-label="Wer spielt ${color}?">
        <option value="human"${type === 'human' ? ' selected' : ''}>${isLive ? 'Mitspieler' : 'Mensch'}</option><option value="ai"${type === 'ai' ? ' selected' : ''}>Computer</option></select>`
      seats += `<div class="seat">${swatch(colorVariable(game, count(), seat))}${nameInput}${isOwn ? '<span class="note">Du</span>' : select}</div>`
    }
    return `<div class="field"><span class="label">Anzahl Spieler</span>${choice('players', [[2, '2'], [3, '3'], [4, '4']], 'Anzahl Spieler')}</div>
      <div class="field"><span class="label">Plätze</span><div class="seats">${seats}</div></div>`
  }

  function resumeList() {
    const local = store(localKey(game))
    const rows = local ? ['<li><span class="grow"><strong>Angefangene Partie</strong><br><span class="note">an diesem Gerät</span></span><button type="button" class="btn small primary" data-act="resume">Fortsetzen</button></li>'] : []
    for (const match of liveMatches().filter((entry) => entry.game === game)) {
      const code = formatMatchCode(match.code)
      const note = match.record ? 'Du bist Gastgeber' : 'Du bist Gast'
      rows.push(`<li><span class="grow"><strong class="code">${code}</strong><br><span class="note">${note}</span></span>
        <a class="btn small primary" href="${matchHash(match.code)}" aria-label="Live-Partie ${code} öffnen">Öffnen</a>
        <button type="button" class="btn small quiet" data-forget="${match.code}" aria-label="Live-Partie ${code} löschen">Löschen</button></li>`)
    }
    return rows.length === 0 ? '' : `<div class="field"><span class="label">Weiterspielen</span><ul class="list">${rows.join('')}</ul></div>`
  }

  function render() {
    const hasComputer = isPair ? setup.mode === 'ai' : setup.seats.slice(0, count()).some(({ type }, seat) => type === 'ai' && !(setup.mode === 'live' && seat === 0))
    root.innerHTML = `<section class="setup wrap">
      <div class="cover" style="--lid:${info.color}"><img src="${info.cover}" alt=""></div>
      <form>
        <div class="intro">
          <a class="btn quiet small" href="./">← Zum Regal</a>
          <h1>${info.title}</h1>
          <p class="note">${info.tagline}</p>
        </div>
        ${resumeList()}
        <div class="field"><span class="label">Spielweise</span>${choice('mode', [['ai', 'Gegen Computer'], ['local', 'Ein Gerät'], ['live', 'Live']], 'Spielweise')}</div>
        ${isPair ? pairFields() : groupFields()}
        ${hasComputer ? `<div class="field"><span class="label">Stärke des Computers</span>${choice('level', [['leicht', 'Leicht'], ['mittel', 'Mittel'], ['schwer', 'Schwer']], 'Stärke des Computers')}</div>` : ''}
        ${setup.mode === 'live' ? '<p class="note">Du bekommst einen Link zum Verschicken. Die Partie läuft in deinem Browser, lass sie also offen, solange ihr spielt.</p>' : ''}
        <div class="actions"><button class="btn primary" type="submit">${setup.mode === 'live' ? 'Live-Partie eröffnen' : 'Partie starten'}</button></div>
        <details class="rules"><summary>Regeln</summary><ul>${info.rules.map((rule) => `<li>${rule}</li>`).join('')}</ul></details>
      </form></section>`
  }

  function seatsFromSetup() {
    const ownName = setup.ownName.trim()
    if (!isPair) {
      return setup.seats.slice(0, count()).map(({ type, name }, seat) => {
        if (setup.mode === 'live' && seat === 0) return { type: 'human', name: ownName }
        if (type === 'ai') return { type, name: (setup.mode !== 'live' && name.trim()) || 'Computer' }
        return { type, name: setup.mode === 'live' ? '' : name.trim() }
      })
    }
    if (setup.mode === 'local') return setup.names.map((name) => ({ type: 'human', name: name.trim() }))
    const other = setup.mode === 'ai' ? { type: 'ai', name: 'Computer' } : { type: 'human', name: '' }
    const own = { type: 'human', name: ownName || (setup.mode === 'ai' ? 'Du' : '') }
    return setup.side === 0 ? [own, other] : [other, own]
  }

  root.onclick = (event) => {
    const button = event.target.closest('button')
    if (!button) return
    const { choice: name, value, act, forget } = button.dataset
    if (name) {
      setup[name] = name === 'players' || name === 'side' ? Number(value) : value
      // Beim Wechsel der Spielweise passende Mitspieler vorschlagen.
      if (name === 'mode' && !isPair) setup.seats.forEach((seat, index) => (seat.type = index === 0 || value !== 'ai' ? 'human' : 'ai'))
      save()
      render()
      root.querySelector(`[data-choice="${name}"][data-value="${value}"]`)?.focus()
    }
    if (forget) {
      if (!confirm(`Die Live-Partie ${formatMatchCode(forget)} löschen?`)) return
      forgetLive(forget)
      render()
    }
    if (act === 'resume') onStart({ ...store(localKey(game)), game })
  }
  root.oninput = root.onchange = (event) => {
    const { bind } = event.target.dataset ?? {}
    if (!bind) return
    const path = bind.split('.')
    const last = path.pop()
    path.reduce((value, key) => value[key], setup)[last] = event.target.value
    save()
    if (event.type === 'change' && event.target.tagName === 'SELECT') render()
  }
  root.onsubmit = (event) => {
    event.preventDefault()
    if (setup.ownName.trim()) store('spitzname', setup.ownName.trim())
    const seats = seatsFromSetup()
    if (setup.mode === 'live') {
      const code = createMatchCode()
      const record = createMatch(code, game, setup.level, seats, isPair ? setup.side : 0)
      saveLive({ code, game, record })
      location.hash = matchHash(code)
      return
    }
    onStart({ game, level: setup.level, seats, state: info.logic.init(seats.length), history: [] })
  }
  render()
}

/* ---------------- Live-Partie ---------------- */

const problemTexts = {
  missing: 'Der Gastgeber hat die Partie gerade nicht geöffnet. Sobald er da ist, geht es weiter.',
  offline: 'Der Vermittlungsdienst ist nicht erreichbar. Neuer Versuch läuft …',
  blocked: 'Dein Netz lässt gerade keine Verbindung zu. Neuer Versuch läuft …',
  outdated: 'Eure Seiten sind verschieden alt. Ladet sie beide neu.',
}

/** Öffnet eine Live-Partie, als Gastgeber oder als Gast. */
export function openLiveMatch(app, code) {
  const root = document.createElement('div')
  app.append(root)
  const own = liveMatch(code)
  document.title = `Partie ${formatMatchCode(code)} · Brettspielsimulator`
  const stop = own?.record ? hostMatch(root, own.record) : joinMatch(root, code)
  return () => {
    stop()
    setChip(null)
    root.remove()
  }
}

function hostMatch(root, record) {
  let stop = () => {}
  let isStopped = false
  let release = () => {}
  root.innerHTML = '<p class="wrap note loading">Die Partie wird geöffnet …</p>'
  // Dieselbe Partie in zwei Tabs würde sich gegenseitig überschreiben.
  navigator.locks
    .request(`brettspielsimulator-partie-${record.code}`, { signal: AbortSignal.timeout(2000) }, () => {
      if (isStopped) return undefined
      let table = null
      const host = new MatchHost(record, {
        save: (saved) => saveLive({ code: saved.code, game: saved.game, record: saved }),
        onView: (view) => table?.show(view),
        roll: () => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 6),
      })
      const session = { ...fromView(host.view), code: record.code, live: { isHost: true, play: (seat, move) => host.play(seat, move), restart: () => host.restart(), release: (seat) => host.release(seat) } }
      root.replaceChildren()
      table = createTable(root, session)
      const stopHosting = webNetwork.host(record.code, { onLink: (link) => host.attach(link), onReachable: (isReachable) => setChip(isReachable ? 'Live, bereit für Gäste' : 'Verbinde …', isReachable) })
      setChip('Verbinde …', false)
      stop = () => {
        stopHosting()
        host.close()
        table.close()
      }
      return new Promise((resolve) => (release = resolve))
    })
    .catch(() => {
      if (!isStopped) root.innerHTML = '<p class="wrap note loading">Diese Partie ist schon in einem anderen Tab geöffnet.</p>'
    })
  return () => {
    isStopped = true
    stop()
    release()
  }
}

function joinMatch(root, code) {
  let table = null
  let view = null
  let isWatching = false
  let guest = null
  const showNote = (text) => (root.innerHTML = `<section class="wrap lobby"><h1>Partie ${formatMatchCode(code)}</h1><p class="note" role="status">${esc(text)}</p><a class="btn quiet small" href="./">← Zum Regal</a></section>`)

  function showLobby() {
    const info = classics[view.game]
    const host = view.seats.find(({ isTaken, type }) => isTaken && type === 'human')?.name
    root.innerHTML = `<section class="setup wrap"><div class="cover" style="--lid:${info.color}"><img src="${info.cover}" alt=""></div>
      <form><div class="intro"><h1>${info.title}</h1><p class="note">${host ? `${esc(host)} lädt dich zu einer Partie ein.` : 'Du bist zu einer Partie eingeladen.'}</p></div>
      <div class="field"><span class="label">Dein Spitzname</span><input class="input" name="nick" maxlength="20" autocomplete="off" required aria-label="Dein Spitzname" value="${esc(store('spitzname') ?? '')}"></div>
      <div class="actions"><button class="btn primary" type="submit">Mitspielen</button><button class="btn quiet" type="button">Nur zuschauen</button></div></form></section>`
    root.querySelector('form').onsubmit = (event) => {
      event.preventDefault()
      const name = new FormData(event.target).get('nick').trim()
      if (!name) return
      store('spitzname', name)
      guest.join(name)
    }
    root.querySelector('button[type="button"]').onclick = () => {
      isWatching = true
      update()
    }
  }

  function update() {
    const canJoin = view.ownSeat === null && view.seats.some(({ isTaken }) => !isTaken)
    if (canJoin && !isWatching) {
      table?.close()
      table = null
      if (!root.querySelector('form')) showLobby()
      return
    }
    if (!table) {
      root.replaceChildren()
      table = createTable(root, { ...fromView(view), code, live: { isHost: false, play: (_seat, move) => guest.move(view.revision, move) } })
      if (view.ownSeat !== null) saveLive({ code, game: view.game })
    } else table.show(view)
  }

  showNote('Verbinde mit dem Gastgeber …')
  setChip('Verbinde …', false)
  guest = new MatchGuest(code, ownToken(), webNetwork, {
    onView: (next) => {
      view = next
      update()
    },
    onProblem: (problem) => {
      setChip(problem ? 'Nicht verbunden' : 'Live', !problem)
      if (!problem) return
      if (table) table.setProblem(problemTexts[problem])
      else showNote(problemTexts[problem])
    },
  })
  return () => {
    guest.close()
    table?.close()
  }
}

const fromView = ({ game, level, seats, ownSeat, state }) => ({ game, level, seats, ownSeat, state, history: [] })

function setChip(text, isOn = false) {
  const chip = document.getElementById('netchip')
  chip.hidden = text === null
  chip.classList.toggle('on', isOn)
  chip.lastElementChild.textContent = text ?? ''
}

/* ---------------- Spieltisch ---------------- */

/** Partie an diesem Gerät. */
function openTable(root, session, onSetup) {
  root.onclick = root.oninput = root.onchange = root.onsubmit = null
  root.replaceChildren()
  const table = createTable(root, { ...session, live: null }, onSetup)
  return () => table.close()
}

function createTable(root, session, onSetup) {
  const info = classics[session.game]
  const { logic } = info
  const count = session.seats.length
  let selected = null
  let fresh = false
  let rolled = false
  let thinking = null
  let problem = null

  root.innerHTML = '<section class="game wrap"><div class="stage"></div><aside class="rail"></aside></section>'
  const stage = root.querySelector('.stage')
  const rail = root.querySelector('.rail')

  const seatName = (seat) => session.seats[seat].name || colorName(session.game, count, seat)
  const humans = session.seats.filter(({ type }) => type === 'human').length
  /** Sitzt an diesem Platz die Person vor dem Bildschirm? */
  const isOwn = (seat) => (session.live ? session.ownSeat === seat : session.seats[seat].type === 'human' && humans === 1)
  const isWaiting = () => session.live !== null && session.seats.some(({ isTaken }) => !isTaken)
  function canAct() {
    const { state } = session
    if (isOver(state) || isWaiting() || problem || session.seats[state.turn].type === 'ai') return false
    return session.live === null || session.ownSeat === state.turn
  }

  function saveLocal() {
    if (session.live) return
    const { level, seats, state, history } = session
    store(localKey(session.game), isOver(state) ? null : { level, seats, state, history: history.slice(-60) })
  }

  function accept(state) {
    fresh = true
    rolled = state.last?.t === 'roll'
    session.state = state
    selected = null
    render()
    scheduleComputer()
  }

  function play(move) {
    const { state } = session
    if (session.live) {
      const key = moveKey(move)
      session.live.play(state.turn, logic.moves(state).findIndex((entry) => moveKey(entry) === key))
      return
    }
    session.history.push(state)
    const next = logic.apply(state, move)
    accept(next)
    saveLocal()
  }

  function scheduleComputer() {
    clearTimeout(thinking)
    const { state } = session
    if (isOver(state) || isWaiting() || session.seats[state.turn].type !== 'ai' || (session.live && !session.live.isHost)) return
    const pause = session.game !== 'ludo' ? 380 : state.phase === 'roll' ? 650 : 750
    thinking = setTimeout(() => play(logic.ai(state, session.level)), pause)
  }

  function undo() {
    if (session.live || session.history.length === 0) return
    let state = session.history.pop()
    // Über Züge des Computers hinweg zurück zum eigenen.
    while (session.history.length > 0 && session.seats[state.turn].type === 'ai') state = session.history.pop()
    session.state = state
    selected = null
    render()
    saveLocal()
    scheduleComputer()
  }

  function restart() {
    if (session.live) return session.live.restart()
    session.history = []
    session.state = logic.init(count)
    selected = null
    render()
    saveLocal()
    scheduleComputer()
  }

  /* Klicks auf dem Brett */
  function boardClick(target) {
    if (!canAct()) return
    const { state } = session
    const moves = logic.moves(state)
    const { col, pt, sq, piece, dice } = target.dataset
    /** Stein auswählen oder mit dem ausgewählten auf ein Ziel ziehen. */
    const selectOrMove = (field, isOwnStone, startOf, endOf) => {
      if (isOwnStone) selected = moves.some((move) => startOf(move) === field) ? field : null
      else {
        const move = selected === null ? undefined : moves.filter((entry) => startOf(entry) === selected && endOf(entry) === field).sort((a, b) => (b.caps?.length ?? 0) - (a.caps?.length ?? 0))[0]
        selected = null
        if (move) return play(move)
      }
      render()
    }
    if (col !== undefined) return moves.includes(Number(col)) && play(Number(col))
    if (pt !== undefined) {
      const point = Number(pt)
      const direct = moves.find((move) => (state.removing ? move.at === point : move.t === 'place' && move.to === point))
      if (direct) return play(direct)
      if (!state.removing && state.toPlace[state.turn] === 0) selectOrMove(point, state.board[point] === state.turn, (move) => move.from, (move) => move.to)
    }
    if (sq !== undefined) {
      const square = Number(sq)
      const stone = state.board[square]
      selectOrMove(square, state.turn === 0 ? stone > 0 : stone < 0, (move) => move.path[0], (move) => move.path.at(-1))
    }
    if (dice !== undefined) roll()
    if (piece !== undefined) {
      const move = moves.find((entry) => entry.piece === Number(piece))
      if (move) play(move)
    }
  }
  function roll() {
    if (canAct() && session.state.phase === 'roll') play({ t: 'roll' })
  }

  /* Anzeige */
  function boardHtml() {
    const { state, game } = session
    const act = canAct()
    const options = { act, colors: info.colors, fresh, rolled, sel: selected }
    if (act) {
      const moves = logic.moves(state)
      if (game === 'muehle' && state.removing) options.removable = moves.map((move) => move.at)
      else if (game === 'muehle' && state.toPlace[state.turn] === 0) {
        options.movable = moves.map((move) => move.from)
        options.targets = moves.filter((move) => move.from === selected).map((move) => move.to)
      } else if (game === 'dame') {
        options.movable = moves.map((move) => move.path[0])
        options.targets = moves.filter((move) => move.path[0] === selected).map((move) => move.path.at(-1))
      } else if (game === 'ludo' && state.phase === 'move') options.movable = moves.map((move) => move.piece)
    }
    return info.board(state, options)
  }

  function statusText() {
    const { state, game, seats } = session
    if (problem) return ['Verbindung unterbrochen', problem]
    if (isWaiting()) {
      const free = seats.filter(({ isTaken }) => !isTaken).length
      return ['Warte auf Mitspieler', free === 1 ? 'Ein Platz ist noch frei.' : `${free} Plätze sind noch frei.`]
    }
    if (isOver(state)) {
      if (state.winner === 'draw') return ['Unentschieden.', 'Noch eine Runde?']
      return [isOwn(state.winner) ? 'Du gewinnst!' : `${seatName(state.winner)} gewinnt!`, state.blocked ? 'Auf der anderen Seite war kein Zug mehr möglich.' : 'Noch eine Runde?']
    }
    const you = isOwn(state.turn)
    const name = seatName(state.turn)
    let main = you ? 'Du bist dran' : `${name} ist dran`
    let sub = ''
    if (game === 'vier') sub = 'Tippe auf eine Spalte.'
    if (game === 'muehle' && state.removing) {
      main = you ? 'Mühle! Nimm einen Stein weg' : `${name} hat eine Mühle und nimmt einen Stein weg`
      sub = 'Rot markierte Steine dürfen entfernt werden.'
    } else if (game === 'muehle') {
      const phase = Logic.muehle.phase(state, state.turn)
      sub = phase === 'setzen' ? 'Setze einen Stein auf einen freien Punkt.' : phase === 'springen' ? 'Nur noch 3 Steine: Du darfst springen.' : 'Wähle einen Stein und dann das Ziel.'
    }
    if (game === 'dame') sub = logic.moves(state)[0]?.caps.length ? 'Schlagzwang! Ein markierter Stein muss schlagen.' : 'Wähle einen markierten Stein und dann das Ziel.'
    if (game === 'ludo' && state.phase === 'roll') {
      main = you ? 'Du würfelst' : `${name} würfelt`
      sub = state.info || (state.tries > 1 ? `Alle Figuren im Haus: ${state.tries} Versuche für eine 6.` : 'Tippe auf den Würfel.')
    } else if (game === 'ludo') {
      main = `${you ? 'Du hast' : `${name} hat`} eine ${state.dice}`
      sub = 'Tippe eine pulsierende Figur an.'
    }
    if (seats[state.turn].type === 'ai') sub = 'Computer überlegt …'
    else if (!canAct()) sub = seats[state.turn].isPresent ? `Warte auf ${name} …` : `${name} ist gerade nicht verbunden.`
    return [main, sub]
  }

  function playersHtml() {
    const { state, game, live, seats, ownSeat, level } = session
    return seats
      .map((seat, index) => {
        const facts = []
        if (seat.type === 'ai') facts.push(`Computer, ${levelNames[level] ?? 'mittel'}`)
        else if (live) facts.push(!seat.isTaken ? 'frei' : index === ownSeat ? 'du' : seat.isPresent ? 'online' : 'nicht verbunden')
        if (game === 'muehle') facts.push(state.toPlace[index] > 0 ? `noch ${state.toPlace[index]} setzen` : `${state.board.filter((stone) => stone === index).length} Steine`)
        if (game === 'dame') facts.push(`${state.board.filter((stone) => (index === 0 ? stone > 0 : stone < 0)).length} Steine`)
        if (game === 'ludo') facts.push(`${state.pieces[index].filter((field) => field >= 40).length}/4 im Ziel`)
        const isTurn = !isOver(state) && !isWaiting() && state.turn === index
        const canRelease = live?.isHost && seat.type === 'human' && seat.isTaken && !seat.isPresent
        const badge = state.winner === index ? '<span class="pill">Sieg</span>' : canRelease ? `<button class="btn quiet small" data-release="${index}">Platz freigeben</button>` : isTurn ? '<span class="pill">dran</span>' : '<span></span>'
        return `<li class="${isTurn ? 'turn' : ''}">${swatch(colorVariable(game, count, index))}<span class="who"><strong>${esc(seatName(index))}</strong><br><span class="meta">${esc(facts.join(' · '))}</span></span>${badge}</li>`
      })
      .join('')
  }

  function render() {
    const { state, live, code, history } = session
    const areRulesOpen = rail.querySelector('details.rules')?.open ?? false
    const [main, sub] = statusText()
    stage.innerHTML = boardHtml()
    const die = state.dice || state.last?.value || 0
    rail.innerHTML = `<div class="status" aria-live="polite">${esc(main)}<small>${esc(sub)}</small></div>
      ${session.game === 'ludo' ? `<div class="dicebox"><svg class="die-big" viewBox="0 0 80 80" aria-hidden="true">${Boards.dieSvg(40, 40, 70, die, rolled ? ' class="roll"' : '')}</svg><button class="btn primary" data-act="roll"${canAct() && state.phase === 'roll' ? '' : ' disabled'}>Würfeln</button></div>` : ''}
      <ul class="players">${playersHtml()}</ul>
      ${live ? `<div class="codebox"><span class="label">Code</span><span class="code">${formatMatchCode(code)}</span><button class="btn small ${isWaiting() ? 'primary' : 'quiet'}" data-act="copy">Link kopieren</button></div>` : ''}
      <div class="actions">
        ${live ? '' : `<button class="btn quiet small" data-act="undo"${history.length > 0 ? '' : ' disabled'}>Zug zurück</button>`}
        ${!live || live.isHost ? '<button class="btn quiet small" data-act="restart">Neue Partie</button>' : ''}
        ${onSetup ? '<button class="btn quiet small" data-act="setup">Einrichtung</button>' : ''}
        <a class="btn quiet small" href="./">Zum Regal</a>
      </div>
      <details class="rules"${areRulesOpen ? ' open' : ''}><summary>Regeln</summary><ul>${info.rules.map((rule) => `<li>${rule}</li>`).join('')}</ul></details>`
    fresh = rolled = false
  }

  root.onclick = (event) => {
    const hit = event.target.closest('.hit')
    if (hit) return boardClick(hit)
    const button = event.target.closest('button')
    const { act, release } = button?.dataset ?? {}
    if (release !== undefined) session.live.release(Number(release))
    if (act === 'roll') roll()
    if (act === 'undo') undo()
    if (act === 'restart' && (isOver(session.state) || !session.live || confirm('Die laufende Partie für alle neu beginnen?'))) restart()
    if (act === 'setup') onSetup()
    if (act === 'copy') {
      const link = location.href.replace(/#.*$/s, '') + matchHash(session.code)
      navigator.clipboard.writeText(link).then(
        () => toast('Link kopiert'),
        () => prompt('Link zum Kopieren:', link),
      )
    }
  }
  const onKey = (event) => {
    if (event.target.closest?.('input, select, button, a, summary') || event.ctrlKey || event.metaKey || event.altKey) return
    if (session.game === 'vier' && /^[1-7]$/.test(event.key) && canAct() && logic.moves(session.state).includes(Number(event.key) - 1)) play(Number(event.key) - 1)
    if (session.game === 'ludo' && (event.key === ' ' || event.key === 'w')) {
      event.preventDefault()
      roll()
    }
  }
  document.addEventListener('keydown', onKey)

  render()
  saveLocal()
  scheduleComputer()

  return {
    /** Neuer Stand vom Gastgeber. */
    show({ state, seats, ownSeat, level }) {
      problem = null
      Object.assign(session, { seats, ownSeat, level })
      // Kam nur jemand dazu, bleibt die eigene Auswahl stehen.
      if (JSON.stringify(state) !== JSON.stringify(session.state)) return accept(state)
      render()
      scheduleComputer()
    },
    setProblem(text) {
      problem = text
      render()
    },
    close() {
      clearTimeout(thinking)
      document.removeEventListener('keydown', onKey)
      root.onclick = null
    },
  }
}

/** Gleiche Züge, gleicher Schlüssel. Die Augenzahl zählt nicht, die bestimmt der Gastgeber. */
const moveKey = (move) => (typeof move === 'number' ? String(move) : JSON.stringify(Object.entries(move).filter(([name]) => name !== 'value').sort()))
