/* Corrida Mágiluca — motor de regras (sem interface).
   Todo o estado é JSON puro, para poder ser salvo e enviado pela rede. */
(function (root) {
  'use strict';

  const FIN = 40;               // casas 0..39, a chegada é a 40
  const PTS = [[4, 2], [5, 2], [6, 3], [7, 3]]; // ouro/prata por corrida
  const TRILHAS = ['calma', 'doida', 'calma', 'doida'];
  const ESPECIAIS = {
    doida: {
      3: { k: 'estrela' }, 5: { k: 'lama' }, 7: { k: 'seta', n: 3 }, 9: { k: 'bau' }, 10: { k: 'pedra' },
      12: { k: 'portal' }, 14: { k: 'estrela' }, 16: { k: 'seta', n: -4 }, 18: { k: 'lama' }, 19: { k: 'pedra' },
      22: { k: 'seta', n: 2 }, 24: { k: 'bau' }, 25: { k: 'estrela' }, 27: { k: 'pedra' }, 29: { k: 'lama' },
      31: { k: 'portal' }, 33: { k: 'seta', n: -3 }, 35: { k: 'estrela' }, 36: { k: 'pedra' }, 38: { k: 'bau' }
    },
    calma: { 6: { k: 'estrela' }, 11: { k: 'lama' }, 15: { k: 'bau' }, 21: { k: 'estrela' }, 26: { k: 'seta', n: 2 }, 30: { k: 'portal' }, 34: { k: 'estrela' }, 37: { k: 'lama' } }
  };
  const NOMES_ESP = { estrela: 'Estrela', lama: 'Lama', seta: 'Seta', bau: 'Baú surpresa', pedra: 'Pedra', portal: 'Portal', saida: 'Saída do portal' };

  // 37 atletas originais. Os poderes são resolvidos no motor pelo id.
  const ATLETAS = [
    ['cometinha', 'Cometinha', 'Uma faísca que fugiu do céu.', 'Quando eu rolar 6, posso mover 12. Se fizer, quem eu ultrapassar cai, e eu também caio no fim.'],
    ['tartaruga', 'Tartaruga Turbo', 'Lenta por fora, nitro por dentro.', 'Quando eu rolar 1 ou 2, movo 5 no lugar. Quem eu ultrapassar leva poeira: -1 na próxima ação.'],
    ['bruxa', 'Bruxa do Brejo', 'Tropeçar é o feitiço preferido dela.', 'Quando eu paro num espaço com outros atletas, todos eles caem.'],
    ['melado', 'Poça de Melado', 'Doce, grudenta e rancorosa.', 'Quando um atleta me ultrapassa, ele gruda e move -1.'],
    ['martelo', 'Martelinho', 'Pequeno, barulhento e sem paciência.', 'Quando eu ultrapasso um atleta, dou uma marretada: ele move -1.'],
    ['vento', 'Vento Norte', 'Sopra sempre contra quem está na frente.', 'Antes da minha ação principal, posso soprar o líder: ele move -2.'],
    ['coruja', 'Coruja Vidente', 'Já viu o fim da corrida. Duas vezes.', 'No começo da corrida, posso prever o vencedor (acertou: +2 pontos). Quem me ultrapassar leva uma bicada: -1 na próxima ação.'],
    ['balao', 'Balão Sonolento', 'Acorda quando fica para trás.', 'Se eu estiver sozinho em último, ganho +3 na ação principal. Quem eu ultrapassar leva um susto: -2 na próxima ação.'],
    ['faisca', 'Treinadora Faísca', 'Grita incentivos até para os rivais.', 'Quando alguém me ultrapassa, eu grito com ele: -2 na próxima ação dele.'],
    ['ima', 'Ímã Carente', 'Não suporta ficar longe de ninguém.', 'Antes da minha ação principal, todo atleta até 3 espaços à minha frente é puxado 1 para trás.'],
    ['saltimbanco', 'Saltimbanco', 'Cada cabeça que pula vira impulso.', 'Na ação principal, pulo na cabeça de quem eu ultrapassar: movo +1 por atleta (máximo +3) e cada um recebe -1 na próxima ação.'],
    ['lesma', 'Lesma Pegajosa', 'Deixa um rastro que prende os pés.', 'Outros atletas que rolarem no meu espaço recebem -2 na ação principal.'],
    ['fantasma', 'Fantasminha', 'Atravessa paredes e fila.', 'Antes da minha ação principal, posso trocar de lugar com qualquer atleta até 6 espaços à minha frente. Se fizer, não rolo.'],
    ['pirilampo', 'Pirilampo', 'Acende de alegria com a desgraça alheia.', 'Quando eu ultrapasso alguém, ofusco ele com minha luz: -2 na próxima ação.'],
    ['sapo', 'Rei Sapo', 'Coaxa de inveja quando alguém tira 6.', 'Quando outro atleta rolar 6, minha língua o segura: ele move só 4, e eu movo 1.'],
    ['sorte', 'Dona Sorte', 'Trevo no bolso, ferradura no sapato.', 'Posso rerolar minha ação principal uma vez por turno. Quem me ultrapassar rola um dado: com 1 ou 2, cai de azar.'],
    ['duende', 'Duende Trapaceiro', 'Troca dados como quem troca figurinhas.', 'Uma vez por corrida, quando outro atleta rolar 5 ou 6, posso transformar o dado em 1.'],
    ['robo', 'Robô Calculista', 'Confia em números, não em sorte.', 'Antes da minha ação principal, posso mover 4 em vez de rolar. Quem estiver no espaço onde eu parar leva um choque: -1 na próxima ação.'],
    ['dragao', 'Dragãozinho Guloso', 'Come primeiro, pede desculpa depois.', 'Quando eu paro num espaço com exatamente um outro atleta, dou uma mordida: ele move -5.'],
    ['bailarina', 'Bailarina de Nuvem', 'Gira sempre que tem o palco só para ela.', 'Quem eu ultrapassar fica tonto com meu giro: -1 na próxima ação. Depois da minha ação principal, se eu estiver sozinha, movo 1.'],
    ['estrela', 'Estrela-do-Mar', 'Coleciona aplausos de quem fica para trás.', 'Quando eu ultrapasso alguém que tem pontos extras, roubo 1 ponto dele (uma vez por turno).'],
    ['coelho', 'Coelho Apressado', 'Rola dois, usa o melhor, reclama do outro.', 'Na ação principal, rolo dois dados e escolho um. Quem eu ultrapassar recebe -1 na próxima ação.'],
    ['urso', 'Urso Dorminhoco', 'Chegou cedo, mas ainda está de pijama.', 'Começo a corrida 5 espaços à frente, mas caído. Quem me ultrapassar me acorda bravo: ele move -2.'],
    ['pinguim', 'Pinguim Escorregadio', 'Cair é só um jeito de deslizar.', 'Eu nunca caio: quando eu cairia, deslizo 2 espaços, e quem eu ultrapassar deslizando cai.'],
    ['mamute', 'Mamute Gigante', 'Onde ele pisa, ninguém fica.', 'Quando eu paro num espaço com outros atletas, cada um deles move -1.'],
    ['polvo', 'Polvo Abraçador', 'Oito braços, zero noção de espaço.', 'Quando outro atleta para no meu espaço, eu o abraço: -2 na próxima ação.'],
    ['fada', 'Fada Madrinha', 'Ajuda quem precisa, e cobra um pouquinho.', 'Antes da minha ação principal, eu voo 1 casa e enfeitiço o líder (se não for eu): -2 na próxima ação dele.'],
    ['cientista', 'Cientista Maluca', 'Vira o dado de cabeça para baixo. Literalmente.', 'Depois de rolar, posso virar meu dado para o lado oposto (7 menos o valor). Quem me ultrapassar pega uma poção: rola um dado e, com 1 ou 2, cai.'],
    ['ladrao', 'Ladrão de Sombras', 'Rouba o lugar de quem passa por ele.', 'Uma vez por corrida, quando um atleta me ultrapassa, posso trocar de lugar com ele.'],
    ['tamandua', 'Tamanduá Sabido', 'Sente o cheiro da chegada de longe.', 'Se eu estiver a 6 espaços ou menos da chegada, ganho +2 na ação principal. Quem eu ultrapassar leva uma lambida: move -1.'],
    ['abelha', 'Abelha Operária', 'Trabalha em toda casa que encontra.', 'Quando eu paro num espaço especial, ganho 1 ponto. Quem me ultrapassar leva uma picada: move -2.'],
    ['camaleao', 'Camaleão', 'Imita qualquer um, até o dado.', 'Antes da minha ação principal, posso usar o último dado da corrida em vez de rolar. Quando alguém me ultrapassa, minha língua o puxa: ele move -1 e eu movo 1.'],
    ['trovao', 'Trovão', 'Quando tira 3, o céu desaba.', 'Quando eu rolar 3, todos os outros atletas a até 2 espaços de mim caem.'],
    ['caracol', 'Caracol Paciente', 'Junta conchas para um dia de glória.', 'Quando eu rolar 1, 2 ou 3, ganho uma concha; antes da ação posso gastar todas (+2 cada). Quem me ultrapassar escorrega na gosma: -1 na próxima ação.'],
    ['pipoqueiro', 'Pipoqueiro', 'Quando esquenta, estoura.', 'Quando eu rolar 3, rolo de novo e movo esse valor também. Quem estiver no espaço onde eu parar leva pipoca na cara: move -1.'],
    ['hipopotamo', 'Hipopótamo Pançudo', 'Tão grande que não cabe mais ninguém.', 'Ninguém pode ficar no meu espaço (fora o Início). Quem pararia nele fica no espaço logo atrás de mim.'],
    ['capivara', 'Capivara Zen', 'Nada a tira do sério. Nem do lugar.', 'Poderes dos outros não me movem para trás. Quem me ultrapassar fica relaxado demais: -1 na próxima ação.']
  ].map(([id, nome, lema, poder], i) => ({ id, nome, lema, poder, i }));
  const BY = Object.fromEntries(ATLETAS.map(a => [a.id, a]));

  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

  function novoJogo(nomes) {
    const n = nomes.length;
    const G = {
      v: 1, phase: 'draft', race: 0, n,
      ps: nomes.map((nome, s) => ({ nome, s, hand: [], used: [], gold: 0, bronze: 0, itens: [] })),
      deck: shuffle(ATLETAS.map(a => a.id)),
      log: [], q: [], pending: null, rs: [], places: [], t: null, picks: {}, lastRoll: null,
      starter: Math.floor(Math.random() * n), seq: 0
    };
    G.draft = { round: 0, first: G.starter };
    abrirDraft(G);
    log(G, `Sorteio: ${G.ps[G.starter].nome} começa escolhendo.`);
    return G;
  }

  function abrirDraft(G) {
    const n = G.n, first = (G.draft.first + G.draft.round) % n;
    const ida = Array.from({ length: n }, (_, k) => (first + k) % n);
    G.draft.order = ida.concat(ida.slice().reverse());
    G.draft.k = 0;
    G.draft.shown = G.deck.splice(0, 2 * n);
  }

  function ev(G, e) { G.evn = (G.evn || 0) + 1; e.id = G.evn; (G.ev = G.ev || []).push(e); if (G.ev.length > 150) G.ev.splice(0, G.ev.length - 150); }
  function nota(G, r, ic, txt) { ev(G, { k: 'note', seat: G.rs[r].o, r, ic, txt }); }
  function item(G, seat, k, pts, txt) { (G.ps[seat].itens = G.ps[seat].itens || []).push({ k, pts, race: G.race, txt }); }
  // Hipopótamo: ninguém fica no espaço dele (fora o Início)
  function hipo(G) {
    G.rs.forEach((h, hi) => {
      if (h.id !== 'hipopotamo' || h.done || h.pos === 0) return;
      G.rs.forEach((x, i) => {
        if (i !== hi && !x.done && x.pos === h.pos) {
          const from = x.pos; x.pos = Math.max(0, h.pos - 1);
          ev(G, { k: 'tele', r: i, from, to: x.pos });
          log(G, `${BY[x.id].nome} não cabe com o Hipopótamo e fica atrás dele.`); nota(G, hi, 'poder', `${BY[x.id].nome} não cabe com o Hipopótamo e fica atrás dele.`);
        }
      });
    });
  }
  function log(G, m, cls) { G.log.push({ m, c: cls || '' }); if (G.log.length > 80) G.log.splice(0, G.log.length - 80); }
  const nomeR = (G, r) => `${BY[G.rs[r].id].nome} (${G.ps[G.rs[r].o].nome})`;
  const onTrack = G => G.rs.map((x, i) => i).filter(i => !G.rs[i].done);
  const front = (G, fx) => { G.q = fx.concat(G.q); };
  const has = (G, r, id) => G.rs[r] && G.rs[r].id === id;

  // ---------- ações vindas dos jogadores ----------
  // retorna string de erro ou null
  function agir(G, seat, a) {
    G.seq++;
    if (a.type === 'draft') {
      if (G.phase !== 'draft') return 'fora de hora';
      const d = G.draft;
      if (d.order[d.k] !== seat) return 'não é sua vez';
      const i = d.shown.indexOf(a.id); if (i < 0) return 'carta inválida';
      d.shown.splice(i, 1); G.ps[seat].hand.push(a.id);
      log(G, `${G.ps[seat].nome} recrutou ${BY[a.id].nome}.`);
      d.k++;
      if (d.k >= d.order.length) {
        G.deck = G.deck.concat(d.shown); d.round++;
        if (d.round >= 2) { G.phase = 'pick'; G.picks = {}; log(G, 'Equipes prontas! Escolham o atleta da 1ª corrida.', 'big'); }
        else abrirDraft(G);
      }
      return null;
    }
    if (a.type === 'pick') {
      if (G.phase !== 'pick') return 'fora de hora';
      const p = G.ps[seat];
      if (!p.hand.includes(a.id) || p.used.includes(a.id)) return 'atleta indisponível';
      G.picks[seat] = a.id;
      if (Object.keys(G.picks).length === G.n) iniciarCorrida(G);
      return null;
    }
    if (a.type === 'answer') {
      const P = G.pending; if (!P) return 'nada a responder';
      if (P.seat !== seat) return 'não é sua decisão';
      const o = P.opts[a.i]; if (!o) return 'opção inválida';
      G.pending = null; log(G, `${G.ps[seat].nome}: ${o.label}`, 'dim');
      front(G, o.fx); rodar(G); return null;
    }
    if (a.type === 'go') { // rolar o dado no seu turno
      if (G.phase !== 'race' || G.pending || !G.waitRoll) return 'fora de hora';
      if (G.rs[G.t.r].o !== seat) return 'não é sua vez';
      G.waitRoll = false; rodar(G); return null;
    }
    if (a.type === 'next') {
      if (G.phase !== 'raceEnd') return 'fora de hora';
      G.race++;
      if (G.race >= 4) { G.phase = 'over'; fimDeJogo(G); }
      else { G.phase = 'pick'; G.picks = {}; G.rs = []; log(G, `Escolham o atleta da corrida ${G.race + 1}.`, 'big'); }
      return null;
    }
    return 'ação desconhecida';
  }

  function iniciarCorrida(G) {
    G.phase = 'race'; G.places = []; G.lastRoll = null; G.q = []; G.pending = null;
    G.trilha = TRILHAS[G.race];
    G.rs = [];
    for (let k = 0; k < G.n; k++) {
      const s = (G.starter + k) % G.n, id = G.picks[s];
      G.ps[s].used.push(id);
      G.rs.push({ id, o: s, pos: 0, fallen: false, done: false, st: {} });
    }
    log(G, `Corrida ${G.race + 1} — Trilha ${G.trilha === 'calma' ? 'Calma' : 'Doida'}!`, 'big');
    log(G, 'Na largada: ' + G.rs.map((r, i) => nomeR(G, i)).join(', ') + '.');
    const fx = [];
    G.rs.forEach((r, i) => {
      if (r.id === 'urso') { r.pos = 5; r.fallen = true; log(G, `${nomeR(G, i)} começa 5 espaços à frente, mas caído.`); }
      if (r.id === 'coruja') fx.push({
        t: 'ask', seat: r.o, text: 'Coruja Vidente: quem vai vencer esta corrida?',
        opts: G.rs.map((x, j) => ({ label: BY[x.id].nome + ' (' + G.ps[x.o].nome + ')', fx: [{ t: 'pred', r: i, p: j }] })).concat([{ label: 'Não prever', fx: [] }])
      });
    });
    ev(G, { k: 'start', race: G.race, pos: G.rs.map(r => r.pos), fallen: G.rs.map(r => r.fallen) });
    fx.push({ t: 'turnStart', r: 0 });
    G.q = fx; rodar(G);
  }

  function terminarCorrida(G) {
    G.q = []; G.pending = null; G.waitRoll = false;
    const [g, s] = PTS[G.race];
    const p1 = G.places[0], p2 = G.places[1];
    if (p1 != null) { item(G, G.rs[p1].o, 'ouro', g, BY[G.rs[p1].id].nome); nota(G, p1, 'ouro', `${BY[G.rs[p1].id].nome} venceu a corrida! +${g}`); }
    if (p2 != null) { item(G, G.rs[p2].o, 'prata', s, BY[G.rs[p2].id].nome); nota(G, p2, 'prata', `${BY[G.rs[p2].id].nome} chegou em 2º! +${s}`); }
    if (p1 != null) { G.ps[G.rs[p1].o].gold += g; log(G, `🥇 ${nomeR(G, p1)} vence e leva ${g} pontos!`, 'big'); }
    if (p2 != null) { G.ps[G.rs[p2].o].gold += s; log(G, `🥈 ${nomeR(G, p2)} chega em 2º e leva ${s} pontos.`, 'big'); }
    G.rs.forEach((r, i) => {
      if (r.id === 'coruja' && r.st.pred != null) {
        if (r.st.pred === p1) { G.ps[r.o].bronze += 2; item(G, r.o, 'coruja', 2, 'previsão certa'); nota(G, i, 'coruja', 'A Coruja acertou a previsão! +2'); log(G, `${nomeR(G, i)} acertou a previsão: +2 pontos.`); }
        else log(G, `${nomeR(G, i)} errou a previsão.`);
      }
    });
    // quem ficou em último começa a próxima
    const rest = onTrack(G);
    let last = rest.length ? rest.reduce((a, b) => G.rs[b].pos < G.rs[a].pos ? b : a) : p2;
    G.starter = G.rs[last].o;
    G.phase = 'raceEnd';
  }

  function fimDeJogo(G) {
    const tot = G.ps.map(p => p.gold + p.bronze), max = Math.max(...tot);
    const win = G.ps.filter((p, i) => tot[i] === max).map(p => p.nome);
    log(G, win.length > 1 ? `Empate entre ${win.join(' e ')} com ${max} pontos. Comemorem juntos!` : `${win[0]} vence a Corrida Mágiluca com ${max} pontos!`, 'big');
  }

  function cruzou(G, r) {
    const m = G.rs[r]; m.done = true; m.pos = FIN; G.places.push(r); ev(G, { k: 'fin', r, place: G.places.length });
    log(G, `${nomeR(G, r)} cruzou a chegada em ${G.places.length}º!`, 'big');
    const need = Math.min(2, G.rs.length);
    if (G.places.length >= need || onTrack(G).length === 0) { terminarCorrida(G); return true; }
    return false;
  }

  // ---------- processador de efeitos ----------
  function rodar(G) {
    let guard = 0;
    while (G.phase === 'race' && !G.pending && !G.waitRoll && G.q.length) {
      if (++guard > 400) { log(G, 'Loop infinito interrompido! O turno segue.', 'dim'); G.q = G.q.filter(e => e.t === 'endTurn').slice(0, 1); if (!G.q.length) G.q = [{ t: 'endTurn' }]; guard = 0; }
      const e = G.q.shift();
      exec(G, e);
    }
    G.seq++;
  }

  function exec(G, e) {
    const m = e.r != null ? G.rs[e.r] : null;
    switch (e.t) {
      case 'turnStart': return turnStart(G, e.r);
      case 'endTurn': {
        const n = G.rs.length; let i = G.t.r;
        for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (!G.rs[j].done) { G.q.push({ t: 'turnStart', r: j }); return; } }
        return;
      }
      case 'wait': if (!G.t.skip) G.waitRoll = true; return;
      case 'ask': G.pending = { seat: e.seat, text: e.text, opts: e.opts }; return;
      case 'set': G.t[e.k] = e.v; return;
      case 'used': m.st.used = true; return;
      case 'pred': m.st.pred = e.p; log(G, `${BY[m.id].nome} fez sua previsão em segredo.`); return;
      case 'shell': m.st.shells = (m.st.shells || 0) + 1; log(G, `${nomeR(G, e.r)} guardou uma concha (${m.st.shells}).`); return;
      case 'spend': G.t.shellBonus = 2 * (m.st.shells || 0); m.st.shells = 0; return;
      case 'bronze': G.ps[m.o].bronze += e.k || 1; item(G, m.o, e.item || 'poder', e.k || 1, e.why || ''); nota(G, e.r, e.item || 'poder', `${BY[m.id].nome} ganhou ${e.k || 1} ponto${(e.k || 1) > 1 ? 's' : ''}!`); log(G, `${nomeR(G, e.r)} ganhou ${e.k || 1} ponto${(e.k || 1) > 1 ? 's' : ''}. ${e.why || ''}`); return;
      case 'roll': return roll(G, e);
      case 'rolled': return rolled(G, e);
      case 'main': return mainMove(G, e);
      case 'move': return move(G, e);
      case 'swap': return swap(G, e);
      case 'fadalider': {
        const tr = onTrack(G).filter(i => i !== e.r); if (!tr.length) return;
        const top = Math.max(...tr.map(i => G.rs[i].pos)); if (top <= m.pos) return;
        const i = tr.find(j => G.rs[j].pos === top);
        front(G, [{ t: 'pen', r: i, n: 2, p: e.r, m: `Fada Madrinha enfeitiça o líder ${BY[G.rs[i].id].nome}: -2 na próxima ação.` }]); return;
      }
      case 'pen': if (m.done) return; m.st.pen = (m.st.pen || 0) + e.n; log(G, e.m); if (e.p != null) nota(G, e.p, 'poder', e.m); return;
      case 'roubo': {
        if (G.t.roubou) return; const alvo = G.ps[G.rs[e.de].o], eu = G.ps[m.o];
        if (alvo === eu || (alvo.bronze || 0) <= 0) return;
        G.t.roubou = true; alvo.bronze--; eu.bronze++; item(G, m.o, 'poder', 1, 'roubo');
        const txt = `Estrela-do-Mar rouba 1 ponto de ${alvo.nome}!`; log(G, txt); nota(G, e.r, 'poder', txt); return;
      }
      case 'azar': {
        if (m.done) return; const v = d6(); ev(G, { k: 'roll', r: e.r, v: [v] });
        const txt = `${BY[m.id].nome} rola contra a ${e.quem}: ${v}${v <= 2 ? ', e cai!' : ', escapou.'}`;
        log(G, txt); nota(G, e.p, 'poder', txt);
        if (v <= 2) front(G, [{ t: 'fall', r: e.r }]); return;
      }
      case 'tele': {
        if (m.done) return; const from = m.pos; let to = e.to;
        const H = G.rs.find((x, i) => i !== e.r && x.id === 'hipopotamo' && !x.done && x.pos === to && to !== 0); if (H) to = Math.max(0, to - 1);
        m.pos = to; ev(G, { k: 'tele', r: e.r, from, to }); log(G, `${nomeR(G, e.r)} aparece na casa ${to}.`);
        if (m.id === 'hipopotamo') hipo(G);
        front(G, [{ t: 'stop', r: e.r, at: to }]); return;
      }
      case 'stop': return stop(G, e);
      case 'fall': return fall(G, e);
      case 'after': return after(G, e);
      case 'log': log(G, e.m); if (e.p != null && G.rs[e.p]) nota(G, e.p, 'poder', e.m); return;
    }
  }

  function turnStart(G, r) {
    const m = G.rs[r];
    G.t = { r, salt: 0 };
    ev(G, { k: 'turn', r });
    if (m.done) { G.q.push({ t: 'endTurn' }); return; }
    if (m.fallen) {
      m.fallen = false; ev(G, { k: 'up', r }); log(G, `${nomeR(G, r)} se levanta e perde a ação principal.`);
      G.q.push({ t: 'endTurn' }); return;
    }
    const tr = onTrack(G);
    const minPos = Math.min(...tr.map(i => G.rs[i].pos));
    G.t.alonelast = m.pos === minPos && tr.filter(i => G.rs[i].pos === minPos).length === 1 && tr.length > 1;
    const fx = [];
    const outros = tr.filter(i => i !== r);
    switch (m.id) {
      case 'vento': {
        const top = Math.max(...tr.map(i => G.rs[i].pos));
        const lid = outros.filter(i => G.rs[i].pos === top);
        if (lid.length && m.pos < top) fx.push({
          t: 'ask', seat: m.o, text: 'Vento Norte: soprar o líder 2 espaços para trás?',
          opts: lid.map(i => ({ label: 'Soprar ' + nomeR(G, i), fx: [{ t: 'move', r: i, n: -2, src: r }] })).concat([{ label: 'Não soprar', fx: [] }])
        });
        break;
      }
      case 'ima': {
        const alvo = outros.filter(i => G.rs[i].pos > m.pos && G.rs[i].pos - m.pos <= 3);
        if (alvo.length) { fx.push({ t: 'log', p: r, m: 'Ímã Carente puxa para trás quem está logo à frente!' }); alvo.forEach(i => fx.push({ t: 'move', r: i, n: -1, src: r })); }
        break;
      }
      case 'fantasma': {
        const cand = outros.filter(i => G.rs[i].pos > m.pos && G.rs[i].pos - m.pos <= 6);
        if (cand.length) {
          fx.push({
            t: 'ask', seat: m.o, text: 'Fantasminha: trocar de lugar com o atleta à frente (e não rolar)?',
            opts: cand.map(i => ({ label: 'Trocar com ' + nomeR(G, i), fx: [{ t: 'set', k: 'skip', v: true }, { t: 'swap', a: r, b: i }] })).concat([{ label: 'Rolar normalmente', fx: [] }])
          });
        }
        break;
      }
      case 'fada': {
        fx.push({ t: 'log', p: r, m: 'Fada Madrinha voa 1 casa.' }, { t: 'move', r, n: 1, src: r });
        fx.push({ t: 'fadalider', r });
        break;
      }
      case 'robo':
        fx.push({ t: 'ask', seat: m.o, text: 'Robô Calculista: mover 4 sem rolar?', opts: [{ label: 'Mover 4', fx: [{ t: 'set', k: 'fixed', v: 4 }] }, { label: 'Rolar o dado', fx: [] }] });
        break;
      case 'camaleao':
        if (G.lastRoll) fx.push({ t: 'ask', seat: m.o, text: `Camaleão: copiar o último dado (${G.lastRoll})?`, opts: [{ label: `Mover ${G.lastRoll}`, fx: [{ t: 'set', k: 'fixed', v: G.lastRoll }] }, { label: 'Rolar o dado', fx: [] }] });
        break;
      case 'caracol':
        if (m.st.shells) fx.push({ t: 'ask', seat: m.o, text: `Caracol: gastar ${m.st.shells} concha(s) para +${2 * m.st.shells}?`, opts: [{ label: `Gastar (+${2 * m.st.shells})`, fx: [{ t: 'spend', r }] }, { label: 'Guardar', fx: [] }] });
        break;
    }
    G.q = fx.concat([{ t: 'wait' }, { t: 'roll', r }, { t: 'endTurn' }]);
  }

  function roll(G, e) {
    const r = e.r, m = G.rs[r];
    if (m.done || m.fallen || G.t.skip) return;
    if (G.t.fixed != null) { log(G, `${nomeR(G, r)} move ${G.t.fixed} sem rolar.`); front(G, [{ t: 'main', r, v: G.t.fixed }]); return; }
    if (m.id === 'coelho') {
      const a = d6(), b = d6();
      log(G, `${nomeR(G, r)} rolou ${a} e ${b}.`, 'roll');
      G.die = [a, b]; ev(G, { k: 'roll', r, v: [a, b] });
      if (a === b) { front(G, [{ t: 'rolled', r, v: a, st: 0 }]); return; }
      front(G, [{ t: 'ask', seat: m.o, text: 'Coelho Apressado: qual dado usar?', opts: [a, b].map(v => ({ label: 'Usar ' + v, fx: [{ t: 'rolled', r, v, st: 0 }] })) }]);
      return;
    }
    const v = d6(); G.die = [v]; ev(G, { k: 'roll', r, v: [v] });
    log(G, `${nomeR(G, r)} rolou ${v}.`, 'roll');
    front(G, [{ t: 'rolled', r, v, st: 0 }]);
  }

  function rolled(G, e) {
    const r = e.r, m = G.rs[r];
    let v = e.v;
    const order = [r].concat(onTrack(G).filter(i => i !== r));
    for (let i = e.st; i < order.length; i++) {
      const h = order[i], me = G.rs[h];
      const cont = nv => ({ t: 'rolled', r, v: nv, st: i + 1 });
      if (h === r) {
        if (me.id === 'cometinha' && v === 6) { front(G, [{ t: 'ask', seat: me.o, text: 'Cometinha: mover 12 e cair no fim?', opts: [{ label: 'Mover 12 e cair', fx: [{ t: 'set', k: 'cometa', v: true }, cont(12)] }, { label: 'Mover 6', fx: [cont(6)] }] }]); return; }
        if (me.id === 'tartaruga' && v <= 2) { log(G, `Tartaruga Turbo liga o nitro: ${v} vira 5!`); nota(G, h, 'poder', `Tartaruga Turbo liga o nitro: ${v} vira 5!`); v = 5; continue; }
        if (me.id === 'sorte' && !G.t.rerolled) { front(G, [{ t: 'ask', seat: me.o, text: `Dona Sorte: rerolar o ${v}?`, opts: [{ label: 'Rerolar', fx: [{ t: 'set', k: 'rerolled', v: true }, { t: 'roll', r }] }, { label: `Manter ${v}`, fx: [cont(v)] }] }]); return; }
        if (me.id === 'cientista') { front(G, [{ t: 'ask', seat: me.o, text: `Cientista Maluca: virar o dado ${v} para ${7 - v}?`, opts: [{ label: `Usar ${7 - v}`, fx: [cont(7 - v)] }, { label: `Manter ${v}`, fx: [cont(v)] }] }]); return; }
        if (me.id === 'trovao' && v === 3) {
          const alvo = onTrack(G).filter(j => j !== r && Math.abs(G.rs[j].pos - me.pos) <= 2);
          front(G, [{ t: 'log', p: r, m: 'Trovão rolou 3: quem está perto cai!' }].concat(alvo.map(j => ({ t: 'fall', r: j })), [cont(v)])); return;
        }
        if (me.id === 'caracol' && v <= 3) { front(G, [{ t: 'shell', r }, cont(v)]); return; }
        if (me.id === 'pipoqueiro' && v === 3) { G.t.pop = true; continue; }
      } else {
        if (me.done) continue;
        if (me.id === 'sapo' && v === 6) { front(G, [{ t: 'log', p: h, m: `A língua do Rei Sapo segura ${BY[m.id].nome}: o 6 vira 4, e o Sapo anda 1.` }, { t: 'move', r: h, n: 1, src: h }, cont(4)]); return; }
        if (me.id === 'duende' && !me.st.used && v >= 5) { front(G, [{ t: 'ask', seat: me.o, text: `Duende Trapaceiro: transformar o ${v} de ${nomeR(G, r)} em 1? (uma vez por corrida)`, opts: [{ label: 'Trocar para 1', fx: [{ t: 'used', r: h }, { t: 'log', p: h, m: 'O Duende trocou o dado para 1!' }, cont(1)] }, { label: 'Deixar', fx: [cont(v)] }] }]); return; }
      }
    }
    G.lastRoll = v;
    front(G, [{ t: 'main', r, v }]);
  }

  function mainMove(G, e) {
    const r = e.r, m = G.rs[r];
    if (m.done || m.fallen) return;
    let n = e.v; const notas = [];
    onTrack(G).forEach(i => {
      const x = G.rs[i];
      if (x.id === 'faisca' && x.pos === m.pos) { n += 1; notas.push('+1 Faísca'); }
      if (x.id === 'lesma' && i !== r && x.pos === m.pos && m.pos !== 0) { n -= 2; notas.push('-2 Lesma'); }
    });
    if (m.st.lama) { n -= 1; m.st.lama = false; notas.push('-1 lama'); }
    if (m.st.pen) { n -= m.st.pen; notas.push(`-${m.st.pen} atrapalhado`); m.st.pen = 0; }
    if (m.st.grud) { n -= 2; m.st.grud = false; notas.push('-2 abraço do Polvo'); }
    if (m.id === 'balao' && G.t.alonelast) { n += 3; notas.push('+3 Balão'); }
    if (m.id === 'tamandua' && FIN - m.pos <= 6) { n += 2; notas.push('+2 Tamanduá'); }
    if (G.t.shellBonus) { n += G.t.shellBonus; notas.push(`+${G.t.shellBonus} conchas`); }
    n = Math.max(0, n);
    if (notas.length) { log(G, `Movimento: ${e.v} (${notas.join(', ')}) = ${n}.`); nota(G, r, 'poder', `${BY[m.id].nome}: dado ${e.v} (${notas.join(', ')}) = anda ${n}.`); }
    front(G, [{ t: 'move', r, n, main: true }, { t: 'after', r }]);
  }

  function move(G, e) {
    const r = e.r, m = G.rs[r];
    if (m.done || !e.n) return;
    if (e.n < 0 && m.id === 'capivara' && e.src != null && e.src !== 'trilha' && e.src !== r) { log(G, 'Capivara Zen nem se mexe.'); nota(G, r, 'poder', 'Capivara Zen não sai do lugar.'); return; }
    const start = m.pos;
    let end = Math.max(0, start + e.n);
    const H = G.rs.find((x, i) => i !== r && x.id === 'hipopotamo' && !x.done && x.pos !== 0);
    if (H && end === H.pos && end < FIN) { end = Math.max(0, end - 1); log(G, `${BY[m.id].nome} não cabe com o Hipopótamo!`); nota(G, G.rs.indexOf(H), 'poder', `${BY[m.id].nome} não cabe com o Hipopótamo e para atrás dele.`); }
    if (end === start) return;
    const outros = onTrack(G).filter(i => i !== r);
    const passed = e.n > 0 ? outros.filter(i => G.rs[i].pos > start && (end >= FIN || G.rs[i].pos < end)) : [];
    ev(G, { k: 'move', r, from: start, to: Math.min(end, FIN) });
    if (end >= FIN) {
      log(G, `${nomeR(G, r)} move ${e.n}.`);
      if (cruzou(G, r)) return;
    } else {
      m.pos = end;
      log(G, `${nomeR(G, r)} ${e.n > 0 ? 'avança' : 'volta'} ${Math.abs(e.n)} (casa ${end}).`);
      if (m.id === 'hipopotamo') hipo(G);
    }
    const fx = [];
    if (passed.length) {
      const nm = BY[m.id].nome, nmP = i => BY[G.rs[i].id].nome;
      const pen = (i, n, txt) => fx.push({ t: 'pen', r: i, n, p: r, m: txt });
      G.t.hit = G.t.hit || {};
      const uma = (a, b) => { const k = a + '>' + b; if (G.t.hit[k]) return false; G.t.hit[k] = 1; return true; };
      passed.filter(i => uma(r, i)).forEach(i => {
        if (m.id === 'martelo') fx.push({ t: 'log', p: r, m: `Martelinho dá uma marretada em ${nmP(i)}: -1.` }, { t: 'move', r: i, n: -1, src: r });
        if (m.id === 'cometinha' && G.t.cometa && e.main) fx.push({ t: 'log', p: r, m: `O rastro do Cometinha derruba ${nmP(i)}!` }, { t: 'fall', r: i });
        if (m.id === 'tartaruga') pen(i, 1, `Tartaruga Turbo joga poeira em ${nmP(i)}: -1 na próxima ação.`);
        if (m.id === 'balao') pen(i, 2, `Balão assusta ${nmP(i)}: -2 na próxima ação.`);
        if (m.id === 'saltimbanco' && e.main) pen(i, 1, `Saltimbanco pula na cabeça de ${nmP(i)}: -1 na próxima ação.`);
        if (m.id === 'pirilampo') pen(i, 2, `Pirilampo ofusca ${nmP(i)}: -2 na próxima ação.`);
        if (m.id === 'bailarina') pen(i, 1, `Bailarina deixa ${nmP(i)} tonto: -1 na próxima ação.`);
        if (m.id === 'coelho') pen(i, 1, `Coelho Apressado atrapalha ${nmP(i)}: -1 na próxima ação.`);
        if (m.id === 'tamandua') fx.push({ t: 'log', p: r, m: `Tamanduá dá uma lambida em ${nmP(i)}: -1.` }, { t: 'move', r: i, n: -1, src: r });
        if (m.id === 'pinguim' && e.src === 'desliza') fx.push({ t: 'log', p: r, m: `Pinguim desliza por cima de ${nmP(i)}, que cai!` }, { t: 'fall', r: i });
        if (m.id === 'estrela') fx.push({ t: 'roubo', r, de: i });
      });
      if (m.id === 'saltimbanco' && e.main) G.t.salt = Math.min(3, G.t.salt + passed.length);
      passed.filter(i => uma(i, r)).forEach(i => {
        const p = G.rs[i], np = BY[p.id].nome;
        const penM = (n, txt) => fx.push({ t: 'pen', r, n, p: i, m: txt });
        if (p.id === 'melado') fx.push({ t: 'log', p: i, m: `${nm} grudou no melado: -1.` }, { t: 'move', r, n: -1, src: i });
        if (p.id === 'ladrao' && !p.st.used && !m.done) fx.push({ t: 'ask', seat: p.o, text: `Ladrão de Sombras: trocar de lugar com ${nomeR(G, r)}? (uma vez por corrida)`, opts: [{ label: 'Roubar o lugar', fx: [{ t: 'used', r: i }, { t: 'swap', a: i, b: r }] }, { label: 'Deixar passar', fx: [] }] });
        if (p.id === 'coruja') penM(1, `Coruja Vidente bica ${nm}: -1 na próxima ação.`);
        if (p.id === 'faisca') penM(2, `Treinadora Faísca grita com ${nm}: -2 na próxima ação.`);
        if (p.id === 'caracol') penM(1, `${nm} escorrega na gosma do Caracol: -1 na próxima ação.`);
        if (p.id === 'capivara') penM(1, `${nm} relaxa demais perto da Capivara: -1 na próxima ação.`);
        if (p.id === 'urso') fx.push({ t: 'log', p: i, m: `O Urso acorda bravo com ${nm}: -2.` }, { t: 'move', r, n: -2, src: i });
        if (p.id === 'abelha') fx.push({ t: 'log', p: i, m: `A Abelha pica ${nm}: -2.` }, { t: 'move', r, n: -2, src: i });
        if (p.id === 'camaleao') fx.push({ t: 'log', p: i, m: `A língua do Camaleão puxa ${nm}: -1, e o Camaleão anda 1.` }, { t: 'move', r, n: -1, src: i }, { t: 'move', r: i, n: 1, src: i });
        if (p.id === 'sorte') fx.push({ t: 'azar', r, p: i, quem: 'Dona Sorte', oque: 'azar' });
        if (p.id === 'cientista') fx.push({ t: 'azar', r, p: i, quem: 'Cientista Maluca', oque: 'poção' });
      });
    }
    if (!m.done) fx.push({ t: 'stop', r, at: m.pos });
    front(G, fx);
  }

  function swap(G, e) {
    const a = G.rs[e.a], b = G.rs[e.b];
    if (a.done || b.done) return;
    [a.pos, b.pos] = [b.pos, a.pos];
    ev(G, { k: 'swap', a: e.a, b: e.b, pa: a.pos, pb: b.pos });
    hipo(G);
    log(G, `${nomeR(G, e.a)} e ${nomeR(G, e.b)} trocam de lugar!`); nota(G, e.a, 'poder', `${BY[a.id].nome} e ${BY[b.id].nome} trocam de lugar!`);
    front(G, [{ t: 'stop', r: e.a, at: a.pos }, { t: 'stop', r: e.b, at: b.pos }]);
  }

  function stop(G, e) {
    const r = e.r, m = G.rs[r];
    if (m.done || m.pos !== e.at) return;
    const at = m.pos, fx = [];
    const outros = onTrack(G).filter(i => i !== r && G.rs[i].pos === at);
    const esp = (ESPECIAIS[G.trilha] || {})[at];
    if (esp && esp.k !== 'saida') {
      const nm = BY[m.id].nome;
      if (m.id === 'abelha') fx.push({ t: 'bronze', r, why: '(Abelha numa casa especial)', item: 'poder' });
      if (esp.k === 'estrela') fx.push({ t: 'bronze', r, why: '(casa estrela)', item: 'estrela' });
      if (esp.k === 'pedra') { nota(G, r, 'pedra', `${nm} tropeçou numa pedra!`); fx.push({ t: 'log', m: 'Pedra no caminho!' }, { t: 'fall', r }); }
      if (esp.k === 'seta') { nota(G, r, 'seta', `${nm} caiu na seta: ${esp.n > 0 ? 'avança ' + esp.n : 'volta ' + -esp.n}!`); fx.push({ t: 'log', m: `Seta: ${esp.n > 0 ? '+' : ''}${esp.n}!` }, { t: 'move', r, n: esp.n, src: 'trilha' }); }
      if (esp.k === 'lama') { m.st.lama = true; nota(G, r, 'lama', `${nm} atolou na lama: -1 na próxima ação.`); log(G, `${nm} atolou na lama.`); }
      if (esp.k === 'portal') {
        const v = d6(); ev(G, { k: 'roll', r, v: [v] });
        const fr = v % 2 === 0, to = fr ? Math.min(FIN - 1, at + 5) : Math.max(0, at - 7);
        nota(G, r, 'portal', `${nm} entrou no portal e tirou ${v} (${fr ? 'par: 5 casas para frente' : 'ímpar: 7 casas para trás'})!`);
        fx.push({ t: 'log', m: `Portal mágico: ${v}, ${fr ? '+5' : '-7'}!` }, { t: 'tele', r, to });
      }
      if (esp.k === 'bau') {
        const v = d6();
        if (v <= 2) { nota(G, r, 'bau', `Baú surpresa de ${nm}: tirou ${v}, era uma armadilha!`); fx.push({ t: 'log', m: `Baú surpresa: ${v}, armadilha!` }, { t: 'fall', r }); }
        else if (v <= 4) { nota(G, r, 'bau', `Baú surpresa de ${nm}: tirou ${v}, estava vazio.`); log(G, `Baú surpresa: ${v}, vazio.`); }
        else fx.push({ t: 'log', m: `Baú surpresa: ${v}, tesouro!` }, { t: 'bronze', r, why: '(baú surpresa)', item: 'bau' });
      }
    }
    if (at !== 0 && outros.length) {
      if (m.id === 'bruxa') { fx.push({ t: 'log', p: r, m: 'Bruxa do Brejo faz todo mundo da casa cair!' }); outros.forEach(i => fx.push({ t: 'fall', r: i })); }
      if (m.id === 'mamute') { fx.push({ t: 'log', p: r, m: 'O Mamute pisou forte: quem estava na casa volta 1.' }); outros.forEach(i => fx.push({ t: 'move', r: i, n: -1, src: r })); }
      if (m.id === 'robo') outros.forEach(i => fx.push({ t: 'pen', r: i, n: 1, p: r, m: `Robô dá um choque em ${BY[G.rs[i].id].nome}: -1 na próxima ação.` }));
      if (m.id === 'pipoqueiro') outros.forEach(i => fx.push({ t: 'log', p: r, m: `Pipoca na cara de ${BY[G.rs[i].id].nome}: -1.` }, { t: 'move', r: i, n: -1, src: r }));
      if (m.id === 'dragao' && outros.length === 1) fx.push({ t: 'log', p: r, m: 'Dragãozinho dá uma mordida: -5!' }, { t: 'move', r: outros[0], n: -5, src: r });
      outros.forEach(i => { if (G.rs[i].id === 'polvo' && m.id !== 'polvo') { m.st.grud = true; fx.push({ t: 'log', p: i, m: `Polvo abraça ${BY[m.id].nome}: -2 na próxima ação.` }); } });
    }
    // pedra e seta por último: poderes primeiro
    const trilhaFx = fx.filter(f => f.t === 'move' && f.src === 'trilha' || f.t === 'tele' || f.t === 'fall' && f.r === r);
    front(G, fx.filter(f => !trilhaFx.includes(f)).concat(trilhaFx));
  }

  function fall(G, e) {
    const r = e.r, m = G.rs[r];
    if (m.done) return;
    if (m.id === 'pinguim') { log(G, 'Pinguim Escorregadio desliza em vez de cair!'); nota(G, r, 'poder', 'Pinguim desliza 2 em vez de cair!'); front(G, [{ t: 'move', r, n: 2, src: 'desliza' }]); return; }
    if (m.fallen) return;
    m.fallen = true; ev(G, { k: 'fall', r }); nota(G, r, 'queda', `${BY[m.id].nome} caiu e perde a próxima ação.`);
    log(G, `${nomeR(G, r)} caiu!`, 'fall');
    const fx = [];
    front(G, fx);
  }

  function after(G, e) {
    const r = e.r, m = G.rs[r], fx = [];
    if (m.done) return;
    if (G.t.salt) fx.push({ t: 'log', p: r, m: `Saltimbanco ganha impulso: +${G.t.salt}.` }, { t: 'move', r, n: G.t.salt, src: r });
    if (G.t.pop) { const v = d6(); ev(G, { k: 'roll', r, v: [v] }); fx.push({ t: 'log', p: r, m: `Pipoqueiro estourou e rola de novo: ${v}!` }, { t: 'move', r, n: v, src: r }); }
    if (m.id === 'bailarina' && onTrack(G).every(i => i === r || G.rs[i].pos !== m.pos)) fx.push({ t: 'log', p: r, m: 'Bailarina dá uma pirueta: +1.' }, { t: 'move', r, n: 1, src: r });
    if (G.t.cometa) fx.push({ t: 'log', p: r, m: 'Cometinha se estabaca no fim!' }, { t: 'fall', r });
    front(G, fx);
  }

  const API = { FIN, PTS, TRILHAS, ESPECIAIS, NOMES_ESP, ATLETAS, BY, novoJogo, agir, rodar };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CM = API;
})(typeof window !== 'undefined' ? window : globalThis);
