// ============================================
// Three.js 3D Sphere Setup
// ============================================
let scene, camera, renderer, sphere, mouse, mouseTarget;

function initThreeJS() {
    const container = document.getElementById('hero-canvas');
    if (!container) return;

    // Create canvas element
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    // Scene setup
    scene = new THREE.Scene();
    
    // Camera setup
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 5;

    // Renderer setup
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Create sphere geometry
    const geometry = new THREE.SphereGeometry(1.5, 64, 64);
    
    // Create material with gradient effect
    const material = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            mouse: { value: new THREE.Vector2(0, 0) }
        },
        vertexShader: `
            varying vec3 vPosition;
            varying vec3 vNormal;
            
            void main() {
                vPosition = position;
                vNormal = normal;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float time;
            uniform vec2 mouse;
            varying vec3 vPosition;
            varying vec3 vNormal;
            
            void main() {
                vec3 color1 = vec3(0.0, 0.96, 1.0); // Cyan
                vec3 color2 = vec3(1.0, 0.0, 1.0); // Magenta
                vec3 color3 = vec3(0.0, 1.0, 0.53); // Green
                
                float mixFactor = sin(vPosition.y * 2.0 + time) * 0.5 + 0.5;
                vec3 color = mix(color1, color2, mixFactor);
                color = mix(color, color3, sin(vPosition.x * 2.0 + time * 0.5) * 0.3 + 0.3);
                
                float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                color += fresnel * 0.5;
                
                float glow = sin(time + vPosition.x * 3.0 + vPosition.y * 3.0) * 0.3 + 0.7;
                gl_FragColor = vec4(color * glow, 0.3);
            }
        `,
        transparent: true,
        side: THREE.DoubleSide
    });

    sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    // Add wireframe for extra detail
    const wireframe = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({
            color: 0x00f5ff,
            transparent: true,
            opacity: 0.2
        })
    );
    sphere.add(wireframe);

    // Mouse tracking
    mouse = new THREE.Vector2(0, 0);
    mouseTarget = new THREE.Vector2(0, 0);

    // Mouse move event
    document.addEventListener('mousemove', onMouseMove);
    
    // Animation loop
    animate();
}

function onMouseMove(event) {
    mouseTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouseTarget.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function animate() {
    requestAnimationFrame(animate);

    if (sphere && camera) {
        // Smooth mouse following
        mouse.lerp(mouseTarget, 0.05);
        
        // Rotate sphere based on mouse position
        sphere.rotation.x += (mouse.y * 0.5 - sphere.rotation.x) * 0.1;
        sphere.rotation.y += (mouse.x * 0.5 - sphere.rotation.y) * 0.1;
        
        // Continuous rotation
        sphere.rotation.z += 0.005;
        
        // Update shader time
        if (sphere.material.uniforms) {
            sphere.material.uniforms.time.value += 0.01;
            sphere.material.uniforms.mouse.value.lerp(mouseTarget, 0.05);
        }
        
        // Floating animation
        sphere.position.y = Math.sin(Date.now() * 0.001) * 0.3;
        
        renderer.render(scene, camera);
    }
}

// Handle window resize
function handleResize() {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

window.addEventListener('resize', handleResize);

// ============================================
// GSAP Animations Setup
// ============================================
function initGSAP() {
    // Register ScrollTrigger plugin
    if (typeof gsap !== 'undefined' && gsap.registerPlugin) {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Hero text animation
    gsap.from('.hero-title .title-line', {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
        delay: 0.2
    });

    gsap.from('.hero-title .title-name', {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
        delay: 0.4
    });

    gsap.from('.hero-title .title-role', {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
        delay: 0.6
    });

    gsap.from('.hero-description', {
        opacity: 0,
        y: 30,
        duration: 1,
        ease: 'power3.out',
        delay: 0.8
    });

    gsap.from('.hero-buttons', {
        opacity: 0,
        y: 30,
        duration: 1,
        ease: 'power3.out',
        delay: 1
    });

    // Floating animation for hero title
    gsap.to('.title-name', {
        y: -20,
        duration: 3,
        ease: 'power1.inOut',
        repeat: -1,
        yoyo: true
    });

    // Scroll-triggered animations for sections
    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section, index) => {
        if (section.id !== 'home') {
            gsap.from(section, {
                opacity: 0,
                y: 50,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        }
    });

    // Animate skill bars on scroll
    const skillBars = document.querySelectorAll('.skill-bar');
    skillBars.forEach(bar => {
        const level = bar.getAttribute('data-level');
        gsap.to(bar, {
            width: `${level}%`,
            duration: 1.5,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: bar,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            }
        });
    });
}

// ============================================
// Smooth Scroll
// ============================================
function initSmoothScroll() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                const navMenu = document.getElementById('nav-menu');
                const navToggle = document.getElementById('nav-toggle');
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    navToggle.classList.remove('active');
                }
            }
        });
    });
}

