
document.addEventListener('DOMContentLoaded', () => {
    loadActivitiesAndCategories();
});

let allActivitiesPage = [];

async function loadActivitiesAndCategories() {
    try {
        const response = await fetch('data/atividades.json');
        allActivitiesPage = await response.json();
        
        const allTags = new Set(allActivitiesPage.flatMap(a => a.tags));
        const categoryList = document.getElementById('category-list');
        
        categoryList.innerHTML = `<button class="category-btn active" data-tag="all">Todas</button>`;
        allTags.forEach(tag => {
            categoryList.innerHTML += `<button class="category-btn" data-tag="${tag}">${tag}</button>`;
        });

        renderPageActivities(allActivitiesPage);

        document.querySelectorAll('.category-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                document.querySelector('.category-btn.active').classList.remove('active');
                e.target.classList.add('active');
                
                const tag = e.target.dataset.tag;
                if (tag === 'all') {
                    renderPageActivities(allActivitiesPage);
                } else {
                    const filtered = allActivitiesPage.filter(a => a.tags.includes(tag));
                    renderPageActivities(filtered);
                }
            });
        });

    } catch (error) {
        console.error('Falha ao carregar atividades:', error);
    }
}


function renderPageActivities(activities) {
    const grid = document.getElementById('atividades-grid');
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
            openPageActivityModal(activityId);
        });
    });
}

function openPageActivityModal(activityId) {
    const activity = allActivitiesPage.find(a => a.id == activityId);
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
            window.location.href = 'index.html#login';
            closePageModal();
        }
    });
}

document.getElementById('modal-close-btn').addEventListener('click', closePageModal);
document.getElementById('activity-modal').addEventListener('click', (e) => {
    if (e.target.id === 'activity-modal') {
        closePageModal();
    }
});

function closePageModal() {
    document.getElementById('activity-modal').classList.remove('active');
}
