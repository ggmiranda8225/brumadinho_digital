// Gera o site estático em ./dist (pronto para subir no HostGator / public_html)
// Uso: node build/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACOES, VERSICULOS, LEGAL, SOBRE, GUIA_ORACAO } from './content.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf8'));
const SITE = 'https://ahoracomjesus.com.br';
const EMAIL = 'contato@ahoracomjesus.com.br';
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const ADSENSE = 'ca-pub-4051316824579160';

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (rel, content) => { const f = path.join(DIST, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
const copyDir = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const e of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, e.name), b = path.join(to, e.name); e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b); } };
const hasImg = n => fs.existsSync(path.join(SRC, 'img', n));
const pages = []; // para o sitemap

/* ---------- imagens (se faltar o arquivo, cai para o círculo dourado) ---------- */
const IMG = { galileia: 'galileia.jpg', oliveiras: 'oliveiras.jpg', noite: 'noite.jpg', david: 'david.jpg' };
const bg = (root, key, pos = 'center') => hasImg(IMG[key]) ? `style="background-image:url(${root}assets/img/${IMG[key]});background-position:${pos}"` : '';

/* ---------- limpeza do HTML legado ---------- */
function limpar(html, { oracao = false } = {}) {
  let h = html
    .replace(/<div class="termosRelacionados">[\s\S]*?<\/div>/g, '')
    .replace(/<h2>[\s\S]*?<\/h2>/, '')
    .replace(/<h3>(Oração[^<]*|Oração de[^<]*)<\/h3>\s*(?=<p><em>)/, '')
    .replace(/<p><em>[\s\S]*?<\/em><\/p>/, '')
    .replace(/ style="[^"]*"/g, '')
    .replace(/<h3>/g, '<h2>').replace(/<\/h3>/g, '</h2>');
  h = h.replace(/<div class="article-box">([\s\S]*?)<\/div>/g, (m, inner) => {
    const isPrayer = /<strong>Oração:<\/strong>/.test(inner);
    return `<div class="${isPrayer ? 'prayer' : 'note'}">${inner.replace(/<strong>Oração:<\/strong>\s*/, '')}</div>`;
  });
  if (oracao) h = h.replace(/<div class="article-box">/g, '<div class="prayer">');
  return h.trim();
}
function limparOracao(html) {
  let h = html.replace(/ style="[^"]*"/g, '').replace(/<h3>[\s\S]*?<\/h3>/, '').replace(/<p><em>[\s\S]*?<\/em><\/p>/, '');
  h = h.replace(/<div class="article-box">/g, '<div class="prayer">');
  return h.trim();
}

/* ---------- peças compartilhadas ---------- */
const MARK = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#FF6A3D"/><rect x="17.5" y="7" width="5" height="26" rx="2.5" fill="#2B1A5C"/><rect x="10" y="14" width="20" height="5" rx="2.5" fill="#2B1A5C"/></svg>`;
const ARROW = `<svg class="cta__arrow" viewBox="0 0 48 48" aria-hidden="true"><path d="M12 36 L36 12 M16 12 H36 V32" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const NAV = [['devocionais.html', 'Devocionais'], ['oracoes.html', 'Orações'], ['salmos.html', 'Salmos'], ['versiculos.html', 'Versículos'], ['ebooks.html', 'eBook 365 Dias'], ['jogo-biblico.html', 'Jogo bíblico']];

function nav(root, current) {
  return `<nav class="nav" aria-label="Principal">
  <a class="brand" href="${root}index.html" aria-label="A Hora com Jesus, página inicial">${MARK}<span>A Hora com Jesus</span></a>
  <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu"><span></span></button>
  <div class="nav__links" id="menu">
    ${NAV.map(([h, t]) => `<a href="${root}${h}"${current === h ? ' aria-current="page"' : ''}>${t}</a>`).join('\n    ')}
    <a class="btn" href="${root}index.html#cadastro">Receber devocional</a>
  </div>
</nav>`;
}

const CREDITS = fs.existsSync(path.join(__dirname, 'credits.html')) ? fs.readFileSync(path.join(__dirname, 'credits.html'), 'utf8') : '';

function footer(root) {
  return `<footer class="footer">
  <svg class="footer__mark" viewBox="0 0 1200 300" role="img" aria-label="A Hora com Jesus">
    <circle cx="150" cy="150" r="150" fill="#FF6A3D"/>
    <rect x="124" y="52" width="52" height="206" rx="26" fill="#2B1A5C"/>
    <rect x="62" y="104" width="176" height="52" rx="26" fill="#2B1A5C"/>
    <text x="340" y="140" font-family="Bricolage Grotesque, Arial, sans-serif" font-weight="700" font-size="150" letter-spacing="-4" fill="#F2EFFB">A Hora</text>
    <text x="340" y="290" font-family="Bricolage Grotesque, Arial, sans-serif" font-weight="700" font-size="150" letter-spacing="-4" fill="#FF6A3D">com Jesus</text>
  </svg>
  <div class="footer__cols">
    <div class="footer__links">
      <div><h3>Conteúdo</h3><ul>
        <li><a href="${root}devocionais.html">Devocional diário</a></li>
        <li><a href="${root}oracoes.html">Orações</a></li>
        <li><a href="${root}versiculos.html">Versículo do dia</a></li>
        <li><a href="${root}salmos.html">Salmos</a></li></ul></div>
      <div><h3>Projetos</h3><ul>
        <li><a href="${root}ebooks.html">eBook 365 Dias</a></li>
        <li><a href="${root}jogo-biblico.html">Jogo bíblico</a></li>
        <li><a href="${root}index.html#cadastro">Receber por e-mail</a></li></ul></div>
      <div><h3>Institucional</h3><ul>
        <li><a href="${root}sobre.html">Sobre</a></li>
        <li><a href="${root}contato.html">Contato</a></li>
        <li><a href="${root}privacidade.html">Privacidade</a></li>
        <li><a href="${root}termos.html">Termos de uso</a></li>
        <li><a href="${root}politica-comercial.html">Política comercial</a></li></ul></div>
      <div><h3>Redes</h3><ul>
        <li><a href="https://www.instagram.com/ahoracomjesus" rel="noopener" target="_blank">Instagram</a></li>
        <li><a href="https://www.tiktok.com/@ahoracomjesus" rel="noopener" target="_blank">TikTok</a></li></ul></div>
    </div>
    <div class="footer__contact">
      <h3>Fale com a gente</h3>
      <a href="mailto:${EMAIL}">${EMAIL}</a>
      <p class="small">Respondemos em até 2 dias úteis.</p>
    </div>
  </div>
  <p class="footer__note">Os conteúdos da A Hora com Jesus têm finalidade devocional, reflexiva e espiritual. Eles não substituem aconselhamento pastoral, psicológico, médico, jurídico ou profissional quando necessário.</p>
  ${CREDITS}
  <div class="footer__last">
    <span class="small">© ${new Date().getFullYear()} A Hora com Jesus. Uma palavra de fé para o seu dia.</span>
    <a class="btn btn--gold" href="${root}index.html#cadastro">Receber devocional</a>
  </div>
