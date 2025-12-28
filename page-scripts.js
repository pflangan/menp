// Page-specific JavaScript for all pages
// This file contains shared functionality for secondary pages

document.addEventListener('DOMContentLoaded', function() {
    initializeSmoothScrolling();
    initializeActiveNavigation();
    initializeSidebarSticky();
    initializeBackToTop();
    initializeSearchHighlight();
});

// Smooth scrolling for anchor links
function initializeSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Skip if it's just "#"
            if (href === '#') return;
            
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                // Get navbar height for offset
                const navbar = document.querySelector('.navbar');
                const navbarHeight = navbar ? navbar.offsetHeight : 80;
                
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Update URL hash without scrolling
                history.pushState(null, null, href);
                
                // Update active navigation
                updateActiveNavigation(href);
            }
        });
    });
}

// Highlight active navigation based on current section
function updateActiveNavigation(href) {
    const navLinks = document.querySelectorAll('.sidebar-nav a');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === href) {
            link.classList.add('active');
        }
    });
}

// Set active navigation based on scroll position
function initializeActiveNavigation() {
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.sidebar-nav a');
    
    if (sections.length === 0 || navLinks.length === 0) return;
    
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                const activeLink = document.querySelector(`.sidebar-nav a[href="#${id}"]`);
                
                if (activeLink) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    activeLink.classList.add('active');
                }
            }
        });
    }, observerOptions);
    
    sections.forEach(section => {
        observer.observe(section);
    });
}

// Make sidebar sticky on scroll
function initializeSidebarSticky() {
    const sidebar = document.querySelector('.sidebar');
    const content = document.querySelector('.content-layout');
    
    if (!sidebar || !content) return;
    
    const sidebarHeight = sidebar.offsetHeight;
    const contentHeight = content.offsetHeight;
    const windowHeight = window.innerHeight;
    
    // Only make sticky if sidebar fits in viewport
    if (sidebarHeight < windowHeight) {
        sidebar.style.position = 'sticky';
        sidebar.style.top = '100px';
        sidebar.style.alignSelf = 'flex-start';
    }
}

// Back to top button functionality
function initializeBackToTop() {
    // Create back to top button if it doesn't exist
    let backToTopBtn = document.getElementById('backToTop');
    
    if (!backToTopBtn) {
        backToTopBtn = document.createElement('button');
        backToTopBtn.id = 'backToTop';
        backToTopBtn.innerHTML = '↑';
        backToTopBtn.setAttribute('aria-label', 'Back to top');
        document.body.appendChild(backToTopBtn);
    }
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.style.display = 'block';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });
    
    // Scroll to top on click
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Highlight search terms if coming from search
function initializeSearchHighlight() {
    const params = new URLSearchParams(window.location.search);
    const searchQuery = params.get('q');
    
    if (searchQuery) {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;
        
        const terms = searchQuery.split(/\s+/).filter(term => term.length > 2);
        
        terms.forEach(term => {
            const regex = new RegExp(`(${term})`, 'gi');
            highlightText(mainContent, regex);
        });
    }
}

