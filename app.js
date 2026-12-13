{
const { FIN, ATLETAS, BY, ESPECIAIS, TRILHAS, PTS } = CM;
const CORES = ['#ff6b4a', '#2ec4b6', '#ffd23f', '#9b8cff', '#7bd389', '#ff8fc7', '#5ab0ff', '#f4f1e8'];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

// ---------- desenho das criaturas ----------
function sprite(id, size, ring) {
  const a = BY[id], i = a.i, h = (i * 47 + 10) % 360;
  const c = `hsl(${h} 72% 60%)`, d = `hsl(${h} 60% 36%)`, sh = i % 4, ac = (i >> 2) % 5;
  const body = [
    '<circle cx="20" cy="23" r="13"/>',
    '<ellipse cx="20" cy="22" rx="11" ry="15"/>',
    '<rect x="5" y="12" width="30" height="23" rx="11"/>',
    '<path d="M20 6 C31 16 34 22 33 26 A13 11 0 0 1 7 26 C6 22 9 16 20 6Z"/>'][sh];
  const acc = ['',
    `<path d="M9 14 L11 4 L17 11Z M31 14 L29 4 L23 11Z" fill="${d}"/>`,
    `<path d="M20 9 V2" stroke="${d}" stroke-width="2"/><circle cx="20" cy="2.5" r="2.5" fill="#ffd23f"/>`,
    `<path d="M12 10 L14 3 L17 8 L20 2 L23 8 L26 3 L28 10Z" fill="#ffd23f"/>`,
    `<path d="M11 12 C6 9 6 4 9 3 C9 7 12 8 14 9Z M29 12 C34 9 34 4 31 3 C31 7 28 8 26 9Z" fill="#fff3dc"/>`][ac];
  const ringC = ring ? `<circle cx="20" cy="20" r="19" fill="none" stroke="${ring}" stroke-width="2.5"/>` : '';
  return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-label="${esc(a.nome)}" role="img"><title>${esc(a.nome)}</title>${ringC}<ellipse cx="20" cy="37" rx="11" ry="2.4" fill="#000" opacity=".3"/>${acc}<g fill="${c}">${body}</g><clipPath id="cp${i}-${size}">${body}</clipPath><g clip-path="url(#cp${i}-${size})"><ellipse cx="27" cy="33" rx="16" ry="11" fill="${d}" opacity=".55"/><ellipse cx="13" cy="15" rx="6" ry="4" fill="#fff" opacity=".35"/></g><circle cx="15" cy="21" r="4" fill="#fff"/><circle cx="25" cy="21" r="4" fill="#fff"/><circle cx="${15 + (i % 3) - 1}" cy="22" r="2" fill="#2b1236"/><circle cx="${25 + (i % 3) - 1}" cy="22" r="2" fill="#2b1236"/><path d="M16 28 Q20 ${31 - (i % 2) * 3} 24 28" stroke="#2b1236" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
}
const ICON = {
  estrela: '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" fill="#ffb400" stroke="#7a4a00" stroke-width="1"/></svg>',
  pedra: '<svg viewBox="0 0 24 24"><path d="M3 18 C3 11 7 6 12 6 C18 6 21 11 21 18Z" fill="#8a7f8f"/><path d="M12 6 C18 6 21 11 21 18 H14Z" fill="#5e5464"/><ellipse cx="9" cy="10" rx="2.4" ry="1.4" fill="#c9c0cc"/></svg>',
  seta: n => `<svg viewBox="0 0 24 24"><path d="${n > 0 ? 'M3 9h11V4l8 8-8 8v-5H3z' : 'M21 9H10V4l-8 8 8 8v-5h11z'}" fill="${n > 0 ? '#2ec4b6' : '#ff6b4a'}" stroke="#2b1236" stroke-width="1"/><text x="12" y="15" font-size="8" text-anchor="middle" font-weight="800" fill="#2b1236">${n > 0 ? '+' + n : n}</text></svg>`
};
Object.assign(ICON, {
  lama: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="15" rx="10" ry="5" fill="#7a5230"/><ellipse cx="9" cy="14" rx="3" ry="1.3" fill="#a9784a"/><circle cx="16" cy="11" r="1.6" fill="#7a5230"/></svg>',
  portal: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="7" ry="10" fill="#9b8cff" stroke="#2b1236" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="4" ry="6.5" fill="#2b1236"/><ellipse cx="12" cy="12" rx="2" ry="3.5" fill="#d8d0ff"/></svg>',
  saida: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="7" ry="10" fill="none" stroke="#9b8cff" stroke-width="2.5" stroke-dasharray="3 2"/></svg>',
  bau: '<svg viewBox="0 0 24 24"><rect x="3" y="10" width="18" height="10" rx="2" fill="#b5651d" stroke="#2b1236"/><path d="M3 10 Q12 2 21 10Z" fill="#d98a3a" stroke="#2b1236"/><rect x="10" y="9" width="4" height="5" rx="1" fill="#ffd23f" stroke="#2b1236"/></svg>',
  ouro: '<svg viewBox="0 0 24 24"><path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#ffd23f" stroke="#7a4a00"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4" fill="none" stroke="#7a4a00" stroke-width="1.5"/><rect x="10.5" y="13" width="3" height="4" fill="#d9a400"/><rect x="7" y="17" width="10" height="3" rx="1" fill="#7a4a00"/></svg>',
  prata: '<svg viewBox="0 0 24 24"><path d="M8 2l4 7 4-7" fill="none" stroke="#2ec4b6" stroke-width="3"/><circle cx="12" cy="15" r="6" fill="#d7dde3" stroke="#6b7681" stroke-width="1.5"/><text x="12" y="18" font-size="7" text-anchor="middle" font-weight="800" fill="#4a5560">2</text></svg>',
  poder: '<svg viewBox="0 0 24 24"><path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z" fill="#ff8fc7" stroke="#2b1236" stroke-width="1"/></svg>',
  coruja: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="14" rx="8" ry="8" fill="#b08968"/><circle cx="9" cy="12" r="3" fill="#fff"/><circle cx="15" cy="12" r="3" fill="#fff"/><circle cx="9" cy="12" r="1.3" fill="#2b1236"/><circle cx="15" cy="12" r="1.3" fill="#2b1236"/><path d="M11 15l1 2 1-2z" fill="#ffb400"/></svg>',
  queda: '<svg viewBox="0 0 24 24"><path d="M4 18h16" stroke="#2b1236" stroke-width="2"/><circle cx="8" cy="15" r="3" fill="#ff6b4a"/><path d="M11 15h8" stroke="#ff6b4a" stroke-width="4" stroke-linecap="round"/><path d="M14 6l2 3M18 5l-1 3M10 7l2 2" stroke="#ffd23f" stroke-width="1.6"/></svg>'
});
const espIcon = e => e.k === 'seta' ? ICON.seta(e.n) : ICON[e.k];

function card(id, extra = '', tag = 'div', attrs = '') {
  const a = BY[id];
  return `<${tag} class="card ${extra}" ${attrs}><div class="art">${sprite(id, 72)}</div><b>${esc(a.nome)}</b><i>${esc(a.lema)}</i><span>${esc(a.poder)}</span></${tag}>`;
}

// ---------- tabuleiro ----------
function boardHTML(G, trilha) {
  const cols = window.innerWidth < 560 ? 4 : 8, rows = Math.ceil((FIN + 1) / cols);
  let cells = '';
  for (let p = 0; p <= FIN; p++) {
    const r = Math.floor(p / cols), c0 = p % cols, c = r % 2 ? cols - 1 - c0 : c0;
    const esp = (ESPECIAIS[trilha] || {})[p];
    const toks = G ? G.rs.map((x, i) => ({ x, i })).filter(o => o.x.pos === p && (!o.x.done || p === FIN)).map(o =>
      `<span class="tok ${o.x.fallen ? 'fallen' : ''}" title="${esc(BY[o.x.id].nome)} de ${esc(G.ps[o.x.o].nome)}${o.x.fallen ? ' (caído)' : ''}">${sprite(o.x.id, 32, CORES[o.x.o])}</span>`).join('') : '';
    cells += `<div class="cell ${p === 0 ? 'start' : ''} ${p === FIN ? 'fin' : ''}" style="grid-row:${r + 1};grid-column:${c + 1}"><span class="num">${p === 0 ? 'Início' : p === FIN ? 'Chegada' : p}</span>${esp ? `<span class="esp">${espIcon(esp)}</span>` : ''}<div class="toks">${toks}</div></div>`;
  }
  return `<div class="board ${trilha}" style="grid-template-columns:repeat(${cols},minmax(0,1fr));grid-template-rows:repeat(${rows},auto)">${cells}</div>`;
}

// ---------- estado da interface ----------
let mode = null;      // 'local' | 'online'
let G = null;
let net = null;       // {code, cid, host, seats, me}
let view = 'jogo';
let localPickReveal = false;
let names = ls.get('cm-nomes') || ['Pops', 'Ana', 'Bia', 'Caio'];

function show(id) {
  ['v-inicio', 'v-lobby', 'v-jogo', 'v-regras', 'v-atletas'].forEach(v => $(v).classList.toggle('hidden', v !== id));
}
function route() {
  ['jogo', 'regras', 'atletas'].forEach(t => $('t-' + t).setAttribute('aria-current', t === view));
  if (view === 'regras') return show('v-regras');
  if (view === 'atletas') return show('v-atletas');
  if (G) { show('v-jogo'); render(); }
  else if (net) { show('v-lobby'); renderLobby(); }
  else { show('v-inicio'); renderInicio(); }
}
['jogo', 'regras', 'atletas'].forEach(t => $('t-' + t).onclick = () => { view = t; route(); window.scrollTo(0, 0); });

// ---------- início ----------
function renderInicio() {
  $('names').innerHTML = names.map((n, i) => `<div class="row" style="flex-wrap:nowrap;gap:4px"><span class="dot" style="width:14px;height:14px;border-radius:50%;flex:none;background:${CORES[i]}"></span><input id="nm${i}" value="${esc(n)}" maxlength="16" aria-label="Jogador ${i + 1}">${names.length > 2 ? `<button class="alt" data-rm="${i}" aria-label="Remover" style="padding:4px 10px">×</button>` : ''}</div>`).join('');
  $('addp').disabled = names.length >= 8;
  $('resume').classList.toggle('hidden', !ls.get('cm-local'));
  const hs = ls.get('cm-host'); $('resumehost').classList.toggle('hidden', !(P2P && hs)); if (hs) $('resumehost').textContent = 'Reabrir minha sala ' + hs.code;
  $('heroboard').innerHTML = heroBoard();
}
function heroBoard() {
  const demo = { ps: CORES.map((c, i) => ({ nome: 'J' + (i + 1) })), rs: ['cometinha', 'polvo', 'bruxa', 'mamute', 'fada', 'pinguim', 'trovao', 'capivara'].map((id, i) => ({ id, o: i, pos: [2, 9, 9, 14, 6, 17, 20, 23][i], fallen: i === 2, done: false })) };
  return boardHTML(demo, 'doida') + '<p class="note" style="margin-top:6px">Exemplo de uma corrida na Trilha Doida.</p>';
}
function syncNames() { names = names.map((n, i) => ($('nm' + i) ? $('nm' + i).value.trim() : n) || 'Jogador ' + (i + 1)); ls.set('cm-nomes', names); }
$('names').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; syncNames(); names.splice(+b.dataset.rm, 1); renderInicio(); });
$('addp').onclick = () => { syncNames(); if (names.length < 8) names.push('Jogador ' + (names.length + 1)); renderInicio(); };
$('startLocal').onclick = () => { syncNames(); resetAnim(); A.last = 0; mode = 'local'; G = CM.novoJogo(names.slice()); saveLocal(); route(); };
$('resume').onclick = () => { const s = ls.get('cm-local'); if (s) { resetAnim(); mode = 'local'; G = s; route(); } };
$('quit').onclick = () => {
  if (mode === 'online') { leaveRoom(); }
  G = null; mode = null; route();
};
function saveLocal() { if (mode === 'local') ls.set('cm-local', G); }

