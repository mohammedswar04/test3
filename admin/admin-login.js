// Admin Login JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    const loginBtn = loginForm.querySelector('.login-btn');
    const btnLoader = loginBtn.querySelector('.btn-loader');
    const btnText = loginBtn.querySelector('span');

    // Check if already logged in
    const token = localStorage.getItem('adminToken');
    if (token) {
        // Verify token is valid
        fetch('/api/verify-token', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.valid) {
                window.location.href = 'dashboard.html';
            } else {
                localStorage.removeItem('adminToken');
            }
        })
        .catch(() => {
            localStorage.removeItem('adminToken');
        });
    }

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Show loading state
        loginBtn.disabled = true;
        btnLoader.style.display = 'block';
        btnText.textContent = 'جاري تسجيل الدخول...';
        errorMessage.style.display = 'none';
        
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });
            
            const data = await response.json();
            
            if (response.ok && data.success) {
                // Store token
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminName', data.admin.username);
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                throw new Error(data.message || 'فشل تسجيل الدخول');
            }
        } catch (error) {
            errorMessage.textContent = error.message || 'حدث خطأ أثناء تسجيل الدخول';
            errorMessage.style.display = 'block';
        } finally {
            // Reset loading state
            loginBtn.disabled = false;
            btnLoader.style.display = 'none';
            btnText.textContent = 'تسجيل الدخول';
        }
    });
});
