# Portfolio performance audit — 17 December 2026

The implementation preserves the existing sections, content, colors, layout,
artwork, animation sequences, and interaction concepts. No dependencies were
added. No commit, push, or deployment was performed.

## Measurement method

Baseline measurements were captured from the original production build before
editing the application. The build is saved in `.perf/before/dist`. Final
measurements use the production build in `dist`, served by Vite preview.

Chrome 159.0.8154.58 through DevTools Protocol recorded browser timeline traces, layout/style costs,
long tasks, heap samples, screenshots, resource timing, and animation state.
Each run waits 8.5 seconds for the existing splash and Hero entrance, then
scrolls to the bottom and back over 16 seconds using the same time-based path.
Desktop uses 1440 × 900, DPR 1, normal CPU. Mobile uses 390 × 844, DPR 3, and 4×
CPU throttling. Cache is disabled; the server is localhost, without network
throttling. Measurements run sequentially to avoid contention between tests.

FPS is measured browser `requestAnimationFrame` cadence in headless Chrome,
not a physical display/compositor measurement. This host permits cadence above
60 Hz. Mobile results are emulation, not testing on physical Android/iOS devices.
These are controlled lab observations, not field Core Web Vitals or universal
device guarantees. Instrumentation itself adds overhead.

## Before / after

| Metric | Desktop before | Desktop after | Mobile before | Mobile after |
| --- | ---: | ---: | ---: | ---: |
| Average animation frame cadence | 50.3 FPS | 135.8 FPS | 20.0 FPS | 40.2 FPS |
| Median frame time | 7.2 ms | 6.9 ms | 41.7 ms | 20.9 ms |
| 95th percentile frame time | 27.8 ms | 7.1 ms | 125.0 ms | 48.7 ms |
| 99th percentile frame time | 104.1 ms | 14.0 ms | 187.5 ms | 76.4 ms |
| Frames over 33.4 ms | 40 / 809 | 5 / 2174 | 219 / 320 | 128 / 644 |
| Main-thread tasks ≥50 ms during scroll | 3 | 0 | 110 | 26 |
| Total duration of those long tasks | 216 ms | 0 ms | 8976 ms | 1755 ms |
| Style recalculation during scroll | 2287 ms | 1486 ms | 6415 ms | 2852 ms |
| Layout duration during scroll | 801 ms | 786 ms | 801 ms | 938 ms |
| End-of-capture JS heap sample | 3.55 MB | 3.56 MB | 3.59 MB | 3.45 MB |
| Initial FCP / LCP candidate | 4776 ms | 4384 ms | 5296 ms | 4724 ms |
| Document load event | 432 ms | 149 ms | 848 ms | 302 ms |

Higher frame counts naturally produce more opportunities for layout and paint.
Total layout time is approximately flat on desktop and slightly higher on
mobile; this is not a claim that every browser cost decreased. The important
improvements are fewer stalls, faster frame cadence, and less style work.
The mobile test still exceeds a 16.7 ms frame budget, especially during complex
entrances; it is not consistently 60 FPS under 4× CPU throttling.

FCP/LCP here describe the animated splash, not the time at which the full
portfolio becomes usable. The original 5.5-second splash duration is retained.
Loading times are localhost samples and should not be treated as WAN results.
Heap samples are approximate, without forcing GC in the performance captures;
desktop memory is essentially unchanged.

## Bottlenecks and targeted changes

1. **High — Experience style invalidation and layout thrashing.** Per-frame
   progress was inherited by the entire track, and each row's read/write cycle
   preceded another geometry read. A non-inheriting registered CSS property now
   restricts row progress to the four surfaces that consume it. All row and rail
   measurements precede writes, and unchanged values are skipped. The runner
   follows exactly the same measured rail using pixel translation instead of
   animating `top`. Fill and runner updates target their own elements. Numeric
   labels and ARIA values only update when their percentage changes.

2. **High — Layout-sensitive reads inside scroll input.** Experience read
   `visualViewport.height` on every scroll. The trace attributed substantial
   forced style work to this handler. Viewport dimensions are now cached and
   refreshed on resize/visual viewport changes. Scroll events schedule a frame;
   they no longer calculate the rail target synchronously. RAF and measurement
   callbacks are cancelled on cleanup; the previously untracked resize RAF was
   removed. Browser chrome resizing and zoom offsets retain their own updates.

