// Page load fade-in
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

document.querySelectorAll('a[href]').forEach(link => {
  if (link.hostname === location.hostname) {
    link.addEventListener('click', e => {
      // Don't intercept empty or anchor links
      if (link.getAttribute('href') === '#' || link.getAttribute('href').startsWith('#')) return;
      
      e.preventDefault();
      const href = link.href;
      document.body.style.opacity = '0';
      setTimeout(() => window.location.href = href, 300);
    });
  }
});

// Navbar scroll and mobile menu
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Scroll-triggered fade+slide-up
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Check if it's the impact section to trigger counter animation
            if (entry.target.id === 'impact' || entry.target.closest('#impact')) {
                if (!entry.target.dataset.counted) {
                    startCounters();
                    entry.target.dataset.counted = "true";
                }
            }
            
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-slide-up').forEach(el => {
    observer.observe(el);
});
// Need to observe the impact section itself for the counters
const impactSection = document.getElementById('impact');
if(impactSection) observer.observe(impactSection);

// Number ticker function
function animateTicker(elementId, targetValue, duration) {
    const obj = document.getElementById(elementId);
    if (!obj) return;
    
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const currentValue = Math.floor(progress * targetValue);
        
        // Add commas for large numbers
        obj.innerHTML = currentValue.toLocaleString();
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerHTML = targetValue.toLocaleString();
        }
    };
    window.requestAnimationFrame(step);
}

// Impact Counter Logic
let countersStarted = false;
function startCounters() {
    if (countersStarted) return;
    countersStarted = true;

    const c1Target = 2400000;
    const c2Target = 18500;
    const c3Target = 340;

    animateTicker('counter1', c1Target, 2000);
    animateTicker('counter2', c2Target, 2000);
    animateTicker('counter3', c3Target, 2000);

    // After initial animation, set slow increments
    setTimeout(() => {
        let currentC1 = c1Target;
        setInterval(() => {
            currentC1 += 500;
            const el = document.getElementById('counter1');
            if (el) el.innerHTML = currentC1.toLocaleString();
        }, 3000);

        let currentC2 = c2Target;
        setInterval(() => {
            currentC2 += 2;
            const el = document.getElementById('counter2');
            if (el) el.innerHTML = currentC2.toLocaleString();
        }, 4000);

        let currentC3 = c3Target;
        setInterval(() => {
            currentC3 += 1;
            const el = document.getElementById('counter3');
            if (el) el.innerHTML = currentC3.toLocaleString();
        }, 10000);
    }, 2000);
}

// Canvas Floating Particles
const canvas = document.getElementById('hero-canvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];

    function initCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 2; // 2px to 5px
            this.speedY = Math.random() * 0.5 + 0.1; // slow drift upward
        }
        update() {
            this.y -= this.speedY;
            if (this.y < 0 - this.size) {
                this.y = canvas.height + this.size;
                this.x = Math.random() * canvas.width;
            }
        }
        draw() {
            ctx.fillStyle = 'rgba(0, 230, 118, 0.3)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function createParticles() {
        particlesArray = [];
        for (let i = 0; i < 40; i++) {
            particlesArray.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        requestAnimationFrame(animateParticles);
    }

    window.addEventListener('resize', () => {
        initCanvas();
    });

    initCanvas();
    createParticles();
    animateParticles();
}