// ============================================
// Navbar Scroll Highlighting
// ============================================
function initNavbarHighlight() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    // Add scroll class to navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Highlight active section
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// ============================================
// Mobile Menu Toggle
// ============================================
function initMobileMenu() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });
    }
}

// ============================================
// VanillaTilt for Project Cards
// ============================================
function initTiltEffect() {
    const projectCards = document.querySelectorAll('.project-card');
    
    if (typeof VanillaTilt !== 'undefined') {
        projectCards.forEach(card => {
            VanillaTilt.init(card, {
                max: 15,
                speed: 1000,
                glare: true,
                'max-glare': 0.3,
                scale: 1.05
            });
        });
    }
}

// ============================================
// Scroll Animation Observer (AOS alternative)
// ============================================
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
                
                // Handle delay attribute
                const delay = entry.target.getAttribute('data-delay') || 0;
                if (delay > 0) {
                    entry.target.style.transitionDelay = `${delay}ms`;
                }
            }
        });
    }, observerOptions);

    // Observe all elements with data-aos attribute
    document.querySelectorAll('[data-aos]').forEach(el => {
        observer.observe(el);
    });
}

// ============================================
// Contact Form Handling
// ============================================
function initContactForm() {
    const form = document.getElementById('contact-form');
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            // Simple validation
            if (!data.name || !data.email || !data.message) {
                alert('Please fill in all required fields.');
                return;
            }
            
            // Simulate form submission
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.innerHTML;
            
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitButton.disabled = true;
            
            // Simulate API call
            setTimeout(() => {
                alert('Thank you for your message! I\'ll get back to you soon.');
                form.reset();
                submitButton.innerHTML = originalText;
                submitButton.disabled = false;
            }, 1500);
            
            // In a real application, you would send the data to a server:
            // fetch('/api/contact', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(data)
            // })
            // .then(response => response.json())
            // .then(data => {
            //     alert('Message sent successfully!');
            //     form.reset();
            // })
            // .catch(error => {
            //     alert('Error sending message. Please try again.');
            // });
        });
    }
}

// ============================================
// Initialize Everything
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Three.js
    initThreeJS();
    
    // Initialize GSAP animations
    if (typeof gsap !== 'undefined') {
        initGSAP();
    }
    
    // Initialize smooth scroll
    initSmoothScroll();
    
    // Initialize navbar highlighting
    initNavbarHighlight();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize tilt effects
    initTiltEffect();
    
    // Initialize scroll animations
    initScrollAnimations();
    
    // Initialize contact form
    initContactForm();
    
    // Add loading animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in';
        document.body.style.opacity = '1';
    }, 100);
});

// ============================================
// Performance Optimization
// ============================================
// Throttle scroll events
let ticking = false;
window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            // Scroll-based animations handled here
            ticking = false;
        });
        ticking = true;
    }
});

// ============================================
// Utility Functions
// ============================================
// Debounce function for resize events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply debounce to resize handler
const debouncedResize = debounce(handleResize, 250);
window.addEventListener('resize', debouncedResize);