// ---------- ação genérica ----------
function act(seat, a) {
  if (mode === 'local') { const err = CM.agir(G, seat, a); if (err) console.warn(err); saveLocal(); render(); return; }
  if (mode === 'online') sendAction(a);
}

// ---------- render do jogo ----------
function render() {
  if (!G || view !== 'jogo') return;
  const me = mode === 'online' ? net.me : null;
  const trilha = G.phase === 'race' || G.phase === 'raceEnd' ? G.trilha : TRILHAS[Math.min(G.race, 3)];
  $('bh').textContent = G.phase === 'draft' ? 'Recrutamento' : G.phase === 'over' ? 'Fim de jogo' : `Corrida ${G.race + 1} de 4`;
  $('bt').textContent = G.phase === 'draft' ? `Rodada ${G.draft.round + 1} de 2` : `Trilha ${trilha === 'calma' ? 'Calma' : 'Doida'} · ${PTS[Math.min(G.race, 3)][0]} e ${PTS[Math.min(G.race, 3)][1]} pontos`;
  // palco
  let st = '';
  if (G.phase === 'draft') {
    const s = G.draft.order[G.draft.k], can = mode === 'local' || s === me;
    st = `<p>${can ? `<b>${esc(G.ps[s].nome)}</b>, escolha um atleta.` : `Aguardando <b>${esc(G.ps[s].nome)}</b> escolher.`}</p><div class="cards">${G.draft.shown.map(id => card(id, '', can ? 'button' : 'div', can ? `data-draft="${id}"` : '')).join('')}</div>`;
  } else if (G.phase === 'pick') {
    st = pickStage(me);
  } else {
    const tem3d = (G.phase === 'race' || G.phase === 'raceEnd') && garantir3D();
    st = tem3d ? '' : (aviso3D && (G.phase === 'race' || G.phase === 'raceEnd') ? `<p class="err">${esc(aviso3D)}</p>` : '') + boardHTML(G, trilha);
    st += '<div class="legend">' + legendHTML() + '</div>';
    if (G.phase === 'race' || G.phase === 'raceEnd') st += `<h3 style="margin:16px 0 8px">Atletas nesta corrida</h3><div class="cards">${G.rs.map(x => card(x.id, x.done ? 'sel' : '', 'div', `style="border-top:6px solid ${CORES[x.o]}"`)).join('')}</div>`;
  }
  $('b3wrap').classList.toggle('hidden', !(b3 && (G.phase === 'race' || G.phase === 'raceEnd')));
  $('stage').innerHTML = st;
  feed();
  if (A.busy) paintAct(); else $('actbox').innerHTML = actBox(me);
  // placar
  const cur = G.phase === 'race' && G.t ? G.rs[G.t.r].o : null;
  $('score').innerHTML = G.ps.map((p, s) => {
    const r = G.rs.find(x => x.o === s);
    const sub = G.phase === 'race' || G.phase === 'raceEnd' ? (r ? `${esc(BY[r.id].nome)} · ${r.done ? 'chegou' : 'casa ' + r.pos}${r.fallen ? ' · caído' : ''}` : '') : `${p.hand.length} atletas · ${p.hand.length - p.used.length} sem correr`;
    return `<div class="pl ${cur === s ? 'turn' : ''}" data-s="${s}"><span class="dot" style="background:${CORES[s]};margin-top:6px"></span><div><b>${esc(p.nome)}${me === s ? ' (você)' : ''}</b><small>${sub}</small>${mesaHTML(p)}</div><span class="pts" title="${p.gold} de chegadas + ${p.bronze} extras">${p.gold + p.bronze}</span></div>`;
  }).join('');
  $('log').innerHTML = G.log.slice().reverse().slice(0, 40).map(l => `<p class="${esc(l.c)}">${esc(l.m)}</p>`).join('');
}
function legendHTML() {
  return `<span>${ICON.estrela} Estrela: +1 ponto</span><span>${ICON.seta(3)} Seta: avança</span><span>${ICON.seta(-4)} Seta: volta</span><span>${ICON.pedra} Pedra: cai</span><span>${ICON.lama} Lama: -1 na próxima ação</span><span>${ICON.portal} Portal: rola 1 dado (par +5, ímpar -7)</span><span>${ICON.bau} Baú: rola 1 dado (1-2 cai, 5-6 +1 ponto)</span>`;
}
const ITEM_NOME = { estrela: 'estrela', ouro: '1º lugar', prata: '2º lugar', bau: 'baú', poder: 'poder', coruja: 'previsão' };
function mesaHTML(p) {
  const it = p.itens || []; if (!it.length) return '';
  const grupos = {}; it.forEach(x => { grupos[x.k] = grupos[x.k] || { n: 0, pts: 0 }; grupos[x.k].n++; grupos[x.k].pts += x.pts; });
  return `<div class="mesa">${Object.entries(grupos).map(([k, g]) => `<span title="${g.n}× ${ITEM_NOME[k] || k}: ${g.pts} pontos">${ICON[k] || ICON.poder}${g.n > 1 ? '×' + g.n : ''}</span>`).join('')}</div>`;
}

