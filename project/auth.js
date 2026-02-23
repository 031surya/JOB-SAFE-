// auth.js - Login/Signup functionality

// Toast notification
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.borderLeftColor = isError ? '#ef4444' : '#4ade80';
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Toggle between Login and Signup
document.addEventListener('DOMContentLoaded', function() {
    const loginToggle = document.getElementById('loginToggle');
    const signupToggle = document.getElementById('signupToggle');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    if (loginToggle && signupToggle) {
        loginToggle.addEventListener('click', () => {
            loginToggle.classList.add('active');
            signupToggle.classList.remove('active');
            loginForm.classList.add('active-form');
            signupForm.classList.remove('active-form');
        });

        signupToggle.addEventListener('click', () => {
            signupToggle.classList.add('active');
            loginToggle.classList.remove('active');
            signupForm.classList.add('active-form');
            loginForm.classList.remove('active-form');
        });
    }

    // Login form submission
    const loginSubmit = document.getElementById('loginForm');
    if (loginSubmit) {
        loginSubmit.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            // Demo credentials check
            if (email === 'user@demo.com' && password === 'password123') {
                // Store user session
                const user = {
                    email: email,
                    name: 'Demo User',
                    isGuest: false
                };
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                showToast('Login successful! Redirecting...');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                showToast('Invalid credentials! Try: user@demo.com / password123', true);
            }
        });
    }

    // Signup form submission
    const signupSubmit = document.getElementById('signupForm');
    if (signupSubmit) {
        signupSubmit.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPass = document.getElementById('signupConfirmPassword').value;

            // Validation
            if (password !== confirmPass) {
                showToast('Passwords do not match!', true);
                return;
            }

            if (password.length < 6) {
                showToast('Password must be at least 6 characters!', true);
                return;
            }

            // Store in localStorage (demo only - in real app, use backend)
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            
            if (users.some(u => u.email === email)) {
                showToast('Email already registered!', true);
                return;
            }

            const newUser = {
                name: name,
                email: email,
                password: password // In real app, NEVER store plain passwords!
            };
            
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            // Auto login after signup
            const user = {
                email: email,
                name: name,
                isGuest: false
            };
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            showToast('Account created! Redirecting...');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        });
    }
});

// Guest access
function continueAsGuest() {
    const guestUser = {
        name: 'Guest User',
        email: 'guest@scan.ai',
        isGuest: true
    };
    localStorage.setItem('currentUser', JSON.stringify(guestUser));
    
    showToast('Continuing as guest...');
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

// Check if user is logged in (for dashboard protection)
function checkAuth() {
    const currentUser = localStorage.getItem('currentUser');
    
    // If on dashboard and no user, redirect to login
    if (window.location.pathname.includes('dashboard.html') && !currentUser) {
        window.location.href = 'index.html';
    }
    
    // Update user display on dashboard
    if (currentUser && document.getElementById('userDisplay')) {
        const user = JSON.parse(currentUser);
        document.getElementById('userDisplay').textContent = user.name;
    }
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    showToast('Logged out successfully');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// Run auth check when page loads
document.addEventListener('DOMContentLoaded', checkAuth);

// Add logout listener
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
});