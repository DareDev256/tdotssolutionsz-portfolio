/**
 * career.js (6.20.1): the studio's career total, the one figure on the site that is NOT counted from
 * src/data/videos.json.
 *
 * James Olusoga, 2026-12-03: 300+ music videos made in total. About 150 went up on his own channel and
 * about 50 of those were taken down, so the public catalogue (videos.json, PORTFOLIO_STATS.totalVideos)
 * understates the career. Rules for using it:
 *   - Write it as "300+ music videos" (made). Never "directed 300+": not every one was his to direct.
 *   - View totals belong to the public catalogue only. Never put a view count on this figure.
 *   - The catalogue count stays the catalogue count, labelled as what is shown.
 */
export const CAREER = Object.freeze({
    musicVideos: 300,
    label: '300+',
    asOf: '2026-12-03',
    source: 'James Olusoga, 2026-12-03 (stated total; about 150 were on his own channel, about 50 of those taken down)',
})