// ---------- animação ----------
const A = { q: [], busy: false, last: null };
let b3 = null, b3tentou = false, aviso3D = '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
function resetAnim() { A.q = []; A.last = null; }
function garantir3D() {
  if (b3 || b3tentou || !window.Board3D || !window.THREE) return b3;
  b3tentou = true;
  try { b3 = Board3D.criar($('b3wrap'), CM); } catch (e) { console.warn(e); b3 = null; }
  if (!b3) aviso3D = 'O 3D não abriu neste navegador (WebGL desligado ou indisponível). Tente pelo Chrome atualizado.';
  if (b3) $('b3wrap').insertAdjacentHTML('beforeend', '<span class="hint">Arraste para girar o tabuleiro</span>');
  return b3;
}
function feed() {
  if (!G) return;
  if (A.last == null) { A.last = G.evn || 0; if (b3 && G.rs && G.rs.length) b3.sync(G); return; }
  const novos = (G.ev || []).filter(e => e.id > A.last);
  if (!novos.length) return;
  A.last = novos[novos.length - 1].id;
  A.q.push(...novos);
  pump();
}
async function pump() {
  if (A.busy) return;
  A.busy = true; paintAct();
  while (A.q.length) {
    const e = A.q.shift();
    try {
      if (e.k === 'note') { toast(e); await sleep(b3 ? 650 : 250); }
      else if (b3 && view === 'jogo' && G && G.rs && G.rs.length) await b3.tocar(e, G);
    } catch (x) { console.warn(x); }
  }
  A.busy = false;
  if (b3 && G && G.rs && G.rs.length) b3.sync(G);
  render();
}
function toast(e) {
  if (!G || !G.ps[e.seat]) return;
  const me = mode === 'online' ? net.me : null;
  const meu = me === e.seat;
  const el = document.createElement('div');
  el.className = 'toast' + (meu ? ' me' : '');
  el.style.setProperty('--c', CORES[e.seat]);
  el.innerHTML = `${ICON[e.ic] || (e.ic === 'seta' ? ICON.seta(1) : ICON.poder)}<span>${meu ? 'Você: ' : esc(G.ps[e.seat].nome) + ': '}${esc(e.txt)}</span>`;
  $('toasts').appendChild(el);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => el.remove(), meu ? 5000 : 3500);
  const row = document.querySelector(`#score .pl[data-s="${e.seat}"]`);
  if (row) { row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); }
}
function paintAct() { if (A.busy && G) $('actbox').innerHTML = '<div class="act busy"><h3>Rolando…</h3><p style="margin:0">Acompanhe a jogada no tabuleiro.</p></div>'; }