3. **Medium — Navbar observes its whole application.** Its MutationObserver
   watched every descendant class change, including its own periodic label
   animation and reveal state. It now watches structural changes and IDs,
   ignores text-only child mutations, and updates the header CSS offset only
   when invalidated. Scroll highlighting remains frame-coalesced, and its
   small set of section-bound measurements is retained for correct navigation.

4. **Medium — Offscreen animation and About initialization.** A single viewport
   observer pauses CSS timelines for Hero, service cards, Experience elements,
   Footer, and Contact/profile when distant from view or the document is hidden.
   Timelines resume from their existing positions. No animation is deleted.
   About's paused Web Animations are created as the section approaches view,
   instead of during Hero mounting. About batches bounds reads before scrubbing
   effects and stops distant scroll updates. Its reversible scroll behavior,
   portrait grayscale progression, SVG outline, slices, and clipping are intact.

5. **Medium — Repeated artwork renders and pointer work.** HeroStack and service
   SVG artwork are memoized, so opening a panel or revealing another card does
   not reconstruct their unchanged SVG trees. Hero pointer motion is coalesced
   into one RAF and its custom properties are scoped to the stage. Focus RAF,
   pointer RAF, listeners, and hover timers have cleanup. The service heading
   skips identical clamped progress updates.

6. **Medium — Loading and retained async work.** Contact JS, CSS, icons, and its
   image load on the Contact route. Its appearance and chat flow are unchanged.
   Chat waits are tracked, cancelled, and resolved on unmount so pending bot
   sequences stop. Footer skips unchanged/distant scroll state and writes
   directly to its two moving elements. Google Fonts origins are preconnected.

7. **Low — Assets and GPU hints.** Removed unused starter imports/CSS and the
   eager fallback portrait glob. The same selected 960 × 1280, 116 KB portrait
   retains lazy loading and async decoding; its container already reserves
   layout space. The 90.8 KB Contact portrait is route-deferred. Unused source
   images remain available but are no longer emitted solely as fallbacks.
   Permanent `will-change` on Hero reveal targets and the runner's `top` hint
   were removed. No blanket GPU promotion or new image dependency was added.

## SVG, filters, blur, shadows, sticky sections

Service SVG entrances/data pulses are finite sequences, rather than perpetual
loops. Their gradient artwork, drop shadows, timing, and sticky card geometry
are retained. Hero blur/assembly, Navbar backdrop blur, Experience glows and
orbits, About filters, and Contact profile effects remain. Pausing offscreen
effects and narrowing style updates addressed measured costs without reducing
visual quality. No broad `content-visibility`, paint clipping, or containment
was applied to sticky ancestors, which could alter stacking or scroll geometry.

## Bundle output

| Initial home assets | Before | After |
| --- | ---: | ---: |
| JavaScript | 398.38 KB | 370.28 KB |
| JavaScript gzip estimate | 127.73 KB | 119.25 KB |
| CSS | 128.82 KB | 100.31 KB |
| CSS gzip estimate | 26.21 KB | 20.01 KB |

Contact now has a separate 30.49 KB JS chunk and 26.43 KB stylesheet. Splitting
reduces the initial request; it does not eliminate bytes needed to visit both
routes. No package or lockfile changes were needed.

## Verification and evidence

`npm run build`, `npm run lint`, and `git diff --check` pass. Browser checks cover
section counts, Hero expansion/dismissal, service inspection, Escape/focus
restoration, About reverse scrubbing, viewport overflow, offscreen pausing,
lazy Contact navigation/chat introduction, route cleanup, and reduced motion.
Mobile checks additionally exercise native CDP touch input and verify rail
position against the original progress geometry. Screenshots were visually
compared for Hero, service artwork, Experience, and About; typography, content,
composition, portrait effects, and colors are preserved. Time-driven effects
can naturally be at different phases between screenshots.

Across three desktop route cycles after garbage collection, DOM counters
remained at 2066 nodes and 219 listeners, with 1440 live page elements. Heap
samples were 3.57 / 3.75 / 3.84 MB, so there is modest warmup growth, not evidence
of a zero-allocation claim. Longer field/device soak testing remains outside
this lab run.

Mobile route cycles similarly held steady at 2237 DOM nodes and 230 listeners
(1440 live page elements), with heap samples of 3.64 / 3.85 / 3.94 MB. Both
desktop and mobile checks recorded zero browser runtime errors. Full document
height is unchanged: 12,248 px desktop and 12,613 px mobile.

Evidence is local and ignored by Git:

