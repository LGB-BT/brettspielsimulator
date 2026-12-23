import { describe, expect, it } from 'vitest'
import { validatePackage } from '../src/library/validate-package.ts'
import { exampleNames, readExampleFiles, readManifest, TestGame } from './helpers.ts'

describe.each(exampleNames)('Beispielpaket %s', (name) => {
  const manifest = readManifest(name)

  it('besteht die Paketprüfung und nutzt alle Dateien', async () => {
    const result = await validatePackage(readExampleFiles(name))
    expect(result).toMatchObject({ ok: true, unused: [] })
  })

  it('ist CC0', () => {
    expect(manifest.license.spdx).toBe('CC0-1.0')
  })

  it.each(manifest.scenarios.map((s) => s.id))('lässt sich im Szenario %s mit jeder Personenzahl aufbauen', (scenarioId) => {
    const range = manifest.scenarios.find((s) => s.id === scenarioId)!.players ?? manifest.players
    for (let count = range.min; count <= range.max; count++) {
      const seats = manifest.seats.slice(0, count).map((s) => s.id)
      expect(new TestGame(name, seats, { scenarioId }).state.table.status).toBe('running')
    }
  })
})