function pickStage(me) {
  const falta = G.ps.map((p, s) => s).filter(s => G.picks[s] == null);
  if (mode === 'local') {
    const s = falta[0];
    if (s == null) return '';
    if (!localPickReveal) return `<div class="panel"><h3>${esc(G.ps[s].nome)}, sua vez de escolher em segredo</h3><p class="note">Os outros não olham! ${G.n - falta.length} de ${G.n} já escolheram.</p><button id="reveal">Mostrar minha equipe</button></div>`;
    return `<p><b>${esc(G.ps[s].nome)}</b>, escolha quem corre a corrida ${G.race + 1}.</p>${handCards(s, true)}`;
  }
  if (me == null) return '<p>Você está assistindo.</p>';
  if (G.picks[me] != null) return `<div class="panel"><h3>Escolha feita: ${esc(BY[G.picks[me]].nome)}</h3><p class="note">Aguardando ${falta.map(s => esc(G.ps[s].nome)).join(', ')}.</p></div>`;
  return `<p>Escolha em segredo quem corre a corrida ${G.race + 1}.</p>${handCards(me, true)}`;
}
function handCards(s, pick) {
  const p = G.ps[s];
  return `<div class="cards">${p.hand.map(id => { const u = p.used.includes(id); return card(id, u ? 'used' : '', pick && !u ? 'button' : 'div', pick && !u ? `data-pick="${id}" data-seat="${s}"` : ''); }).join('')}</div>`;
}