- `.perf/before/{desktop,mobile}/report.json` and `trace.json`: original baseline.
- `.perf/complete/{desktop,mobile}/report.json` and `trace.json`: final captures.
- PNG screenshots alongside each report.
- `.perf/checks/{desktop,mobile}.json`: functional and route-cycle checks.
- Intermediate traces record targeted investigations, rather than repeated
  unchanged full audits.

Open `trace.json` in Chrome DevTools Performance to inspect the captures. To
repeat, run Chrome with `--headless=new --remote-debugging-port=9222` and a
dedicated user-data directory, start `npm run preview -- --host 127.0.0.1`, then
run `node scripts/perf-audit.mjs <label>` (add `--mobile` for mobile). Run
`node scripts/browser-check.mjs` with the same optional mobile flag for checks.
Use a dedicated profiling browser and run benchmarks sequentially.

## Mobile follow-up — remaining rendering costs

This pass reused `.perf/complete/mobile/trace.json` to investigate the remaining
26 scroll long tasks, rather than repeating the original audit. Large year-change
spikes recalculated styles for roughly 267 descendants. SVG entrances contributed
layout/paint work, and layer building/commit remained expensive throughout scroll.
The benchmark's synchronous scroll calls also flush pending animation styles;
time attributed to its `tick` includes browser rendering, not just JavaScript.

Retained changes:

- Scope Experience's changing accent to the rail fill and runner, where it is
  consumed, instead of inheriting it throughout the entire Experience section.
- Move the remaining row glow from animated `top` to an equivalent translation,
  using the measured row padding-box travel. Keep its original position and color.
- Skip unchanged active-year React updates and memoize static word-reveal trees.
- Skip About effect seeks when the individual effect is already at that time,
  particularly the clamped endpoints of staggered icons.
- Observe the service artwork itself, so SVG motion pauses when the artwork is
  offscreen even if its tall mobile card's text remains visible.
- Apply mobile-only layout containment to the artwork's existing aspect-ratio
  box. No paint containment, clipping, sticky-ancestor containment, or filter
  reduction is applied.

Experiments that committed/cancelled completed entrances and About endpoints,
flattened identity transforms, or shortened offscreen transitions did not improve
frame cadence. Those experiments were removed; all original animation timelines
and visual concepts remain.

| Mobile, same 4× CPU / DPR 3 / 16-second path | Saved optimized build | Same-session control of that build | Follow-up |
| --- | ---: | ---: | ---: |
| Frame cadence | 40.2 FPS | 40.9 FPS | 39.4 FPS |
| Median frame time | 20.9 ms | 20.9 ms | 20.9 ms |
| p95 frame time | 48.7 ms | 48.6 ms | 48.7 ms |
| p99 frame time | 76.4 ms | 69.5 ms | 62.5 ms |
| Scroll long tasks | 26 | 17 | 17 |
| Total scroll long-task time | 1755 ms | 1058 ms | 993 ms |
| Longest scroll task | 125.0 ms | 80.9 ms | 93.8 ms |
| Layout count | 558 | 573 | 375 |
| Layout duration | 938 ms | 945 ms | 850 ms |

The matched control was necessary because the initial interventions did not
produce the expected FPS change. It shows that the apparent 26 → 17 task-count
improvement is within run-to-run variation; it must not be attributed entirely
to this implementation. Against the matched control, layout count fell 35%,
layout time fell 10%, p99 improved 10%, and long-task duration fell 6%. Average
FPS is slightly lower, and p95 is unchanged. These single-run measurements do
**not** demonstrate a reliable frame-rate improvement or stable 60 FPS. The
16.7 ms target was not achieved under 4× throttling. Remaining frame costs are
dominated by rendering/compositing and the preserved visible animation sequences.

Desktop verification: 138.7 FPS, p95 7.2 ms, p99 13.9 ms, zero scroll long tasks,
and zero frames above 33.4 ms. This is consistent with the saved 135.8 FPS /
7.1 ms p95 result. Page height remains unchanged on both viewport sizes.

Evidence: `.perf/mobile-followup/{mobile,desktop}/`,
`.perf/mobile-followup-control/mobile/`, and the preserved pre-follow-up build in
`.perf/mobile-followup-baseline/dist/`. Browser-check coverage also verifies
active-year accent colors and identical About appearance after scrolling away
and back. Production build, lint, and whitespace checks pass. Work remains local;
no dependencies, commits, pushes, or deployments were introduced.