</footer>`;
}

function head({ root, title, desc, path: p, type = 'website', extra = '' }) {
  const canon = `${SITE}/${p === 'index.html' ? '' : p}`;
  return `<!DOCTYPE html>
<html lang="pt-BR" data-root="${root}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#2B1A5C">
<meta property="og:site_name" content="A Hora com Jesus">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${SITE}/assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="google-adsense-account" content="${ADSENSE}">
<link rel="icon" type="image/svg+xml" href="${root}assets/img/favicon.svg">
<link rel="apple-touch-icon" href="${root}assets/img/apple-touch-icon.png">
<link rel="preload" href="${root}assets/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}assets/fonts/instrument.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/site.css?v=${BUILD_DATE}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>
${extra}
</head>`;
}

function shell({ root = '', title, desc, path: p, current, body, bodyClass = '', extra = '', type, scripts = true }) {
  pages.push(p);
  return `${head({ root, title, desc, path: p, extra, type })}
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
<div class="cookie" role="dialog" aria-label="Aviso de cookies">
  <p>Usamos cookies para melhorar sua experiência e entender como o site é usado. Saiba mais na <a class="link" href="${root}privacidade.html">Política de Privacidade</a>.</p>
  <button class="btn btn--gold" type="button" data-cookie="accepted">Aceitar</button>
  <button class="btn btn--ghost" type="button" data-cookie="declined">Recusar</button>
</div>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
${body.replace('%%NAV%%', nav(root, current))}
${footer(root)}
<script src="${root}assets/js/data.js?v=${BUILD_DATE}"></script>
<script src="${root}assets/js/site.js?v=${BUILD_DATE}"></script>
</body>
</html>
`;
}

const ALT = { galileia: 'Nascer do sol sobre o Mar da Galileia', oliveiras: 'Oliveiras em pintura de Vincent van Gogh', noite: 'Céu estrelado em pintura de Vincent van Gogh', david: 'O rei Davi, o salmista, em gravura do século XIX' };
const asidePic = (root, key) => hasImg(IMG[key]) ? `<div class="circle-img" style="width:min(100%,180px)"><img src="${root}assets/img/${IMG[key]}" width="360" height="360" alt="${ALT[key]}" loading="lazy"></div>` : '';
function phead({ root, current, h1, lead, article = false, light = false, pic = 'galileia' }) {
  const img = hasImg(IMG[pic]) ? `<img src="${root}assets/img/${IMG[pic]}" width="720" height="720" alt="${ALT[pic]}">` : '';
  return `<header class="phead${article ? ' phead--article' : ''}${light ? ' phead--cream' : ''}">
  <div class="phead__sun">${img}</div>
  %%NAV%%
  <div class="phead__body">
    <h1>${h1}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
  </div>
</header>`;
}

function cadastro(root, id = 'cadastro') {
  const pic = hasImg(IMG.noite) ? `<div class="circle-img" style="margin-top:48px;width:min(100%,260px)"><img src="${root}assets/img/${IMG.noite}" width="520" height="520" alt="Céu estrelado em pintura de Vincent van Gogh" loading="lazy"></div>` : '';
  return `<section class="section field--navy" id="${id}" aria-labelledby="${id}-t">
  <div class="wrap grid">
    <div style="grid-column:1 / span 5" class="cad-copy" data-r>
      <h2 id="${id}-t">Uma palavra de Deus todos os dias</h2>
      <p class="lead" style="margin-top:28px">Receba orações, versículos, desafios bíblicos e o devocional do dia no seu e-mail e no WhatsApp. Gratuito, com privacidade respeitada.</p>
      ${pic}
    </div>
    <form class="cad-form" style="grid-column:7 / span 6;display:grid;gap:20px" action="${root}subscribe.php" method="post" data-ajax novalidate data-r>
      <div class="field"><label for="${id}-nome">Seu nome</label><input id="${id}-nome" name="nome" autocomplete="name" required minlength="2"></div>
      <div class="field"><label for="${id}-email">E-mail</label><input id="${id}-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="${id}-wpp">WhatsApp com DDD</label><input id="${id}-wpp" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" required minlength="10"></div>
      <label class="check"><input type="checkbox" name="consent" value="1" required><span>Concordo em receber mensagens devocionais e conteúdos da A Hora com Jesus. Meus dados são tratados conforme a <a class="link" href="${root}privacidade.html">Política de Privacidade</a>.</span></label>
      <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn--gold" type="submit" style="justify-self:start">Quero receber minha oração diária</button>
      <p class="form-msg" role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`;
}

const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/* =========================================================
   PÁGINA INICIAL
   ========================================================= */
function home() {
  const root = '';
  const manha = ORACOES.manha, noite = ORACOES.noite;
  const item = (it, key, i) => `<li data-r style="--i:${i % 2}"><span class="bullet" ${bg(root, key, ['20% 30%', '60% 40%', '85% 60%', '40% 75%', '10% 55%', '70% 20%'][i % 6])} aria-hidden="true"></span>
      <a href="oracao/${it[0]}.html"><b>${it[1]}</b><p>${it[2]}</p></a></li>`;
  const salmosDest = [[23, 'O Senhor é meu pastor', 'Confiança'], [91, 'À sombra do Altíssimo', 'Proteção'], [121, 'Meu socorro vem do Senhor', 'Proteção'], [27, 'O Senhor é minha luz', 'Coragem'], [46, 'Deus é refúgio e fortaleza', 'Proteção']];
  const e = DATA.ebook;
  const body = `