function actBox(me) {
  if (G.phase === 'race') {
    const P = G.pending;
    if (P) {
      const can = mode === 'local' || P.seat === me;
      return `<div class="act"><h3>Decisão de ${esc(G.ps[P.seat].nome)}</h3><p style="margin:0 0 10px">${esc(P.text)}</p>${can ? `<div class="row">${P.opts.map((o, i) => `<button data-ans="${i}">${esc(o.label)}</button>`).join('')}</div>` : '<p class="note" style="color:#2b1236">Aguardando a decisão…</p>'}</div>`;
    }
    const r = G.rs[G.t.r], s = r.o, can = mode === 'local' || s === me;
    const dice = G.die && !b3 ? `<div class="dice">${G.die.map(v => `<div class="die">${v}</div>`).join('')}</div>` : '';
    const lbl = G.t.skip ? 'Continuar' : G.t.fixed != null ? `Mover ${G.t.fixed}` : 'Rolar o dado';
    return `<div class="act wait"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><h3>Vez de ${esc(G.ps[s].nome)}</h3><p class="note" style="margin:2px 0 10px">${esc(BY[r.id].nome)} · ${esc(BY[r.id].poder)}</p></div>${dice}</div>${can && G.waitRoll ? `<div class="row"><button id="go">${lbl}</button></div>` : ''}</div>`;
  }
  if (G.phase === 'raceEnd') {
    const [a, b] = G.places;
    const can = mode === 'local' || me != null;
    return `<div class="act"><h3>Fim da corrida ${G.race + 1}!</h3><p style="margin:0 0 10px">1º ${a != null ? esc(BY[G.rs[a].id].nome) + ' (' + esc(G.ps[G.rs[a].o].nome) + ')' : '-'}<br>2º ${b != null ? esc(BY[G.rs[b].id].nome) + ' (' + esc(G.ps[G.rs[b].o].nome) + ')' : '-'}</p>${can ? `<div class="row"><button id="next">${G.race >= 3 ? 'Ver resultado final' : 'Próxima corrida'}</button></div>` : ''}</div>`;
  }
  if (G.phase === 'over') {
    const tot = G.ps.map((p, s) => ({ p, s, t: p.gold + p.bronze })).sort((x, y) => y.t - x.t);
    const emp = tot.filter(x => x.t === tot[0].t);
    return `<div class="act"><h3>${emp.length > 1 ? 'Empate entre ' + emp.map(x => esc(x.p.nome)).join(' e ') + '!' : esc(tot[0].p.nome) + ' vence!'}</h3><p style="margin:0">${tot.map((x, k) => `${k + 1}º ${esc(x.p.nome)}: ${x.t} pontos`).join('<br>')}</p></div>`;
  }
  if (G.phase === 'draft') return `<div class="act wait"><h3>Recrutem suas equipes</h3><p class="note" style="margin:0">Cada jogador fica com 4 atletas. A ordem vai e volta: quem pegou por último pega de novo.</p></div>`;
  return `<div class="act wait"><h3>Escolha secreta</h3><p class="note" style="margin:0">Cada um escolhe 1 atleta que ainda não correu. Todos revelam juntos.</p></div>`;
}

