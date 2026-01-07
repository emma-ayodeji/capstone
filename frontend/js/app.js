let currentPage = 1;
let currentServPage = 1;
let currentUser = null;
let currentLang = 'en';

const translations = {
    en: {
        title: 'Welcome to Mystic Market',
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        products: 'Products',
        services: 'Services',
        prev: 'Previous',
        next: 'Next',
        addProduct: 'Add product',
        addService: 'Add service',
        name: 'Name',
        description: 'Description',
        price: 'Price (\u20AC)',
        category: 'Category',
        duration: 'Duration (minutes)',
        username: 'Username',
        password: 'Password',
        role: 'Role',
        customer: 'Customer',
        admin: 'Admin',
        edit: 'Edit',
        delete: 'Delete',
        invalidInput: 'Invalid input',
        loginFailed: 'Login failed',
        registrationFailed: 'Registration failed',
        registered: 'Registered!',
        guest: 'Guest'
    },
    fr: {
        title: 'Bienvenue au March\u00e9 Mystique',
        login: 'Connexion',
        register: 'Inscription',
        logout: 'D\u00e9connexion',
        products: 'Produits',
        services: 'Services',
        prev: 'Pr\u00e9c\u00e9dent',
        next: 'Suivant',
        addProduct: 'Ajouter produit',
        addService: 'Ajouter service',
        name: 'Nom',
        description: 'Description',
        price: 'Prix (\u20AC)',
        category: 'Cat\u00e9gorie',
        duration: 'Dur\u00e9e (minutes)',
        username: 'Nom d\'utilisateur',
        password: 'Mot de passe',
        role: 'R\u00f4le',
        customer: 'Client',
        admin: 'Admin',
        edit: 'Modifier',
        delete: 'Supprimer',
        invalidInput: 'Entr\u00e9e invalide',
        loginFailed: 'Connexion \u00e9chou\u00e9e',
        registrationFailed: 'Inscription \u00e9chou\u00e9e',
        registered: 'Inscrit !',
        guest: 'Invit\u00e9'
    }
};

function t(key) {
    return translations[currentLang][key] || key;
}

function updateUI() {
    document.getElementById('title').textContent = t('title');
    document.getElementById('loginBtn').textContent = t('login');
    document.getElementById('registerBtn').textContent = t('register');
    document.getElementById('logoutBtn').textContent = t('logout');
    document.getElementById('productsBtn').textContent = t('products');
    document.getElementById('servicesBtn').textContent = t('services');
    document.getElementById('prevPage').textContent = t('prev');
    document.getElementById('nextPage').textContent = t('next');
    document.getElementById('prevPageServ').textContent = t('prev');
    document.getElementById('nextPageServ').textContent = t('next');
    document.getElementById('addProductBtn').textContent = t('addProduct');
    document.getElementById('addServiceBtn').textContent = t('addService');
    document.querySelector('label[for="username"]').textContent = t('username') + ':';
    document.querySelector('label[for="password"]').textContent = t('password') + ':';
    document.querySelector('label[for="regUsername"]').textContent = t('username') + ':';
    document.querySelector('label[for="regPassword"]').textContent = t('password') + ':';
    document.querySelector('label[for="regRole"]').textContent = t('role') + ':';
    document.querySelector('label[for="prodName"]').textContent = t('name') + ':';
    document.querySelector('label[for="prodDesc"]').textContent = t('description') + ':';
    document.querySelector('label[for="prodPrice"]').textContent = t('price') + ':';
    document.querySelector('label[for="prodCat"]').textContent = t('category') + ':';
    document.querySelector('label[for="servName"]').textContent = t('name') + ':';
    document.querySelector('label[for="servDesc"]').textContent = t('description') + ':';
    document.querySelector('label[for="servPrice"]').textContent = t('price') + ':';
    document.querySelector('label[for="servDur"]').textContent = t('duration') + ':';
}

document.getElementById('langSelect').addEventListener('change', (e) => {
    currentLang = e.target.value;
    updateUI();
    loadProducts();
    loadServices();
});

