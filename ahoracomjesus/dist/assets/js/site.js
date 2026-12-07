/* A Hora com Jesus — comportamento do site (sem dependências) */
(function () {
  'use strict';
  var D = window.AHCJ || {};
  var root = document.documentElement.getAttribute('data-root') || '';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- menu ---------- */
  var tg = $('.nav__toggle'), links = $('.nav__links');
  if (tg && links) {
    tg.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      tg.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) { links.classList.remove('open'); tg.setAttribute('aria-expanded', 'false'); tg.focus(); }
    });
  }

  /* ---------- datas e dia ---------- */
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function diaDoAno(d) { return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 0)) / 86400000); }
  function devDoDia(d) {
    var n = ((diaDoAno(d) - 1) % 365) + 1;
    var t = D.temas[(n - 1) % D.temas.length];
    return { n: n, tema: t, titulo: 'Dia ' + n + ' - ' + t.titulo, url: root + 'devocional/dia-' + n + '.html' };
  }
  function wa(texto) { return 'https://wa.me/?text=' + encodeURIComponent(texto); }

  /* ---------- a hora do visitante ---------- */
  var url = new URL(location.href);
  var now = new Date();
  var horaParam = parseInt(url.searchParams.get('hora'), 10);
  var h = isNaN(horaParam) ? now.getHours() : horaParam;
  var turno = (h >= 5 && h < 12) ? 'manha' : (h >= 12 && h < 18) ? 'tarde' : 'noite';
  var TURNOS = {
    manha: { frase: 'Hora de começar o dia com Deus.', rotulo: 'Orar agora: oração de gratidão ao acordar', href: 'oracao/1.html' },
    tarde: { frase: 'Hora de uma pausa para ouvir Deus.', rotulo: 'Ler agora: Salmo 121, meu socorro vem do Senhor', href: 'salmo/121.html' },
    noite: { frase: 'Hora de entregar o dia ao Senhor.', rotulo: 'Orar agora: paz e sono tranquilo', href: 'oracao/11.html' }
  };
  var hero = $('.hero');
  if (hero) hero.setAttribute('data-turno', turno === 'manha' ? 'manha' : turno);
  $$('[data-hora-href]').forEach(function (a) { a.setAttribute('href', root + TURNOS[turno].href); });
  $$('[data-hora-rotulo]').forEach(function (e) { e.textContent = TURNOS[turno].rotulo; });
  $$('[data-hora-frase]').forEach(function (e) { e.textContent = TURNOS[turno].frase; });

  function relogio() {
    var d = new Date();
    var hh = isNaN(horaParam) ? d.getHours() : horaParam;
    $$('[data-relogio]').forEach(function (e) { e.textContent = pad(hh) + ':' + pad(d.getMinutes()); });
    $$('[data-data]').forEach(function (e) {
      var s = SEMANA[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()];
      e.textContent = s.charAt(0).toUpperCase() + s.slice(1);
    });
  }
  relogio();
  setInterval(relogio, 20000);

  /* ---------- devocional de hoje ---------- */
  if (D.temas) {
    var dd = devDoDia(now);
    $$('[data-dev-titulo]').forEach(function (e) { e.textContent = dd.tema.titulo; });
    $$('[data-dev-dia]').forEach(function (e) { e.textContent = 'Dia ' + dd.n + ' de 365'; });
    $$('[data-dev-versiculo]').forEach(function (e) { e.textContent = '“' + dd.tema.versiculoTexto + '”'; });
    $$('[data-dev-ref]').forEach(function (e) { e.textContent = dd.tema.versiculo; });
    $$('[data-dev-resumo]').forEach(function (e) { e.textContent = dd.tema.resumo; });
    $$('[data-dev-href]').forEach(function (a) { a.setAttribute('href', dd.url); });
    $$('[data-dev-wa]').forEach(function (a) {
      a.setAttribute('href', wa('Devocional de hoje: ' + dd.tema.titulo + '\n\n“' + dd.tema.versiculoTexto + '” (' + dd.tema.versiculo + ')\n\nLeia: https://ahoracomjesus.com.br/devocional/dia-' + dd.n + '.html'));
    });
  }

  /* ---------- versículo do dia ---------- */
  if (D.versiculos) {
    var v = D.versiculos[(diaDoAno(now) - 1) % D.versiculos.length];
    $$('[data-vers-texto]').forEach(function (e) { e.textContent = '“' + v[0] + '”'; });
    $$('[data-vers-ref]').forEach(function (e) { e.textContent = v[1]; });
    $$('[data-vers-wa]').forEach(function (a) { a.setAttribute('href', wa('Versículo do dia\n\n“' + v[0] + '”\n' + v[1] + '\n\nhttps://ahoracomjesus.com.br/versiculos.html')); });
  }

  /* ---------- entrada dos blocos ---------- */
  $$('.prose > *, .ticks li, .cover, .price, .pix, .quiz, .verses li, .list-head, .tabs, .searchbar, .chips, .cad-form, .cad-copy').forEach(function (el, i) { if (!el.hasAttribute('data-r') && i < 400) el.setAttribute('data-r', ''); });
  var alvos = $$('[data-r], .shutter');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { (e.target._alvo || e.target).classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    alvos.forEach(function (el) {
      // clip-path zera a área visível do próprio elemento: observa o pai
      if (el.classList.contains('shutter') && el.parentElement) { el.parentElement._alvo = el; io.observe(el.parentElement); }
      else io.observe(el);
    });
  } else { alvos.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- cookies ---------- */
  var ck = $('.cookie');
  if (ck) {
    var KEY = 'ahcj_cookie_consent';
    try { if (!localStorage.getItem(KEY)) ck.classList.add('show'); } catch (e) { ck.classList.add('show'); }
    $$('[data-cookie]', ck).forEach(function (b) {
      b.addEventListener('click', function () {
        try { localStorage.setItem(KEY, b.getAttribute('data-cookie')); } catch (e) {}
        ck.classList.remove('show');
      });
    });
  }

  /* ---------- formulários (PHP no HostGator) ---------- */
  $$('form[data-ajax]').forEach(function (f) {
    var msg = $('.form-msg', f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var btn = $('button[type=submit]', f);
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Enviando…';
      msg.className = 'form-msg'; msg.textContent = '';
      fetch(f.getAttribute('action'), { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
        .then(function (r) {
          if (r.ok) { msg.className = 'form-msg ok'; msg.textContent = r.j.message || 'Enviado com sucesso. Deus abençoe!'; f.reset(); }
          else { msg.className = 'form-msg err'; msg.textContent = (r.j && r.j.message) || 'Não foi possível enviar agora. Tente novamente.'; }
        })
        .catch(function () { msg.className = 'form-msg err'; msg.textContent = 'Sem conexão com o servidor. Tente novamente em instantes.'; })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  });

  /* ---------- calendário de devocionais: um mês por vez ---------- */
  var meses = $$('.days-month');
  if (meses.length) {
    var tabs = $$('.tabs a');
    var mostrar = function (id) {
      meses.forEach(function (m) { m.hidden = m.id !== id; });
      tabs.forEach(function (t) { t.setAttribute('aria-current', t.getAttribute('href') === '#' + id ? 'true' : 'false'); });
    };
    var inicial = MESES[now.getMonth()];
    var hash = location.hash.replace('#', '');
    mostrar(MESES.indexOf(hash) >= 0 ? hash : inicial);
    tabs.forEach(function (t) {
      t.addEventListener('click', function (e) { e.preventDefault(); var id = t.getAttribute('href').slice(1); mostrar(id); history.replaceState(null, '', '#' + id); });
    });
  }

  /* ---------- salmos: busca e filtro ---------- */
  var lista = $('.salmos');
  if (lista) {
    var itens = $$('li', lista), q = $('#busca-salmo'), chips = $$('.chip'), vazio = $('.empty');
    var tema = 'todos';
    var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var filtrar = function () {
      var t = norm(q.value.trim()), vis = 0;
      itens.forEach(function (li) {
        var ok = (tema === 'todos' || li.getAttribute('data-tema') === tema) && (!t || norm(li.getAttribute('data-busca')).indexOf(t) >= 0);
        li.hidden = !ok; if (ok) vis++;
      });
      vazio.classList.toggle('show', vis === 0);
    };
    q.addEventListener('input', filtrar);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        tema = c.getAttribute('data-tema');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        filtrar();
      });
    });
    $('#form-busca') && $('#form-busca').addEventListener('submit', function (e) {
      e.preventDefault();
      var n = parseInt(q.value, 10);
      if (n >= 1 && n <= 150) location.href = root + 'salmo/' + n + '.html';
    });
  }

  /* ---------- Pix (BR Code estático válido) ---------- */
  function tlv(id, val) { var l = String(val.length); if (l.length < 2) l = '0' + l; return id + l + val; }
  function crc16(s) {
    var crc = 0xFFFF;
    for (var i = 0; i < s.length; i++) {
      crc ^= s.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    var hx = crc.toString(16).toUpperCase(); while (hx.length < 4) hx = '0' + hx; return hx;
  }
  function pixPayload(p, valor) {
    var conta = tlv('00', 'br.gov.bcb.pix') + tlv('01', p.chave);
    var s = tlv('00', '01') + tlv('01', '11') + tlv('26', conta) + tlv('52', '0000') + tlv('53', '986') +
      tlv('54', valor) + tlv('58', 'BR') + tlv('59', p.recebedor.substring(0, 25)) + tlv('60', p.cidade.substring(0, 15)) +
      tlv('62', tlv('05', '***')) + '6304';
    return s + crc16(s);
  }
  var pc = $('#pix-code');
  if (pc && D.pix && D.ebook) {
    pc.textContent = pixPayload(D.pix, D.ebook.preco.replace(',', '.'));
    var cp = $('#pix-copiar'), st = $('#pix-status');
    cp && cp.addEventListener('click', function () {
      var t = pc.textContent;
      var ok = function () { st.textContent = 'Código Pix copiado. Cole no app do seu banco.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { st.textContent = 'Selecione o código acima e copie.'; });
      else { var r = document.createRange(); r.selectNodeContents(pc); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); st.textContent = 'Código selecionado. Copie e cole no app do seu banco.'; }
    });
  }

  /* ---------- rodada rápida na página inicial ---------- */
  var mini = $('#mini-quiz');
  if (mini && D.banco) {
    var q0 = D.banco[(diaDoAno(now) - 1) % D.banco.length];
    var op = q0.opcoes.slice();
    for (var i = op.length - 1; i > 0; i--) { var j = (diaDoAno(now) * (i + 3)) % (i + 1); var tmp = op[i]; op[i] = op[j]; op[j] = tmp; }
    $('.quiz__q', mini).textContent = '“' + q0.texto + '”';
    var box = $('.quiz__opts', mini), fb = $('.quiz__fb', mini);
    op.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'quiz__opt'; b.textContent = o;
      b.addEventListener('click', function () {
        $$('.quiz__opt', box).forEach(function (x) { x.disabled = true; if (x.textContent === q0.resposta) x.classList.add('ok'); });
        if (o === q0.resposta) fb.textContent = 'Acertou! ' + q0.explicacao; else { b.classList.add('no'); fb.textContent = 'Quase. É ' + q0.resposta + '. ' + q0.explicacao; }
      });
      box.appendChild(b);
    });
  }

  /* ---------- jogo bíblico completo ---------- */
  var jogo = $('#jogo');
  if (jogo && D.banco) {
    var TOTAL = 15, baralho = [], rodada = 0, pontos = 0, acertos = 0, atual = null, respondeu = false, dica = false;
    var els = {
      tema: $('#tema'), dif: $('#dif'), q: $('#q-titulo'), intro: $('#q-intro'), texto: $('#q-texto'), opts: $('#q-opts'),
      fb: $('#q-fb'), hint: $('#q-hint'), score: $('#st-pontos'), round: $('#st-rodada'), best: $('#st-melhor'),
      bHint: $('#b-dica'), bNext: $('#b-prox'), bStart: $('#b-iniciar'), bShare: $('#b-share')
    };
    var embaralhar = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    var melhor = function () { try { return Number(localStorage.getItem('ahcj_best_bible_game') || 0); } catch (e) { return 0; } };
    var atualizaPainel = function () { els.score.textContent = pontos; els.round.textContent = Math.min(rodada + 1, TOTAL) + ' de ' + TOTAL; els.best.textContent = melhor(); };
    var iniciar = function () {
      var t = els.tema.value;
      var base = t === 'misto' ? D.banco : D.banco.filter(function (x) { return x.tema === t; });
      var n = els.dif.value === 'facil' ? 8 : els.dif.value === 'desafio' ? 14 : 10;
      var ciclo = []; while (ciclo.length < Math.max(n, TOTAL)) ciclo = ciclo.concat(embaralhar(base));
      baralho = ciclo.slice(0, TOTAL); rodada = 0; pontos = 0; acertos = 0;
      els.bShare.hidden = true; els.bStart.textContent = 'Reiniciar'; mostrar();
    };
    var mostrar = function () {
      atual = baralho[rodada]; respondeu = false; dica = false;
      els.q.textContent = atual.tipo === 'referencia' ? 'Qual é a referência?' : 'Qual é a resposta correta?';
      els.intro.textContent = atual.tipo === 'referencia' ? 'Leia o trecho e escolha onde ele aparece.' : 'Leia a pista bíblica e escolha a alternativa correta.';
      els.texto.textContent = atual.texto; els.fb.textContent = ''; els.hint.textContent = '';
      els.opts.innerHTML = '';
      embaralhar(atual.opcoes).forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'quiz__opt'; b.textContent = o;
        b.addEventListener('click', function () { responder(o, b); }); els.opts.appendChild(b);
      });
      els.bNext.hidden = true; els.bHint.hidden = false; atualizaPainel();
    };
    var responder = function (o, b) {
      if (respondeu) return; respondeu = true;
      $$('.quiz__opt', els.opts).forEach(function (x) { x.disabled = true; if (x.textContent === atual.resposta) x.classList.add('ok'); });
      if (o === atual.resposta) { acertos++; pontos += dica ? 5 : 10; els.fb.innerHTML = '<strong>Acertou!</strong> ' + atual.explicacao; }
      else { b.classList.add('no'); els.fb.innerHTML = '<strong>Quase.</strong> A resposta correta é ' + atual.resposta + '. ' + atual.explicacao; }
      els.bHint.hidden = true; els.bNext.hidden = false; els.bNext.textContent = rodada + 1 >= TOTAL ? 'Ver resultado' : 'Próxima'; atualizaPainel();
    };
    var fim = function () {
      var rec = melhor(); if (pontos > rec) { try { localStorage.setItem('ahcj_best_bible_game', pontos); } catch (e) {} }
      els.q.textContent = pontos >= 110 ? 'Excelente jornada!' : pontos >= 75 ? 'Muito bem!' : 'Continue praticando';
      els.intro.textContent = 'Você terminou o desafio com ' + acertos + ' acertos.';
      els.texto.textContent = 'Pontuação final: ' + pontos + ' pontos.'; els.opts.innerHTML = ''; els.fb.textContent = '';
      els.bNext.hidden = true; els.bHint.hidden = true; els.bShare.hidden = false; atualizaPainel();
      els.bShare.setAttribute('href', wa('Fiz ' + pontos + ' pontos no Jogo Bíblico da A Hora com Jesus. Consegue me superar?\nhttps://ahoracomjesus.com.br/jogo-biblico.html'));
    };
    els.bStart.addEventListener('click', iniciar);
    els.bHint.addEventListener('click', function () { if (!atual || respondeu) return; dica = true; els.hint.textContent = 'Dica: ' + atual.dica; });
    els.bNext.addEventListener('click', function () { rodada++; if (rodada >= TOTAL) fim(); else mostrar(); });
    atualizaPainel();
  }
})();
