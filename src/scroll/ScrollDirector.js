/**
 * ScrollDirector.js — Master Scroll Choreographer
 * 
 * Orchestrates all scroll-driven animations using GSAP ScrollTrigger.
 * Manages the dark-to-light transition and section reveals.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export class ScrollDirector {
  constructor(introScene) {
    this.introScene = introScene;
    this.triggers = [];
  }

  init() {
    this._setupIntroTransition();
    this._setupSectionAnimations();
    this._setupProjectCards();
    this._setupTechItems();

    // Refresh after fonts load
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }

  _setupIntroTransition() {
    // Pin area: The intro takes 80vh of scroll to complete
    ScrollTrigger.create({
      trigger: '.main-content',
      start: 'top top',
      end: '80vh top',
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;
        this.introScene.setScrollProgress(progress);

        // Fade hologram
        const hologram = document.getElementById('hologram-overlay');
        if (hologram) {
          hologram.style.opacity = 1 - progress * 2; // Fades out in first half
        }

        // Fade scroll hint
        const scrollHint = document.getElementById('scroll-hint');
        if (scrollHint) {
          scrollHint.style.opacity = Math.max(0, 1 - progress * 4);
        }

        // Activate main content & background blobs
        const mainContent = document.querySelector('.main-content');
        const bgBlobs = document.getElementById('bg-blobs');
        if (progress > 0.8) {
          mainContent.classList.add('active');
          document.body.classList.add('gradient-active');
          document.body.style.background = ''; // Clear inline black background
          if (bgBlobs) bgBlobs.classList.add('visible');
        } else {
          mainContent.classList.remove('active');
          document.body.classList.remove('gradient-active');
          document.body.style.background = '#000000';
          if (bgBlobs) bgBlobs.classList.remove('visible');
        }
      }
    });
  }

  _setupSectionAnimations() {
    // --- About Section ---
    const aboutTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#about',
        start: 'top 80%',
        end: 'top 20%',
        scrub: 0.8,
      }
    });

    aboutTl
      .to('#about .section-label', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      })
      .to('#about .heading-line', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.4,
      }, '-=0.1')
      .to('#about .about-paragraph', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.4,
      }, '-=0.2')
      .to('#about .stat', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.3,
      }, '-=0.3');

    // --- Journey Section ---
    const journeyTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#journey',
        start: 'top 80%',
        end: 'top 30%',
        scrub: 0.8,
      }
    });

    journeyTl
      .to('#journey .section-label', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      })
      .to('#journey .heading-line', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.4,
      }, '-=0.1');

    // Timeline items reveal individually
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item, i) => {
      gsap.to(item, {
        opacity: 1,
        x: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: item,
          start: 'top 85%',
          end: 'top 50%',
          scrub: 0.5,
          onEnter: () => item.classList.add('active'),
        }
      });
    });

    // Timeline line fill
    ScrollTrigger.create({
      trigger: '#timeline',
      start: 'top 80%',
      end: 'bottom 40%',
      scrub: true,
      onUpdate: (self) => {
        const line = document.getElementById('timeline-line');
        if (line) {
          line.style.setProperty('--progress', `${self.progress * 100}%`);
        }
      }
    });

    // --- Projects Section ---
    const projectsTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#projects',
        start: 'top 80%',
        end: 'top 40%',
        scrub: 0.8,
      }
    });

    projectsTl
      .to('#projects .section-label', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      })
      .to('#projects .heading-line', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.4,
      }, '-=0.1');

    // --- Tech Section ---
    const techTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#tech',
        start: 'top 80%',
        end: 'top 40%',
        scrub: 0.8,
      }
    });

    techTl
      .to('#tech .section-label', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      })
      .to('#tech .heading-line', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.4,
      }, '-=0.1');

    // --- Contact Section ---
    const contactTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#contact',
        start: 'top 80%',
        end: 'top 30%',
        scrub: 0.8,
      }
    });

    contactTl
      .to('#contact .section-label', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      })
      .to('#contact .heading-line', {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.4,
      }, '-=0.1')
      .to('.contact-text', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      }, '-=0.2')
      .to('.contact-email', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      }, '-=0.1')
      .to('.contact-links', {
        opacity: 1,
        y: 0,
        duration: 0.3,
      }, '-=0.1');
  }

  _setupProjectCards() {
    const cards = document.querySelectorAll('.project-card');

    cards.forEach((card, i) => {
      // Scroll reveal
      gsap.to(card, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          end: 'top 50%',
          scrub: 0.5,
        }
      });

      // Mouse tilt effect
      const inner = card.querySelector('.project-card-inner');
      if (!inner) return;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(inner, {
          rotateX: -y * 8,
          rotateY: x * 8,
          duration: 0.4,
          ease: 'power2.out',
          transformPerspective: 800,
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(inner, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.6,
          ease: 'power2.out',
        });
      });
    });
  }

  _setupTechItems() {
    const items = document.querySelectorAll('.tech-item');

    items.forEach((item, i) => {
      gsap.to(item, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.5,
        scrollTrigger: {
          trigger: item,
          start: 'top 90%',
          end: 'top 70%',
          scrub: 0.3,
        }
      });

      // 3D hover rotation
      item.addEventListener('mousemove', (e) => {
        const rect = item.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        const icon = item.querySelector('.tech-icon');
        if (icon) {
          gsap.to(icon, {
            rotateY: x * 30,
            rotateX: -y * 30,
            duration: 0.3,
            ease: 'power2.out',
          });
        }
      });

      item.addEventListener('mouseleave', () => {
        const icon = item.querySelector('.tech-icon');
        if (icon) {
          gsap.to(icon, {
            rotateY: 0,
            rotateX: 0,
            duration: 0.5,
            ease: 'power2.out',
          });
        }
      });
    });
  }

  destroy() {
    this.triggers.forEach(t => t.kill());
    ScrollTrigger.getAll().forEach(t => t.kill());
  }
}
