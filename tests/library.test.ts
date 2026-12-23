import 'fake-indexeddb/auto'
import { zipSync } from 'fflate'
import { beforeEach, describe, expect, it } from 'vitest'
import { createSeededRandom } from '../src/engine/index.ts'
import { checkAsset } from '../src/library/asset-formats.ts'
import { limits } from '../src/library/limits.ts'
import { readDrop, readZip, type SourceFile } from '../src/library/package-source.ts'
import { packageKey, PackageStore } from '../src/library/package-store.ts'
import { validatePackage } from '../src/library/validate-package.ts'
import { readExampleFiles, readManifest, toSource } from './helpers.ts'

const example = 'nacht-am-leuchtturm'
const encode = (text: string) => new TextEncoder().encode(text)

async function zipOf(files: SourceFile[], prefix = '') {
  const entries = await Promise.all(files.map(async (f) => [prefix + f.path, await f.read()] as const))
  return new Blob([zipSync(Object.fromEntries(entries))])
}

async function issuesOf(files: SourceFile[]) {
  const result = await validatePackage(files)
  return result.ok ? [] : result.issues.map((issue) => `${issue.path}: ${issue.message}`)
}

describe('Paketprüfung', () => {
  it('nimmt ZIP-Dateien mit und ohne Oberordner an', async () => {
    const files = [...readExampleFiles(example), toSource('README.md', 'Hallo')]
    for (const prefix of ['', 'mein-spiel/']) {
      const result = await validatePackage(await readZip(await zipOf(files, prefix)))
      expect(result).toMatchObject({ ok: true, unused: ['README.md'] })
    }
  })

  it('übergeht Dateien des Betriebssystems', async () => {
    const files = readExampleFiles(example).map((f) => ({ ...f, path: `spiel/${f.path}` }))
    expect(await issuesOf([...files, toSource('__MACOSX/spiel/._x', 'x'), toSource('spiel/.DS_Store', 'x')])).toEqual([])
  })

  it('verlangt eine Lizenz', async () => {
    const { license: _, ...manifest } = readManifest(example)
    const files = readExampleFiles(example).filter((f) => f.path !== 'game.manifest.json')
    expect(await issuesOf([...files, toSource('game.manifest.json', JSON.stringify(manifest))])).toEqual([
      'game.manifest.json: Pflichtfeld "license" fehlt.',
    ])
  })

  it.each([
    ['Skript', 'assets/spiel.js', 'nicht erlaubt'],
    ['HTML', 'index.html', 'nicht erlaubt'],
    ['Pfad nach oben', 'assets/../../x.png', 'Unzulässiger Dateipfad'],
    ['absoluter Pfad', '/x.png', 'Unzulässiger Dateipfad'],
    ['Windows-Pfad', 'assets\\x.png', 'Unzulässiger Dateipfad'],
    ['doppelte Datei', 'assets/insel.svg', 'doppelt'],
  ])('lehnt ab: %s', async (_label, path, message) => {
    expect((await issuesOf([...readExampleFiles(example), toSource(path, 'x')])).join()).toContain(message)
  })

  it('meldet fehlende Dateien und fehlendes Manifest', async () => {
    const files = readExampleFiles(example)
    expect(await issuesOf(files.filter((f) => f.path !== 'assets/insel.svg'))).toEqual([
      'assets/insel.svg: Die Datei steht im Manifest, fehlt aber im Paket.',
    ])
    expect((await issuesOf(files.filter((f) => f.path !== 'game.manifest.json'))).join()).toContain('fehlt die Datei')
    expect((await issuesOf([])).join()).toContain('fehlt die Datei')
  })

  it.each(['{', '[1, 2]', 'null', '\ufffe'])('meldet ein unlesbares Manifest: %s', async (text) => {
    expect(await issuesOf([toSource('game.manifest.json', text)])).not.toEqual([])
  })

  it('prüft Limits, ohne die Dateien zu lesen', async () => {
    const huge = (path: string, size: number): SourceFile => ({ path, size, read: () => Promise.reject(new Error('gelesen')) })
    expect((await issuesOf([huge('a.png', limits.totalBytes + 1)])).join()).toContain('entpackt')
    expect((await issuesOf([huge('game.manifest.json', limits.manifestBytes + 1)])).join()).toContain('Manifest ist größer')
    expect((await issuesOf(Array.from({ length: limits.files + 1 }, (_, i) => huge(`${i}.png`, 1)))).join()).toContain('Dateien')
    const others = readExampleFiles(example).filter((f) => f.path !== 'assets/insel.svg')
    expect((await issuesOf([...others, huge('assets/insel.svg', limits.svgBytes + 1)])).join()).toContain('erlaubt sind 2 MB')
  })

  /** ZIP, deren Verzeichnis für die einzige Datei eine falsche Größe nennt. */
  async function zipClaiming(path: string, content: string | Uint8Array, claimedSize: number) {
    const bytes = new Uint8Array(await (await zipOf([toSource(path, content)])).arrayBuffer())
    const view = new DataView(bytes.buffer)
    let directory = 0
    while (view.getUint32(directory, true) !== 0x02014b50) directory++
    view.setUint32(directory + 24, claimedSize, true)
    return new Blob([bytes])
  }

  it('lehnt ZIP-Bomben vor dem Entpacken ab', async () => {
    // Kaum packbar, damit die behauptete Größe noch zu einer möglichen Packrate gehört.
    const random = createSeededRandom(1)
    const noise = Uint8Array.from({ length: 120_000 }, () => random.int(256))
    const files = await readZip(await zipClaiming('a.png', noise, limits.totalBytes + 1))
    expect((await issuesOf(files)).join()).toContain('entpackt')
  })

  it('entpackt nie mehr, als das ZIP-Verzeichnis ankündigt', async () => {
    const [file] = await readZip(await zipClaiming('a.png', 'x'.repeat(5000), 10))
    const bytes = await file!.read().catch(() => new Uint8Array())
    expect(bytes.buffer.byteLength).toBeLessThanOrEqual(10)
  })

  it('meldet beschädigte ZIP-Dateien verständlich', async () => {
    await expect(readZip(new Blob(['kein zip']))).rejects.toThrow('beschädigt')
  })
})