<header class="hero" data-turno="manha">
  <div class="hero__sun" aria-hidden="true"></div>
  %%NAV%%
  <div class="hero__body">
    <h1>A Hora<br>com Jesus</h1>
    <p class="lead">Devocional diário, orações, Salmos e o eBook 365 Dias com Jesus: uma pausa de poucos minutos em qualquer hora do dia.</p>
    <div class="hero__actions">
      <a class="btn" data-dev-href href="devocionais.html">Ler o devocional de hoje</a>
      <a class="link" href="#cadastro">Receber por e-mail</a>
    </div>
  </div>
  <div class="hero__live">
    <div class="time" data-relogio aria-label="Hora atual">--:--</div>
    <div class="date" data-data>Hoje</div>
    <p class="turn" data-hora-frase>Hora de começar o dia com Deus.</p>
    <a data-hora-href href="oracao/1.html"><span data-hora-rotulo>Orar agora: oração de gratidão ao acordar</span>&nbsp;→</a>
  </div>
</header>

<main id="conteudo">
<section class="field--cream" aria-label="Apresentação">
  <p class="statement" data-r>Cada hora do dia tem uma palavra: <span class="thumb-inline" ${bg(root, 'galileia', '50% 60%')} role="img" aria-label="Nascer do sol"></span>a oração ao acordar, <span class="thumb-inline" ${bg(root, 'oliveiras')} role="img" aria-label="Oliveiras"></span>o salmo da pausa e <span class="thumb-inline" ${bg(root, 'noite')} role="img" aria-label="Céu da noite"></span>o descanso entregue a Deus.</p>
</section>

<section class="field--white" id="hoje" aria-labelledby="hoje-t">
  <div class="today">
    <div class="today__pic"><div class="circle-img shutter">${hasImg(IMG.galileia) ? `<img src="assets/img/${IMG.galileia}" width="900" height="900" alt="Nascer do sol sobre o Mar da Galileia" loading="lazy">` : ''}</div></div>
    <div class="today__text">
      <h2 id="hoje-t" data-r>Devocional de hoje</h2>
      <p class="date" data-r style="--i:1"><span data-dev-dia>Dia 1 de 365</span> · <span data-data>Hoje</span></p>
      <p class="verse" data-r style="--i:2" data-dev-versiculo>“Lâmpada para os meus pés é tua palavra e luz para o meu caminho.”</p>
      <p class="desc" data-r style="--i:3"><strong data-dev-titulo>Devocional</strong>. <span data-dev-resumo>Uma palavra nova para começar o dia com fé.</span></p>
      <div class="today__actions" data-r style="--i:4">
        <a class="btn" data-dev-href href="devocionais.html">Ler devocional completo</a>
        <a class="btn btn--ghost" data-dev-wa href="https://wa.me/" target="_blank" rel="noopener">Compartilhar no WhatsApp</a>
      </div>
    </div>
  </div>
</section>

<section class="section" id="oracoes" aria-labelledby="oracoes-t">
  <div class="wrap">
    <h2 id="oracoes-t" style="max-width:14ch;margin-bottom:96px" data-r>Orações para cada momento</h2>
    <div class="list-head"><h3>${manha.nome}</h3><span>${manha.itens.length} orações</span></div>
    <ul class="menu">${manha.itens.map((it, i) => item(it, 'galileia', i)).join('')}</ul>
    <div class="list-head"><h3>${noite.nome}</h3><span>${noite.itens.length} orações</span></div>
    <ul class="menu" style="margin-bottom:0">${noite.itens.map((it, i) => item(it, 'noite', i)).join('')}</ul>
  </div>
</section>

<section class="section field--night" id="salmos" aria-labelledby="salmos-t">
  <div class="wrap grid">
    <div style="grid-column:1 / span 5" data-r>
      <h2 id="salmos-t">Os 150 Salmos, um a um</h2>
      <p class="lead" style="margin-top:28px">Pesquise por número ou tema: proteção, gratidão, ansiedade, família, livramento e esperança. Cada Salmo vem com reflexão, aplicação e oração.</p>
      <p style="margin-top:36px"><a class="btn btn--gold" href="salmos.html">Ver todos os Salmos</a></p>
      ${hasImg(IMG.david) ? `<div class="circle-img" style="margin-top:56px;width:min(100%,320px)"><img src="assets/img/${IMG.david}" width="640" height="640" alt="O rei Davi, o salmista, em gravura do século XIX" loading="lazy"></div>` : ''}
    </div>
    <ul class="big-list" style="grid-column:7 / span 6" data-r>
      ${salmosDest.map(s => `<li><a href="salmo/${s[0]}.html">Salmo ${s[0]}: ${s[1]}</a></li>`).join('')}
    </ul>
  </div>
</section>

<section class="section field--cream2" id="versiculo" aria-labelledby="vers-t">
  <div class="wrap">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:32px;margin-bottom:56px">
      <h2 id="vers-t" data-r>Versículo do dia</h2>
      ${hasImg(IMG.oliveiras) ? `<div class="circle-img shutter" style="width:clamp(120px,16vw,220px);flex:none"><img src="assets/img/${IMG.oliveiras}" width="440" height="440" alt="Oliveiras em pintura de Vincent van Gogh" loading="lazy"></div>` : ''}
    </div>
    <blockquote style="margin:0;--i:1" data-r>
      <p class="verse-big" data-vers-texto>“Porque Deus nos deu o espírito não de covardia, mas de poder, de amor e de moderação.”</p>
      <cite data-vers-ref>2 Timóteo 1:7</cite>
    </blockquote>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:44px">
      <a class="btn" data-vers-wa href="https://wa.me/" target="_blank" rel="noopener">Compartilhar no WhatsApp</a>
      <a class="btn btn--ghost" href="versiculos.html">Versículos por tema</a>
    </div>
  </div>
</section>