// Helper function to highlight text
function highlightText(container, regex) {
    const walker = document.createTreeWalker(
        container,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: function(node) {
                // Skip if parent is a script, style, or already highlighted
                const parent = node.parentElement;
                if (parent.tagName === 'SCRIPT' || 
                    parent.tagName === 'STYLE' ||
                    parent.classList.contains('highlight')) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );
    
    const nodesToHighlight = [];
    let node;
    
    while (node = walker.nextNode()) {
        if (regex.test(node.textContent)) {
            nodesToHighlight.push(node);
        }
    }
    
    nodesToHighlight.forEach(node => {
        const span = document.createElement('span');
        span.className = 'highlight';
        span.innerHTML = node.textContent.replace(regex, '<mark>$1</mark>');
        node.parentNode.replaceChild(span, node);
    });
}

// Print functionality
function printPage() {
    window.print();
}

// Email share functionality
function sharePage(title) {
    const subject = encodeURIComponent(title);
    const body = encodeURIComponent(`I found this helpful resource about menopause: ${window.location.href}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

// Copy link functionality
function copyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
        alert('Link copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

// FAQ accordion functionality
function initializeAccordion() {
    const accordions = document.querySelectorAll('.accordion-item');
    
    accordions.forEach(accordion => {
        const header = accordion.querySelector('.accordion-header');
        const content = accordion.querySelector('.accordion-content');
        
        if (!header || !content) return;
        
        header.addEventListener('click', () => {
            const isOpen = accordion.classList.contains('open');
            
            // Close all accordions
            accordions.forEach(acc => {
                acc.classList.remove('open');
                const accContent = acc.querySelector('.accordion-content');
                if (accContent) {
                    accContent.style.maxHeight = null;
                }
            });
            
            // Open clicked accordion if it wasn't open
            if (!isOpen) {
                accordion.classList.add('open');
                content.style.maxHeight = content.scrollHeight + 'px';
            }
        });
    });
}

// Tab functionality
function initializeTabs() {
    const tabContainers = document.querySelectorAll('.tabs-container');
    
    tabContainers.forEach(container => {
        const tabs = container.querySelectorAll('.tab-button');
        const tabContents = container.querySelectorAll('.tab-content');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTab = tab.dataset.tab;
                
                // Remove active class from all tabs and contents
                tabs.forEach(t => t.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked tab and corresponding content
                tab.classList.add('active');
                const targetContent = container.querySelector(`[data-tab-content="${targetTab}"]`);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    });
}

// Form validation helper
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.classList.add('error');
        } else {
            input.classList.remove('error');
        }
    });
    
    // Email validation
    const emailInput = form.querySelector('input[type="email"]');
    if (emailInput && emailInput.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value)) {
            isValid = false;
            emailInput.classList.add('error');
        }
    }
    
    return isValid;
}

// Notification system
function showNotification(message, type = 'info', duration = 3000) {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = message;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        max-width: 400px;
        animation: slideIn 0.3s ease-out;
        background-color: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        font-family: inherit;
        font-size: 1rem;
        line-height: 1.5;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Remove after duration
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// Add slide animations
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

// Lazy loading images
function initializeLazyLoading() {
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => {
            imageObserver.observe(img);
        });
    } else {
        // Fallback for older browsers
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
            img.classList.add('loaded');
        });
    }
}

// Table of contents generator for long pages
function generateTableOfContents() {
    const mainContent = document.querySelector('.main-content');
    if (!mainContent) return;
    
    const headings = mainContent.querySelectorAll('h2');
    if (headings.length < 3) return; // Only generate if there are 3+ headings
    
    const toc = document.createElement('div');
    toc.className = 'table-of-contents';
    toc.innerHTML = '<h3>Quick Links</h3><ul></ul>';
    
    const tocList = toc.querySelector('ul');
    
    headings.forEach(heading => {
        const id = heading.getAttribute('id');
        if (!id) return;
        
        const li = document.createElement('li');
        li.innerHTML = `<a href="#${id}">${heading.textContent}</a>`;
        tocList.appendChild(li);
    });
    
    // Insert TOC after first paragraph
    const firstParagraph = mainContent.querySelector('p');
    if (firstParagraph) {
        firstParagraph.parentNode.insertBefore(toc, firstParagraph.nextSibling);
    }
}

// Reading time estimator
function estimateReadingTime() {
    const mainContent = document.querySelector('.main-content');
    if (!mainContent) return;
    
    const text = mainContent.textContent;
    const words = text.trim().split(/\s+/).length;
    const wordsPerMinute = 200; // Average reading speed
    const minutes = Math.ceil(words / wordsPerMinute);
    
    const readingTime = document.createElement('div');
    readingTime.className = 'reading-time';
    readingTime.innerHTML = `📖 ${minutes} min read`;
    
    const pageHeader = document.querySelector('.page-header .container');
    if (pageHeader) {
        pageHeader.appendChild(readingTime);
    }
}

// Initialize additional features when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize accordions if present
    initializeAccordion();
    
    // Initialize tabs if present
    initializeTabs();
    
    // Initialize lazy loading
    initializeLazyLoading();
    
    // Generate table of contents for long pages
    generateTableOfContents();
    
    // Estimate reading time
    estimateReadingTime();
    
    // Check for URL parameters
    if (window.location.search.includes('print=true')) {
        window.print();
    }
});

// Export functions for use in other scripts
window.pageScripts = {
    showNotification,
    validateForm,
    sharePage,
    copyLink,
    printPage
};
