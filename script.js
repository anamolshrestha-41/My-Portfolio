// Particle Background System
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particles');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: 0, y: 0 };
        this.init();
    }

    init() {
        this.resize();
        this.createParticles();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        const particleCount = Math.floor((this.canvas.width * this.canvas.height) / 12000);
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.8,
                vy: (Math.random() - 0.5) * 0.8,
                size: Math.random() * 3 + 1.5
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach((particle, i) => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Bounce off edges
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
            
            // Mouse interaction
            const dx = this.mouse.x - particle.x;
            const dy = this.mouse.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                particle.x -= dx * 0.01;
                particle.y -= dy * 0.01;
            }
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(59, 130, 246, ${0.6 + Math.sin(Date.now() * 0.001 + i) * 0.3})`;
            this.ctx.fill();
            
            // Connect nearby particles
            for (let j = i + 1; j < this.particles.length; j++) {
                const other = this.particles[j];
                const dx2 = particle.x - other.x;
                const dy2 = particle.y - other.y;
                const distance2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
                
                if (distance2 < 120) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(other.x, other.y);
                    this.ctx.strokeStyle = `rgba(59, 130, 246, ${0.3 * (1 - distance2 / 120)})`;
                    this.ctx.stroke();
                }
            }
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Typing Animation
class TypingAnimation {
    constructor() {
        this.roles = ["Creative Developer", "AI Enthusiast", "Music Creator", "Problem Solver"];
        this.currentRole = 0;
        this.currentChar = 0;
        this.isDeleting = false;
        this.element = document.getElementById('typing-text');
        this.start();
    }

    start() {
        if (!this.element) return;
        
        const currentText = this.roles[this.currentRole];
        
        if (this.isDeleting) {
            this.element.textContent = currentText.substring(0, this.currentChar - 1);
            this.currentChar--;
        } else {
            this.element.textContent = currentText.substring(0, this.currentChar + 1);
            this.currentChar++;
        }
        
        let speed = this.isDeleting ? 50 : 100;
        
        if (!this.isDeleting && this.currentChar === currentText.length) {
            speed = 2000;
            this.isDeleting = true;
        } else if (this.isDeleting && this.currentChar === 0) {
            this.isDeleting = false;
            this.currentRole = (this.currentRole + 1) % this.roles.length;
            speed = 500;
        }
        
        setTimeout(() => this.start(), speed);
    }
}

// Theme Toggle
class ThemeManager {
    constructor() {
        this.toggle = document.getElementById('themeToggle');
        this.sunIcon = document.getElementById('sunIcon');
        this.moonIcon = document.getElementById('moonIcon');
        this.body = document.body;
        this.init();
    }

    init() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.setTheme(savedTheme);
        
        this.toggle?.addEventListener('click', () => {
            const currentTheme = this.body.classList.contains('light-mode') ? 'light' : 'dark';
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            this.setTheme(newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    setTheme(theme) {
        if (theme === 'light') {
            this.body.classList.add('light-mode');
            this.sunIcon?.classList.remove('hidden');
            this.moonIcon?.classList.add('hidden');
        } else {
            this.body.classList.remove('light-mode');
            this.sunIcon?.classList.add('hidden');
            this.moonIcon?.classList.remove('hidden');
        }
    }
}

// GitHub Repository Manager
class GitHubRepos {
    constructor() {
        this.container = document.getElementById('repoContainer');
        this.cacheKey = 'repos_anamolshrestha41';
        this.cacheDuration = 10 * 60 * 1000;
        this.username = 'anamolshrestha-41';
    }

    async fetch() {
        if (!this.container) return;
        
        const cached = this.getCache();
        if (cached) {
            this.display(cached);
            return;
        }

        try {
            const response = await fetch(`https://api.github.com/users/${this.username}/repos?sort=updated&per_page=30`);
            if (!response.ok) throw new Error('Failed to fetch');
            
            const repos = await response.json();
            const filtered = repos
                .filter(repo => !repo.fork)
                .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at))
                .slice(0, 6);
            
            this.setCache(filtered);
            this.display(filtered);
        } catch (error) {
            this.showError();
        }
    }

    getCache() {
        const cached = localStorage.getItem(this.cacheKey);
        if (cached) {
            const { data, timestamp } = JSON.parse(cached);
            if (Date.now() - timestamp < this.cacheDuration) {
                return data;
            }
        }
        return null;
    }

    setCache(data) {
        localStorage.setItem(this.cacheKey, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
    }

    display(repos) {
        if (repos.length === 0) {
            this.container.innerHTML = '<div class="col-span-full text-center py-12 text-gray-400">No repositories found</div>';
            return;
        }

        this.container.innerHTML = repos.map((repo, index) => `
            <div class="repo-card rounded-2xl p-6 transition-all duration-500" style="animation-delay: ${index * 0.1}s">
                <div class="flex items-start justify-between mb-4">
                    <h3 class="text-xl font-bold text-white truncate pr-2">${repo.name}</h3>
                    <div class="flex items-center text-yellow-400 flex-shrink-0">
                        <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                        </svg>
                        <span class="text-sm">${repo.stargazers_count}</span>
                    </div>
                </div>
                
                <p class="text-gray-300 mb-6 text-sm leading-relaxed">${repo.description || 'A project showcasing my development skills and learning journey.'}</p>
                
                <div class="flex items-center justify-between">
                    ${repo.language ? `<span class="px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-500 to-purple-500 text-white">${repo.language}</span>` : '<div></div>'}
                    
                    <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" 
                       class="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm rounded-lg transition-all duration-300 hover:scale-105">
                        <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                        View
                    </a>
                </div>
            </div>
        `).join('');

        setTimeout(() => {
            document.querySelectorAll('.repo-card').forEach(card => {
                card.classList.add('animate');
            });
        }, 100);
    }

    showError() {
        this.container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <div class="glass p-8 rounded-2xl">
                    <div class="text-red-400 text-xl mb-4">⚠️ Failed to load projects</div>
                    <p class="text-gray-400 mb-6">Unable to fetch repositories from GitHub</p>
                    <button onclick="repos.fetch()" class="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg transition-all duration-300 hover:scale-105">
                        Try Again
                    </button>
                </div>
            </div>
        `;
    }
}

// Scroll Animation Observer
const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

// Utility Functions
function scrollToSection(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
}

// Timeline Animation
class TimelineAnimation {
    constructor() {
        this.timelineItems = document.querySelectorAll('.timeline-item');
        this.init();
    }

    init() {
        this.timelineItems.forEach(item => {
            scrollObserver.observe(item);
        });

        // Enhanced observer for timeline bars
        const timelineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    
                    // Animate progress bars
                    const progressBars = entry.target.querySelectorAll('.timeline-bar');
                    setTimeout(() => {
                        progressBars.forEach(bar => {
                            bar.classList.add('animate');
                        });
                    }, 300);
                }
            });
        }, { threshold: 0.3 });

        this.timelineItems.forEach(item => {
            timelineObserver.observe(item);
        });
    }
}

// Initialize Everything
let particles, typing, theme, repos, timeline;

document.addEventListener('DOMContentLoaded', () => {
    particles = new ParticleSystem();
    typing = new TypingAnimation();
    theme = new ThemeManager();
    repos = new GitHubRepos();
    timeline = new TimelineAnimation();
    
    document.querySelectorAll('.scroll-animate').forEach(el => {
        scrollObserver.observe(el);
    });
    
    repos.fetch();
    
    // Contact form handler
    document.querySelector('form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thanks for your message! This is a demo form.');
    });
});