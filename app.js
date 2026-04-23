/**
 * app.js - SBC Workshop Interactive Core
 * 
 * This file handles:
 * 1. initSparkSystem: Canvas-based plasma cutting simulation
 * 2. Masonry Portfolio: Grid generation and filtering
 * 3. Scroll Reveal: Intersection Observer for entrance animations
 * 4. UI: Mobile menu, Lightbox, and sticky nav effects
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all systems
    initSparkSystem();
    initPortfolio();
    initScrollReveal();
    initMobileMenu();
    initLightbox();
    updateYear();
    
    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                // Close mobile menu if open
                document.getElementById('mobile-menu').classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
});

/**
 * 1. PLASMA SPARK PARTICLE SYSTEM
 * Simulates a CNC cutting head emitting sparks.
 * Uses a closure-based state to keep variables isolated from global scope.
 */
function initSparkSystem() {
    const canvas = document.getElementById('spark-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width, height;
    
    // System state
    let sparks = [];
    let time = 0;
    let cuttingHead = { x: 0, y: 0 };
    let mouse = { x: null, y: null };
    
    // Resize handler
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        cuttingHead.y = height * 0.6;
    }
    
    window.addEventListener('resize', resize);
    resize();
    
    // Track mouse over hero section
    const hero = document.querySelector('.hero');
    hero.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    hero.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    /**
     * Spark Particle Factory
     */
    function createSpark(x, y) {
        const colorPool = ['#FF6B1A', '#FFD700', '#FF4500'];
        return {
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: -Math.random() * 8 - 2,
            life: 1.0,
            decay: Math.random() * 0.02 + 0.015,
            size: Math.random() * 2 + 1,
            color: colorPool[Math.floor(Math.random() * colorPool.length)]
        };
    }

    /**
     * Main Animation Loop
     */
    function animate() {
        ctx.clearRect(0, 0, width, height);
        time += 0.016;

        // 1. Update Cutting Head Position
        // If mouse is present, gravitate toward it. Otherwise, oscillate.
        if (mouse.x !== null) {
            cuttingHead.x += (mouse.x - cuttingHead.x) * 0.05;
        } else {
            cuttingHead.x = width/2 + Math.sin(time * 0.5) * (width * 0.35);
        }

        // 2. Draw "Cut" Line
        // transparent -> plasma-orange -> transparent gradient
        const lineGrad = ctx.createLinearGradient(0, cuttingHead.y, width, cuttingHead.y);
        lineGrad.addColorStop(0, 'transparent');
        lineGrad.addColorStop(0.5, 'rgba(255,107,26,0.3)');
        lineGrad.addColorStop(1, 'transparent');
        
        ctx.beginPath();
        ctx.moveTo(0, cuttingHead.y);
        ctx.lineTo(width, cuttingHead.y);
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1;
        ctx.stroke();

        // 3. Emit Sparks
        // Emit 3 to 6 new sparks each frame at cutting head position
        const emitCount = Math.floor(Math.random() * 4) + 3;
        for(let i = 0; i < emitCount; i++) {
            sparks.push(createSpark(cuttingHead.x, cuttingHead.y));
        }

        // 4. Update and Render Sparks
        for(let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            
            // Physics
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.15; // Gravity
            s.life -= s.decay;
            
            if (s.life <= 0) {
                sparks.splice(i, 1);
                continue;
            }

            // Draw spark
            const opacity = Math.floor(s.life * 255).toString(16).padStart(2, '0');
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fillStyle = s.color + opacity;
            ctx.fill();

            // Tail effect
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * 2, s.y - s.vy * 2);
            ctx.strokeStyle = s.color + Math.floor(s.life * 120).toString(16).padStart(2, '0');
            ctx.lineWidth = s.size * 0.5;
            ctx.stroke();
        }

        requestAnimationFrame(animate);
    }

    animate();
}

/**
 * 2. PORTFOLIO SYSTEM
 * Generates technical placeholder items as requested.
 * Handles the "All | Gates | Art | ..." filtering.
 */
