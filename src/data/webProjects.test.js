import { describe, it, expect } from 'vitest'
import { WEB_PROJECTS, RAIL_TOP, railRows } from './webProjects'

const host = (p) => new URL(p.url).hostname

describe('phone rails (Web Design floor, <=768px)', () => {
  const [top, bottom] = railRows()

  it("top row is James's pick, in his order (2026-11-26)", () => {
    expect(top.map(host)).toEqual([
      'savv4x.com', 'whyg35.com', 'ltlofficialmusic.com', 'shortiieraw.com', 'officialkmoney.com',
      '100bandplan.com', 'officialstreetbud.com', 'syreneffect.com', 'spoiledkass.com',
    ])
  })

  it('bottom row is every other site, once each, in list order', () => {
    const picked = new Set(RAIL_TOP)
    expect(bottom).toEqual(WEB_PROJECTS.filter((p) => !picked.has(p.name)))
    expect(bottom.map((p) => p.name)).toContain('Bodies In Boxes')
    const all = [...top, ...bottom].map((p) => p.url)
    expect(new Set(all).size).toBe(WEB_PROJECTS.length)
    expect(all.length).toBe(WEB_PROJECTS.length)
  })

  it('refuses a top-row name with no site instead of dropping the card', () => {
    expect(() => railRows(WEB_PROJECTS, ['SAVV4X', 'Nobody'])).toThrow(/Nobody/)
  })

  it('every card has a clip, a poster and a desktop slot', () => {
    for (const p of WEB_PROJECTS) {
      expect(p.clip, p.name).toBeTruthy()
      expect(p.poster || p.preview, p.name).toBeTruthy()
      expect(p.layout && p.layout.width && p.layout.top, p.name).toBeTruthy()
    }
  })
})
