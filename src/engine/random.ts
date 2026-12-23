/** Zufallsquelle. Die Engine nutzt nie Math.random, damit Abläufe wiederholbar sind. */
export interface Random {
  /** Gleichverteilte ganze Zahl von 0 bis maxExclusive - 1. */
  int(maxExclusive: number): number
}

const range = 2 ** 32

function fromUint32(next: () => number): Random {
  return {
    int(maxExclusive) {
      if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > range) {
        throw new RangeError(`Ungültige Obergrenze: ${maxExclusive}`)
      }
      // Werte oberhalb des größten Vielfachen verwerfen, sonst wären kleine Zahlen häufiger.
      const limit = range - (range % maxExclusive)
      let value = next()
      while (value >= limit) value = next()
      return value % maxExclusive
    },
  }
}

/** Nicht vorhersagbar. Für echte Partien. */
export function createSecureRandom(): Random {
  const buffer = new Uint32Array(1)
  return fromUint32(() => crypto.getRandomValues(buffer)[0]!)
}

/** Gleicher Startwert, gleiche Folge (sfc32). Vorhersagbar, daher nur für Tests und Vorführungen. */
export function createSeededRandom(seed: number): Random {
  let a = 0x9e3779b9
  let b = 0x243f6a88
  let c = 0xb7e15162
  let d = seed >>> 0
  const next = () => {
    const t = (((a + b) | 0) + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (c << 21) | (c >>> 11)
    c = (c + t) | 0
    return t >>> 0
  }
  for (let i = 0; i < 15; i++) next()
  return fromUint32(next)
}

/** Neue, gemischte Liste (Fisher-Yates). */
export function shuffled<T>(items: readonly T[], random: Random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = random.int(i + 1)
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

/** Undurchsichtige ID für ein Exemplar, verrät nichts über das Material. */
export function createInstanceId(random: Random): string {
  let id = 'i_'
  for (let i = 0; i < 16; i++) id += alphabet[random.int(alphabet.length)]
  return id
}
