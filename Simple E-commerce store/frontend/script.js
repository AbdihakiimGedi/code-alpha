// Global variables
const API_BASE_URL = 'http://localhost:5000';

// Authentication functions
function isAuthenticated() {
    const token = localStorage.getItem('token');
    return token !== null;
}

function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Update UI based on authentication status
function updateAuthUI() {
    const userMenu = document.getElementById('user-menu');
    const authButtons = document.getElementById('auth-buttons');
    const userName = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');
    const cartLink = document.getElementById('cart-link');
    const ordersLink = document.getElementById('orders-link');

    if (isAuthenticated()) {
        const user = getCurrentUser();
        if (userMenu) userMenu.style.display = 'flex';
        if (authButtons) authButtons.style.display = 'none';
        if (userName) userName.textContent = `Welcome, ${user.name}`;
        if (cartLink) cartLink.style.display = 'inline-flex';
        if (ordersLink) ordersLink.style.display = 'inline-flex';
        if (logoutBtn) {
            logoutBtn.addEventListener('click', logout);
        }
    } else {
        if (userMenu) userMenu.style.display = 'none';
        if (authButtons) authButtons.style.display = 'flex';
        if (cartLink) cartLink.style.display = 'none';
        if (ordersLink) ordersLink.style.display = 'none';
    }
}

// Cart functions
async function updateCartCount() {
    if (!isAuthenticated()) {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) cartCount.textContent = '0';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });

        if (response.ok) {
            const cart = await response.json();
            const cartCount = document.getElementById('cart-count');
            if (cartCount) {
                cartCount.textContent = cart.items ? cart.items.length : 0;
            }
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Product functions
async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }

        const products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('products-grid').innerHTML =
            '<div class="error-message">Failed to load products. Please try again later.</div>';
    }
}

function displayProducts(products) {
    const productsGrid = document.getElementById('products-grid');

    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.imageUrl}" alt="${product.name}" class="product-img">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description.substring(0, 100)}...</p>
                <div class="product-price">$${parseFloat(product.price).toLocaleString()}</div>
                <div class="product-actions">
                    <a href="product.html?id=${product.id}" class="btn btn-primary">View Details</a>
                    <button class="btn btn-outline" onclick="addToCartFromHome(${product.id})">
                        <i class="fas fa-cart-plus"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

async function addToCartFromHome(productId) {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                productId: productId,
                quantity: 1
            })
        });

        if (response.ok) {
            const result = await response.json();
            updateCartCount();
            showNotification('Product added to cart successfully!', 'success');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to add to cart', 'error');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Failed to add to cart', 'error');
    }
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());

    document.body.appendChild(notification);

    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Utility functions
function formatPrice(price) {
    return parseFloat(price).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD'
    });
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Initialize page
document.addEventListener('DOMContentLoaded', function () {
    updateAuthUI();
    updateCartCount();

    // Load products on home page
    if (document.getElementById('products-grid')) {
        loadProducts();
    }
});

// Export functions for use in other scripts
window.isAuthenticated = isAuthenticated;
window.getCurrentUser = getCurrentUser;
window.logout = logout;
window.updateCartCount = updateCartCount;
window.showNotification = showNotification;
window.formatPrice = formatPrice;
window.formatDate = formatDate;