it('liest abgelegte Ordner samt Unterordnern vollständig', async () => {
  const file = (fullPath: string) => ({
    isFile: true,
    fullPath,
    name: fullPath.split('/').at(-1),
    file: (resolve: (f: File) => void) => resolve(new File(['x'], 'x')),
  })
  // Browser liefern höchstens 100 Einträge je Aufruf.
  const folder = (fullPath: string, children: object[]) => ({
    isFile: false,
    fullPath,
    name: fullPath.split('/').at(-1),
    createReader: () => {
      const rest = [...children]
      return { readEntries: (resolve: (e: object[]) => void) => resolve(rest.splice(0, 100)) }
    },
  })
  const images = Array.from({ length: 150 }, (_, i) => file(`/spiel/assets/${i}.png`))
  const entry = folder('/spiel', [file('/spiel/game.manifest.json'), folder('/spiel/assets', images)])
  const drop = { items: [{ webkitGetAsEntry: () => entry }], files: [] } as unknown as DataTransfer
  const files = await readDrop(drop)
  expect(files).toHaveLength(151)
  expect(files[0]!.path).toBe('spiel/game.manifest.json')
})

describe('Dateiinhalte', () => {
  const bytes = (...parts: (string | number[])[]) =>
    Uint8Array.from(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)))
  const u32 = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
  const le32 = (n: number) => u32(n).reverse()
  const png = (w: number, h: number) => bytes('\x89PNG\r\n\x1a\n', u32(13), 'IHDR', u32(w), u32(h), [8, 6, 0, 0, 0])
  const glb = (json: object) => {
    const text = JSON.stringify(json)
    const padded = text.padEnd(Math.ceil(text.length / 4) * 4)
    return bytes('glTF', le32(2), le32(20 + padded.length), le32(padded.length), 'JSON', padded)
  }

  it.each([
    ['a.png', png(100, 50)],
    ['a.jpg', bytes([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 0, 50, 0, 100, 3])],
    ['a.webp', bytes('RIFF', le32(22), 'WEBPVP8X', le32(10), [0, 0, 0, 0, 99, 0, 0, 49, 0, 0])],
    ['a.avif', bytes(u32(24), 'ftypavif', u32(0), 'avifmif1', u32(20), 'ispe', u32(0), u32(100), u32(50))],
    ['a.svg', encode('<?xml version="1.0"?><!-- x --><svg xmlns="http://www.w3.org/2000/svg"><use href="#a"/><path fill="url(#b)"/></svg>')],
    ['a.glb', glb({ asset: { version: '2.0' }, extensionsRequired: ['KHR_materials_unlit'] })],
  ])('nimmt %s an', (path, data) => {
    expect(checkAsset(path, data)).toBeNull()
  })

  it.each([
    ['falsche Endung', 'a.webp', png(10, 10), 'passt nicht'],
    ['riesiges Bild', 'a.png', png(20000, 10), 'Pixel'],
    ['HTML als SVG', 'a.svg', encode('<html></html>'), 'passt nicht'],
    ['SVG mit Skript', 'a.svg', encode('<svg><script>alert(1)</script></svg>'), 'Skripte'],
    ['SVG mit Ereignis', 'a.svg', encode('<svg onload="alert(1)"/>'), 'Skripte'],
    ['SVG mit externem Bild', 'a.svg', encode('<svg><image href="https://example.org/x.png"/></svg>'), 'externen'],
    ['SVG mit externem CSS', 'a.svg', encode('<svg><style>a{fill:url(//example.org/x)}</style></svg>'), 'externen'],
    ['SVG mit Entity', 'a.svg', encode('<!DOCTYPE svg [<!ENTITY a "b">]><svg/>'), 'passt nicht'],
    ['GLB mit externer Datei', 'a.glb', glb({ buffers: [{ uri: 'daten.bin' }] }), 'externe Dateien'],
    ['GLB mit Draco', 'a.glb', glb({ extensionsRequired: ['KHR_draco_mesh_compression'] }), 'nicht unterstützt'],
    ['GLB mit zu vielen Eckpunkten', 'a.glb', glb({ accessors: [{ count: 9e6 }], meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }] }), 'Eckpunkte'],
    ['abgeschnittenes GLB', 'a.glb', glb({ asset: {} }).slice(0, -4), 'beschädigt'],
  ])('lehnt ab: %s', (_label, path, data, message) => {
    expect(checkAsset(path, data)).toContain(message)
  })
})