const token = localStorage.getItem('token');
if (token) {
    
    const payload = JSON.parse(atob(token.split('.')[1]));
    currentUser = payload;
    showLoggedIn();
}

function showLoggedIn() {
    document.getElementById('logoutBtn').style.display = 'inline';
    document.getElementById('loginBtn').style.display = 'none';
    document.getElementById('registerBtn').style.display = 'none';
    if (currentUser.role === 'admin') {
        document.getElementById('productForm').style.display = 'block';
        document.getElementById('serviceForm').style.display = 'block';
        document.getElementById('servicesBtn').style.display = 'inline';
    } else if (currentUser.role === 'customer') {
        document.getElementById('servicesBtn').style.display = 'inline';
    } else if (currentUser.role === 'guest') {
        document.getElementById('productForm').style.display = 'none';
        document.getElementById('serviceForm').style.display = 'none';
        document.getElementById('servicesBtn').style.display = 'none';
    }
}

document.getElementById('productsBtn').addEventListener('click', () => {
    document.getElementById('servicesSection').style.display = 'none';
    document.getElementById('productsSection').style.display = 'block';
    document.getElementById('authSection').style.display = 'none';
    loadProducts();
});

document.getElementById('servicesBtn').addEventListener('click', () => {
    document.getElementById('servicesSection').style.display = 'block';
    document.getElementById('productsSection').style.display = 'none';
    document.getElementById('authSection').style.display = 'none';
    loadServices();
});

document.getElementById('loginBtn').addEventListener('click', () => {
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('productsSection').style.display = 'none';
    document.getElementById('servicesSection').style.display = 'none';
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('registerSection').style.display = 'none';
});

document.getElementById('registerBtn').addEventListener('click', () => {
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('productsSection').style.display = 'none';
    document.getElementById('servicesSection').style.display = 'none';
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('registerSection').style.display = 'block';
});

document.getElementById('toRegister').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('registerSection').style.display = 'block';
});

document.getElementById('toLogin').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('registerSection').style.display = 'none';
    document.getElementById('loginSection').style.display = 'block';
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    currentUser = null;
    location.reload();
});

// products
async function loadProducts(page = currentPage) {
    const res = await fetch(`http://localhost:3000/products?page=${page}`);
    const products = await res.json();
    const list = document.getElementById('productList');
    list.innerHTML = '';
    products.forEach(p => {
        const li = document.createElement('li');
        li.textContent = `${p.name} - ${p.price} \u20AC (${p.category})`;
        li.addEventListener('click', () => loadProductDetail(p.id));
        if (currentUser && currentUser.role === 'admin') {
            const editBtn = document.createElement('button');
            editBtn.textContent = t('edit');
            editBtn.addEventListener('click', () => editProduct(p));
            const delBtn = document.createElement('button');
            delBtn.textContent = t('delete');
            delBtn.addEventListener('click', () => deleteProduct(p.id));
            li.appendChild(editBtn);
            li.appendChild(delBtn);
        }
        list.appendChild(li);
    });
}

async function loadProductDetail(id) {
    const res = await fetch(`http://localhost:3000/products/${id}`);
    const product = await res.json();
    const detail = document.getElementById('productDetail');
    detail.innerHTML = `<h3>${product.name}</h3><p>${product.description}</p><p>Price: ${product.price} \u20AC</p><p>Category: ${product.category}</p><h4>Related Services:</h4><ul>${product.services.map(s => `<li>${s.name}</li>`).join('')}</ul>`;
    detail.style.display = 'block';
}

function editProduct(p) {
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodDesc').value = p.description;
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodCat').value = p.category;
    document.getElementById('productForm').onsubmit = (e) => updateProduct(e, p.id);
}

