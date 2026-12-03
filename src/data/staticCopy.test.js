import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderStaticCopy, fillHeadFigures } from '../../scripts/static-copy.mjs'
import { VIDEOS, PORTFOLIO_STATS } from '../utils/videoData'
import { formatViews } from '../utils/formatters'
import { WEB_PROJECTS } from './webProjects'
import { DOORS, DOORS_TO } from './doors'
import { CAREER } from './career'

const real = { videos: VIDEOS, stats: PORTFOLIO_STATS, career: CAREER, projects: WEB_PROJECTS, doors: DOORS, inbox: DOORS_TO, formatViews }

describe('static copy (no-JS text inside #root)', () => {
  it('carries the same counts the hub shows, from the same modules', () => {
    const html = renderStaticCopy(real)
    expect(html).toContain(`${CAREER.label} music videos made in all`)
    expect(html).toContain(`The public catalogue holds ${PORTFOLIO_STATS.totalVideos} of them, for ${PORTFOLIO_STATS.totalArtists} artists`)
    expect(html).toContain(`${formatViews(PORTFOLIO_STATS.totalViews)} plays`)
    for (const p of WEB_PROJECTS) expect(html).toContain(p.url.replace(/&/g, '&amp;'))
    for (const d of DOORS) expect(html).toContain(d.lines[0])
  })

  it('is enough text for a crawler that never runs JS', () => {
    const words = renderStaticCopy(real).replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}]+/gu) || []
    expect(words.length).toBeGreaterThan(150)
  })

  it('is visually hidden, so the locked hub never shows it', () => {
    expect(renderStaticCopy(real)).toMatch(/^<section[^>]*style="position:absolute;width:1px;height:1px;[^"]*clip-path:inset\(50%\)/)
  })

  it('escapes markup in data', () => {
    const html = renderStaticCopy({ ...real, projects: [{ name: '<b>x</b>', type: 'a"b', url: 'https://x.test/?a=1&b=2' }] })
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;')
    expect(html).toContain('a&quot;b')
    expect(html).not.toContain('<b>x</b>')
  })

  it('refuses rather than ship an empty or zero-count block', () => {
    expect(() => renderStaticCopy({ ...real, projects: [] })).toThrow(/projects/)
    expect(() => renderStaticCopy({ ...real, stats: { ...PORTFOLIO_STATS, totalVideos: 0 } })).toThrow(/stats/)
    expect(() => renderStaticCopy({ ...real, videos: [] })).toThrow(/videos/)
    expect(() => renderStaticCopy({ ...real, career: undefined })).toThrow(/career/)
  })
})

/* 6.20.1: James, 2026-12-03: 300+ music videos made; the catalogue (101) is only the public part. */
describe('career total vs catalogue count', () => {
  const head = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
  const filled = fillHeadFigures(head, { stats: PORTFOLIO_STATS, career: CAREER, formatViews })

  it('the career total is 300+ and the catalogue count is still counted from videos.json', () => {
    expect(CAREER.label).toBe('300+')
    expect(PORTFOLIO_STATS.totalVideos).toBe(VIDEOS.length)
  })

  it('fills every head figure from the modules, leaving no token', () => {
    expect(filled).not.toMatch(/\{\{[A-Z_]+\}\}/)
    expect(filled).toContain(`content="One Toronto studio that directs the film and ships the software: ${CAREER.label} music videos made, ${PORTFOLIO_STATS.totalVideos} of them in the public catalogue`)
    expect(filled).toContain(`"numberOfItems": ${PORTFOLIO_STATS.totalVideos},`)
  })

  it('never states the old career claim, never puts a view count on the career total, never says "directed" next to it', () => {
    expect(filled).not.toMatch(new RegExp(`\\b${PORTFOLIO_STATS.totalVideos} (music videos|films|videos)(,| for| across| by)`))
    const views = formatViews(PORTFOLIO_STATS.totalViews)
    expect(filled).not.toContain(`${CAREER.label} music videos made, ${views}`)
    expect(filled).not.toMatch(/directed\s+300/i)
  })

  it('refuses an empty figure or an unknown token', () => {
    expect(() => fillHeadFigures(head, { stats: PORTFOLIO_STATS, career: { label: '' }, formatViews })).toThrow(/CAREER_VIDEOS/)
    expect(() => fillHeadFigures('{{NOPE}}', { stats: PORTFOLIO_STATS, career: CAREER, formatViews })).toThrow(/unknown token/)
  })

  it('the PWA manifest carries the career total, not the old count', () => {
    const manifest = JSON.parse(readFileSync(new URL('../../public/manifest.json', import.meta.url), 'utf8'))
    expect(manifest.description).toContain(`${CAREER.label} music videos`)
    expect(manifest.description).not.toMatch(/\b101\b/)
  })
})
