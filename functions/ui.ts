export const page = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Profiles · built on Neon</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #050606;
    --panel: #0d0f10;
    --panel-2: #121516;
    --line: #1e2325;
    --line-2: #2a3033;
    --text: #f1f5f4;
    --muted: #7d8a8f;
    --green: #34d59a;
    --green-dim: rgba(52, 213, 154, 0.14);
    --amber: #f5b84b;
    --mono: 'JetBrains Mono', ui-monospace, monospace;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: var(--bg); color: var(--text); font-family: Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  body { min-height: 100vh; overflow-x: hidden; }

  .bg { position: fixed; inset: 0; pointer-events: none; z-index: 0; }
  .bg .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px);
    background-size: 56px 56px;
    mask-image: radial-gradient(ellipse 80% 60% at 50% 0%, #000 30%, transparent 75%);
  }
  .bg .glow {
    position: absolute; left: 50%; top: -320px; width: 1100px; height: 620px; transform: translateX(-50%);
    background: radial-gradient(closest-side, rgba(52, 213, 154, 0.28), rgba(52, 213, 154, 0.06) 55%, transparent 75%);
    filter: blur(20px);
  }
  .bg .beam {
    position: absolute; left: 50%; top: 0; width: 1px; height: 340px; transform: translateX(-50%);
    background: linear-gradient(to bottom, rgba(52, 213, 154, 0.9), transparent);
    box-shadow: 0 0 24px 2px rgba(52, 213, 154, 0.5);
  }

  .wrap { position: relative; z-index: 1; max-width: 1120px; margin: 0 auto; padding: 28px 28px 72px; }
  nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 72px; }
  .mark { display: flex; align-items: center; gap: 10px; font-weight: 600; letter-spacing: -0.01em; }
  .mark svg { display: block; }
  .built { font: 500 12px var(--mono); color: var(--muted); border: 1px solid var(--line-2); padding: 7px 12px; border-radius: 999px; background: rgba(13, 15, 16, 0.7); backdrop-filter: blur(6px); }
  .built b { color: var(--green); font-weight: 600; }

  .hero { text-align: center; margin-bottom: 44px; }
  .eyebrow { display: inline-flex; align-items: center; gap: 8px; font: 500 12px var(--mono); text-transform: uppercase; letter-spacing: 0.14em; color: var(--green); }
  .eyebrow::before { content: ""; width: 6px; height: 6px; background: var(--green); box-shadow: 0 0 10px var(--green); }
  h1 { margin: 16px 0 12px; font-size: 60px; line-height: 1; font-weight: 700; letter-spacing: -0.045em;
       background: linear-gradient(180deg, #fff 30%, #9fb3ad); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .hero p { margin: 0 auto; max-width: 520px; color: var(--muted); font-size: 16px; line-height: 1.55; }

  .pipeline {
    display: grid; grid-template-columns: 1fr auto 1fr auto 1fr; align-items: center; gap: 0;
    margin: 0 auto 40px; max-width: 880px; padding: 18px 22px;
    border: 1px solid var(--line); border-radius: 14px; background: linear-gradient(180deg, rgba(18,21,22,0.9), rgba(13,15,16,0.9));
  }
  .node { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .node .icon { flex: none; width: 36px; height: 36px; border-radius: 9px; display: grid; place-items: center; border: 1px solid var(--line-2); background: var(--panel); color: var(--muted); transition: all .3s; }
  .node .label { font-size: 13px; font-weight: 600; }
  .node .sub { font: 400 11.5px var(--mono); color: var(--muted); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .node.on .icon { color: var(--green); border-color: rgba(52, 213, 154, 0.45); background: var(--green-dim); box-shadow: 0 0 18px rgba(52, 213, 154, 0.18); }
  .node.wait .icon { color: var(--amber); border-color: rgba(245, 184, 75, 0.45); background: rgba(245, 184, 75, 0.1); }
  .edge { position: relative; width: 72px; height: 2px; margin: 0 14px; background: var(--line-2); overflow: hidden; border-radius: 2px; }
  .edge.on { background: rgba(52, 213, 154, 0.5); }
  .edge.flow::after {
    content: ""; position: absolute; top: 0; left: -30%; width: 30%; height: 100%;
    background: linear-gradient(90deg, transparent, var(--green), transparent);
    animation: flow 1.1s linear infinite;
  }
  .edge.flow.wait::after { background: linear-gradient(90deg, transparent, var(--amber), transparent); }
  @keyframes flow { to { left: 100%; } }

  .grid-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  @media (max-width: 920px) { .grid-cards { grid-template-columns: repeat(2, 1fr); } .pipeline { grid-template-columns: 1fr; gap: 10px; } .edge { display: none; } }
  @media (max-width: 620px) { .grid-cards { grid-template-columns: 1fr; } h1 { font-size: 44px; } }

  .card {
    position: relative; display: flex; gap: 16px; align-items: center; padding: 18px;
    border-radius: 14px; background: var(--panel); border: 1px solid var(--line);
    transition: border-color .2s, transform .2s, box-shadow .2s;
  }
  .card::before {
    content: ""; position: absolute; inset: -1px; border-radius: 14px; padding: 1px; pointer-events: none; opacity: 0; transition: opacity .2s;
    background: linear-gradient(140deg, rgba(52, 213, 154, 0.7), transparent 45%);
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  }
  .card:hover { transform: translateY(-2px); box-shadow: 0 18px 40px -24px rgba(52, 213, 154, 0.35); }
  .card:hover::before, .card.drag::before { opacity: 1; }
  .card.drag { box-shadow: 0 0 0 4px rgba(52, 213, 154, 0.12); }

  .avatar { position: relative; flex: none; width: 76px; height: 76px; border-radius: 18px; overflow: hidden; display: grid; place-items: center;
            font-size: 24px; font-weight: 700; color: #050606; cursor: pointer; }
  .avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .avatar .hover { position: absolute; inset: 0; display: grid; place-items: center; opacity: 0; background: rgba(5, 6, 6, 0.66); color: var(--text); font: 600 11px var(--mono); text-transform: uppercase; letter-spacing: 0.1em; transition: opacity .15s; }
  .avatar:hover .hover { opacity: 1; }
  .avatar.busy::after { content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 30%, rgba(255,255,255,.35) 50%, transparent 70%); background-size: 200% 100%; animation: shimmer 1.4s linear infinite; }
  .avatar.ready { box-shadow: 0 0 0 2px var(--bg), 0 0 0 3px var(--green); }
  @keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }

  .meta { min-width: 0; flex: 1; }
  .name { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
  .role { color: var(--muted); font-size: 13.5px; margin-top: 3px; }
  .row { display: flex; align-items: center; gap: 8px; margin-top: 11px; }
  .status { display: inline-flex; align-items: center; gap: 7px; font: 500 11.5px var(--mono); padding: 4px 9px; border-radius: 999px; border: 1px solid var(--line-2); color: var(--muted); }
  .status i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
  .status.processing { color: var(--amber); border-color: rgba(245, 184, 75, .3); background: rgba(245, 184, 75, .06); }
  .status.processing i { animation: pulse 1s ease-in-out infinite; }
  .status.ready { color: var(--green); border-color: rgba(52, 213, 154, .3); background: rgba(52, 213, 154, .06); }
  @keyframes pulse { 50% { opacity: .25; } }
  .elapsed { color: var(--muted); font: 400 11px var(--mono); }
  input[type=file] { display: none; }

  .cli { margin-top: 40px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
         padding: 14px 18px; border: 1px dashed var(--line-2); border-radius: 12px; color: var(--muted); font-size: 13px; }
  .cli code { font: 500 13px var(--mono); color: var(--text); }
  .cli code span { color: var(--green); }

  .toast { position: fixed; left: 50%; bottom: 28px; transform: translate(-50%, 20px); opacity: 0; z-index: 5;
           background: var(--panel-2); border: 1px solid var(--line-2); color: var(--text); padding: 12px 16px; border-radius: 12px; font-size: 14px; transition: all .25s; pointer-events: none; }
  .toast.show { opacity: 1; transform: translate(-50%, 0); }
</style>
</head>
<body>
<div class="bg"><div class="grid"></div><div class="glow"></div><div class="beam"></div></div>
<div class="wrap">
  <nav>
    <div class="mark">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" stroke="#34d59a" stroke-width="2"/>
        <circle cx="12" cy="10" r="3.4" fill="#34d59a"/>
        <path d="M5.5 19c1.4-3 3.8-4.4 6.5-4.4s5.1 1.4 6.5 4.4" stroke="#34d59a" stroke-width="2" stroke-linecap="round"/>
      </svg>
      Profiles
    </div>
    <span class="built">built on <b>Neon</b></span>
  </nav>

  <section class="hero">
    <span class="eyebrow">Team directory</span>
    <h1>Who's who</h1>
    <p>Drop a photo on anyone's card. It lands in Object Storage, a Function resizes it, and Postgres saves the new avatar.</p>
  </section>

  <section class="pipeline" id="pipeline">
    <div class="node" data-step="storage">
      <span class="icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg></span>
      <div><div class="label">Object Storage</div><div class="sub">media/uploads/</div></div>
    </div>
    <span class="edge" data-edge="1"></span>
    <div class="node" data-step="function">
      <span class="icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" stroke-linejoin="round"/></svg></span>
      <div><div class="label">Function</div><div class="sub">onupload · resize 256px</div></div>
    </div>
    <span class="edge" data-edge="2"></span>
    <div class="node" data-step="postgres">
      <span class="icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M10 10v10"/></svg></span>
      <div><div class="label">Lakebase Postgres</div><div class="sub">profiles.avatar_key</div></div>
    </div>
  </section>

  <main class="grid-cards" id="grid"></main>

  <div class="cli">
    <span>Something stuck? Every service on this branch logs to one stream.</span>
    <code><span>$</span> neon logs query --since 15m</code>
  </div>
</div>
<div class="toast" id="toast"></div>
<script>
  const palette = ['#34d59a', '#7cc4ff', '#f5b84b', '#ff8fa3', '#b69cff', '#5eead4'];
  const grid = document.getElementById('grid');
  const toast = document.getElementById('toast');
  const pipeline = document.getElementById('pipeline');
  let profiles = [];
  let timer;

  function show(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(show.t);
    show.t = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  const initials = (name) => name.split(' ').map((p) => p[0]).slice(0, 2).join('');

  function ago(ts) {
    const s = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 1000));
    return s < 60 ? s + 's' : Math.floor(s / 60) + 'm ' + (s % 60) + 's';
  }

  function setPipeline() {
    const busy = profiles.some((p) => p.avatar_status === 'processing');
    const latest = [...profiles].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))[0];
    const done = !busy && latest && latest.avatar_status === 'ready';
    const node = (s) => pipeline.querySelector('[data-step="' + s + '"]');
    const edge = (n) => pipeline.querySelector('[data-edge="' + n + '"]');
    ['storage', 'function', 'postgres'].forEach((s) => node(s).className = 'node');
    [1, 2].forEach((n) => edge(n).className = 'edge');
    if (busy) {
      node('storage').classList.add('on');
      node('function').classList.add('on');
      node('postgres').classList.add('wait');
      edge(1).classList.add('on');
      edge(2).classList.add('flow', 'wait');
    } else if (done) {
      ['storage', 'function', 'postgres'].forEach((s) => node(s).classList.add('on'));
      [1, 2].forEach((n) => edge(n).classList.add('on'));
    }
  }

  function card(p, i) {
    const color = palette[i % palette.length];
    const busy = p.avatar_status === 'processing';
    const img = p.avatar_key ? '<img alt="" src="/media/' + p.avatar_key + '">' : initials(p.name);
    const label = { none: 'no photo', processing: 'processing', ready: 'up to date' }[p.avatar_status] || p.avatar_status;
    const cls = 'avatar' + (busy ? ' busy' : '') + (p.avatar_status === 'ready' ? ' ready' : '');
    return '<article class="card" data-id="' + p.id + '">' +
      '<label class="' + cls + '" style="background:' + color + '">' + img +
        '<span class="hover">Change</span>' +
        '<input type="file" accept="image/png,image/jpeg,image/webp,image/gif">' +
      '</label>' +
      '<div class="meta">' +
        '<div class="name">' + p.name + '</div>' +
        '<div class="role">' + p.role + '</div>' +
        '<div class="row"><span class="status ' + p.avatar_status + '"><i></i>' + label + '</span>' +
        (busy ? '<span class="elapsed">' + ago(p.updated_at) + '</span>' : '') + '</div>' +
      '</div>' +
    '</article>';
  }

  function render() {
    grid.innerHTML = profiles.map(card).join('');
    setPipeline();
    grid.querySelectorAll('.card').forEach((el) => {
      const id = el.dataset.id;
      el.querySelector('input').addEventListener('change', (e) => upload(id, e.target.files[0]));
      el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('drag'); });
      el.addEventListener('dragleave', () => el.classList.remove('drag'));
      el.addEventListener('drop', (e) => { e.preventDefault(); el.classList.remove('drag'); upload(id, e.dataTransfer.files[0]); });
    });
  }

  async function load() {
    const res = await fetch('/api/profiles');
    profiles = await res.json();
    render();
    clearTimeout(timer);
    if (profiles.some((p) => p.avatar_status === 'processing')) timer = setTimeout(load, 1500);
  }

  async function upload(id, file) {
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/profiles/' + id + '/avatar', { method: 'POST', body });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) return show(out.error || 'Upload failed');
    show('Uploaded. Processing your new avatar…');
    load();
  }

  load();
</script>
</body>
</html>`;
