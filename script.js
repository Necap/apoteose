// ===== Menu mobile =====
const menuBtn = document.getElementById('menuBtn');
const navMenu = document.querySelector('nav');

if (menuBtn && navMenu) {
    menuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

// ===== Rolagem suave para links internos =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') { e.preventDefault(); return; }
        const targetElement = document.querySelector(targetId);
        if (!targetElement) return;
        e.preventDefault();
        if (navMenu) navMenu.classList.remove('active');
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

// ===== Imagens ausentes: troca por um bloco neutro com o texto alternativo =====
function placeholder(img) {
    const ph = document.createElement('div');
    ph.className = img.className + ' img-ph';
    ph.setAttribute('role', 'img');
    ph.setAttribute('aria-label', img.alt);
    ph.textContent = img.closest('.logo, .footer-logo-col') ? 'APOTEOSE' : img.alt;
    img.replaceWith(ph);
}
function vigiarImagem(img) {
    if (img.complete && img.naturalWidth === 0) placeholder(img);
    else img.addEventListener('error', () => placeholder(img));
}
document.querySelectorAll('img').forEach(vigiarImagem);

// ===== Conteúdo editável =====
// Os textos, fotos, vídeos e áudios de cada seção ficam em conteudo/*.json,
// editados pelo painel em /admin. O HTML guarda uma cópia que só aparece
// se esses arquivos não carregarem.

// Caminhos salvos pelo painel começam com "/" (ex.: /img/foto.webp).
// Tirar a barra faz o arquivo ser achado tanto em necap.github.io/apoteose
// quanto num domínio próprio.
function caminho(p) {
    p = (p || '').trim();
    if (/^(https?:)?\/\//.test(p) || p.startsWith('#') || p.startsWith('mailto:')) return p;
    return p.replace(/^\/+/, '');
}

function linkSeguro(p) {
    const c = caminho(p);
    return /^(javascript|data|vbscript):/i.test(c) ? '' : c;
}

function externo(p) { return /^(https?:)?\/\//.test(p); }

// Escreve um texto no elemento: quebras de linha viram <br> e *palavras*
// entre asteriscos viram itálico. Nenhum HTML digitado é interpretado.
function escreverTexto(el, texto) {
    el.replaceChildren();
    (texto || '').split('\n').forEach((linha, i) => {
        if (i) el.append(document.createElement('br'));
        linha.split(/(\*[^*]+\*)/).forEach(parte => {
            if (/^\*[^*]+\*$/.test(parte)) {
                const em = document.createElement('em');
                em.textContent = parte.slice(1, -1);
                el.append(em);
            } else if (parte) el.append(parte);
        });
    });
}

function elemento(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
}

function imagem(src, alt, classe) {
    const img = elemento('img', classe);
    img.src = caminho(src);
    img.alt = alt || '';
    img.loading = 'lazy';
    vigiarImagem(img);
    return img;
}

function definirLink(a, url) {
    const u = linkSeguro(url);
    if (!u) { a.removeAttribute('href'); a.hidden = true; return; }
    a.hidden = false;
    a.href = u;
    if (externo(u)) { a.target = '_blank'; a.rel = 'noopener'; }
    else { a.removeAttribute('target'); a.removeAttribute('rel'); }
}

async function lerConteudo(nome) {
    const r = await fetch('conteudo/' + nome + '.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(nome);
    return r.json();
}

// ----- Capa -----
function montarCapa(c) {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const q = s => hero.querySelector(s);
    if (c.chamada !== undefined) q('.kicker').textContent = c.chamada;
    if (c.titulo) escreverTexto(q('h1'), c.titulo);
    if (c.texto !== undefined) q('.hero-text p').textContent = c.texto;
    const [b1, b2] = hero.querySelectorAll('.buttons a');
    if (b1) { b1.textContent = c.botao1_texto || ''; definirLink(b1, c.botao1_texto ? c.botao1_link : ''); }
    if (b2) { b2.textContent = c.botao2_texto || ''; definirLink(b2, c.botao2_texto ? c.botao2_link : ''); }

    const fotos = (c.fotos || []).filter(f => f.imagem);
    if (fotos.length) {
        q('.slider').replaceChildren(...fotos.map((f, i) => {
            const img = imagem(f.imagem, f.descricao, 'slide' + (i === 0 ? ' active' : ''));
            if (i === 0) img.loading = 'eager';
            return img;
        }));
    }

    // Itens do menu que podem ser escondidos pelo painel (Capa > Itens do menu).
    if (c.menu) {
        Object.entries(c.menu).forEach(([secao, mostrar]) => {
            const li = document.querySelector('#menu a[href="#' + secao + '"]')?.parentElement;
            if (li) li.hidden = mostrar === false;
        });
    }

    const palavras = (c.faixa || []).filter(Boolean);
    const trilho = document.querySelector('.faixa-trilho');
    if (trilho && palavras.length) {
        // A lista vai duas vezes para a animação dar a volta sem emenda.
        trilho.replaceChildren(...[...palavras, ...palavras].map(p => elemento('span', '', p)));
    }
}

// ----- Em destaque -----
function montarDestaques(c) {
    const secao = document.querySelector('.destaques');
    if (!secao) return;
    if (c.titulo) secao.querySelector('h2').textContent = c.titulo;
    const itens = (c.itens || []).filter(i => i.titulo);
    if (!itens.length) return;
    const lista = secao.querySelector('.cards');
    lista.replaceChildren(...itens.map((item, i) => {
        const card = elemento('a', 'card');
        if (i === 0) card.classList.add('card-grande');
        if (i === 3 && itens.length === 4) card.classList.add('card-largo');

        if (item.imagem) card.append(imagem(item.imagem, item.descricao_imagem));
        const conteudo = elemento('div', 'card-content');
        if (item.tipo) conteudo.append(elemento('span', '', item.tipo));
        conteudo.append(elemento('h3', '', item.titulo));
        if (i === 0 && item.resumo) conteudo.append(elemento('p', '', item.resumo));

        const midia = item.video ? { tipo: 'video', url: item.video } : item.audio ? { tipo: 'audio', url: item.audio } : null;
        if (midia) {
            card.href = '#';
            card.setAttribute('role', 'button');
            card.classList.add('card-midia');
            const icone = elemento('i', midia.tipo === 'video' ? 'fas fa-play' : 'fas fa-headphones');
            icone.setAttribute('aria-hidden', 'true');
            conteudo.querySelector('h3').prepend(icone, ' ');
            card.addEventListener('click', e => { e.preventDefault(); abrirMidia(midia, item.titulo); });
        } else {
            definirLink(card, item.link);
            card.hidden = false;
        }
        card.append(conteudo);
        return card;
    }));
}

// ----- Sobre -----
function montarSobre(c) {
    const secao = document.querySelector('.sobre');
    if (!secao) return;
    if (c.titulo) escreverTexto(secao.querySelector('h2'), c.titulo);
    if (c.chamada !== undefined) secao.querySelector('.kicker').textContent = c.chamada;
    if (c.texto !== undefined) secao.querySelector('p').textContent = c.texto;
    const a = secao.querySelector('.link-saiba-mais');
    if (a) {
        a.firstChild.textContent = (c.link_texto || 'Saiba mais') + ' ';
        definirLink(a, c.link || '#');
    }
}

// ----- Labcast -----
function montarLabcast(c) {
    const secao = document.querySelector('.podcast');
    if (!secao) return;
    const q = s => secao.querySelector(s);
    if (c.chamada !== undefined) q('.kicker').textContent = c.chamada;
    if (c.titulo) q('h2').textContent = c.titulo;
    if (c.texto !== undefined) q('.podcast-conteudo p').textContent = c.texto;
    const botao = q('.btn-ouvir');
    botao.firstChild.textContent = (c.botao_texto || 'Ouvir agora') + ' ';
    definirLink(botao, c.botao_link || '#');
    if (c.imagem) q('.podcast-imagem').replaceChildren(imagem(c.imagem, 'Imagem do Labcast'));

    // Ignora endereços do próprio painel colados por engano no campo Áudio.
    const paraData = d => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d || ''); return m ? new Date(+m[3], m[2] - 1, +m[1]) : null; };
    const episodios = (c.episodios || [])
        .map(e => (e.audio && /\/admin\/?(#|$)/.test(e.audio)) ? { ...e, audio: '' } : e)
        .filter(e => e.titulo)
        .map((e, i) => ({ ...e, quando: paraData(e.data), ordem: i }))
        // Com data, o mais novo vem primeiro. Sem data, vale a ordem da lista do painel.
        .sort((x, y) => (x.quando && y.quando) ? y.quando - x.quando : x.ordem - y.ordem);
    q('.episodios')?.remove();
    q('.episodios-mais')?.remove();
    if (!episodios.length) return;
    const VISIVEIS = 3;
    const lista = elemento('ol', 'episodios');
    episodios.forEach((ep, i) => {
        const li = elemento('li', 'episodio');
        if (i >= VISIVEIS) li.hidden = true;
        li.append(elemento('h3', '', ep.titulo));
        const info = elemento('span', 'episodio-duracao');
        const partes = [];
        if (ep.quando) partes.push(ep.quando.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', ''));
        info.textContent = partes.join(' · ');
        li.append(info);
        if (ep.descricao) li.append(elemento('p', '', ep.descricao));
        if (!ep.audio) {
            // Episódio ainda sem áudio: mostra o aviso no lugar do tocador.
            li.classList.add('episodio-em-breve');
            li.append(elemento('span', 'episodio-aviso', 'Áudio em breve'));
            lista.append(li);
            return;
        }
        const player = tocador({ tipo: 'audio', url: ep.audio }, ep.titulo, true);
        if (player.tagName === 'AUDIO') {
            // Mostra a duração (ex.: "19 min") assim que o navegador lê o arquivo.
            player.addEventListener('loadedmetadata', () => {
                const seg = player.duration;
                if (!isFinite(seg) || seg <= 0) return;
                partes.push(seg < 60 ? Math.round(seg) + ' s' : Math.round(seg / 60) + ' min');
                info.textContent = partes.join(' · ');
            });
            // Um episódio por vez: ao dar play num, pausa os outros.
            player.addEventListener('play', () => {
                lista.querySelectorAll('audio').forEach(a => { if (a !== player) a.pause(); });
            });
        }
        li.append(player);
        lista.append(li);
    });
    botao.before(lista);

    if (episodios.length > VISIVEIS) {
        const mais = elemento('button', 'episodios-mais', 'Ver todos os episódios (' + episodios.length + ')');
        mais.type = 'button';
        mais.addEventListener('click', () => {
            lista.querySelectorAll('.episodio[hidden]').forEach(li => { li.hidden = false; });
            mais.remove();
        });
        lista.after(mais);
    }

    // Sem link próprio, o botão "Ouvir agora" toca o episódio mais recente que tem áudio.
    if (!c.botao_link) {
        const primeiro = lista.querySelector('audio');
        if (primeiro) {
            botao.href = '#labcast';
            botao.addEventListener('click', e => {
                e.preventDefault();
                // O mais recente com áudio pode estar escondido em "Ver todos": mostra a lista toda.
                const li = primeiro.closest('.episodio');
                if (li.hidden) lista.parentElement.querySelector('.episodios-mais')?.click();
                li.scrollIntoView({ behavior: 'smooth', block: 'center' });
                primeiro.play().catch(() => {});
            });
        }
    }
}

// ----- Newsletter e rodapé -----
function montarRodape(c) {
    const news = document.querySelector('.newsletter');
    if (news) {
        if (c.newsletter_titulo) escreverTexto(news.querySelector('h2'), c.newsletter_titulo);
        if (c.newsletter_texto) news.querySelector('p').textContent = c.newsletter_texto;
    }
    const [insta, mail] = document.querySelectorAll('.footer-social-list a');
    if (insta && c.instagram) {
        const usuario = c.instagram.replace(/^@/, '').trim();
        insta.href = 'https://instagram.com/' + encodeURIComponent(usuario);
        insta.querySelector('span').textContent = '@' + usuario;
    }
    if (mail && c.email) {
        mail.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(c.email.trim());
        mail.querySelector('span').textContent = c.email.trim();
    }
    const creditos = document.querySelector('.creditos-fotos');
    const lista = (c.creditos || []).filter(x => x.autor);
    if (creditos && lista.length) {
        creditos.replaceChildren((c.creditos_intro || 'Fotos:') + ' ');
        lista.forEach((cr, i) => {
            const nome = cr.link ? elemento('a', '', cr.autor) : document.createTextNode(cr.autor);
            if (cr.link) definirLink(nome, cr.link);
            creditos.append(nome);
            if (cr.licenca) creditos.append(' (' + cr.licenca + ')');
            creditos.append(i === lista.length - 1 ? '.' : '; ');
        });
    }
}

// ===== Vídeos e áudios =====
// Aceita links do YouTube, Vimeo, Spotify e SoundCloud, ou arquivos enviados pelo painel.
function enderecoIncorporado(url) {
    let u;
    try { u = new URL(url, location.href); } catch { return null; }
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return 'https://www.youtube-nocookie.com/embed/' + u.pathname.slice(1).split('/')[0];
    if (host === 'youtube.com' || host === 'music.youtube.com') {
        const id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/) || [])[1];
        if (id) return 'https://www.youtube-nocookie.com/embed/' + id;
    }
    if (host === 'vimeo.com') {
        const id = (u.pathname.match(/^\/(\d+)/) || [])[1];
        if (id) return 'https://player.vimeo.com/video/' + id;
    }
    if (host === 'open.spotify.com') {
        const m = u.pathname.match(/\/(episode|show|track|playlist|album)\/(\w+)/);
        if (m) return { src: 'https://open.spotify.com/embed/' + m[1] + '/' + m[2], altura: m[1] === 'episode' || m[1] === 'track' ? 152 : 232 };
    }
    if (host === 'soundcloud.com') {
        return { src: 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(u.href) + '&color=%23157A4A', altura: 166 };
    }
    return null;
}

function tocador(midia, titulo, compacto) {
    const url = caminho(midia.url);
    const emb = enderecoIncorporado(url);
    if (emb) {
        const f = document.createElement('iframe');
        const e = typeof emb === 'string' ? { src: emb } : emb;
        f.src = e.src;
        f.title = titulo || 'Player';
        f.loading = 'lazy';
        f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
        f.allowFullscreen = true;
        f.className = e.altura ? 'player-audio' : 'player-video';
        if (e.altura) f.style.height = e.altura + 'px';
        return f;
    }
    if (/\.(mp3|m4a|aac|ogg|oga|wav|opus)(\?|$)/i.test(url) || (midia.tipo === 'audio' && !externo(url))) {
        const a = document.createElement('audio');
        a.controls = true;
        a.preload = 'metadata'; // carrega só a duração, para o tocador mostrar o tempo total
        a.src = url;
        a.className = 'player-audio';
        return a;
    }
    if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url) || (midia.tipo === 'video' && !externo(url))) {
        const v = document.createElement('video');
        v.controls = true;
        v.preload = 'metadata';
        v.src = url;
        v.className = 'player-video';
        return v;
    }
    // Link de outro serviço: abre numa nova aba.
    const a = elemento('a', 'btn-outline link-midia', midia.tipo === 'video' ? 'Assistir ↗' : 'Ouvir ↗');
    definirLink(a, url);
    return a;
}

const modalMidia = document.getElementById('modalMidia');
function abrirMidia(midia, titulo) {
    if (!modalMidia) return;
    modalMidia.querySelector('h2').textContent = titulo || '';
    modalMidia.querySelector('.midia-corpo').replaceChildren(tocador(midia, titulo));
    modalMidia.hidden = false;
    modalMidia.querySelector('.modal-fechar').focus();
}
function fecharMidia() {
    if (!modalMidia || modalMidia.hidden) return;
    modalMidia.hidden = true;
    modalMidia.querySelector('.midia-corpo').replaceChildren(); // para o vídeo ou áudio
}
if (modalMidia) {
    modalMidia.querySelector('.modal-fechar').addEventListener('click', fecharMidia);
    modalMidia.addEventListener('click', e => { if (e.target === modalMidia) fecharMidia(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharMidia(); });
}

// ===== Slider da capa =====
function iniciarSlider() {
    const slider = document.querySelector('.slider');
    if (!slider) return;
    const dots = document.createElement('div');
    dots.className = 'slider-dots';
    slider.appendChild(dots);

    let atual = 0;
    let timer;
    const slides = () => slider.querySelectorAll('.slide');

    function mostrar(n) {
        const lista = slides();
        if (!lista.length) return;
        atual = (n + lista.length) % lista.length;
        lista.forEach((s, i) => s.classList.toggle('active', i === atual));
        dots.querySelectorAll('button').forEach((d, i) => d.classList.toggle('active', i === atual));
    }

    if (slides().length > 1) {
        slides().forEach((_, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Ir para o slide ' + (i + 1));
            b.addEventListener('click', () => { mostrar(i); reiniciar(); });
            dots.appendChild(b);
        });
    }

    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function reiniciar() {
        clearInterval(timer);
        if (!reduzido && slides().length > 1) timer = setInterval(() => mostrar(atual + 1), 5000);
    }

    slider.addEventListener('mouseenter', () => clearInterval(timer));
    slider.addEventListener('mouseleave', reiniciar);
    mostrar(0);
    reiniciar();
}

// Carrega todas as seções; uma seção que falhar mantém o texto do HTML.
const SECOES = { inicio: montarCapa, destaques: montarDestaques, sobre: montarSobre, labcast: montarLabcast, rodape: montarRodape };
Promise.all(Object.entries(SECOES).map(([nome, montar]) =>
    lerConteudo(nome).then(montar).catch(err => console.warn('Conteúdo não carregado:', nome, err))
)).then(iniciarSlider);

// ===== Envio de formulários =====
// Endereço do Apps Script que grava os cadastros na planilha "Cadastros Apoteose".
// Enquanto estiver vazio, os formulários mostram que o envio está sendo configurado.
const CADASTROS_URL = 'https://script.google.com/macros/s/AKfycbyOfEtJnuMCPIwUMEtOsjQoLHeQHgLpS8ju4Cfpb_3R2IEuJb4pzhV6pn8S5e5N2bHW/exec';

async function enviar(tipo, dados) {
    if (!CADASTROS_URL) throw new Error('nao-configurado');
    const corpo = new URLSearchParams(dados);
    corpo.append('tipo', tipo);
    // O Google não devolve resposta legível para outro site (modo no-cors):
    // se a requisição sair sem erro de rede, consideramos enviada.
    await fetch(CADASTROS_URL, { method: 'POST', mode: 'no-cors', body: corpo });
}

function mensagemErro(e) {
    return e.message === 'nao-configurado'
        ? 'O envio ainda está sendo configurado. Tente novamente em breve.'
        : 'Não foi possível enviar agora. Tente novamente em alguns minutos.';
}

// ===== Newsletter =====
const form = document.querySelector('.newsletter-form-clean');
if (form) {
    const status = document.createElement('p');
    status.className = 'newsletter-ok';
    status.setAttribute('aria-live', 'polite');
    form.after(status);

    // Um clique em qualquer parte da caixa arredondada coloca o cursor no campo.
    form.addEventListener('click', e => {
        if (e.target === form) form.querySelector('input').focus();
    });

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const email = form.querySelector('input').value.trim();
        const aceite = document.querySelector('.newsletter-consentimento input');
        if (aceite && !aceite.checked) {
            status.textContent = 'Marque a caixa de autorização para assinar.';
            aceite.focus();
            return;
        }
        const dados = new FormData();
        dados.append('email', email);
        dados.append('consentimento', 'sim');
        status.textContent = 'Enviando...';
        try {
            await enviar('newsletter', dados);
            // Troca o formulário por uma confirmação com o e-mail informado.
            const ok = elemento('div', 'newsletter-confirmacao');
            ok.append(elemento('strong', '', 'Inscrição feita!'));
            const p = elemento('p', '', 'Enviamos um e-mail de boas-vindas para ');
            p.append(elemento('b', '', email), document.createTextNode('. Se não aparecer em alguns minutos, olhe a caixa de spam.'));
            ok.append(p);
            form.replaceWith(ok);
            aceite?.closest('label')?.remove();
            status.remove();
        } catch (err) {
            status.textContent = mensagemErro(err);
        }
    });
}

// ===== Seja Membro =====
const modal = document.getElementById('modalMembro');
const formMembro = document.getElementById('formMembro');
if (modal && formMembro) {
    const abrir = () => { modal.hidden = false; modal.querySelector('input').focus(); };
    const fechar = () => { modal.hidden = true; };
    document.querySelectorAll('.btn-member').forEach(b => b.addEventListener('click', abrir));
    modal.querySelector('.modal-fechar').addEventListener('click', fechar);
    modal.addEventListener('click', e => { if (e.target === modal) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });

    const status = formMembro.querySelector('.form-status');
    formMembro.addEventListener('submit', async e => {
        e.preventDefault();
        status.textContent = 'Enviando...';
        const email = formMembro.elements.email.value.trim();
        try {
            await enviar('membro', new FormData(formMembro));
            // Troca o formulário por uma confirmação, como na newsletter.
            const ok = elemento('div', 'newsletter-confirmacao membro-confirmacao');
            ok.append(elemento('strong', '', 'Inscrição recebida!'));
            const p = elemento('p', '', 'Enviamos um e-mail de boas-vindas para ');
            p.append(elemento('b', '', email), document.createTextNode('. A partir de agora você também recebe a newsletter do Apoteose. A equipe do núcleo entra em contato em breve.'));
            ok.append(p);
            formMembro.hidden = true;
            formMembro.after(ok);
            formMembro.reset();
        } catch (err) {
            status.textContent = mensagemErro(err);
        }
    });
}

// ===== Próximos eventos =====
// Os eventos são cadastrados no painel (/admin), em conteudo/eventos.json.
// A planilha do Google foi desligada em 16/12/2026. Para voltar a usá-la junto
// com o painel, cole aqui o link CSV publicado (Arquivo > Compartilhar >
// Publicar na Web > aba Eventos > CSV). Link antigo:
// https://docs.google.com/spreadsheets/d/e/2PACX-1vQBaLCDfuWVQ0e1w3e2-V-8R5tPCk4FW1bn-cSkoSdYAlW6JUZSNoJH7jeojonRnVTsZjac9Gsvd-1w/pub?gid=835919397&single=true&output=csv
const PLANILHA_EVENTOS = '';

function lerCSV(texto) {
    const linhas = [];
    let linha = [], campo = '', aspas = false;
    for (let i = 0; i < texto.length; i++) {
        const c = texto[i];
        if (aspas) {
            if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
            else if (c === '"') aspas = false;
            else campo += c;
        } else if (c === '"') aspas = true;
        else if (c === ',') { linha.push(campo); campo = ''; }
        else if (c === '\n' || c === '\r') {
            if (c === '\r' && texto[i + 1] === '\n') i++;
            linha.push(campo); linhas.push(linha); linha = []; campo = '';
        } else campo += c;
    }
    if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
    return linhas;
}

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function lerData(texto) {
    const m = (texto || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
}

function limparEvento(e) {
    const pega = k => String(e[k] || '').trim();
    return { quando: lerData(e.data), tipo: pega('tipo'), titulo: pega('titulo'), local: pega('local'), horario: pega('horario'), link: pega('link') };
}

function eventosDaPlanilha(texto) {
    const [cab, ...linhas] = lerCSV(texto.trim());
    const nomes = cab.map(c => c.trim().toLowerCase());
    return linhas.map(l => limparEvento(Object.fromEntries(nomes.map((n, i) => [n, l[i]]))));
}

// Junta os eventos do painel e da planilha, sem repetir, e mostra todos os futuros.
function proximosEventos(lista) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const vistos = new Set();
    return lista
        .filter(e => e.quando && e.titulo && e.quando >= hoje)
        .filter(e => {
            const chave = e.quando.getTime() + '|' + e.titulo.toLowerCase();
            if (vistos.has(chave)) return false;
            vistos.add(chave);
            return true;
        })
        .sort((a, b) => a.quando - b.quando);
}

function montarEvento(e) {
    const a = document.createElement('a');
    a.className = 'evento-item';
    if (/^https?:\/\//.test(e.link)) { a.href = e.link; a.target = '_blank'; }
    else a.href = '#eventos';

    const data = document.createElement('div');
    data.className = 'evento-data';
    const dia = document.createElement('span'); dia.className = 'dia';
    dia.textContent = String(e.quando.getDate()).padStart(2, '0');
    const mes = document.createElement('span'); mes.className = 'mes';
    mes.textContent = MESES[e.quando.getMonth()];
    const ano = document.createElement('span'); ano.className = 'ano';
    ano.textContent = e.quando.getFullYear();
    mes.append(ano);
    data.append(dia, mes);

    const info = document.createElement('div');
    info.className = 'evento-info';
    const h3 = document.createElement('h3'); h3.textContent = e.tipo;
    const t = document.createElement('p'); t.className = 'titulo-evento'; t.textContent = e.titulo;
    const d = document.createElement('p'); d.className = 'detalhes-evento';
    d.textContent = [e.local, e.horario].filter(Boolean).join(' • ');
    info.append(h3, t, d);

    const seta = document.createElement('div');
    seta.className = 'evento-seta'; seta.textContent = '→';

    a.append(data, info, seta);
    return a;
}

const listaEventos = document.querySelector('.lista-eventos');
if (listaEventos) {
    const doPainel = lerConteudo('eventos').then(c => {
        const titulo = document.querySelector('.eventos-header h2');
        if (titulo && c.titulo) titulo.textContent = c.titulo;
        return (c.eventos || []).map(limparEvento);
    });
    const daPlanilha = PLANILHA_EVENTOS
        ? fetch(PLANILHA_EVENTOS)
            .then(r => { if (!r.ok) throw new Error(); return r.text(); })
            .then(eventosDaPlanilha)
        : Promise.reject(new Error('sem planilha'));

    Promise.allSettled([doPainel, daPlanilha]).then(resultados => {
        const ok = resultados.filter(r => r.status === 'fulfilled');
        if (!ok.length) return; // nada carregou: mantém os eventos do HTML
        const eventos = proximosEventos(ok.flatMap(r => r.value));
        listaEventos.replaceChildren(...eventos.map(montarEvento));
        if (!eventos.length) {
            const p = document.createElement('p');
            p.className = 'sem-eventos';
            p.textContent = 'Novos eventos serão anunciados em breve.';
            listaEventos.append(p);
        }
    });
}