<section class="section field--white" id="jogo-biblico" aria-labelledby="jogo-t">
  <div class="wrap grid">
    <div style="grid-column:1 / span 5" data-r>
      <h2 id="jogo-t">Teste sua memória bíblica</h2>
      <p class="lead" style="margin-top:28px">Uma rodada rápida para adivinhar Salmos, versículos e referências. Jogue sozinho, com a família ou envie o desafio a um amigo.</p>
      <p style="margin-top:36px"><a class="btn" href="jogo-biblico.html">Jogar os 15 desafios</a></p>
    </div>
    <div style="grid-column:7 / span 6" id="mini-quiz" class="quiz" data-r>
      <p class="quiz__q">Qual é a referência?</p>
      <div class="quiz__opts"></div>
      <p class="quiz__fb" role="status" aria-live="polite"></p>
    </div>
  </div>
</section>

<section class="section" id="ebook" aria-labelledby="ebook-t">
  <div class="wrap">
    <h2 id="ebook-t" style="margin-bottom:64px;max-width:12ch" data-r>${e.titulo}</h2>
    <div class="ebook">
      <div class="cover" data-r aria-hidden="true"><b>365</b><span>Dias com<br>Jesus</span></div>
      <div style="display:grid;gap:28px;align-content:end;--i:1" data-r>
        <p class="lead" style="max-width:40ch">${e.descricao}</p>
        <ul class="ticks">${e.beneficios.map(b => `<li><span class="dot"></span><span>${b}</span></li>`).join('')}</ul>
        <p class="price"><s>R$ ${e.precoAntigo}</s>R$ ${e.preco}</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn" href="ebooks.html#pix">Comprar por Pix</a><a class="btn btn--ghost" href="ebooks.html">Ver detalhes</a></div>
      </div>
    </div>
  </div>
</section>

${cadastro(root)}

<a class="cta" data-hora-href href="oracoes.html" aria-label="Orar agora: abrir a oração desta hora do dia">
  <span class="cta__txt">Abra a oração que combina com esta hora do dia.</span>
  ${ARROW}
  <span class="cta__word" aria-hidden="true">Orar</span>
</a>
</main>`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'A Hora com Jesus', url: SITE + '/', inLanguage: 'pt-BR', description: 'Devocional diário, orações, Salmos, versículos e o eBook 365 Dias com Jesus.' })}</script>`;
  return shell({ root, title: 'A Hora com Jesus | Devocional Diário, Orações e Versículo do Dia', desc: 'Devocional diário com data automática, orações, Salmos explicados, versículos e o eBook 365 Dias com Jesus para fortalecer sua caminhada com Deus.', path: 'index.html', body, extra: ld });
}
write('index.html', home());

/* =========================================================
   DEVOCIONAIS
   ========================================================= */
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
{
  const root = '';
  const porMes = MESES.map(m => DATA.devocionais.filter(d => d.mes === m));
  const body = `
${phead({ root, current: 'devocionais.html', pic: 'galileia', h1: 'Devocional diário', lead: 'Uma palavra para cada dia do ano: versículo, reflexão, passos práticos e oração.' })}
<main id="conteudo">
<section class="field--white" aria-labelledby="hoje-t">
  <div class="today">
    <div class="today__pic"><div class="circle-img shutter">${hasImg(IMG.galileia) ? `<img src="assets/img/${IMG.galileia}" width="900" height="900" alt="Nascer do sol sobre o Mar da Galileia" loading="lazy">` : ''}</div></div>
    <div class="today__text">
      <h2 id="hoje-t">Hoje</h2>
      <p class="date"><span data-dev-dia>Dia 1 de 365</span> · <span data-data>Hoje</span></p>
      <p class="verse" data-dev-versiculo></p>
      <p class="desc"><strong data-dev-titulo></strong>. <span data-dev-resumo></span></p>
      <div class="today__actions"><a class="btn" data-dev-href href="#janeiro">Ler devocional completo</a><a class="btn btn--ghost" data-dev-wa href="https://wa.me/" target="_blank" rel="noopener">Compartilhar no WhatsApp</a></div>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="todos-t">
  <div class="wrap">
    <h2 id="todos-t" style="margin-bottom:48px">Todos os dias do ano</h2>
    <div class="tabs" role="navigation" aria-label="Meses">${MESES.map(m => `<a href="#${slug(m)}">${m}</a>`).join('')}</div>
    ${porMes.map((arr, i) => `<section class="days-month" id="${slug(MESES[i])}" aria-labelledby="m-${i}">
      <div class="list-head"><h2 id="m-${i}" style="font-size:clamp(32px,3.4vw,50px)">${MESES[i]}</h2><span>${arr.length} devocionais</span></div>
      <ul class="days">${arr.map(d => `<li><a href="devocional/dia-${d.id}.html"><span class="n">${d.dia}</span><span><b>${esc(d.titulo.replace(/^Dia \d+ - /, ''))}</b><small>${esc(d.versiculo)} · ${esc(d.categoria)}</small></span></a></li>`).join('')}</ul>
    </section>`).join('\n')}
  </div>
</section>
${cadastro(root)}
</main>`;
  write('devocionais.html', shell({ root, title: 'Devocional Diário | A Hora com Jesus', desc: 'Devocional diário com versículo, reflexão, passos práticos e oração para cada dia do ano. Comece o dia com uma palavra de Deus.', path: 'devocionais.html', current: 'devocionais.html', body }));
}

/* páginas de cada dia */
for (const d of DATA.devocionais) {
  const root = '../';
  const t = d.titulo.replace(/^Dia \d+ - /, '');
  const prev = DATA.devocionais[d.id - 2], next = DATA.devocionais[d.id];
  const body = `
${phead({ root, current: 'devocionais.html', h1: esc(t), article: true, pic: ['galileia','oliveiras','noite'][d.id % 3] })}
<main id="conteudo" class="article">
  <aside class="article__side">
    ${asidePic(root, ['oliveiras','noite','galileia'][d.id % 3])}
    <h2>Versículo do dia</h2>
    <p class="ref">Dia ${d.id} de 365 · ${d.dia} de ${d.mes.toLowerCase()}</p>
    <p class="verse">“${esc(d.versiculoTexto)}”</p>
    <p class="ref">${esc(d.versiculo)}</p>
    <p><a class="btn btn--ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${t}\n\n“${d.versiculoTexto}” (${d.versiculo})\n\n${SITE}/devocional/dia-${d.id}.html`)}">Compartilhar</a></p>
  </aside>
  <article class="prose">
    ${limpar(d.html)}
    <p class="pager">${prev ? `<a class="btn btn--ghost" href="dia-${prev.id}.html">← Dia ${prev.id}</a>` : '<span></span>'}${next ? `<a class="btn" href="dia-${next.id}.html">Dia ${next.id} →</a>` : ''}</p>
  </article>
