import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/styles/index.css', 'utf8')

function palette(selector) {
  const block = css.split(`${selector} {`)[1].split('}')[0]
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]))
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

// WCAG 2.1 AA: 4.5 for text, 3 for control borders, focus rings and graphics.
const PAIRS = [
  ['text', 'surface', 4.5],
  ['text', 'page', 4.5],
  ['muted', 'surface', 4.5],
  ['muted', 'page', 4.5],
  ['link', 'surface', 4.5],
  ['link', 'page', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-danger', 'danger', 4.5],
  ['danger', 'surface', 4.5],
  ['border', 'surface', 3],
  ['focus', 'surface', 3],
  ['focus', 'page', 3],
  ['chart', 'surface', 3]
]

describe.each([':root', '.darkmode'])('%s colours', (selector) => {
  const colors = palette(selector)

  it.each(PAIRS)('%s on %s is at least %s:1', (front, back, minimum) => {
    expect(ratio(colors[front], colors[back])).toBeGreaterThanOrEqual(minimum)
  })
})
