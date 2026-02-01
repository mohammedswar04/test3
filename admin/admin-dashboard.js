// Admin Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    // Global variables
    let currentSection = 'dashboard';
    let products = [];
    let orders = [];

    // DOM elements
    const navLinks = document.querySelectorAll('.nav-link');
    const contentSections = document.querySelectorAll('.content-section');
    const logoutBtn = document.getElementById('logoutBtn');
    const addProductBtn = document.getElementById('addProductBtn');
    const productModal = document.getElementById('productModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const productForm = document.getElementById('productForm');
    const modalTitle = document.getElementById('modalTitle');

    // Initialize
    init();

    function init() {
        setupEventListeners();
        loadDashboardData();
        showSection('dashboard');
    }

    function setupEventListeners() {
        // Navigation
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const section = this.dataset.section;
                showSection(section);
            });
        });

        // Logout
        logoutBtn.addEventListener('click', logout);

        // Product modal
        addProductBtn.addEventListener('click', () => openProductModal());
        closeModal.addEventListener('click', closeProductModal);
        cancelBtn.addEventListener('click', closeProductModal);
        
        // Close modal on outside click
        productModal.addEventListener('click', function(e) {
            if (e.target === productModal) {
                closeProductModal();
            }
        });

        // Product form
        productForm.addEventListener('submit', handleProductSubmit);
    }

    function showSection(section) {
        // Update navigation
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === section) {
                link.classList.add('active');
            }
        });

        // Update content
        contentSections.forEach(content => {
            content.classList.remove('active');
        });
        
        const targetSection = document.getElementById(`${section}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Update page title
        const titles = {
            dashboard: 'لوحة التحكم',
            products: 'إدارة المنتجات',
            orders: 'إدارة الطلبات'
        };
        
        document.getElementById('pageTitle').textContent = titles[section] || 'لوحة التحكم';

        // Load section data
        currentSection = section;
        loadSectionData(section);
    }

    function loadSectionData(section) {
        switch(section) {
            case 'dashboard':
                loadDashboardData();
                break;
            case 'products':
                loadProducts();
                break;
            case 'orders':
                loadOrders();
                break;
        }
    }

    async function loadDashboardData() {
        try {
            const [productsResponse, ordersResponse] = await Promise.all([
                fetch('/api/products', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('/api/orders', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            const productsData = await productsResponse.json();
            const ordersData = await ordersResponse.json();

            // Update stats
            document.getElementById('totalProducts').textContent = productsData.products?.length || 0;
            document.getElementById('totalOrders').textContent = ordersData.orders?.length || 0;
            
            // Calculate today's orders
            const today = new Date().toISOString().split('T')[0];
            const todayOrders = ordersData.orders?.filter(order => 
                order.created_at.startsWith(today)
            ).length || 0;
            document.getElementById('todayOrders').textContent = todayOrders;

        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    async function loadProducts() {
        try {
            const response = await fetch('/api/products', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            const data = await response.json();
            products = data.products || [];
            renderProducts();
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    function renderProducts() {
        const tbody = document.getElementById('productsTableBody');
        tbody.innerHTML = '';

        products.forEach(product => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <img src="${product.image_url || 'https://via.placeholder.com/50'}" 
                         alt="${product.name}" class="product-image">
                </td>
                <td>${product.name}</td>
                <td>${getCategoryName(product.category)}</td>
                <td>${product.price ? `${product.price} ريال` : 'غير محدد'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editProduct(${product.id})">
                            <i class="fas fa-edit"></i> تعديل
                        </button>
                        <button class="btn-delete" onclick="deleteProduct(${product.id})">
                            <i class="fas fa-trash"></i> حذف
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    async function loadOrders() {
        try {
            const response = await fetch('/api/orders', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            const data = await response.json();
            orders = data.orders || [];
            renderOrders();
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }

    function renderOrders() {
        const tbody = document.getElementById('ordersTableBody');
        tbody.innerHTML = '';

        orders.forEach(order => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${order.customer_name}</td>
                <td>${order.email}</td>
                <td>${order.phone || '-'}</td>
                <td>${order.product_name || 'استفسار عام'}</td>
                <td>${formatDate(order.created_at)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-delete" onclick="deleteOrder(${order.id})">
                            <i class="fas fa-trash"></i> حذف
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function openProductModal(product = null) {
        modalTitle.textContent = product ? 'تعديل المنتج' : 'إضافة منتج جديد';
        
        if (product) {
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productPrice').value = product.price || '';
            document.getElementById('productImageUrl').value = product.image_url || '';
        } else {
            productForm.reset();
            document.getElementById('productId').value = '';
        }
        
        productModal.style.display = 'flex';
    }

    function closeProductModal() {
        productModal.style.display = 'none';
        productForm.reset();
    }

    async function handleProductSubmit(e) {
        e.preventDefault();
        
        const productId = document.getElementById('productId').value;
        const productData = {
            name: document.getElementById('productName').value,
            category: document.getElementById('productCategory').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(document.getElementById('productPrice').value) || null,
            image_url: document.getElementById('productImageUrl').value || null
        };

        try {
            const url = productId ? `/api/products/${productId}` : '/api/products';
            const method = productId ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(productData)
            });

            const data = await response.json();
            
            if (response.ok) {
                closeProductModal();
                loadProducts();
                showNotification(productId ? 'تم تحديث المنتج بنجاح' : 'تم إضافة المنتج بنجاح', 'success');
            } else {
                throw new Error(data.message || 'فشل حفظ المنتج');
            }
        } catch (error) {
            showNotification(error.message, 'error');
        }
    }

    async function deleteProduct(productId) {
        if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
            return;
        }

        try {
            const response = await fetch(`/api/products/${productId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();
            
            if (response.ok) {
                loadProducts();
                showNotification('تم حذف المنتج بنجاح', 'success');
            } else {
                throw new Error(data.message || 'فشل حذف المنتج');
            }
        } catch (error) {
            showNotification(error.message, 'error');
        }
    }

    async function deleteOrder(orderId) {
        if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
            return;
        }

        try {
            const response = await fetch(`/api/orders/${orderId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();
            
            if (response.ok) {
                loadOrders();
                showNotification('تم حذف الطلب بنجاح', 'success');
            } else {
                throw new Error(data.message || 'فشل حذف الطلب');
            }
        } catch (error) {
            showNotification(error.message, 'error');
        }
    }

    function logout() {
        if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminName');
            window.location.href = 'index.html';
        }
    }

    // Helper functions
    function getCategoryName(category) {
        const categories = {
            men: 'ملابس رجالية',
            women: 'ملابس نسائية',
            kids: 'ملابس أطفال',
            underwear: 'ملابس داخلية'
        };
        return categories[category] || category;
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 3000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        // Set background color based on type
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            info: '#3498db',
            warning: '#f39c12'
        };
        notification.style.background = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.style.opacity = '1';
        }, 100);
        
        // Hide and remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Make functions globally accessible
    window.editProduct = function(productId) {
        const product = products.find(p => p.id === productId);
        if (product) {
            openProductModal(product);
        }
    };

    window.deleteProduct = deleteProduct;
    window.deleteOrder = deleteOrder;
});
