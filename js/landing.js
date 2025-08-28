// Landing page specific JavaScript

// Authentication modal functions
function showLogin() {
    const authContent = document.getElementById('authContent');
    authContent.innerHTML = `
        <h2>Welcome Back</h2>
        <p style="margin-bottom: 2rem; color: var(--text-secondary);">Sign in to your ProductivityHub account</p>
        <form class="auth-form" onsubmit="handleLogin(event)">
            <div class="form-group">
                <label for="loginEmail">Email Address</label>
                <input type="email" id="loginEmail" class="form-input" required placeholder="your@email.com">
            </div>
            <div class="form-group">
                <label for="loginPassword">Password</label>
                <input type="password" id="loginPassword" class="form-input" required placeholder="Your password">
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" id="rememberMe">
                    <span class="checkmark"></span>
                    Remember me
                </label>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-bottom: 1rem;">Sign In</button>
            <div style="text-align: center;">
                <a href="#" onclick="showSignup()" style="color: var(--primary-600); text-decoration: none;">Don't have an account? Sign up</a>
            </div>
        </form>
    `;
    showModal('authModal');
}

function showSignup() {
    const authContent = document.getElementById('authContent');
    authContent.innerHTML = `
        <h2>Get Started</h2>
        <p style="margin-bottom: 2rem; color: var(--text-secondary);">Create your ProductivityHub account</p>
        <form class="auth-form" onsubmit="handleSignup(event)">
            <div class="form-group">
                <label for="signupName">Full Name</label>
                <input type="text" id="signupName" class="form-input" required placeholder="Your full name">
            </div>
            <div class="form-group">
                <label for="signupEmail">Email Address</label>
                <input type="email" id="signupEmail" class="form-input" required placeholder="your@email.com">
            </div>
            <div class="form-group">
                <label for="signupPassword">Password</label>
                <input type="password" id="signupPassword" class="form-input" required placeholder="Choose a strong password">
            </div>
            <div class="form-group">
                <label for="confirmPassword">Confirm Password</label>
                <input type="password" id="confirmPassword" class="form-input" required placeholder="Confirm your password">
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" id="agreeTerms" required>
                    <span class="checkmark"></span>
                    I agree to the Terms of Service and Privacy Policy
                </label>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-bottom: 1rem;">Create Account</button>
            <div style="text-align: center;">
                <a href="#" onclick="showLogin()" style="color: var(--primary-600); text-decoration: none;">Already have an account? Sign in</a>
            </div>
        </form>
    `;
    showModal('authModal');
}

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate inputs
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    if (!validateRequired(password)) {
        showToast('Password is required', 'error');
        return;
    }
    
    // Mock authentication - in real app, this would be an API call
    const button = event.target.querySelector('button[type="submit"]');
    const originalText = button.textContent;
    button.textContent = 'Signing In...';
    button.disabled = true;
    
    setTimeout(() => {
        // Store mock user session
        const userData = {
            email: email,
            name: 'Demo User',
            loginTime: new Date().toISOString(),
            rememberMe: rememberMe
        };
        saveToStorage('currentUser', userData);
        
        // Show success and redirect
        showToast('Welcome back! Redirecting to dashboard...', 'success');
        closeModal();
        
        setTimeout(() => {
            goToDashboard();
        }, 1500);
    }, 1500);
}

function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    // Validate inputs
    if (!validateRequired(name)) {
        showToast('Full name is required', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    if (password.length < 6) {
        showToast('Password must be at least 6 characters long', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (!agreeTerms) {
        showToast('Please agree to the terms and conditions', 'error');
        return;
    }
    
    // Mock account creation - in real app, this would be an API call
    const button = event.target.querySelector('button[type="submit"]');
    const originalText = button.textContent;
    button.textContent = 'Creating Account...';
    button.disabled = true;
    
    setTimeout(() => {
        // Store mock user session
        const userData = {
            email: email,
            name: name,
            signupTime: new Date().toISOString(),
            subscriptionPlan: 'free'
        };
        saveToStorage('currentUser', userData);
        
        // Show success and redirect
        showToast('Account created successfully! Redirecting to dashboard...', 'success');
        closeModal();
        
        setTimeout(() => {
            goToDashboard();
        }, 1500);
    }, 2000);
}

// Smooth scrolling for anchor links
document.addEventListener('DOMContentLoaded', function() {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Navbar scroll effect
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    }
});

// Feature cards animation on scroll
function animateOnScroll() {
    const cards = document.querySelectorAll('.feature-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    animateOnScroll();
});