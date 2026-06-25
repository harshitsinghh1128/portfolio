/**
 * main.js — Entry Point
 * 
 * Initializes the entire experience:
 * 1. Lenis smooth scroll
 * 2. Three.js intro scene  
 * 3. GSAP ScrollTrigger orchestration
 * 4. Loading state management
 */
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { IntroScene } from './intro/IntroScene.js';
import { ScrollDirector } from './scroll/ScrollDirector.js';

gsap.registerPlugin(ScrollTrigger);

class PortfolioExperience {
  constructor() {
    this.lenis = null;
    this.introScene = null;
    this.scrollDirector = null;
    this.isLoaded = false;

    // Check for reduced motion preference
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._init();
  }

  _init() {
    // Initialize custom cursor
    this._initCursor();

    // Initialize Lenis smooth scroll
    this._initLenis();

    // Initialize Three.js intro
    const canvas = document.getElementById('intro-canvas');
    if (!canvas) return;

    if (this.prefersReducedMotion) {
      this._skipIntro();
      return;
    }

    this.introScene = new IntroScene(
      canvas,
      () => this._onIntroReady(),
      () => this._onHologramReady()
    );

    // Initialize scroll director
    this.scrollDirector = new ScrollDirector(this.introScene);
  }

  _initLenis() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.2,
      touchMultiplier: 1.5,
    });

    // Connect Lenis to GSAP ScrollTrigger
    this.lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // Initially stop scroll until intro is done
    this.lenis.stop();
  }

  _onIntroReady() {
    // Hide loader
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('hidden');
      setTimeout(() => {
        loader.style.display = 'none';
      }, 1000);
    }
  }

  _onHologramReady() {
    // Animate hologram text lines
    const lines = document.querySelectorAll('.hologram-line');

    // Line 1: "APP DEVELOPER"
    setTimeout(() => {
      lines[0]?.classList.add('visible');
    }, 100);

    // Line 2: "HARSHIT SINGH"
    setTimeout(() => {
      lines[1]?.classList.add('visible');
    }, 700);

    // Line 3: "Full Stack Mobile Developer"
    setTimeout(() => {
      lines[2]?.classList.add('visible');
    }, 1200);

    // Show scroll hint & enable scrolling
    setTimeout(() => {
      const scrollHint = document.getElementById('scroll-hint');
      if (scrollHint) {
        scrollHint.classList.add('visible');
      }

      // Enable scrolling
      this.lenis.start();

      // Init scroll-driven animations
      this.scrollDirector.init();
      this.isLoaded = true;

    }, 1800);
  }

  _skipIntro() {
    // For reduced motion: skip straight to portfolio
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';

    const canvas = document.getElementById('intro-canvas');
    if (canvas) canvas.style.display = 'none';

    const hologram = document.getElementById('hologram-overlay');
    if (hologram) hologram.style.display = 'none';

    const scrollHint = document.getElementById('scroll-hint');
    if (scrollHint) scrollHint.style.display = 'none';

    // Directly show content
    document.body.style.background = 'linear-gradient(135deg, #FAF9F6 0%, #F3F6F9 100%)';
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
      mainContent.classList.add('active');
      mainContent.style.setProperty('--intro-offset', '0');
    }

    // Remove the intro spacer
    const style = document.createElement('style');
    style.textContent = '.main-content::before { height: 0 !important; }';
    document.head.appendChild(style);

    // Make all hidden elements visible
    document.querySelectorAll('.section-label, .heading-line, .about-paragraph, .stat, .timeline-item, .project-card, .tech-item, .contact-text, .contact-email, .contact-links').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });

    // Enable scroll
    setTimeout(() => {
      this.lenis.start();
    }, 100);
  }

  _initCursor() {
    const dot = document.getElementById('cursor-dot');
    const follower = document.getElementById('cursor-follower');
    if (!dot || !follower) return;

    if (this.prefersReducedMotion) {
      dot.style.display = 'none';
      follower.style.display = 'none';
      return;
    }

    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';

      // Update CSS variables for interactive colorful spotlight
      document.documentElement.style.setProperty('--mouse-px-x', `${mouseX}px`);
      document.documentElement.style.setProperty('--mouse-px-y', `${mouseY}px`);

      // Parallax effect on background blobs (opposing displacement)
      const bgBlobs = document.getElementById('bg-blobs');
      if (bgBlobs) {
        const dx = (mouseX / window.innerWidth - 0.5) * -60;
        const dy = (mouseY / window.innerHeight - 0.5) * -60;
        bgBlobs.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    });

    const updateFollower = () => {
      const ease = 0.15;
      followerX += (mouseX - followerX) * ease;
      followerY += (mouseY - followerY) * ease;

      follower.style.left = followerX + 'px';
      follower.style.top = followerY + 'px';

      requestAnimationFrame(updateFollower);
    };
    updateFollower();

    const interactiveSelectors = 'a, button, .project-card, .tech-item, #navbar-logo';
    const addHoverClass = () => {
      dot.classList.add('hovered');
      follower.classList.add('hovered');
    };
    const removeHoverClass = () => {
      dot.classList.remove('hovered');
      follower.classList.remove('hovered');
    };

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        addHoverClass();
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        removeHoverClass();
      }
    });
  }
}

// Boot
document.addEventListener('DOMContentLoaded', () => {
  new PortfolioExperience();
});