document.addEventListener('click', e => {
  if (!G) return;
  const me = mode === 'online' ? net.me : null;
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.draft) { const s = G.draft.order[G.draft.k]; act(mode === 'local' ? s : me, { type: 'draft', id: t.dataset.draft }); }
  else if (t.dataset.pick) { localPickReveal = false; act(+t.dataset.seat, { type: 'pick', id: t.dataset.pick }); }
  else if (t.dataset.ans != null) G.pending && act(mode === 'local' ? G.pending.seat : me, { type: 'answer', i: +t.dataset.ans });
  else if (t.id === 'go') G.t && G.phase === 'race' && act(mode === 'local' ? G.rs[G.t.r].o : me, { type: 'go' });
  else if (t.id === 'next') act(mode === 'local' ? 0 : me, { type: 'next' });
  else if (t.id === 'reveal') { localPickReveal = true; render(); }
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (view === 'jogo') { if (G) render(); else if (!net) $('heroboard').innerHTML = heroBoard(); } }, 150); });

// ---------- online (sala) ----------
// Dois transportes: P2P (PeerJS/WebRTC, site no GitHub Pages) ou db (dentro do claude.ai).
const P2P = typeof window.Peer === 'function';
let db = null, unsub = [], hostQueue = Promise.resolve(), myActs = [], lastSeq = 0;
let peer = null, conns = [], conn = null, retry = 0;
const cid = ls.get('cm-cid') || (() => { const c = 'c' + Math.random().toString(36).slice(2, 10); ls.set('cm-cid', c); return c; })();
const dbReady = !P2P && window.claude && window.claude.use ? window.claude.use('db').then(d => { db = d; return d; }).catch(() => null) : Promise.resolve(null);
function msg(t, err) { $('onlinemsg').textContent = t; $('onlinemsg').className = err ? 'err' : 'note'; }
const ACESSO = P2P ? 'A conexão com a sala caiu. Tentando reconectar…' : 'Não consegui gravar na sala. Para jogar online, o dono desta página precisa compartilhá-la com você como Colaborador.';
const PID = c => 'corrida-magiluca-' + c;
const novoCodigo = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
if (P2P) $('onlinenote').textContent = 'Cada amigo entra pelo link da sala no próprio celular, sem conta. Quem cria a sala precisa manter a página aberta até o fim.';

async function needDb() {
  const d = await Promise.race([dbReady, new Promise(r => setTimeout(() => r(null), 12000))]);
  if (!d) { msg('O modo online não está disponível nesta visualização. Use "Jogar neste aparelho".', true); return null; }
  return d;
}
function myName() { const n = $('myname').value.trim(); if (!n) { msg('Digite seu nome primeiro.', true); $('myname').focus(); return null; } ls.set('cm-meunome', n); return n; }
$('myname').value = ls.get('cm-meunome') || '';
const hm = /^#sala-([A-Z]{4})$/.exec(location.hash); if (hm) { $('roomcode').value = hm[1]; msg('Digite seu nome e clique em Entrar.'); }
const roomDoc = c => db.doc('salas/' + c);

// estado recebido (clientes)
function onSala(s) {
  if (!net || !s) return;
  if (net.host && net.sala) return; // o anfitrião é a fonte da verdade
  net.sala = JSON.parse(JSON.stringify(s));
  net.seats = s.seats; net.me = s.seats.findIndex(x => x.cid === cid); if (net.me < 0) net.me = null;
  myActs = myActs.filter(a => a.seq > ((s.proc || {})[cid] || 0));
  G = s.G || null;
  if (net.me == null && !s.G && !net.joined) { net.joined = true; sendAction({ type: 'join', nome: net.nome }); }
  route();
}

