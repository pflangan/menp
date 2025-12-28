// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-menu a');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Smooth Scrolling for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        if (targetElement) {
            const offsetTop = targetElement.offsetTop - 80; // Account for fixed navbar
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Newsletter Form Handling
const newsletterForm = document.getElementById('newsletterForm');

if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const stage = document.getElementById('stage').value;
        
        // Validate form
        if (!name || !email || !stage) {
            showNotification('Please fill in all fields', 'error');
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showNotification('Please enter a valid email address', 'error');
            return;
        }
        
        // Simulate form submission (replace with actual API call)
        const submitButton = newsletterForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        
        submitButton.textContent = 'Submitting...';
        submitButton.disabled = true;
        
        // Simulate API call delay
        setTimeout(() => {
            // Success message
            showNotification(`Welcome ${name}! Check your email for your free Menopause Symptom Tracker & Journal`, 'success');
            
            // Reset form
            newsletterForm.reset();
            submitButton.textContent = originalText;
            submitButton.disabled = false;
            
            // Store user info in localStorage for personalization (in a real app, this would be handled by a backend)
            const userData = {
                name: name,
                email: email,
                stage: stage,
                signupDate: new Date().toISOString()
            };
            
            localStorage.setItem('menopauseUser', JSON.stringify(userData));
            
            // Redirect to thank you page or scroll to community section
            setTimeout(() => {
                const communitySection = document.getElementById('community');
                if (communitySection) {
                    communitySection.scrollIntoView({ behavior: 'smooth' });
                }
            }, 2000);
            
        }, 1500);
    });
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add styles
    notification.style.position = 'fixed';
    notification.style.top = '100px';
    notification.style.right = '20px';
    notification.style.padding = '1rem 1.5rem';
    notification.style.borderRadius = '8px';
    notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    notification.style.zIndex = '9999';
    notification.style.animation = 'slideIn 0.3s ease-out';
    notification.style.maxWidth = '400px';
    
    // Set background color based on type
    if (type === 'success') {
        notification.style.backgroundColor = '#4CAF50';
        notification.style.color = 'white';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#f44336';
        notification.style.color = 'white';
    } else {
        notification.style.backgroundColor = '#2196F3';
        notification.style.color = 'white';
    }
    
    // Add to document
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Navbar Background on Scroll
const navbar = document.querySelector('.navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
        navbar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    }
    
    lastScroll = currentScroll;
});

// Intersection Observer for Scroll Animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe cards for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.medical-card, .symptom-card, .coping-category, .product-card, .community-card, .reason-card, .value-card');
    
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease-out';
        el.style.transitionDelay = `${index * 0.1}s`;
        observer.observe(el);
    });
});

// Personalized Welcome Message (if user has signed up before)
function checkReturningUser() {
    const userData = localStorage.getItem('menopauseUser');
    if (userData) {
        const user = JSON.parse(userData);
        const daysSinceSignup = Math.floor((new Date() - new Date(user.signupDate)) / (1000 * 60 * 60 * 24));
        
        // Show welcome back message if returning
        if (daysSinceSignup > 0) {
            setTimeout(() => {
                showNotification(`Welcome back, ${user.name}! Great to see you again.`, 'info');
            }, 2000);
        }
    }
}

// Run on page load
window.addEventListener('load', checkReturningUser);

// Track page sections for analytics (in a real app, this would send to analytics service)
const sections = document.querySelectorAll('section[id]');
let currentSection = '';

window.addEventListener('scroll', () => {
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        
        if (window.pageYOffset >= sectionTop && window.pageYOffset < sectionTop + sectionHeight) {
            if (currentSection !== section.id) {
                currentSection = section.id;
                // In a real app, you would send this to analytics
                console.log('User viewing section:', currentSection);
            }
        }
    });
});

// Add hover effect to cards for better interactivity
const cards = document.querySelectorAll('.medical-card, .symptom-card, .coping-category, .product-card, .community-card, .reason-card, .value-card');

cards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-5px)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});

// Smooth reveal for stats in hero section
const stats = document.querySelectorAll('.stat strong');
let statsAnimated = false;

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !statsAnimated) {
            statsAnimated = true;
            stats.forEach((stat, index) => {
                setTimeout(() => {
                    stat.style.animation = 'pulse 0.6s ease-out';
                }, index * 200);
            });
        }
    });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.stats');
if (heroStats) {
    statsObserver.observe(heroStats);
}

// Add pulse animation
const pulseStyle = document.createElement('style');
pulseStyle.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(pulseStyle);

// Form input validation feedback
const formInputs = document.querySelectorAll('.form-group input, .form-group select');

formInputs.forEach(input => {
    input.addEventListener('blur', function() {
        if (this.value.trim() !== '') {
            this.style.borderColor = '#4CAF50';
        } else {
            this.style.borderColor = '#ddd';
        }
    });
    
    input.addEventListener('focus', function() {
        this.style.borderColor = '#d81b60';
    });
});

// Accessibility: Add keyboard navigation for cards
const focusableCards = document.querySelectorAll('.medical-card, .symptom-card, .coping-category, .product-card, .community-card, .reason-card');

focusableCards.forEach(card => {
    card.setAttribute('tabindex', '0');
    
    card.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            // Simulate click or expand (for future features)
            this.style.transform = 'translateY(-5px)';
            setTimeout(() => {
                this.style.transform = 'translateY(0)';
            }, 200);
        }
    });
});

// Console welcome message
console.log('%c🌸 Welcome to Menopause Journey! 🌸', 'color: #d81b60; font-size: 20px; font-weight: bold;');
console.log('%cThis website is designed to support women through every stage of menopause.', 'color: #666; font-size: 14px;');
