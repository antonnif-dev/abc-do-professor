document.addEventListener('DOMContentLoaded', () => {
    renderCart();

    document.getElementById('checkout-btn').addEventListener('click', () => {
        const cart = JSON.parse(localStorage.getItem('abc_carrinho')) || [];
        if(cart.length === 0) {
            alert("Seu carrinho está vazio.");
            return;
        }

        alert("Seu teste funciona");
        localStorage.removeItem('abc_carrinho');
        window.location.href = 'index.html';
    });
});

function renderCart() {
    const cart = JSON.parse(localStorage.getItem('abc_carrinho')) || [];
    const cartItemsList = document.getElementById('cart-items');
    const cartTotalContainer = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        cartItemsList.innerHTML = '<li>Seu carrinho está vazio.</li>';
        cartTotalContainer.innerHTML = '';
        return;
    }

    cartItemsList.innerHTML = cart.map(item => `
        <li class="cart-item">
            <span>${item.nome}</span>
            <strong>R$ ${item.preco.toFixed(2)}</strong>
        </li>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.preco, 0);
    cartTotalContainer.innerHTML = `Total: <strong>R$ ${total.toFixed(2)}</strong>`;
}