// ----- P2P -----
function hostPeer(code) {
  return new Promise((res, rej) => {
    const p = new Peer(PID(code));
    p.on('open', () => res(p));
    p.on('error', e => rej(e));
  });
}
function setupHostPeer(p) {
  peer = p; conns = [];
  p.on('connection', c => {
    conns.push(c);
    c.on('open', () => { if (net && net.sala) c.send({ t: 'state', sala: net.sala }); });
    c.on('data', m => { if (m && m.t === 'act' && typeof m.cid === 'string') hostApply(m.cid, m.it); });
    c.on('close', () => { conns = conns.filter(x => x !== c); });
  });
  p.on('disconnected', () => { try { p.reconnect(); } catch (e) { } });
}
function joinPeer(code) {
  return new Promise((res, rej) => {
    const p = peer && !peer.destroyed ? peer : new Peer();
    peer = p;
    const go = () => {
      const c = p.connect(PID(code), { reliable: true });
      const t = setTimeout(() => rej(new Error('timeout')), 15000);
      c.on('open', () => { clearTimeout(t); res(c); });
      c.on('error', e => { clearTimeout(t); rej(e); });
    };
    p.on('error', e => rej(e));
    if (p.open) go(); else p.on('open', go);
  });
}
function wireClientConn(c, code) {
  conn = c; retry = 0;
  c.on('data', m => { if (m && m.t === 'state') onSala(m.sala); });
  c.on('close', () => { if (!net || net.code !== code) return; reconnect(code); });
}
function reconnect(code) {
  if (!net) return;
  if (retry++ > 20) { alertBox('Não consegui reconectar. Confira se o anfitrião está com a página aberta e entre de novo.'); return; }
  alertBox(ACESSO);
  setTimeout(() => joinPeer(code).then(c => { wireClientConn(c, code); myActs.length && conn.send({ t: 'act', cid, it: myActs[myActs.length - 1] }); }).catch(() => reconnect(code)), 2500);
}

$('mkroom').onclick = async () => {
  const n = myName(); if (!n) return; msg('Criando sala…');
  const sala = { host: cid, seats: [{ nome: n, cid }], G: null, proc: {}, at: Date.now() };
  if (P2P) {
    for (let k = 0; k < 4; k++) {
      const code = novoCodigo();
      try { setupHostPeer(await hostPeer(code)); startRoom(code, true, n, sala); return; }
      catch (e) { if (e && e.type !== 'unavailable-id') { msg('Não consegui criar a sala (' + (e.type || 'erro de rede') + '). Tente de novo.', true); return; } }
    }
    msg('Não consegui criar a sala. Tente de novo.', true); return;
  }
  if (!await needDb()) return;
  const code = novoCodigo();
  try { await roomDoc(code).set(sala); } catch (e) { msg(ACESSO, true); return; }
  startRoom(code, true, n, null);
};

$('joinroom').onclick = async () => {
  const n = myName(); if (!n) return;
  const code = $('roomcode').value.trim().toUpperCase(); if (code.length !== 4) { msg('O código tem 4 letras.', true); return; }
  msg('Procurando a sala…');
  if (P2P) {
    try { const c = await joinPeer(code); startRoom(code, false, n, null); wireClientConn(c, code); }
    catch (e) { msg('Sala não encontrada. Confira o código e se o anfitrião está com a página aberta.', true); }
    return;
  }
  if (!await needDb()) return;
  let snap; try { snap = await roomDoc(code).get(); } catch (e) { msg('Não consegui ler a sala.', true); return; }
  if (!snap.exists) { msg('Sala não encontrada. Confira o código.', true); return; }
  startRoom(code, snap.data().host === cid, n, null);
};

$('resumehost').onclick = async () => {
  const s = ls.get('cm-host'); if (!s) return;
  msg('Reabrindo a sala ' + s.code + '…');
  for (let k = 0; k < 6; k++) {
    try { setupHostPeer(await hostPeer(s.code)); startRoom(s.code, true, s.sala.seats[0].nome, s.sala); return; }
    catch (e) { await new Promise(r => setTimeout(r, 3000)); }
  }
  msg('Não consegui reabrir a sala. Crie uma nova.', true);
};

