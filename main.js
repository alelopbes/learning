/*
 * Renders the cheat sheet and plays each concept's animation when it scrolls into view.
 */
(function () {
  const concepts = window.GIT_CONCEPTS;
  const scenes = window.GIT_SCENES;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Dim trailing "# comments" in command snippets (but not "Fixes #42").
  const highlight = (line) => {
    const i = line.search(/(^|\s{2,})# /);
    if (i < 0) return esc(line);
    return `${esc(line.slice(0, i))}<span class="cm">${esc(line.slice(i))}</span>`;
  };

  const heading = (c) => `${c.title}${c.abbr ? ` <span class="abbr">(${c.abbr})</span>` : ''}`;

  // ---------- Table of contents ----------
  document.getElementById('toc').innerHTML = concepts.map((c) => `
    <li>
      <a href="#${c.id}">
        <span class="toc-term">${c.title}${c.abbr ? ` (${c.abbr})` : ''}:</span>
        <span class="toc-def">${c.tagline}</span>
      </a>
    </li>`).join('');

  // ---------- Concept sections ----------
  document.getElementById('concepts').innerHTML = concepts.map((c, i) => `
    <section class="concept" id="${c.id}" aria-labelledby="${c.id}-title">
      <div class="concept-head">
        <span class="concept-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <div>
          <h2 id="${c.id}-title">${heading(c)}</h2>
          <p class="tagline">${c.tagline}</p>
        </div>
      </div>

      <figure class="stage">
        <div class="stage-scroll">
          <svg viewBox="0 0 640 280" role="img" aria-label="${esc(c.alt)}" data-scene="${c.scene}"></svg>
        </div>
        <div class="stage-bar">
          <button class="replay" type="button" aria-label="Replay the ${esc(c.title)} animation">↻ Replay</button>
        </div>
      </figure>

      <div class="concept-grid">
        <div>
          <h3>What it does</h3>
          <p>${c.what}</p>
          <h3>Try it</h3>
          <pre class="cmd"><code>${c.commands.map(highlight).join('\n')}</code></pre>
        </div>
        <div>
          <h3>Considerations</h3>
          <ul class="considerations">${c.considerations.map((x) => `<li>${x}</li>`).join('')}</ul>
          <h3>Resources</h3>
          <ul class="resources">
            ${c.resources.map((r) => `
              <li>
                <a href="${r.url}" target="_blank" rel="noopener">${esc(r.title)}</a>
                <span>${esc(r.source)}</span>
              </li>`).join('')}
          </ul>
        </div>
      </div>
    </section>`).join('');

  // ---------- Animations ----------
  if (!window.gsap) {
    document.documentElement.classList.add('no-gsap');
    return;
  }

  const timelines = new Map();
  const timelineFor = (svg) => {
    if (!timelines.has(svg)) timelines.set(svg, scenes[svg.dataset.scene](svg));
    return timelines.get(svg);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      const tl = timelineFor(entry.target);
      if (reduceMotion) tl.progress(1);
      else tl.play();
    });
  }, { threshold: 0.45 });

  document.querySelectorAll('.stage svg').forEach((svg) => observer.observe(svg));

  document.addEventListener('click', (event) => {
    const button = event.target.closest('.replay');
    if (!button) return;
    const svg = button.closest('.stage').querySelector('svg');
    observer.unobserve(svg);
    svg.querySelectorAll('.typed').forEach((t) => { t.textContent = ''; });
    timelineFor(svg).restart();
  });
})();