async function updateProduct(e, id) {
    e.preventDefault();
    const data = {
        name: document.getElementById('prodName').value,
        description: document.getElementById('prodDesc').value,
        price: document.getElementById('prodPrice').value,
        category: document.getElementById('prodCat').value
    };
    await fetch(`http://localhost:3000/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    loadProducts();
}

async function deleteProduct(id) {
    await fetch(`http://localhost:3000/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    loadProducts();
}

document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('prodName').value;
    const price = parseFloat(document.getElementById('prodPrice').value);
    const category = document.getElementById('prodCat').value;
    if (!name || isNaN(price) || price <= 0 || !category) {
        alert(t('invalidInput'));
        return;
    }
    const data = {
        name,
        description: document.getElementById('prodDesc').value,
        price,
        category: document.getElementById('prodCat').value
    };
    await fetch('http://localhost:3000/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    loadProducts();
});

document.getElementById('prevPage').addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadProducts();
    }
});

document.getElementById('nextPage').addEventListener('click', () => {
    currentPage++;
    loadProducts();
});

// services
async function loadServices(page = currentServPage) {
    const res = await fetch(`http://localhost:3000/services?page=${page}`);
    const services = await res.json();
    const list = document.getElementById('serviceList');
    list.innerHTML = '';
    services.forEach(s => {
        const li = document.createElement('li');
        li.textContent = `${s.name} - ${s.price} \u20AC (${s.duration_minutes} min)`;
        li.addEventListener('click', () => loadServiceDetail(s.id));
        if (currentUser && currentUser.role === 'admin') {
            const editBtn = document.createElement('button');
            editBtn.textContent = t('edit');
            editBtn.addEventListener('click', () => editService(s));
            const delBtn = document.createElement('button');
            delBtn.textContent = t('delete');
            delBtn.addEventListener('click', () => deleteService(s.id));
            li.appendChild(editBtn);
            li.appendChild(delBtn);
        }
        list.appendChild(li);
    });
}

async function loadServiceDetail(id) {
    const res = await fetch(`http://localhost:3000/services/${id}`);
    const service = await res.json();
    const detail = document.getElementById('serviceDetail');
    detail.innerHTML = `<h3>${service.name}</h3><p>${service.description}</p><p>Price: ${service.price} \u20AC</p><p>Duration: ${service.duration_minutes} min</p><h4>Related Products:</h4><ul>${service.products.map(p => `<li>${p.name}</li>`).join('')}</ul>`;
    detail.style.display = 'block';
}

function editService(s) {
    document.getElementById('servName').value = s.name;
    document.getElementById('servDesc').value = s.description;
    document.getElementById('servPrice').value = s.price;
    document.getElementById('servDur').value = s.duration_minutes;
    document.getElementById('serviceForm').onsubmit = (e) => updateService(e, s.id);
}

async function updateService(e, id) {
    e.preventDefault();
    const data = {
        name: document.getElementById('servName').value,
        description: document.getElementById('servDesc').value,
        price: document.getElementById('servPrice').value,
        duration_minutes: document.getElementById('servDur').value
    };
    await fetch(`http://localhost:3000/services/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    loadServices();
}

async function deleteService(id) {
    await fetch(`http://localhost:3000/services/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    loadServices();
}

document.getElementById('serviceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        name: document.getElementById('servName').value,
        description: document.getElementById('servDesc').value,
        price: document.getElementById('servPrice').value,
        duration_minutes: document.getElementById('servDur').value
    };
    await fetch('http://localhost:3000/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    loadServices();
});

document.getElementById('prevPageServ').addEventListener('click', () => {
    if (currentServPage > 1) {
        currentServPage--;
        loadServices();
    }
});

document.getElementById('nextPageServ').addEventListener('click', () => {
    currentServPage++;
    loadServices();
});

// auth
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const res = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    if (res.ok) {
        const data = await res.json();
        localStorage.setItem('token', data.token);
        const payload = JSON.parse(atob(data.token.split('.')[1]));
        currentUser = payload;
        showLoggedIn();
        document.getElementById('authSection').style.display = 'none';
        document.getElementById('productsSection').style.display = 'block';
        document.getElementById('servicesSection').style.display = 'none';
        loadProducts();
    } else {
        const msg = await res.text();
        alert(msg);
    }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;
    const res = await fetch('http://localhost:3000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
    });
    if (res.ok) {
        alert(t('registered'));
    } else {
        const msg = await res.text();
        alert(msg);
    }
});


loadProducts();

