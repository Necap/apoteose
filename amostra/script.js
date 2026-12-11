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
document.querySelectorAll('img').forEach(img => {
    if (img.complete && img.naturalWidth === 0) placeholder(img);
    else img.addEventListener('error', () => placeholder(img));
});

// ===== Slider do hero =====
const slider = document.querySelector('.slider');
if (slider) {
    const dots = document.createElement('div');
    dots.className = 'slider-dots';
    slider.appendChild(dots);

    let atual = 0;
    let timer;
    const slides = () => slider.querySelectorAll('.slide');

    function mostrar(n) {
        const lista = slides();
        atual = (n + lista.length) % lista.length;
        lista.forEach((s, i) => s.classList.toggle('active', i === atual));
        dots.querySelectorAll('button').forEach((d, i) => d.classList.toggle('active', i === atual));
    }

    slides().forEach((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Ir para o slide ' + (i + 1));
        b.addEventListener('click', () => { mostrar(i); reiniciar(); });
        dots.appendChild(b);
    });

    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function reiniciar() {
        clearInterval(timer);
        if (!reduzido) timer = setInterval(() => mostrar(atual + 1), 5000);
    }

    slider.addEventListener('mouseenter', () => clearInterval(timer));
    slider.addEventListener('mouseleave', reiniciar);
    mostrar(0);
    reiniciar();
}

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
        const dados = new FormData();
        dados.append('email', form.querySelector('input').value.trim());
        status.textContent = 'Enviando...';
        try {
            await enviar('newsletter', dados);
            status.textContent = 'Obrigado! Seu e-mail foi registrado.';
            form.reset();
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
    // Enquanto não há área de membros, o Entrar também abre a inscrição.
    document.querySelectorAll('.btn-member, .btn-login').forEach(b => b.addEventListener('click', abrir));
    modal.querySelector('.modal-fechar').addEventListener('click', fechar);
    modal.addEventListener('click', e => { if (e.target === modal) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });

    const status = formMembro.querySelector('.form-status');
    formMembro.addEventListener('submit', async e => {
        e.preventDefault();
        status.textContent = 'Enviando...';
        try {
            await enviar('membro', new FormData(formMembro));
            status.textContent = 'Inscrição enviada! Entraremos em contato.';
            formMembro.reset();
        } catch (err) {
            status.textContent = mensagemErro(err);
        }
    });
}

// ===== Próximos eventos lidos da planilha do Google =====
// Cole aqui o link da planilha publicada como CSV
// (Arquivo > Compartilhar > Publicar na Web > aba Eventos > CSV).
// Enquanto estiver vazio, o site mostra os eventos escritos no HTML.
const PLANILHA_EVENTOS = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQBaLCDfuWVQ0e1w3e2-V-8R5tPCk4FW1bn-cSkoSdYAlW6JUZSNoJH7jeojonRnVTsZjac9Gsvd-1w/pub?gid=835919397&single=true&output=csv';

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

function eventosDaPlanilha(texto) {
    const [cab, ...linhas] = lerCSV(texto.trim());
    const col = nome => cab.findIndex(c => c.trim().toLowerCase() === nome);
    const idx = { data: col('data'), tipo: col('tipo'), titulo: col('titulo'), local: col('local'), horario: col('horario'), link: col('link') };
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    return linhas
        .map(l => {
            const m = (l[idx.data] || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
            if (!m) return null;
            const quando = new Date(+m[3], +m[2] - 1, +m[1]);
            const pega = k => (idx[k] >= 0 ? (l[idx[k]] || '').trim() : '');
            return { quando, tipo: pega('tipo'), titulo: pega('titulo'), local: pega('local'), horario: pega('horario'), link: pega('link') };
        })
        .filter(e => e && e.titulo && e.quando >= hoje)
        .sort((a, b) => a.quando - b.quando)
        .slice(0, 3);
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
if (PLANILHA_EVENTOS && listaEventos) {
    fetch(PLANILHA_EVENTOS)
        .then(r => { if (!r.ok) throw new Error(); return r.text(); })
        .then(texto => {
            const eventos = eventosDaPlanilha(texto);
            listaEventos.replaceChildren(...eventos.map(montarEvento));
            if (!eventos.length) {
                const p = document.createElement('p');
                p.className = 'sem-eventos';
                p.textContent = 'Novos eventos serão anunciados em breve.';
                listaEventos.append(p);
            }
        })
        .catch(() => { /* mantém os eventos do HTML */ });
}
