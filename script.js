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
// Quando o serviço de cadastro for escolhido, preencha aqui o endereço de envio.
const CONFIG = {
    newsletter: '',  // endereço que recebe os e-mails da newsletter
    membro: ''       // endereço que recebe as inscrições de membros
};

async function enviar(destino, dados) {
    if (!destino) throw new Error('nao-configurado');
    const r = await fetch(destino, {
        method: 'POST',
        body: dados,
        headers: { 'Accept': 'application/json' }
    });
    if (!r.ok) throw new Error('falha');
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

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const dados = new FormData();
        dados.append('email', form.querySelector('input').value);
        status.textContent = 'Enviando...';
        try {
            await enviar(CONFIG.newsletter, dados);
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
    document.querySelectorAll('.btn-member').forEach(b => b.addEventListener('click', abrir));
    modal.querySelector('.modal-fechar').addEventListener('click', fechar);
    modal.addEventListener('click', e => { if (e.target === modal) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });

    const status = formMembro.querySelector('.form-status');
    formMembro.addEventListener('submit', async e => {
        e.preventDefault();
        status.textContent = 'Enviando...';
        try {
            await enviar(CONFIG.membro, new FormData(formMembro));
            status.textContent = 'Inscrição enviada! Entraremos em contato.';
            formMembro.reset();
        } catch (err) {
            status.textContent = mensagemErro(err);
        }
    });
}
