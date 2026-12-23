import { describe, expect, it } from 'vitest'
import { checkManifestReferences, validateDocument, type GameManifest } from '../src/engine/index.ts'
import { readManifest, TestGame } from './helpers.ts'

const manifest = () => readManifest('nacht-am-leuchtturm')
const state = () => structuredClone(new TestGame('nacht-am-leuchtturm', ['nord', 'ost']).state.table)

describe('Manifest-Schema', () => {
  it('verlangt eine Lizenz', () => {
    const { license: _, ...rest } = manifest()
    expect(validateDocument('manifest', rest)).not.toEqual([])
  })

  it.each([
    'https://example.org/bild.png',
    '//example.org/bild.png',
    'data:image/png;base64,AAAA',
    'assets/../geheim.png',
    '/assets/bild.png',
    'assets\\bild.png',
    'assets/skript.js',
    'assets/seite.html',
  ])('lehnt den Asset-Pfad %s ab', (path) => {
    const changed = manifest()
    changed.assets.images[0]!.path = path
    expect(validateDocument('manifest', changed)).not.toEqual([])
  })

  it('lässt GLB-Modelle zu, aber kein glTF mit externen Verweisen', () => {
    const changed = manifest()
    changed.assets.models = [{ id: 'turm', path: 'assets/turm.glb' }]
    expect(validateDocument('manifest', changed)).toEqual([])
    changed.assets.models = [{ id: 'turm', path: 'assets/turm.gltf' }]
    expect(validateDocument('manifest', changed)).not.toEqual([])
  })

  it('lehnt unbekannte Felder wie Skripte ab', () => {
    expect(validateDocument('manifest', { ...manifest(), script: 'alert(1)' })).not.toEqual([])
  })

  it('erlaubt geheime Zähler nur je Sitzplatz', () => {
    const changed = manifest()
    changed.counters[0]!.visibility = 'owner'
    expect(validateDocument('manifest', changed)).not.toEqual([])
  })
})

describe('Verweise im Manifest', () => {
  const issuePaths = (change: (m: GameManifest) => void) => {
    const changed = manifest()
    change(changed)
    return checkManifestReferences(changed).map((issue) => issue.path)
  }

  it('findet doppelte und unbekannte IDs', () => {
    expect(issuePaths((m) => { m.seats[1]!.id = 'nord' })).toContain('/seats/1/id')
    expect(issuePaths((m) => { m.scenarios[0]!.placements[0]!.componentId = 'fehlt' }))
      .toContain('/scenarios/0/placements/0/componentId')
  })

  it('findet zu kleine Decks und volle Zonen', () => {
    expect(issuePaths((m) => { m.scenarios[0]!.deals[1]!.count = 6 })).toEqual(['/scenarios/0/deals/1'])
    expect(issuePaths((m) => { m.hiddenZones[1]!.capacity = 1 }))
      .toEqual(['/scenarios/0/deals/1', '/scenarios/1/deals/1'])
  })

  it('findet Karten, die Deck und Ereignis-Pool doppelt verplanen', () => {
    expect(issuePaths((m) => {
      m.scenarios[0]!.deckSetups.push({ deckId: 'ereignisse', zoneId: 'ablage', shuffle: true })
    })).toContain('/scenarios/0/eventPools/0')
  })
})

describe('Spielstand-Schema', () => {
  it.each(['turnNumber', 'activeSeatId', 'actionLog'])('verlangt %s', (key) => {
    const changed: Record<string, unknown> = { ...state() }
    delete changed[key]
    expect(validateDocument('tableState', changed)).not.toEqual([])
  })

  it('lässt an verdeckten Objekten keine componentId zu', () => {
    const { position, rotation } = Object.values(state().objects)[0]!
    const concealed = { kind: 'concealed', deckId: 'rollen', position, rotation, zoneId: null, locked: false }
    const withObject = (object: unknown) => ({ ...state(), objects: { i_abcdefgh: object } })
    expect(validateDocument('tableState', withObject(concealed))).toEqual([])
    expect(validateDocument('tableState', withObject({ ...concealed, componentId: 'schmuggler' }))).not.toEqual([])
  })

  it.each(['/actionLog/0', '/revision', '/objects/__proto__/x', '/seats/constructor'])(
    'lehnt den Patch-Pfad %s ab',
    (path) => {
      const changed = state()
      changed.actionLog[0]!.patch = [{ op: 'add', path, value: 1 }]
      expect(validateDocument('tableState', changed)).not.toEqual([])
    },
  )
})