describe('PackageStore', () => {
  beforeEach(() => {
    indexedDB = new IDBFactory()
  })

  async function load(name: string) {
    const result = await validatePackage(readExampleFiles(name))
    if (!result.ok) throw new Error('Beispiel ungültig')
    return result.package
  }

  it('bewahrt Pakete über einen Neustart hinweg', async () => {
    const original = await load(example)
    const first = await PackageStore.open()
    await first.save(original)
    first.close()
    const second = await PackageStore.open()
    expect(await second.load(packageKey(original.manifest))).toEqual(original)
    expect(await second.list()).toMatchObject([{ key: 'nacht-am-leuchtturm@1.1.0' }])
  })

  it('hält Versionen getrennt, ersetzt gleiche und löscht vollständig', async () => {
    const store = await PackageStore.open()
    const original = await load(example)
    const next = { ...original, manifest: { ...original.manifest, version: '1.0.1' } }
    await store.save(original)
    await store.save(next)
    const smaller = { ...original, files: new Map([...original.files].slice(0, 1)) }
    await store.save(smaller)
    expect((await store.load('nacht-am-leuchtturm@1.1.0'))!.files.size).toBe(1)
    await store.delete('nacht-am-leuchtturm@1.1.0')
    expect(await store.load('nacht-am-leuchtturm@1.1.0')).toBeNull()
    expect(await store.has('nacht-am-leuchtturm@1.1.0')).toBe(false)
    expect((await store.load('nacht-am-leuchtturm@1.0.1'))!.files.size).toBe(original.files.size)
  })
})