function startRoom(code, isHost, nome, sala) {
  resetAnim();
  net = { code, host: isHost, seats: [], me: null, sala: null, nome };
  mode = 'online'; msg('');
  if (P2P) {
    if (isHost) { net.sala = sala; net.seats = sala.seats; net.me = sala.seats.findIndex(x => x.cid === cid); G = sala.G; saveHost(); }
  } else {
    const t = setTimeout(() => { if (net && !net.sala) msg('A sala ainda não respondeu.', true); }, 10000);
    unsub.push(roomDoc(code).onSnapshot(snap => { clearTimeout(t); if (snap.exists) onSala(snap.data()); }, () => msg('A conexão com a sala caiu.', true)));
    if (isHost) unsub.push(roomDoc(code).collection('acoes').onSnapshot(qs => {
      qs.docs.forEach(d => { const v = d.data(); if (v && Array.isArray(v.list)) v.list.forEach(it => hostApply(d.id, it)); });
    }, () => { }));
  }
  view = 'jogo'; route();
}
function leaveRoom() {
  unsub.forEach(u => { try { u(); } catch (e) { } }); unsub = [];
  if (P2P) { try { peer && peer.destroy(); } catch (e) { } peer = null; conn = null; conns = []; if (net && net.host) ls.set('cm-host', null); }
  net = null; mode = null; G = null;
}
$('leave1').onclick = () => { leaveRoom(); route(); };

async function sendAction(a) {
  if (net.host) { hostApply(cid, { seq: Math.max(++lastSeq, Date.now()), a }); return; }
  lastSeq = Math.max(lastSeq + 1, Date.now());
  const it = { seq: lastSeq, a };
  myActs.push(it);
  if (P2P) { if (conn && conn.open) conn.send({ t: 'act', cid, it }); return; }
  try { await roomDoc(net.code).collection('acoes').doc(cid).set({ list: myActs.slice(-12) }); }
  catch (e) { alertBox(ACESSO); }
}
function alertBox(t) { const b = $('actbox'); if (b && G) b.insertAdjacentHTML('afterbegin', `<p class="err">${esc(t)}</p>`); else msg(t, true); }
function saveHost() { if (P2P && net && net.host) ls.set('cm-host', { code: net.code, sala: net.sala }); }

// o anfitrião aplica as ações de todos e distribui o estado
function hostApply(from, it) {
  const S = net && net.sala; if (!S || !it || typeof it.seq !== 'number') return;
  S.proc = S.proc || {};
  if (it.seq <= (S.proc[from] || 0)) return;
  S.proc[from] = it.seq;
  const a = it.a || {};
  if (a.type === 'join') {
    if (!S.G && S.seats.length < 8 && !S.seats.some(x => x.cid === from)) S.seats.push({ nome: String(a.nome || 'Jogador').slice(0, 16), cid: from });
  } else if (a.type === 'start') {
    if (from === S.host && !S.G && S.seats.length >= 2) S.G = CM.novoJogo(S.seats.map(x => x.nome));
  } else if (S.G) {
    const seat = S.seats.findIndex(x => x.cid === from);
    if (seat >= 0) CM.agir(S.G, seat, a);
  }
  net.seats = S.seats; net.me = S.seats.findIndex(x => x.cid === cid); if (net.me < 0) net.me = null;
  G = S.G; route();
  const snapshot = JSON.parse(JSON.stringify(S)); snapshot.at = Date.now();
  if (P2P) { saveHost(); conns.forEach(c => { if (c.open) c.send({ t: 'state', sala: snapshot }); }); return; }
  hostQueue = hostQueue.then(() => roomDoc(net.code).set(snapshot)).catch(() => alertBox(ACESSO));
}

function renderLobby() {
  $('lobbycode').textContent = net.code;
  const link = location.origin + location.pathname + '#sala-' + net.code;
  $('lobbylink').classList.toggle('hidden', !P2P);
  $('lobbyurl').textContent = link;
  $('lobbyseats').innerHTML = net.seats.map((s, i) => `<div class="pl"><span class="dot" style="background:${CORES[i]}"></span><div><b>${esc(s.nome)}${s.cid === cid ? ' (você)' : ''}${i === 0 ? ' · anfitrião' : ''}</b></div><span></span></div>`).join('') || '<p class="note">Conectando…</p>';
  $('lobbystart').classList.toggle('hidden', !net.host);
  $('lobbystart').disabled = net.seats.length < 2;
  $('lobbywait').textContent = net.host ? `${net.seats.length} de 8 jogadores. Mínimo 2.` : 'Aguardando o anfitrião começar. Mantenha esta página aberta.';
}
$('lobbystart').onclick = () => sendAction({ type: 'start' });
$('copylink').onclick = async () => { try { await navigator.clipboard.writeText($('lobbyurl').textContent); $('copylink').textContent = 'Copiado!'; } catch (e) { $('copylink').textContent = 'Copie o link acima'; } };

// ---------- galeria e legenda ----------
$('gallery').innerHTML = ATLETAS.map(a => card(a.id)).join('');
$('legend').innerHTML = legendHTML();

// ---------- início ----------
function start(data) {
  if (data && data.local) { mode = 'local'; G = data.local; }
  route();
}
if (window.claude && window.claude.hot) window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ local: mode === 'local' ? G : null }));
if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start); else start(window.claude && window.claude.hot && window.claude.hot.data || {});
}