function initPortfolio() {
    const grid = document.getElementById('work-grid');
    const filterButtons = document.querySelectorAll('.filter-pill');
    
    if (!grid) return;

    // Sample technical drawing types for SVG placeholders
    const drawingPaths = {
        gates: '<path d="M5 10v20M10 10v20M15 10v20M20 10v20M25 10v20M30 10v20M35 10v20" />',
        art: '<circle cx="20" cy="20" r="10"/><path d="M10 10l20 20M30 10L10 20"/>',
        signage: '<text x="5" y="25" font-family="Orbitron" font-size="10">SBC</text>',
        architectural: '<path d="M5 5h30v30H5zM15 5v30M25 5v30"/>',
        custom: '<path d="M5 20s5-10 15-10 15 10 15 10-5 10-15 10-15-10-15-10z"/><circle cx="20" cy="20" r="4"/>'
    };

    const categories = ['gates', 'art', 'signage', 'architectural', 'custom'];
    const projects = [];

    // Create 9 placeholder projects
    for(let i = 1; i <= 9; i++) {
        const cat = categories[i % categories.length];
        projects.push({
            id: i,
            category: cat,
            name: `Project ${i.toString().padStart(2, '0')}`,
            path: drawingPaths[cat] || drawingPaths.custom
        });
    }

    // Render projects
    function renderProjects(filter = 'all') {
        grid.innerHTML = '';
        const filtered = filter === 'all' ? projects : projects.filter(p => p.category === filter);
        
        filtered.forEach(p => {
            const item = document.createElement('div');
            item.className = 'work-item scroll-reveal';
            item.setAttribute('data-category', p.category);
            item.innerHTML = `
                <div class="photo-slot">
                    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1">
                        ${p.path}
                    </svg>
                </div>
                <div class="work-overlay">
                    <span class="work-category">${p.category}</span>
                    <span class="work-name">${p.name}</span>
                </div>
            `;
            
            item.addEventListener('click', () => openLightbox(p));
            grid.appendChild(item);
        });
        
        // Re-init reveal animations for new items
        initScrollReveal();
    }

    // Filter click handlers
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderProjects(btn.getAttribute('data-filter'));
        });
    });

    renderProjects();
}

/**
 * 3. SCROLL REVEAL
 * Uses Intersection Observer for high-performance animation triggering.
 * Architectural Note: Using a single observer for all elements reduces memory overhead.
 */
function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.scroll-reveal, .service-card, .spec-card, .quote-card, .process-step').forEach(el => {
        el.classList.add('scroll-reveal'); // Ensure class is present
        observer.observe(el);
    });
}

/**
 * 4. LIGHTBOX & UI UTILS
 */
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const content = document.getElementById('lightbox-content');
    const close = document.getElementById('lightbox-close');
    
    if (!lightbox) return;

    window.openLightbox = (project) => {
        content.innerHTML = `
            <div style="text-align: center;">
                <svg viewBox="0 0 40 40" fill="none" stroke="var(--plasma)" stroke-width="1" style="width: 200px; height: 200px; margin-bottom: 2rem;">
                    ${project.path}
                </svg>
                <h2 style="color: var(--steel); font-family: var(--font-display);">${project.name}</h2>
                <p style="color: var(--plasma); font-family: var(--font-label);">${project.category.toUpperCase()}</p>
                <p style="color: var(--steel-muted); margin-top: 1rem; max-width: 400px;">Full scale technical cut visualization for precision CNC fabrication.</p>
            </div>
        `;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeBox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    };

    close.addEventListener('click', closeBox);
    lightbox.addEventListener('click', (e) => {
        if(e.target === lightbox) closeBox();
    });

    document.addEventListener('keydown', (e) => {
        if(e.key === 'Escape') closeBox();
    });
}

function initMobileMenu() {
    const toggle = document.getElementById('mobile-toggle');
    const menu = document.getElementById('mobile-menu');
    
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        menu.classList.toggle('active');
        const isActive = menu.classList.contains('active');
        document.body.style.overflow = isActive ? 'hidden' : '';
    });
}

function updateYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// Navigation effect on scroll
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.main-nav');
    const scrollIndicator = document.getElementById('scroll-indicator');
    
    if (window.scrollY > 50) {
        nav.style.height = '70px';
    } else {
        nav.style.height = '80px';
    }

    if (window.scrollY > 100) {
        scrollIndicator.style.opacity = '0';
    } else {
        scrollIndicator.style.opacity = '1';
    }
});
