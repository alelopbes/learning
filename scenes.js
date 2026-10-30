/*
 * Animated SVG scenes, one per Git concept.
 * Each scene draws into an <svg viewBox="0 0 640 280"> and returns a paused GSAP timeline.
 */
(function () {
  const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ---------- SVG snippets ----------

  const terminal = () => `
    <g class="term">
      <rect class="t-bg" x="16" y="10" width="608" height="34" rx="8"/>
      <circle class="t-light" cx="34" cy="27" r="4"/>
      <circle class="t-light" cx="48" cy="27" r="4"/>
      <circle class="t-light" cx="62" cy="27" r="4"/>
      <text class="t-text" x="80" y="32"><tspan class="t-prompt">$ </tspan><tspan class="typed"></tspan><tspan class="t-caret">▍</tspan></text>
    </g>`;

  const captions = (...lines) => lines
    .map((t) => `<text class="cap" x="320" y="270" text-anchor="middle" opacity="0">${esc(t)}</text>`)
    .join('');

  const dot = (x, y, cls, name = '') => `<circle class="dot ${cls} ${name}" cx="${x}" cy="${y}" r="11"/>`;

  const commit = (x, y, cls, text, name = '') => `
    <g class="${name}">
      <circle class="dot ${cls}" cx="${x}" cy="${y}" r="13"/>
      <text class="dot-l" x="${x}" y="${y + 3.5}" text-anchor="middle">${esc(text)}</text>
    </g>`;

  const seg = (d, cls, name) => `<path class="seg ${cls} ${name}" d="${d}"/>`;

  const hash = (x, y, text, name = '') => `<text class="v-hash ${name}" x="${x}" y="${y}" text-anchor="middle">${esc(text)}</text>`;

  // A pill-shaped branch label centred on (0, 0); position it with gsap.set.
  const tag = (name, text, cls) => {
    const w = Math.round(text.length * 7 + 20);
    return `<g class="tag ${cls} ${name}"><rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="11"/><text x="0" y="4" text-anchor="middle">${esc(text)}</text></g>`;
  };

  const cursor = () => '<path class="x-cursor" d="M0 0 L0 17 L4.6 12.6 L8 20 L10.8 18.8 L7.4 11.6 L13.5 11.6 Z"/>';

  // ---------- Timeline helpers ----------

  const q = (svg, sel) => svg.querySelector(sel);
  const qa = (svg, sel) => svg.querySelectorAll(sel);

  function typeCmd(tl, svg, text, pos) {
    const el = q(svg, '.typed');
    const p = { n: 0 };
    tl.to(p, {
      n: text.length,
      duration: Math.min(1.6, 0.3 + text.length * 0.03),
      ease: 'none',
      onUpdate: () => { el.textContent = text.slice(0, Math.round(p.n)); },
    }, pos);
  }

  function say(tl, svg, i, pos) {
    const caps = qa(svg, '.cap');
    tl.to(caps, { opacity: 0, duration: 0.2 }, pos)
      .to(caps[i], { opacity: 1, duration: 0.35 }, '>');
  }

  function draw(tl, el, pos, duration = 0.5) {
    const len = el.getTotalLength();
    gsap.set(el, { strokeDasharray: `${len} ${len + 8}`, strokeDashoffset: len + 8 });
    tl.to(el, { strokeDashoffset: 0, duration, ease: 'power1.inOut' }, pos);
  }

  function pop(tl, els, pos, stagger = 0.12) {
    tl.from(els, { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2.2)', stagger }, pos);
  }

  function fadeIn(tl, els, pos, vars = {}) {
    tl.from(els, { opacity: 0, y: '+=10', duration: 0.45, ease: 'power2.out', ...vars }, pos);
  }

  const move = { duration: 0.7, ease: 'power2.inOut' };

  const scenes = {};

  // ---------- Repository ----------
  scenes.repository = (svg) => {
    const rows = (x, y0, name) => `
      ${['index.html', 'styles.css'].map((f, i) => `
        <g class="${name}-row">
          <rect class="v-chip" x="${x}" y="${y0 + i * 34}" width="184" height="26" rx="6"/>
          <text class="v-mono" x="${x + 14}" y="${y0 + 17 + i * 34}">${f}</text>
        </g>`).join('')}
      <g class="${name}-row">
        <rect class="v-chip v-chip-git" x="${x}" y="${y0 + 68}" width="184" height="26" rx="6"/>
        <text class="v-mono v-strong" x="${x + 14}" y="${y0 + 85}">.git/</text>
        <text class="v-hash" x="${x + 60}" y="${y0 + 85}">history</text>
        ${[128, 146, 164].map((dx) => `<circle class="c-main ${name}-hist" cx="${x + dx}" cy="${y0 + 81}" r="5"/>`).join('')}
      </g>`;

    svg.innerHTML = `${terminal()}
      <g class="r-local">
        <path class="v-folder" d="M40 64 h74 l14 16 h132 v158 h-220 z"/>
        <text class="v-title" x="58" y="108">my-project/</text>
        ${rows(58, 120, 'rl')}
      </g>
      <g class="r-link">
        <path class="v-link" d="M264 151 H366"/>
        <path class="v-arrow" d="M362 145 l8 6 l-8 6"/>
        <text class="v-small" x="315" y="140" text-anchor="middle">hosted</text>
      </g>
      <g class="r-remote">
        <rect class="v-panel" x="380" y="64" width="224" height="174" rx="12"/>
        <path class="v-sep" d="M380 98 H604"/>
        <circle class="t-light gh" cx="398" cy="81" r="5"/>
        <text class="v-mono v-strong" x="410" y="85">github.com/you/my-project</text>
        ${rows(400, 112, 'rr')}
      </g>
      ${captions('A repo is your project folder + a hidden .git folder holding its full history',
                 'Hosted on GitHub, the same repo becomes the shared copy for your team')}`;

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, q(svg, '.r-local'), 0);
    typeCmd(tl, svg, 'git init', 0.2);
    say(tl, svg, 0, 0.4);
    fadeIn(tl, qa(svg, '.rl-row'), 0.7, { stagger: 0.15, x: '-=12', y: '+=0' });
    pop(tl, qa(svg, '.rl-hist'), '>-0.1');
    typeCmd(tl, svg, 'git remote add origin https://github.com/you/my-project.git', '+=0.5');
    fadeIn(tl, q(svg, '.r-link'), '>-0.2', { x: '-=16', y: '+=0' });
    fadeIn(tl, q(svg, '.r-remote'), '>-0.2', { x: '+=20', y: '+=0' });
    say(tl, svg, 1, '<');
    fadeIn(tl, qa(svg, '.rr-row'), '>-0.2', { stagger: 0.12, x: '-=12', y: '+=0' });
    pop(tl, qa(svg, '.rr-hist'), '>-0.1');
    return tl;
  };

  // ---------- Clone ----------
  scenes.clone = (svg) => {
    const xs = [100, 170, 240];
    const hashes = ['a1f', 'b7c', 'c9e'];
    const dx = 310;

    svg.innerHTML = `${terminal()}
      <g class="c-remote">
        <rect class="v-panel" x="40" y="60" width="250" height="150" rx="12"/>
        <path class="v-sep" d="M40 94 H290"/>
        <circle class="t-light gh" cx="58" cy="77" r="5"/>
        <text class="v-mono v-strong" x="70" y="81">GitHub</text>
        ${seg('M100 150 H240', 'l-main', 'c-rline')}
        ${xs.map((x) => dot(x, 150, 'c-main', 'c-rdot')).join('')}
        ${xs.map((x, i) => hash(x, 184, hashes[i], 'c-rhash')).join('')}
      </g>
      <g class="c-local">
        <rect class="v-panel" x="350" y="60" width="250" height="150" rx="12"/>
        <path class="v-sep" d="M350 94 H600"/>
        <text class="v-mono v-strong" x="366" y="81">~/code/my-project</text>
        <path class="v-laptop" d="M330 210 h290 l-16 14 h-258 z"/>
      </g>
      ${seg(`M${100 + dx} 150 H${240 + dx}`, 'l-main', 'c-lline')}
      ${xs.map((x, i) => hash(x + dx, 184, hashes[i], 'c-lhash')).join('')}
      <g class="c-origin">
        <path class="v-link" d="M346 116 H298"/>
        <path class="v-arrow" d="M302 110 l-8 6 l8 6"/>
        <text class="v-hash" x="320" y="106" text-anchor="middle">origin</text>
      </g>
      ${xs.map((x) => dot(x, 150, 'c-main', 'c-ghost')).join('')}
      ${captions('Clone copies everything: the files, every commit and every branch',
                 'It also adds a remote called "origin" that points back to GitHub')}`;

    const ghosts = qa(svg, '.c-ghost');
    gsap.set(ghosts, { opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, q(svg, '.c-remote'), 0);
    draw(tl, q(svg, '.c-rline'), 0.2);
    pop(tl, qa(svg, '.c-rdot'), 0.2);
    fadeIn(tl, qa(svg, '.c-rhash'), 0.5, { stagger: 0.1 });
    typeCmd(tl, svg, 'git clone https://github.com/you/my-project.git', '+=0.2');
    fadeIn(tl, q(svg, '.c-local'), '>-0.3', { x: '+=20', y: '+=0' });
    say(tl, svg, 0, '<');

    tl.set(ghosts, { opacity: 1 }, '+=0.1');
    const t0 = tl.duration();
    ghosts.forEach((g, i) => {
      const t = t0 + i * 0.15;
      tl.to(g, { attr: { cx: xs[i] + dx }, duration: 1, ease: 'power2.inOut' }, t)
        .to(g, { y: -40, duration: 0.5, ease: 'sine.out' }, t)
        .to(g, { y: 0, duration: 0.5, ease: 'sine.in' }, t + 0.5);
    });
    draw(tl, q(svg, '.c-lline'), t0 + 0.6, 0.7);
    fadeIn(tl, qa(svg, '.c-lhash'), t0 + 1.1, { stagger: 0.1 });
    fadeIn(tl, q(svg, '.c-origin'), '+=0.3', { x: '+=12', y: '+=0' });
    say(tl, svg, 1, '<');
    return tl;
  };

  // ---------- Branch ----------
  scenes.branch = (svg) => {
    svg.innerHTML = `${terminal()}
      ${seg('M90 200 H270', 'l-main', 'b-m1')}
      ${seg('M270 200 H430', 'l-main', 'b-m2')}
      ${seg('M180 200 C 228 200 232 110 280 110 H300', 'l-feat', 'b-f0')}
      ${seg('M300 110 H390', 'l-feat', 'b-f1')}
      ${seg('M390 110 H480', 'l-feat', 'b-f2')}
      ${[90, 180, 270].map((x) => dot(x, 200, 'c-main', 'b-mdot')).join('')}
      ${dot(430, 200, 'c-main', 'b-m4')}
      ${[300, 390, 480].map((x) => dot(x, 110, 'c-feat', 'b-fdot')).join('')}
      ${tag('b-tmain', 'main', 'tag-main')}
      ${tag('b-tfeat', 'feature/login', 'tag-feat')}
      ${captions('main is a timeline of commits',
                 'git switch -c starts a parallel timeline from where you are',
                 'Commit freely on the branch: main is untouched',
                 'Meanwhile main can move on too; the timelines are independent')}`;

    const tm = q(svg, '.b-tmain');
    const tf = q(svg, '.b-tfeat');
    const fd = qa(svg, '.b-fdot');
    gsap.set(tm, { x: 270, y: 236 });
    gsap.set(tf, { x: 300, y: 78 });

    const tl = gsap.timeline({ paused: true });
    say(tl, svg, 0, 0);
    draw(tl, q(svg, '.b-m1'), 0.1, 0.8);
    pop(tl, qa(svg, '.b-mdot'), 0.1, 0.3);
    fadeIn(tl, tm, 0.8);
    typeCmd(tl, svg, 'git switch -c feature/login', '+=0.3');
    say(tl, svg, 1, '>');
    draw(tl, q(svg, '.b-f0'), '<');
    pop(tl, fd[0], '>-0.1');
    fadeIn(tl, tf, '<');
    typeCmd(tl, svg, 'git commit -m "Add form markup"', '+=0.5');
    say(tl, svg, 2, '<');
    draw(tl, q(svg, '.b-f1'), '>');
    pop(tl, fd[1], '>-0.1');
    tl.to(tf, { x: 390, ...move }, '<');
    typeCmd(tl, svg, 'git commit -m "Validate inputs"', '+=0.3');
    draw(tl, q(svg, '.b-f2'), '>');
    pop(tl, fd[2], '>-0.1');
    tl.to(tf, { x: 480, ...move }, '<');
    say(tl, svg, 3, '+=0.4');
    draw(tl, q(svg, '.b-m2'), '<', 0.7);
    pop(tl, q(svg, '.b-m4'), '>-0.1');
    tl.to(tm, { x: 430, ...move }, '<-0.4');
    return tl;
  };

  // ---------- Commit ----------
  scenes.commit = (svg) => {
    const files = [['login.html', 'M'], ['app.js', 'M'], ['notes.txt', 'U']];
    const zones = [['Working directory', 20], ['Staging area', 230], ['Repository', 440]];

    svg.innerHTML = `${terminal()}
      ${zones.map(([t, x]) => `
        <g class="k-zone">
          <rect class="v-zone" x="${x}" y="56" width="180" height="200" rx="12"/>
          <text class="v-zone-title" x="${x + 90}" y="78" text-anchor="middle">${t}</text>
        </g>`).join('')}
      ${seg('M530 236 V196', 'l-main', 'k-old')}
      ${seg('M530 196 V156', 'l-main', 'k-new')}
      ${dot(530, 236, 'c-main', 'k-odot')}
      ${dot(530, 196, 'c-main', 'k-odot')}
      ${dot(530, 156, 'c-accent', 'k-ndot')}
      <g class="k-msg">
        <rect class="v-chip" x="455" y="94" width="150" height="42" rx="8"/>
        <text class="v-mono v-strong" x="530" y="111" text-anchor="middle">a1b2c3d</text>
        <text class="v-small" x="530" y="128" text-anchor="middle">Add login form</text>
      </g>
      ${files.map(([f, s]) => `
        <g class="k-file">
          <rect class="v-chip" width="150" height="28" rx="6"/>
          <text class="v-mono" x="12" y="19">${f}</text>
          <text class="v-status s-${s}" x="138" y="19" text-anchor="end">${s}</text>
        </g>`).join('')}
      ${captions('You edit files in the working directory',
                 'git add puts the chosen changes in the staging area (notes.txt stays out)',
                 'git commit saves a permanent snapshot with a unique hash')}`;

    const fileEls = qa(svg, '.k-file');
    fileEls.forEach((f, i) => gsap.set(f, { x: 35, y: 92 + i * 38 }));
    const staged = [fileEls[0], fileEls[1]];

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, qa(svg, '.k-zone'), 0, { stagger: 0.1 });
    tl.from([q(svg, '.k-old'), ...qa(svg, '.k-odot')], { opacity: 0, duration: 0.4 }, 0.3);
    fadeIn(tl, fileEls, 0.4, { stagger: 0.12 });
    say(tl, svg, 0, 0.5);
    typeCmd(tl, svg, 'git add login.html app.js', '+=0.5');
    tl.to(staged, { x: 245, ...move, stagger: 0.12 });
    say(tl, svg, 1, '<');
    typeCmd(tl, svg, 'git commit -m "Add login form"', '+=0.8');
    tl.to(staged, { x: 455, y: 142, scale: 0.2, opacity: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'power2.in', stagger: 0.08 });
    draw(tl, q(svg, '.k-new'), '>-0.2', 0.3);
    pop(tl, q(svg, '.k-ndot'), '>-0.1');
    fadeIn(tl, q(svg, '.k-msg'), '>-0.1');
    say(tl, svg, 2, '<');
    return tl;
  };

  // ---------- Push / Pull ----------
  scenes.pushPull = (svg) => {
    const X = [200, 290, 380, 470];
    const RY = 100;
    const LY = 210;

    svg.innerHTML = `${terminal()}
      <g class="p-static">
        <rect class="v-panel" x="40" y="56" width="500" height="86" rx="12"/>
        <text class="v-mono v-strong" x="58" y="94">origin</text>
        <text class="v-small" x="58" y="112">GitHub</text>
        <rect class="v-panel" x="40" y="166" width="500" height="86" rx="12"/>
        <text class="v-mono v-strong" x="58" y="204">local</text>
        <text class="v-small" x="58" y="222">your laptop</text>
      </g>
      ${seg(`M${X[0]} ${RY} H${X[1]}`, 'l-main', 'p-r01')}
      ${seg(`M${X[1]} ${RY} H${X[2]}`, 'l-main', 'p-r12')}
      ${seg(`M${X[2]} ${RY} H${X[3]}`, 'l-main', 'p-r23')}
      ${seg(`M${X[0]} ${LY} H${X[2]}`, 'l-main', 'p-l02')}
      ${seg(`M${X[2]} ${LY} H${X[3]}`, 'l-main', 'p-l23')}
      ${commit(X[0], RY, 'c-main', 'A', 'p-rab')}
      ${commit(X[1], RY, 'c-main', 'B', 'p-rab')}
      ${commit(X[3], RY, 'c-alt', 'D', 'p-rd')}
      <text class="v-hash p-mate" x="${X[3]}" y="132" text-anchor="middle">teammate</text>
      ${commit(X[0], LY, 'c-main', 'A', 'p-lab')}
      ${commit(X[1], LY, 'c-main', 'B', 'p-lab')}
      ${commit(X[2], LY, 'c-accent', 'C', 'p-lc')}
      ${commit(X[2], LY, 'c-accent', 'C', 'p-gc')}
      ${commit(X[3], RY, 'c-alt', 'D', 'p-gd')}
      <g class="p-push">
        <path class="v-arrow-line" d="M572 206 V108"/>
        <path class="v-arrow" d="M564 116 l8 -10 l8 10"/>
        <text class="v-mono v-strong" x="604" y="160" text-anchor="middle">push</text>
      </g>
      <g class="p-pull">
        <path class="v-arrow-line" d="M572 104 V202"/>
        <path class="v-arrow" d="M564 194 l8 10 l8 -10"/>
        <text class="v-mono v-strong" x="604" y="160" text-anchor="middle">pull</text>
      </g>
      ${captions('You committed C locally; GitHub doesn\'t have it yet',
                 'git push uploads your new commits to the remote',
                 'A teammate pushes commit D to GitHub',
                 'git pull downloads D and updates your local branch')}`;

    const gc = q(svg, '.p-gc');
    const gd = q(svg, '.p-gd');
    const push = q(svg, '.p-push');
    const pull = q(svg, '.p-pull');
    gsap.set([gc, gd], { opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, q(svg, '.p-static'), 0);
    draw(tl, q(svg, '.p-r01'), 0.2);
    pop(tl, qa(svg, '.p-rab'), 0.2);
    draw(tl, q(svg, '.p-l02'), 0.4, 0.7);
    pop(tl, qa(svg, '.p-lab'), 0.4);
    pop(tl, q(svg, '.p-lc'), 1.0);
    say(tl, svg, 0, 1.1);

    typeCmd(tl, svg, 'git push', '+=0.6');
    fadeIn(tl, push, '>', { y: '+=0' });
    tl.set(gc, { opacity: 1 }, '<');
    tl.to(gc, { y: RY - LY, duration: 0.9, ease: 'power2.inOut' }, '<');
    draw(tl, q(svg, '.p-r12'), '<+0.4');
    say(tl, svg, 1, '<');

    tl.to(push, { opacity: 0, duration: 0.3 }, '+=1');
    draw(tl, q(svg, '.p-r23'), '<');
    pop(tl, q(svg, '.p-rd'), '>-0.1');
    fadeIn(tl, q(svg, '.p-mate'), '<');
    say(tl, svg, 2, '<');

    typeCmd(tl, svg, 'git pull', '+=0.8');
    fadeIn(tl, pull, '>', { y: '+=0' });
    tl.set(gd, { opacity: 1 }, '<');
    tl.to(gd, { y: LY - RY, duration: 0.9, ease: 'power2.inOut' }, '<');
    draw(tl, q(svg, '.p-l23'), '<+0.4');
    say(tl, svg, 3, '<');
    return tl;
  };

  // ---------- Diff ----------
  scenes.diff = (svg) => {
    const left = [[0, 'function greet(name) {', 'del'], [1, 'return "Hi " + name;', 'del'], [0, '}', '']];
    const right = [
      [0, 'function greet(name, lang) {', 'add'],
      [1, 'const hi = lang ? "Hola" : "Hi";', 'add'],
      [1, 'return `${hi} ${name}`;', 'add'],
      [0, '}', ''],
    ];

    const codePanel = (x, branch, lines, side) => `
      <g class="d-panel">
        <rect class="v-panel" x="${x}" y="56" width="292" height="176" rx="12"/>
        <path class="v-sep" d="M${x} 90 H${x + 292}"/>
        <text class="v-mono v-strong" x="${x + 16}" y="78">greet.js</text>
        <text class="v-hash" x="${x + 276}" y="78" text-anchor="end">${branch}</text>
      </g>
      ${lines.map(([indent, code, kind], i) => {
        const y = 116 + i * 26;
        const hl = kind ? `
          <rect class="row-${kind} d-hl-${side}" x="${x + 4}" y="${y - 17}" width="284" height="24" rx="4"/>
          <text class="sign-${kind} d-hl-${side}" x="${x + 13}" y="${y}">${kind === 'add' ? '+' : '−'}</text>` : '';
        return `
          <g class="d-line">
            ${hl}
            <text class="v-ln" x="${x + 38}" y="${y}" text-anchor="end">${i + 1}</text>
            <text class="v-code" x="${x + 48 + indent * 14}" y="${y}">${esc(code)}</text>
          </g>`;
      }).join('')}`;

    svg.innerHTML = `${terminal()}
      ${codePanel(20, 'main', left, 'l')}
      ${codePanel(328, 'feature/login', right, 'r')}
      ${captions('The same file, greet.js, as it exists on two branches',
                 'Red (−) lines exist only in the old version: they were removed',
                 'Green (+) lines are new: 3 additions, 2 deletions')}`;

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, qa(svg, '.d-panel'), 0, { stagger: 0.15 });
    fadeIn(tl, qa(svg, '.d-line'), 0.3, { stagger: 0.06, x: '-=8', y: '+=0' });
    say(tl, svg, 0, 0.4);
    typeCmd(tl, svg, 'git diff main..feature/login', '+=0.6');
    tl.from(qa(svg, '.d-hl-l'), { opacity: 0, duration: 0.35, stagger: 0.12 }, '+=0.1');
    say(tl, svg, 1, '<');
    tl.from(qa(svg, '.d-hl-r'), { opacity: 0, duration: 0.35, stagger: 0.12 }, '+=1');
    say(tl, svg, 2, '<');
    return tl;
  };

  // ---------- Merge ----------
  scenes.merge = (svg) => {
    svg.innerHTML = `${terminal()}
      ${seg('M80 200 H340', 'l-main', 'm-main')}
      ${seg('M340 200 H500', 'l-main', 'm-main2')}
      ${seg('M160 200 C 205 200 205 112 250 112 H380', 'l-feat', 'm-feat')}
      ${seg('M380 112 H410 C 460 112 450 200 500 200', 'l-feat', 'm-join')}
      ${[80, 160, 240, 340].map((x) => dot(x, 200, 'c-main', 'm-mdot')).join('')}
      ${[290, 380].map((x) => dot(x, 112, 'c-feat', 'm-fdot')).join('')}
      <g class="m-merge">
        <circle class="dot c-merge" cx="500" cy="200" r="15"/>
        <circle class="v-ring" cx="500" cy="200" r="5"/>
      </g>
      ${tag('m-tmain', 'main', 'tag-main')}
      ${tag('m-tfeat', 'feature/login', 'tag-feat')}
      ${captions('main and feature/login have both moved on since they split',
                 'git merge ties them together with a merge commit that has two parents',
                 'main now contains both lines of work')}`;

    const tm = q(svg, '.m-tmain');
    const tf = q(svg, '.m-tfeat');
    gsap.set(tm, { x: 340, y: 236 });
    gsap.set(tf, { x: 380, y: 80 });

    const tl = gsap.timeline({ paused: true });
    draw(tl, q(svg, '.m-main'), 0, 0.8);
    pop(tl, qa(svg, '.m-mdot'), 0.1, 0.15);
    draw(tl, q(svg, '.m-feat'), 0.4, 0.8);
    pop(tl, qa(svg, '.m-fdot'), 0.8, 0.2);
    fadeIn(tl, [tm, tf], 1.0, { stagger: 0.1 });
    say(tl, svg, 0, 1.1);
    typeCmd(tl, svg, 'git switch main', '+=0.5');
    typeCmd(tl, svg, 'git merge feature/login', '+=0.5');
    draw(tl, q(svg, '.m-join'), '>', 0.7);
    draw(tl, q(svg, '.m-main2'), '<', 0.7);
    pop(tl, q(svg, '.m-merge'), '>-0.1');
    tl.to(tm, { x: 500, ...move }, '<');
    say(tl, svg, 1, '<');
    say(tl, svg, 2, '+=1.6');
    return tl;
  };

  // ---------- Rebase ----------
  scenes.rebase = (svg) => {
    const dx = 180;
    svg.innerHTML = `${terminal()}
      ${seg('M80 200 H350', 'l-main', 'rb-main')}
      ${seg('M170 200 C 215 200 210 112 255 112 H340', 'l-feat', 'rb-oldpath')}
      ${seg(`M350 200 C 395 200 390 112 435 112 H${340 + dx}`, 'l-feat', 'rb-newpath')}
      ${['A', 'B', 'C', 'D'].map((l, i) => commit(80 + i * 90, 200, 'c-main', l, 'rb-m')).join('')}
      ${commit(265, 112, 'c-feat', 'F1', 'rb-of')}
      ${commit(340, 112, 'c-feat', 'F2', 'rb-of')}
      ${commit(265, 112, 'c-feat', 'F1′', 'rb-nf')}
      ${commit(340, 112, 'c-feat', 'F2′', 'rb-nf')}
      ${tag('rb-tmain', 'main', 'tag-main')}
      ${tag('rb-tfeat', 'feature/login', 'tag-feat')}
      ${captions('Your branch started at B, but main has since gained C and D',
                 'git rebase lifts your commits off their old base…',
                 '…and replays them one by one on top of the latest main',
                 'F1′ and F2′ are new commits with new hashes, and history is a straight line')}`;

    const tm = q(svg, '.rb-tmain');
    const tf = q(svg, '.rb-tfeat');
    const old = [q(svg, '.rb-oldpath'), ...qa(svg, '.rb-of')];
    const nf = qa(svg, '.rb-nf');
    gsap.set(tm, { x: 350, y: 236 });
    gsap.set(tf, { x: 340, y: 80 });
    gsap.set(nf, { opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    draw(tl, q(svg, '.rb-main'), 0, 0.9);
    pop(tl, qa(svg, '.rb-m'), 0.1, 0.18);
    draw(tl, q(svg, '.rb-oldpath'), 0.5, 0.7);
    pop(tl, qa(svg, '.rb-of'), 0.9, 0.2);
    fadeIn(tl, [tm, tf], 1.2, { stagger: 0.1 });
    say(tl, svg, 0, 1.2);

    typeCmd(tl, svg, 'git rebase main', '+=0.8');
    tl.set(nf, { opacity: 1 });
    tl.to(old, { opacity: 0.22, duration: 0.5 }, '<');
    tl.to(nf, { y: -22, duration: 0.45, ease: 'power2.out', stagger: 0.15 }, '<');
    tl.to(tf, { y: 56, duration: 0.45, ease: 'power2.out' }, '<');
    say(tl, svg, 1, '<');

    tl.to(nf, { x: dx, duration: 1, ease: 'power2.inOut', stagger: 0.15 }, '+=0.6');
    tl.to(tf, { x: 340 + dx, duration: 1, ease: 'power2.inOut' }, '<');
    say(tl, svg, 2, '<');
    tl.to(nf, { y: 0, duration: 0.45, ease: 'power2.in', stagger: 0.15 });
    tl.to(tf, { y: 80, duration: 0.45, ease: 'power2.in' }, '<');
    draw(tl, q(svg, '.rb-newpath'), '<', 0.6);
    tl.to(old, { opacity: 0, duration: 0.6 }, '+=0.6');
    say(tl, svg, 3, '<');
    return tl;
  };

  // ---------- Merge conflict ----------
  scenes.conflict = (svg) => {
    const lines = [
      ['<<<<<<< HEAD', 'mk'],
      ['const title = "Welcome";', 'ours'],
      ['=======', 'mk'],
      ['const title = "Hello there";', 'theirs'],
      ['>>>>>>> feature/login', 'mk'],
    ];

    svg.innerHTML = `${terminal()}
      <g class="x-a">
        <rect class="v-panel v-edge-main" x="20" y="58" width="236" height="76" rx="10"/>
        <text class="v-small v-strong" x="36" y="82">main · line 3</text>
        <text class="v-code" x="36" y="112">const title = "Welcome";</text>
      </g>
      <g class="x-b">
        <rect class="v-panel v-edge-feat" x="20" y="154" width="236" height="76" rx="10"/>
        <text class="v-small v-strong" x="36" y="178">feature/login · line 3</text>
        <text class="v-code" x="36" y="208">const title = "Hello there";</text>
      </g>
      <g class="x-wires">
        <path class="v-link" d="M256 96 C 270 96 266 144 282 144"/>
        <path class="v-link" d="M256 192 C 270 192 266 144 282 144"/>
      </g>
      <g class="x-panel">
        <rect class="v-panel" x="284" y="58" width="336" height="172" rx="10"/>
        <path class="v-sep" d="M284 90 H620"/>
        <text class="v-mono v-strong" x="300" y="79">index.html</text>
      </g>
      <g class="x-btn">
        <rect class="v-btn-ghost" x="472" y="64" width="138" height="20" rx="6"/>
        <text class="v-small v-strong" x="541" y="78" text-anchor="middle">Accept incoming</text>
      </g>
      <g class="x-ok">
        <rect class="v-ok" x="472" y="64" width="138" height="20" rx="6"/>
        <text class="v-ok-text" x="541" y="78" text-anchor="middle">✓ Resolved</text>
      </g>
      ${lines.map(([t, k], i) => {
        const y = 116 + i * 24;
        const row = k === 'mk' ? '' : `<rect class="row-${k}" x="290" y="${y - 16}" width="324" height="22" rx="4"/>`;
        return `<g class="x-line x-${k}">${row}<text class="v-code ${k === 'mk' ? 'v-marker' : ''}" x="300" y="${y}">${esc(t)}</text></g>`;
      }).join('')}
      ${cursor()}
      ${captions('Both branches changed line 3 of index.html',
                 'Git can\'t pick a winner, so it writes both versions between conflict markers',
                 'You choose (here: keep the incoming line), then git add and commit')}`;

    const cur = q(svg, '.x-cursor');
    const btn = q(svg, '.x-btn');
    gsap.set(cur, { x: 610, y: 250, opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, q(svg, '.x-a'), 0, { x: '-=12', y: '+=0' });
    fadeIn(tl, q(svg, '.x-b'), 0.15, { x: '-=12', y: '+=0' });
    say(tl, svg, 0, 0.3);
    typeCmd(tl, svg, 'git merge feature/login', '+=0.6');
    fadeIn(tl, q(svg, '.x-wires'), '>', { y: '+=0' });
    fadeIn(tl, q(svg, '.x-panel'), '>-0.1');
    fadeIn(tl, qa(svg, '.x-line'), '>-0.1', { stagger: 0.12, x: '-=8', y: '+=0' });
    say(tl, svg, 1, '<');

    fadeIn(tl, btn, '+=1.2', { y: '+=0' });
    tl.to(cur, { opacity: 1, duration: 0.2 }, '<');
    tl.to(cur, { x: 538, y: 72, duration: 0.8, ease: 'power2.inOut' });
    tl.to(btn, { scale: 0.93, transformOrigin: '50% 50%', duration: 0.1, yoyo: true, repeat: 1 });
    tl.to([...qa(svg, '.x-mk'), q(svg, '.x-ours')], { opacity: 0, duration: 0.4 });
    tl.to(q(svg, '.x-theirs'), { y: -72, duration: 0.6, ease: 'power2.inOut' });
    tl.to([btn, cur], { opacity: 0, duration: 0.25 }, '<');
    fadeIn(tl, q(svg, '.x-ok'), '<', { y: '+=0' });
    say(tl, svg, 2, '<');
    typeCmd(tl, svg, 'git add index.html && git commit', '+=0.3');
    return tl;
  };

  // ---------- Pull request ----------
  scenes.pullRequest = (svg) => {
    const checks = ['tests', 'lint', 'build'];
    svg.innerHTML = `
      <rect class="v-panel" x="30" y="8" width="580" height="242" rx="14"/>
      <g class="pr-head">
        <text class="v-h" x="54" y="42">Add login form <tspan class="v-muted-t">#57</tspan></text>
        <text class="v-mono" x="144" y="72">feature/login → main</text>
        <path class="v-sep" d="M30 92 H610"/>
      </g>
      <g class="pr-open">
        <rect class="chip-open" x="54" y="57" width="66" height="22" rx="11"/>
        <text class="chip-t" x="87" y="72" text-anchor="middle">Open</text>
      </g>
      <g class="pr-merged">
        <rect class="chip-merged" x="54" y="57" width="76" height="22" rx="11"/>
        <text class="chip-t" x="92" y="72" text-anchor="middle">Merged</text>
      </g>
      <g class="pr-item">
        <circle class="ic-neutral" cx="66" cy="118" r="9"/>
        <text class="v-body" x="86" y="123">Review requested from Sam</text>
      </g>
      <g class="pr-item">
        <circle class="ic-neutral" cx="66" cy="150" r="9"/>
        <text class="v-body" x="86" y="155">Checks</text>
        ${checks.map((n, i) => {
          const x = 160 + i * 86;
          return `
            <g class="pr-check">
              <circle class="ic-pending" cx="${x}" cy="150" r="7"/>
              <g class="pr-pass">
                <circle class="ic-pass" cx="${x}" cy="150" r="7"/>
                <path class="ic-tick" d="M${x - 3.5} 150 l2.5 2.5 l4.5 -5"/>
              </g>
              <text class="v-small" x="${x + 14}" y="155">${n}</text>
            </g>`;
        }).join('')}
      </g>
      <g class="pr-item">
        <circle class="ic-pass" cx="66" cy="182" r="9"/>
        <path class="ic-tick" d="M61.5 182 l3 3 l6 -6"/>
        <text class="v-body" x="86" y="187">Sam approved these changes</text>
      </g>
      <text class="v-small pr-foot" x="54" y="222">3 commits · <tspan class="t-add">+42</tspan> <tspan class="t-del">−7</tspan></text>
      <g class="pr-btn">
        <rect class="btn-merge" x="436" y="202" width="156" height="32" rx="8"/>
        <text class="btn-t" x="514" y="223" text-anchor="middle">Merge pull request</text>
      </g>
      <g class="pr-done">
        <rect class="btn-merged" x="436" y="202" width="156" height="32" rx="8"/>
        <text class="btn-t" x="514" y="223" text-anchor="middle">✓ Merged into main</text>
      </g>
      ${cursor()}
      ${captions('You push a branch and open a pull request: "please merge this"',
                 'Teammates review the diff while automated checks run',
                 'Approved and green: merge it into main')}`;

    const cur = q(svg, '.x-cursor');
    const btn = q(svg, '.pr-btn');
    const items = qa(svg, '.pr-item');
    gsap.set(cur, { x: 620, y: 270, opacity: 0 });
    gsap.set(q(svg, '.pr-merged'), { opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, [q(svg, '.pr-head'), q(svg, '.pr-open')], 0, { stagger: 0.1 });
    say(tl, svg, 0, 0.2);
    fadeIn(tl, items[0], '+=0.8', { x: '-=10', y: '+=0' });
    say(tl, svg, 1, '<');
    fadeIn(tl, items[1], '+=0.3', { x: '-=10', y: '+=0' });
    tl.to(qa(svg, '.ic-pending'), { opacity: 0.3, duration: 0.3, yoyo: true, repeat: 3, stagger: 0.1 });
    qa(svg, '.pr-pass').forEach((p, i) => pop(tl, p, i === 0 ? '>' : '>-0.2'));
    fadeIn(tl, items[2], '+=0.3', { x: '-=10', y: '+=0' });
    fadeIn(tl, [q(svg, '.pr-foot'), btn], '<', { stagger: 0.1 });
    say(tl, svg, 2, '<');

    tl.to(cur, { opacity: 1, duration: 0.2 }, '+=0.4');
    tl.to(cur, { x: 520, y: 222, duration: 0.8, ease: 'power2.inOut' });
    tl.to(btn, { scale: 0.95, transformOrigin: '50% 50%', duration: 0.1, yoyo: true, repeat: 1 });
    tl.to([btn, cur, q(svg, '.pr-open')], { opacity: 0, duration: 0.25 });
    fadeIn(tl, q(svg, '.pr-done'), '<', { y: '+=0' });
    tl.to(q(svg, '.pr-merged'), { opacity: 1, duration: 0.3 }, '<');
    return tl;
  };

  // ---------- Issue ----------
  scenes.issue = (svg) => {
    const cols = [['To do', 16], ['In progress', 224], ['Done', 432]];
    svg.innerHTML = `
      ${cols.map(([t, x]) => `
        <g class="i-col">
          <rect class="v-zone" x="${x}" y="10" width="192" height="240" rx="12"/>
          <text class="v-zone-title" x="${x + 16}" y="36">${t}</text>
        </g>`).join('')}
      <g class="i-card">
        <rect class="v-card" width="170" height="132" rx="10"/>
        <g class="i-open">
          <circle class="ic-open" cx="16" cy="20" r="5"/>
          <text class="v-small" x="27" y="24">#42 · Open</text>
        </g>
        <g class="i-closed">
          <circle class="ic-closed" cx="16" cy="20" r="5"/>
          <text class="v-small" x="27" y="24">#42 · Closed</text>
        </g>
        <text class="i-title" x="12" y="50">Login button overlaps</text>
        <text class="i-title" x="12" y="67">on mobile</text>
        <g class="i-label">
          <rect class="lb-bug" x="12" y="78" width="38" height="20" rx="10"/>
          <text class="lb-t" x="31" y="92" text-anchor="middle">bug</text>
        </g>
        <g class="i-label">
          <rect class="lb-ui" x="56" y="78" width="58" height="20" rx="10"/>
          <text class="lb-t" x="85" y="92" text-anchor="middle">mobile</text>
        </g>
        <g class="i-avatar">
          <circle class="av" cx="150" cy="20" r="11"/>
          <text class="av-t" x="150" y="24" text-anchor="middle">S</text>
        </g>
        <g class="i-pr">
          <path class="v-sep" d="M0 108 H170"/>
          <text class="v-mono" x="12" y="124">PR #57 · Fixes #42</text>
        </g>
      </g>
      ${captions('A bug report lands in the To do column as issue #42',
                 'Labels and an assignee make it clear what it is and who owns it',
                 'Work starts, and PR #57 links to it with "Fixes #42"',
                 'The PR merges, so the issue closes automatically')}`;

    const card = q(svg, '.i-card');
    gsap.set(card, { x: 27, y: 56, transformOrigin: '50% 50%' });
    gsap.set(q(svg, '.i-closed'), { opacity: 0 });

    const slide = (x) => {
      tl.to(card, { x, duration: 0.9, ease: 'power2.inOut' }, '+=0.8');
      tl.to(card, { rotation: -3, duration: 0.3, ease: 'power1.out' }, '<');
      tl.to(card, { rotation: 0, duration: 0.3, ease: 'power1.in' }, '>+0.3');
    };

    const tl = gsap.timeline({ paused: true });
    fadeIn(tl, qa(svg, '.i-col'), 0, { stagger: 0.1 });
    fadeIn(tl, card, 0.3, { y: '-=24' });
    say(tl, svg, 0, 0.4);
    pop(tl, qa(svg, '.i-label'), '+=0.8', 0.2);
    pop(tl, q(svg, '.i-avatar'), '>');
    say(tl, svg, 1, '<');
    slide(235);
    fadeIn(tl, q(svg, '.i-pr'), '>');
    say(tl, svg, 2, '<');
    slide(443);
    tl.to(q(svg, '.i-open'), { opacity: 0, duration: 0.3 });
    tl.to(q(svg, '.i-closed'), { opacity: 1, duration: 0.3 }, '<');
    say(tl, svg, 3, '<');
    return tl;
  };

  window.GIT_SCENES = scenes;
})();