</main>
${cadastro(root)}`;
  write(`devocional/dia-${d.id}.html`, shell({ root, title: `${t} | Devocional do Dia ${d.id} | A Hora com Jesus`, desc: `${d.resumo} ${d.versiculo}.`.slice(0, 300), path: `devocional/dia-${d.id}.html`, current: 'devocionais.html', body, type: 'article' }));
}

/* =========================================================
   ORAÇÕES
   ========================================================= */
{
  const root = '';
  const item = (it, key, i) => `<li><span class="bullet" ${bg(root, key, ['20% 30%', '60% 40%', '85% 60%', '40% 75%', '10% 55%', '70% 20%'][i % 6])} aria-hidden="true"></span><a href="oracao/${it[0]}.html"><b>${it[1]}</b><p>${it[2]}</p></a></li>`;
  const body = `
${phead({ root, current: 'oracoes.html', pic: 'noite', h1: 'Orações poderosas', lead: 'Para a manhã, para a noite e para os momentos difíceis: fale com Deus com fé, verdade e constância.' })}
<main id="conteudo">
<section class="section" aria-labelledby="guia-t">
  <div class="wrap grid">
    <h2 id="guia-t" style="grid-column:1 / span 5">Como usar esta página de orações</h2>
    <div class="prose" style="grid-column:7 / span 6">${GUIA_ORACAO.map(p => `<p>${p}</p>`).join('')}</div>
  </div>
</section>
<section class="section field--cream2" aria-labelledby="m-t">
  <div class="wrap">
    <div class="list-head"><h2 id="m-t" style="font-size:clamp(32px,3.4vw,50px)">${ORACOES.manha.nome}</h2><span>${ORACOES.manha.itens.length} orações</span></div>
    <ul class="menu">${ORACOES.manha.itens.map((it, i) => item(it, 'galileia', i)).join('')}</ul>
  </div>
</section>
<section class="section field--night" aria-labelledby="n-t">
  <div class="wrap">
    <div class="list-head"><h2 id="n-t" style="font-size:clamp(32px,3.4vw,50px)">${ORACOES.noite.nome}</h2><span>${ORACOES.noite.itens.length} orações</span></div>
    <ul class="menu" style="margin-bottom:0">${ORACOES.noite.itens.map((it, i) => item(it, 'noite', i)).join('')}</ul>
  </div>
</section>
${cadastro(root)}
</main>`;
  write('oracoes.html', shell({ root, title: 'Orações Poderosas para Cada Momento | A Hora com Jesus', desc: 'Orações cristãs completas para manhã, noite, família, proteção, ansiedade, trabalho, perdão e gratidão.', path: 'oracoes.html', current: 'oracoes.html', body }));
}
const todasOr = [...ORACOES.manha.itens, ...ORACOES.noite.itens];
for (const [id, nome, desc] of todasOr) {
  const root = '../';
  const o = DATA.oracoes[id];
  const vm = o.html.match(/<p><em>"([\s\S]*?)" — ([^<]*)<\/em><\/p>/);
  const prev = todasOr[id - 2], next = todasOr[id];
  const body = `
${phead({ root, current: 'oracoes.html', h1: esc(nome), article: true, pic: id <= 6 ? 'galileia' : 'noite' })}
<main id="conteudo" class="article">
  <aside class="article__side">
    ${asidePic(root, id <= 6 ? 'david' : 'oliveiras')}
    <h2>Versículo</h2>
    ${vm ? `<p class="verse">“${esc(vm[1])}”</p><p class="ref">${esc(vm[2])}</p>` : ''}
    <p class="muted">${esc(desc)}</p>
  </aside>
  <article class="prose">
    ${limparOracao(o.html)}
    <p class="pager">${prev ? `<a class="btn btn--ghost" href="${prev[0]}.html">← ${esc(prev[1])}</a>` : '<span></span>'}${next ? `<a class="btn" href="${next[0]}.html">${esc(next[1])} →</a>` : ''}</p>
  </article>
</main>
${cadastro(root)}`;
  write(`oracao/${id}.html`, shell({ root, title: `${nome} | A Hora com Jesus`, desc, path: `oracao/${id}.html`, current: 'oracoes.html', body, type: 'article' }));
}

/* =========================================================
   SALMOS
   ========================================================= */
{
  const root = '';
  const temas = [...new Set(DATA.salmos.map(s => s.tema))].sort((a, b) => a.localeCompare(b, 'pt'));
  const body = `
