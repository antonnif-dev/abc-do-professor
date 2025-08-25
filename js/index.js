document.addEventListener('DOMContentLoaded', () => {
    loadActivities();
    loadTestimonials();
    setupAuthForms();
    setupPlanCards();

    const tagFilter = document.getElementById('tag-filter');
    tagFilter.addEventListener('input', (e) => filterActivitiesByTag(e.target.value));
});

let allActivities = [];

async function loadActivities() {
    try {
        const response = await fetch('data/atividades.json');
        allActivities = await response.json();
        const atividadesAleatorias = [...allActivities].sort(() => 0.5 - Math.random()).slice(0, 4);
        renderCarouselCards(atividadesAleatorias, 'destaques-track');
        renderActivities(allActivities, 'todas-atividades-grid');

    } catch (error) {
        console.error('Falha ao carregar atividades:', error);
    }
}

async function loadTestimonials() {
    try {
        const response = await fetch('data/depoimentos.json');
        const testimonials = await response.json();
        const container = document.getElementById('depoimentos-container');
        container.innerHTML = testimonials.map(t => `
            <div class="testimonial-card">
                <p>"${t.texto}"</p>
                <strong>- ${t.autor}</strong>
            </div>
        `).join('');
    } catch (error) {
        console.error('Falha ao carregar depoimentos:', error);
    }
}

function renderActivities(activities, gridId) {
    const grid = document.getElementById(gridId);
    grid.innerHTML = activities.map(activity => `
        <div class="activity-card" data-activity-id="${activity.id}">
            <img src="${activity.imagemCapa}" alt="${activity.nome}">
            <div class="activity-card-content">
                <h3>${activity.nome}</h3>
                <p>${activity.descricaoCurta}</p>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.activity-card').forEach(card => {
        card.addEventListener('click', () => {
            const activityId = card.getAttribute('data-activity-id');
            openActivityModal(activityId);
        });
    });
}

function renderCarouselCards(activities, gridId) {
    const grid = document.getElementById(gridId);
    grid.innerHTML = activities.map(activity => `
        <div class="activity-card" data-activity-id="${activity.id}">
            <img src="${activity.imagemCapa}" alt="${activity.nome}">
            <div class="activity-card-content">
                <h3>${activity.nome}</h3>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.activity-card').forEach(card => {
        card.addEventListener('click', () => {
            const activityId = card.getAttribute('data-activity-id');
            openActivityModal(activityId);
        });
    });
}

function filterActivitiesByTag(tag) {
    const lowercasedTag = tag.trim().toLowerCase();
    if (!lowercasedTag) {
        renderActivities(allActivities, 'todas-atividades-grid');
        return;
    }
    const filtered = allActivities.filter(activity =>
        activity.tags.some(t => t.toLowerCase().includes(lowercasedTag))
    );
    renderActivities(filtered, 'todas-atividades-grid');
}

function openActivityModal(activityId) {
    const activity = allActivities.find(a => a.id == activityId);
    if (!activity) return;

    document.getElementById('modal-title').innerText = activity.nome;
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div class="modal-images">
            <img src="${activity.imagem1}" alt="${activity.nome}">
            <img src="${activity.imagem2}" alt="${activity.nome}">
        </div>
        <h3>${activity.nome}</h3>
        <p>${activity.descricaoLonga}</p>
        <button class="modal-buy-btn" data-activity-id="${activity.id}">Comprar esta atividade (R$ ${activity.preco.toFixed(2)})</button>
    `;

    document.getElementById('activity-modal').classList.add('active');

    document.querySelector('.modal-buy-btn').addEventListener('click', () => {
        const user = JSON.parse(localStorage.getItem('abc_user'));
        if (user) {
            addToCart({
                id: activity.id,
                nome: activity.nome,
                preco: activity.preco,
                tipo: 'atividade'
            });
        } else {
            alert("Faça seu cadastro ou login para comprar.");
            window.location.href = '#login';
            closeModal();
        }
    });
}

document.getElementById('modal-close-btn').addEventListener('click', closeModal);
document.getElementById('activity-modal').addEventListener('click', (e) => {
    if (e.target.id === 'activity-modal') {
        closeModal();
    }
});

function closeModal() {
    document.getElementById('activity-modal').classList.remove('active');
}

function setupAuthForms() {
    const showLoginBtn = document.getElementById('show-login-btn');
    const showRegisterBtn = document.getElementById('show-register-btn');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    showLoginBtn.addEventListener('click', () => {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        showLoginBtn.classList.add('active');
        showRegisterBtn.classList.remove('active');
    });

    showRegisterBtn.addEventListener('click', () => {
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
        showLoginBtn.classList.remove('active');
        showRegisterBtn.classList.add('active');
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newUser = {
            nomeCompleto: document.getElementById('register-nome').value,
            cpfCnpj: document.getElementById('register-doc').value,
            usuario: document.getElementById('register-usuario').value,
            senha: document.getElementById('register-senha').value
        };

        let users = JSON.parse(localStorage.getItem('abc_users')) || [];
        if (users.find(u => u.usuario === newUser.usuario)) {
            alert('Usuário já existe.');
            return;
        }

        users.push(newUser);
        localStorage.setItem('abc_users', JSON.stringify(users));
        localStorage.setItem('abc_user', JSON.stringify(newUser));

        alert('Cadastro realizado com sucesso!');
        window.location.reload();
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const usuario = document.getElementById('login-usuario').value;
        const senha = document.getElementById('login-senha').value;
        const users = JSON.parse(localStorage.getItem('abc_users')) || [];

        const foundUser = users.find(u => u.usuario === usuario && u.senha === senha);
        if (foundUser) {
            localStorage.setItem('abc_user', JSON.stringify(foundUser));
            window.location.reload();
        } else {
            alert('Usuário ou senha incorretos.');
        }
    });
}

function setupPlanCards() {
    document.querySelectorAll('.plan-card').forEach(card => {
        card.addEventListener('click', () => {
            const planoId = card.dataset.planoId;
            const user = JSON.parse(localStorage.getItem('abc_user'));

            if (!user) {
                alert("Faça seu cadastro ou login para comprar um plano.");
                window.location.href = '#login';
                return;
            }

            const planDetails = {
                mensal: { id: 'plano_mensal', nome: 'Plano Mensal', preco: 30.00, tipo: 'plano' },
                total: { id: 'plano_total', nome: 'Plano Total', preco: 50.00, tipo: 'plano' }
            };

            addToCart(planDetails[planoId]);
        });
    });
}

const track = document.querySelector('#destaques-track');
if (track) {
    let isDown = false, startX, scrollLeftInicial;

    track.addEventListener('mousedown', (e) => {
        isDown = true;
        track.classList.add('arrastando');
        startX = e.pageX - track.offsetLeft;
        scrollLeftInicial = track.scrollLeft;
    });

    track.addEventListener('mouseleave', () => {
        isDown = false;
        track.classList.remove('arrastando');
    });

    track.addEventListener('mouseup', () => {
        isDown = false;
        track.classList.remove('arrastando');
    });

    track.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - track.offsetLeft;
        const desloc = (x - startX) * 1.5;
        track.scrollLeft = scrollLeftInicial - desloc;
    });
}
