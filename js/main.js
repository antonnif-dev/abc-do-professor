document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('abc_user'));

    renderHeader(user);
    renderFooter();
    setupGlobalEventListeners();
});

function renderHeader(user) {
    const header = document.querySelector('header');
    if (!header) return;

    const firstName = user ? user.nomeCompleto.split(' ')[0] : '';
    const loginStatusHTML = user
        ? `<span class="user-status">Olá, ${firstName}</span>`
        : `<a href="/index.html#login" class="user-status">Login/Cadastro</a>`;

    header.innerHTML = `
        <button class="nav-toggle"><img src="/assets/icons/menu.png" alt="Abrir menu de navegação"></button>
        <nav class="main-nav">
            <ul>
                <li><a href="index.html">Home</a></li>
                <li><a href="atividades.html">Atividades</a></li>
                <li><a href="planos.html">Planos</a></li>                
            </ul>
        </nav>
        <a href="index.html" class="header-title">ABC do Professor</a>
        <div class="header-right">
            <a href="carrinho.html" class="cart-icon"><img src="/assets/icons/carrinho2.png" alt="Ver carrinho de compras"></a>
            <div class="header-right__login">
                ${loginStatusHTML}
                ${user ? '<li><a href="#" id="logout-btn">Sair</a></li>' : ''}
            </div>
        </div>
    `;
}

function renderFooter() {
    const footer = document.querySelector('footer');
    if (!footer) return;
    
    footer.innerHTML = `
        <div class="container">
            <div class="footer-logo">
                <img src="/assets/images/logo.svg" alt="Logo ABC do Professor">
            </div>
            <div class="footer-socials">
                <a href="#">[Facebook]</a>
                <a href="#">[Instagram]</a>
            </div>
            <div class="footer-links">
                <a href="#">[Cancelar] Política de Cancelamento</a>
                <a href="#">[Livro] Termos de Uso</a>
            </div>
            <div class="footer-credits">
                <p>&copy; 2025 Desenvolvido por <a href="https://www.google.com" target="_blank" rel="noopener noreferrer">AntonniF</a></p>
            </div>
        </div>
    `;
}

function setupGlobalEventListeners() {
    const navToggle = document.querySelector('.nav-toggle');
    const mainNav = document.querySelector('.main-nav');
    
    if (navToggle && mainNav) {
        navToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('abc_user');
            window.location.href = 'index.html';
        });
    }
}

function addToCart(item) {
    let cart = JSON.parse(localStorage.getItem('abc_carrinho')) || [];
    const existingItem = cart.find(cartItem => cartItem.id === item.id && cartItem.tipo === item.tipo);

    if (!existingItem) {
        cart.push(item);
        localStorage.setItem('abc_carrinho', JSON.stringify(cart));
        alert(`${item.nome} foi adicionado ao carrinho!`);
    } else {
        alert(`${item.nome} já está no seu carrinho.`);
    }

    window.location.href = 'carrinho.html';
}