${phead({ root, current: 'salmos.html', pic: 'david', h1: 'Salmos explicados', lead: 'Todos os 150 Salmos organizados por número e tema, com reflexão, aplicação prática e oração.' })}
<main id="conteudo">
<section class="section" aria-labelledby="busca-t">
  <div class="wrap">
    <h2 id="busca-t" style="margin-bottom:48px;max-width:26ch">Encontre o Salmo certo para cada momento</h2>
    <form class="searchbar" id="form-busca" role="search"><label class="sr" for="busca-salmo">Buscar Salmo por número, tema ou palavra</label><input id="busca-salmo" type="search" placeholder="Número de 1 a 150, ou tema: proteção, gratidão…" autocomplete="off"><button class="btn" type="submit">Abrir Salmo</button></form>
    <div class="chips" role="group" aria-label="Filtrar por tema"><button class="chip" type="button" data-tema="todos" aria-pressed="true">Todos</button>${temas.map(t => `<button class="chip" type="button" data-tema="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
    <ul class="salmos">${DATA.salmos.map(s => `<li data-tema="${esc(s.tema)}" data-busca="salmo ${s.numero} ${esc(s.titulo)} ${esc(s.tema)} ${esc(s.destaque)}"><a href="salmo/${s.numero}.html"><span class="n">${s.numero}</span><b>${esc(s.titulo)}</b><small>${esc(s.tema)}</small></a></li>`).join('')}</ul>
    <p class="empty" role="status">Nenhum Salmo encontrado. Tente outro número ou tema.</p>
    <p class="small muted" style="margin-top:56px;max-width:70ch">Para preservar direitos autorais de traduções bíblicas modernas, o conteúdo traz paráfrases, temas e reflexões autorais, com pequenas citações de referência. Leia o texto integral na Bíblia de sua preferência.</p>
  </div>
</section>
${cadastro(root)}
</main>`;
  write('salmos.html', shell({ root, title: 'Salmos Explicados: os 150 Salmos por Tema | A Hora com Jesus', desc: 'Todos os 150 Salmos organizados por número e tema: proteção, gratidão, ansiedade, família, livramento e esperança, com reflexão e oração.', path: 'salmos.html', current: 'salmos.html', body }));
}
for (const s of DATA.salmos) {
  const root = '../';
  const prev = DATA.salmos[s.numero - 2], next = DATA.salmos[s.numero];
  const body = `
${phead({ root, current: 'salmos.html', h1: `Salmo ${s.numero}: ${esc(s.titulo)}`, article: true, pic: 'david' })}
<main id="conteudo" class="article">
  <aside class="article__side">
    ${asidePic(root, 'oliveiras')}
    <h2>Em uma frase</h2>
    <p class="ref">${esc(s.tema)}</p>
    <p class="verse">${esc(s.destaque)}</p>
    <p><a class="btn btn--ghost" href="../salmos.html">Todos os Salmos</a></p>
  </aside>
  <article class="prose">
    ${limpar(s.html)}
    <p class="pager">${prev ? `<a class="btn btn--ghost" href="${prev.numero}.html">← Salmo ${prev.numero}</a>` : '<span></span>'}${next ? `<a class="btn" href="${next.numero}.html">Salmo ${next.numero} →</a>` : ''}</p>
  </article>
</main>
${cadastro(root)}`;
  write(`salmo/${s.numero}.html`, shell({ root, title: `Salmo ${s.numero} explicado: ${s.titulo} | A Hora com Jesus`, desc: `${s.destaque} Reflexão, aplicação prática e oração baseada no Salmo ${s.numero}.`, path: `salmo/${s.numero}.html`, current: 'salmos.html', body, type: 'article' }));
}

/* =========================================================
   VERSÍCULOS
   ========================================================= */
{
  const root = '';
  const body = `
${phead({ root, current: 'versiculos.html', pic: 'oliveiras', h1: 'Versículos por tema', lead: 'Uma biblioteca de promessas, consolo, direção e fé para meditar na Palavra todos os dias.' })}
<main id="conteudo">
<section class="section field--cream2" aria-labelledby="vd-t">
  <div class="wrap">
    <h2 id="vd-t">Versículo do dia</h2>
    <blockquote style="margin:48px 0 0"><p class="verse-big" data-vers-texto>“Porque Deus nos deu o espírito não de covardia, mas de poder, de amor e de moderação.”</p><cite data-vers-ref>2 Timóteo 1:7</cite></blockquote>
    <p style="margin-top:40px"><a class="btn" data-vers-wa href="https://wa.me/" target="_blank" rel="noopener">Compartilhar no WhatsApp</a></p>
  </div>
</section>
<section class="section" aria-labelledby="como-t">
  <div class="wrap grid">
    <h2 id="como-t" style="grid-column:1 / span 5">Como usar estes versículos</h2>
    <div class="prose" style="grid-column:7 / span 6">
      <p>Escolha um tema, leia os versículos com calma e transforme a leitura em oração. A Palavra de Deus não é apenas uma frase para decorar; ela orienta decisões, consola perdas, corrige caminhos e fortalece a esperança.</p>
      <p>Para uma rotina mais profunda, leia um versículo pela manhã, anote uma aplicação prática e volte a ele durante o dia. Esse hábito combina muito bem com o eBook <a class="link" href="ebooks.html">365 Dias com Jesus</a>, que traz uma leitura devocional completa para cada dia do ano.</p>
    </div>
  </div>
</section>
${VERSICULOS.map(([tema, vs], i) => `<section class="section--tight ${i % 2 ? 'field--cream2' : ''}" style="padding-block:calc(var(--space)*.6)" aria-labelledby="v-${i}"><div class="wrap">
  <h2 id="v-${i}" style="margin-bottom:56px;max-width:16ch">${esc(tema)}</h2>
  <ul class="verses" style="margin-bottom:0">${vs.map(v => `<li data-r><q>“${esc(v[0])}”</q><cite>${esc(v[1])}</cite></li>`).join('')}</ul>
</div></section>`).join('\n')}
${cadastro(root)}
</main>`;
  write('versiculos.html', shell({ root, title: 'Versículos Bíblicos por Tema | A Hora com Jesus', desc: 'Versículos bíblicos sobre fé, paz, proteção, família, esperança e sabedoria para meditar todos os dias.', path: 'versiculos.html', current: 'versiculos.html', body }));
}

/* =========================================================
   EBOOK + PIX
   ========================================================= */
{
  const root = '';
  const e = DATA.ebook;
  const body = `
${phead({ root, current: 'ebooks.html', pic: 'galileia', h1: '365 Dias com Jesus', lead: e.subtitulo + '.' })}
<main id="conteudo">
<section class="section" aria-labelledby="eb-t">
  <div class="wrap">
    <h2 id="eb-t" style="margin-bottom:64px;max-width:26ch">Um devocional para cada dia do ano</h2>
    <div class="ebook">
      <div class="cover" aria-hidden="true"><b>365</b><span>Dias com<br>Jesus</span></div>
      <div style="display:grid;gap:28px;align-content:end">
        <p class="lead" style="max-width:none">${e.descricao}</p>
        <p class="muted">${e.publico}</p>
        <p class="price"><s>R$ ${e.precoAntigo}</s>R$ ${e.preco}</p>
        <div><a class="btn" href="#pix">Comprar por Pix</a></div>
      </div>
    </div>
  </div>
</section>
<section class="section field--cream2" aria-labelledby="inc-t">
  <div class="wrap grid">
    <h2 id="inc-t" style="grid-column:1 / span 5">O que você recebe</h2>
    <div style="grid-column:7 / span 6;display:grid;gap:56px">
      <ul class="ticks">${e.conteudo.map(b => `<li><span class="dot"></span><span>${b}</span></li>`).join('')}</ul>
      <div><h3 style="margin-bottom:20px">Por que ler todos os dias</h3><ul class="ticks">${e.beneficios.map(b => `<li><span class="dot"></span><span>${b}</span></li>`).join('')}</ul></div>
      <p class="small muted">Produto digital em PDF. Não há envio físico. Leia a <a class="link" href="politica-comercial.html">política comercial e de entrega</a>.</p>
    </div>
  </div>
</section>
<section class="section field--night" id="pix" aria-labelledby="pix-t">
  <div class="wrap grid">
    <div style="grid-column:1 / span 5">
      <h2 id="pix-t">Pagamento via Pix</h2>
      <p class="lead" style="margin-top:28px">${e.titulo} · R$ ${e.preco}. Pague no app do seu banco e envie o comprovante: o PDF chega ao seu e-mail em até 24 horas úteis.</p>
    </div>
    <div class="pix" style="grid-column:7 / span 6">
      <ol style="margin:0;padding-left:1.2em;display:grid;gap:10px">
        <li>Copie o código Pix abaixo.</li>
        <li>No app do banco, escolha Pix, depois “Pix copia e cola”, e cole.</li>
        <li>Confirme o valor de R$ ${e.preco} para <strong>${DATA.pix.recebedor}</strong>.</li>
        <li>Envie o comprovante para ${EMAIL}.</li>
      </ol>
      <div class="pix-code" id="pix-code" aria-label="Código Pix copia e cola">Ative o JavaScript para gerar o código, ou use a chave Pix: ${DATA.pix.chave}</div>
      <div style="display:flex;flex-wrap:wrap;gap:12px">
        <button class="btn btn--gold" type="button" id="pix-copiar">Copiar código Pix</button>
        <a class="btn btn--ghost" href="mailto:${EMAIL}?subject=${encodeURIComponent('Comprovante Pix - ' + e.titulo)}&body=${encodeURIComponent('Olá, segue meu comprovante do Pix para o ebook ' + e.titulo + '.')}">Enviar comprovante</a>
      </div>
      <p id="pix-status" role="status" aria-live="polite" class="small"></p>
      <p class="small">Chave Pix: ${DATA.pix.chave} · Recebedor: ${DATA.pix.recebedor}</p>
    </div>
  </div>
</section>
</main>`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Book', name: e.titulo, description: e.descricao, inLanguage: 'pt-BR', bookFormat: 'https://schema.org/EBook', offers: { '@type': 'Offer', price: e.preco.replace(',', '.'), priceCurrency: 'BRL', availability: 'https://schema.org/InStock', url: SITE + '/ebooks.html' } })}</script>`;
  write('ebooks.html', shell({ root, title: 'eBook 365 Dias com Jesus | Devocional Anual | A Hora com Jesus', desc: 'Devocional anual com 365 leituras: versículo, reflexão, aplicação prática e oração para cada dia do ano. Pagamento via Pix.', path: 'ebooks.html', current: 'ebooks.html', body, extra: ld }));
}

/* =========================================================
   JOGO BÍBLICO
   ========================================================= */
{
  const root = '';
  const body = `
${phead({ root, current: 'jogo-biblico.html', pic: 'david', h1: 'Jogo bíblico', lead: 'Adivinhe Salmos, versículos e referências em 15 rodadas. Gratuito, com dicas e placar.' })}
<main id="conteudo">
<section class="section" id="jogo" aria-labelledby="j-t">
  <div class="wrap grid">
    <div style="grid-column:1 / span 4;display:grid;gap:24px;align-content:start">
      <h2 id="j-t" style="font-size:clamp(34px,3.4vw,52px)">Desafio da Palavra</h2>
      <div class="field"><label for="tema">Tema</label><select id="tema"><option value="misto">Misto</option><option value="salmos">Salmos</option><option value="versiculos">Versículos</option></select></div>
      <div class="field"><label for="dif">Dificuldade</label><select id="dif"><option value="normal">Normal</option><option value="facil">Fácil</option><option value="desafio">Desafio</option></select></div>
      <button class="btn" type="button" id="b-iniciar">Começar jogo</button>
      <p class="quiz__bar"><span>Pontos: <span id="st-pontos">0</span></span><span>Rodada: <span id="st-rodada">1 de 15</span></span><span>Recorde: <span id="st-melhor">0</span></span></p>
    </div>
    <div class="quiz" style="grid-column:6 / span 7">
      <h3 class="quiz__q" id="q-titulo">Qual é a referência?</h3>
      <p class="verse-big" style="font-size:clamp(24px,2.6vw,36px)" id="q-texto">“O Senhor é o meu pastor; nada me faltará.”</p>
      <p id="q-intro" class="muted">Escolha o tema e toque em “Começar jogo”.</p>
      <div class="quiz__opts" id="q-opts"></div>
      <p class="quiz__fb" id="q-fb" role="status" aria-live="polite"></p>
      <p id="q-hint" class="muted" role="status" aria-live="polite"></p>
      <div style="display:flex;flex-wrap:wrap;gap:12px">
        <button class="btn btn--ghost" type="button" id="b-dica">Pedir dica</button>
        <button class="btn" type="button" id="b-prox" hidden>Próxima</button>
        <a class="btn btn--gold" id="b-share" href="https://wa.me/" target="_blank" rel="noopener" hidden>Desafiar um amigo no WhatsApp</a>
      </div>
    </div>
  </div>
</section>
${cadastro(root)}
</main>`;
  write('jogo-biblico.html', shell({ root, title: 'Jogo Bíblico | Adivinhe o Salmo e o Versículo | A Hora com Jesus', desc: 'Jogo bíblico interativo para adivinhar Salmos, versículos e referências. Teste seu conhecimento, receba dicas e compartilhe.', path: 'jogo-biblico.html', current: 'jogo-biblico.html', body }));
}

/* =========================================================
   SOBRE, CONTATO, LEGAIS, OBRIGADO, 404
   ========================================================= */
{
  const root = '';
  write('sobre.html', shell({ root, title: 'Sobre | A Hora com Jesus', desc: 'Conheça o propósito e a missão da A Hora com Jesus: uma palavra diária de fé, esperança e oração.', path: 'sobre.html', body: `
${phead({ root, current: '', pic: 'oliveiras', h1: 'Uma palavra diária de fé e esperança', lead: 'Conheça o propósito e a missão deste projeto de fé.' })}
<main id="conteudo">
<section class="section"><div class="wrap grid"><div class="prose" style="grid-column:4 / span 7">${SOBRE}</div></div></section>
<section class="section field--gold"><div class="wrap"><blockquote style="margin:0"><p class="verse-big">“Aproximai-vos de Deus, e ele se aproximará de vós.”</p><cite>Tiago 4:8</cite></blockquote></div></section>
${cadastro(root)}
</main>` }));

  write('contato.html', shell({ root, title: 'Contato | A Hora com Jesus', desc: 'Fale com a A Hora com Jesus: pedidos de oração, parcerias, sugestões e dúvidas sobre o eBook.', path: 'contato.html', body: `
${phead({ root, current: '', pic: 'noite', h1: 'Fale conosco', lead: 'Sugestões, parcerias, pedidos de oração: estamos aqui para ouvir você.' })}
<main id="conteudo">
<section class="section" aria-labelledby="c-t"><div class="wrap grid">
  <div style="grid-column:1 / span 4;display:grid;gap:20px;align-content:start" data-r>
    <h2 id="c-t" style="font-size:clamp(34px,3.4vw,52px)">Envie sua mensagem</h2>
    <p>Respondemos em até 2 dias úteis pelo e-mail informado.</p>
    <p><a class="link" href="mailto:${EMAIL}">${EMAIL}</a></p>
    <p><a class="link" href="https://www.instagram.com/ahoracomjesus" target="_blank" rel="noopener">Instagram @ahoracomjesus</a><br><a class="link" href="https://www.tiktok.com/@ahoracomjesus" target="_blank" rel="noopener">TikTok @ahoracomjesus</a></p>
  </div>
  <form style="grid-column:6 / span 7;display:grid;gap:20px" action="contact.php" method="post" data-ajax novalidate>
    <div class="field"><label for="c-nome">Seu nome</label><input id="c-nome" name="nome" autocomplete="name" required minlength="2"></div>
    <div class="field"><label for="c-email">E-mail</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
    <div class="field"><label for="c-tipo">Tipo de contato</label><select id="c-tipo" name="tipo" required><option value="">Selecione uma opção</option><option>Pedido de oração</option><option>Parceria</option><option>Sugestão</option><option>Dúvida sobre eBook</option><option>Contato geral</option></select></div>
    <div class="field"><label for="c-msg">Mensagem</label><textarea id="c-msg" name="mensagem" required minlength="5"></textarea></div>
    <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn" type="submit" style="justify-self:start">Enviar mensagem</button>
    <p class="form-msg" role="status" aria-live="polite"></p>
  </form>
</div></section>
</main>` }));

  for (const [k, v] of Object.entries(LEGAL)) {
    write(`${k}.html`, shell({ root, title: `${v.titulo} | A Hora com Jesus`, desc: v.lead, path: `${k}.html`, body: `
${phead({ root, current: '', pic: 'oliveiras', h1: v.titulo, lead: v.lead })}
<main id="conteudo"><section class="section"><div class="wrap grid"><div class="prose" style="grid-column:4 / span 7"><p class="muted">Última atualização: ${v.data}.</p>${v.corpo}</div></div></section></main>` }));
  }

  write('obrigado.html', shell({ root, title: 'Mensagem recebida | A Hora com Jesus', desc: 'Recebemos sua mensagem.', path: 'obrigado.html', body: `
${phead({ root, current: '', h1: 'Mensagem recebida', lead: 'Deus abençoe você. Responderemos em breve.' })}
<main id="conteudo"><section class="section"><div class="wrap"><p><a class="btn" href="index.html">Voltar ao início</a></p></div></section></main>` }).replace('content="index, follow', 'content="noindex, follow'));
  pages.splice(pages.indexOf('obrigado.html'), 1);

  write('404.html', shell({ root: '/', title: 'Página não encontrada | A Hora com Jesus', desc: 'Página não encontrada.', path: '404.html', body: `
${phead({ root: '/', current: '', h1: 'Página não encontrada', lead: 'O endereço que você procurou não existe. Que tal começar pelo devocional de hoje?' })}
<main id="conteudo"><section class="section"><div class="wrap" style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="/devocionais.html">Devocional de hoje</a><a class="btn btn--ghost" href="/index.html">Página inicial</a></div></section></main>` }).replace('content="index, follow', 'content="noindex, follow'));
  pages.splice(pages.indexOf('404.html'), 1);
}

/* =========================================================
   ASSETS, DADOS, PHP, SERVIDOR
   ========================================================= */
const css = fs.readFileSync(path.join(SRC, 'fonts/fonts.css'), 'utf8').replace(/url\(([^)]+)\)/g, 'url(../fonts/$1)') + fs.readFileSync(path.join(SRC, 'css/site.css'), 'utf8');
write('assets/css/site.css', css);
copyDir(path.join(SRC, 'js'), path.join(DIST, 'assets/js'));
for (const f of ['bricolage.woff2', 'instrument.woff2']) { fs.mkdirSync(path.join(DIST, 'assets/fonts'), { recursive: true }); fs.copyFileSync(path.join(SRC, 'fonts', f), path.join(DIST, 'assets/fonts', f)); }
if (fs.existsSync(path.join(SRC, 'img'))) copyDir(path.join(SRC, 'img'), path.join(DIST, 'assets/img'));

const dataJs = 'window.AHCJ=' + JSON.stringify({
  temas: DATA.temas.map(t => ({ titulo: t.titulo, categoria: t.categoria, resumo: t.resumo, versiculo: t.versiculo, versiculoTexto: t.versiculoTexto })),
  versiculos: VERSICULOS.flatMap(([, vs]) => vs),
  banco: DATA.banco,
  ebook: { preco: DATA.ebook.preco },
  pix: DATA.pix
}) + ';';
write('assets/js/data.js', dataJs);

copyDir(path.join(SRC, 'server'), DIST);

const urls = pages.map(p => `  <url><loc>${SITE}/${p === 'index.html' ? '' : p}</loc><lastmod>${BUILD_DATE}</lastmod></url>`).join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /dados/\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`OK: ${pages.length} páginas em ${DIST}`);
