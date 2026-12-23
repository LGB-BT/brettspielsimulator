/** Dunkle oder helle Schrift, je nachdem was auf der Farbe besser lesbar ist. */
export function textColorOn(background: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = parseInt(background.slice(i, i + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.22 ? '#1b2430' : '#ffffff'
}

export const defaultFaceColor = '#f4efe1'
