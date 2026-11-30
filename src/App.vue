<script setup>
import { onMounted, ref } from 'vue'
import HeroSection from './components/HeroSection.vue'
import { initPortfolio } from './script.js'

const openMobileProject = ref(null)
const toggleMobileProject = (projectId) => {
  openMobileProject.value = openMobileProject.value === projectId ? null : projectId
}

onMounted(() => {
  // Trigger the 3D Cozy Workspace and starlit narrative engine after mounting
  initPortfolio()
})
</script>

<template>
  <!-- Immersive Full-Screen WebGL background ( Twinkling Stars & Cosmic Dust ) -->
  <div class="cinematic-bg">
    <canvas id="three-canvas" role="img" aria-label="Interactive 3D developer desk workspace with a glowing monitor and robot companion"></canvas>
  </div>

  <a class="skip-link" href="#hero">Skip to content</a>
  <header class="site-header" aria-label="Site header">
    <a class="site-brand" href="#hero" aria-label="Sanjay Poola home"><span class="brand-mark" aria-hidden="true">S</span><span>Sanjay Poola</span></a>
    <div class="header-links">
      <a href="#sitecraft" aria-label="Jump to featured projects">Work</a>
      <a href="#text-version" aria-label="Jump to text version and resume index">Text</a>
      <a href="#cta" aria-label="Jump to contact section">Contact</a>
      <span class="header-availability" aria-label="Availability status: Available"><span class="status-dot" aria-hidden="true"></span> Available</span>
    </div>
  </header>
  <!-- Narrative Navigation (Phase Tracker) -->
  <nav class="narrative-nav" aria-label="Narrative Progress">
    <div class="progress-bar-container">
      <div class="progress-bar-fill" id="nav-progress-fill"></div>
    </div>
    <ul class="nav-dots">
      <li class="nav-dot-item active" data-scene="hero">
        <a href="#hero" aria-label="Introduction">
          <span class="dot-number">00</span>
          <span class="dot-label">Intro</span>
        </a>
      </li>
      <!-- Phase 1 -->
      <li class="nav-dot-item" data-scene="sitecraft">
        <a href="#sitecraft" aria-label="Project 1: SiteCraft UI">
          <span class="dot-number">01</span>
          <span class="dot-label">SiteCraft</span>
        </a>
      </li>
      <li class="nav-dot-item" data-scene="glow_finger">
        <a href="#glow_finger" aria-label="Project 2: Glow Finger Draw">
          <span class="dot-number">02</span>
          <span class="dot-label">Glow Finger</span>
        </a>
      </li>
      <li class="nav-dot-item" data-scene="instagram_bot">
        <a href="#instagram_bot" aria-label="Project 3: Instagram Tech Bot">
          <span class="dot-number">03</span>
          <span class="dot-label">Instagram Bot</span>
        </a>
      </li>
      <li class="nav-dot-item" data-scene="cta">
        <a href="#cta" aria-label="Destination">
          <span class="dot-number">04</span>
          <span class="dot-label">Campfire</span>
        </a>
      </li>
    </ul>
  </nav>

  <!-- Interactive Controls -->
  <div class="top-controls">
    <button class="control-btn" id="theme-toggle" aria-label="Toggle Light/Dark Theme">
      <svg class="sun-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
      <svg class="moon-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
    </button>
  </div>

  <!-- MAIN SCROLL CONTENT CONTAINER -->
  <main class="storytelling-container">

    <!-- 0. HERO / INTRO SCENE -->
    <HeroSection />

    <!-- PHASE 1 TRANSITION -->
    <div class="phase-transition" id="trans-phase1">
      <div class="transition-message">
        <span class="phase-num">Phase I</span>
        <h2>Featured Projects</h2>
        <p class="phase-subtitle">A small selection of products built around useful interfaces, creative tools, and automation.</p>
      </div>
    </div>

    <!-- PHASE 1: PROJECT 1 - DRIVEEASY -->
    <section id="sitecraft" class="story-section project-section" data-glow="#1e1b15">
      <div class="content-wrapper split-layout">
        <button class="mobile-project-toggle" type="button" aria-controls="sitecraft-details" :aria-expanded="openMobileProject === 'sitecraft'" @click="toggleMobileProject('sitecraft')">
          <span>PROJECT / 01</span><span>{{ openMobileProject === 'sitecraft' ? 'Hide summary −' : 'View project summary +' }}</span>
        </button>
        <div id="sitecraft-details" class="project-details animate-in" :class="{ 'mobile-details-open': openMobileProject === 'sitecraft' }">
          <span class="scene-chapter">PROJECT / 01</span>
          <h2 class="project-title">SiteCraft UI</h2>
          <p class="project-subtitle">Next-Gen Web Templates Library</p>
          
          <details class="project-story">
            <summary>Challenge &amp; approach</summary>
            <div class="project-story-content narrative-block">
              <h3 class="narrative-heading">The Challenge</h3>
              <p class="narrative-body">Creating polished, responsive websites from scratch takes time and repeats the same setup work.</p>
              <h3 class="narrative-heading">The Solution</h3>
              <p class="narrative-body">Built a reusable library of modern page templates with adaptable styles and prompts to help teams get started faster.</p>
            </div>
          </details>
          <div class="narrative-block project-outcome">
            <h3 class="narrative-heading">The Outcome</h3>
            <p class="narrative-body">The library gives developers a faster path from a blank canvas to a polished, launch-ready interface.</p>
          </div>

          <div class="project-meta">
            <span class="meta-tag">React</span>
            <span class="meta-tag">TailwindCSS</span>
            <span class="meta-tag">Glassmorphism</span>
            <span class="meta-tag">UI/UX</span>
          </div>

          <div class="project-actions">
            <a class="project-link" href="https://sitecraft-ui.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="View live SiteCraft UI site in a new tab">View live site <span aria-hidden="true">↗</span></a>
            <button class="explore-btn" type="button" onclick="window.openProjectModal('sitecraft')" aria-label="Open SiteCraft UI project details">Project details</button>
          </div>
        </div>
      </div>
    </section>

    <!-- PHASE 1: PROJECT 2 - WEB ANIMATIONS -->
    <section id="glow_finger" class="story-section project-section layout-reverse" data-glow="#1b1c24">
      <div class="content-wrapper split-layout">
        <button class="mobile-project-toggle" type="button" aria-controls="glow-finger-details" :aria-expanded="openMobileProject === 'glow_finger'" @click="toggleMobileProject('glow_finger')">
          <span>PROJECT / 02</span><span>{{ openMobileProject === 'glow_finger' ? 'Hide summary −' : 'View project summary +' }}</span>
        </button>
        <div id="glow-finger-details" class="project-details animate-in" :class="{ 'mobile-details-open': openMobileProject === 'glow_finger' }">
          <span class="scene-chapter">PROJECT / 02</span>
          <h2 class="project-title">Glow Finger Draw</h2>
          <p class="project-subtitle">Computer Vision Web Experience</p>
          
          <details class="project-story">
            <summary>Challenge &amp; approach</summary>
            <div class="project-story-content narrative-block">
              <h3 class="narrative-heading">The Challenge</h3>
              <p class="narrative-body">Most browser experiences rely on a mouse or touch, leaving room for more natural creative input.</p>
              <h3 class="narrative-heading">The Solution</h3>
              <p class="narrative-body">Used MediaPipe hand tracking to turn finger movement into live strokes on a glowing digital canvas.</p>
            </div>
          </details>
          <div class="narrative-block project-outcome">
            <h3 class="narrative-heading">The Outcome</h3>
            <p class="narrative-body">A no-contact drawing experience that makes computer vision tangible, expressive, and fun.</p>
          </div>

          <div class="project-meta">
            <span class="meta-tag">MediaPipe</span>
            <span class="meta-tag">Computer Vision</span>
            <span class="meta-tag">Canvas API</span>
            <span class="meta-tag">Interactive Art</span>
          </div>

          <div class="project-actions">
            <a class="project-link" href="https://glow-finger.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Try live Glow Finger Draw experience in a new tab">Try the experience <span aria-hidden="true">↗</span></a>
            <button class="explore-btn" type="button" onclick="window.openProjectModal('glow_finger')" aria-label="Open Glow Finger Draw project details">Project details</button>
          </div>
        </div>
      </div>
    </section>

    <!-- PHASE 2 TRANSITION -->
    <div class="phase-transition" id="trans-phase2">
      <div class="transition-message">
        <span class="phase-num">Phase II</span>
        <h2>Automation & Impact</h2>
        <p class="phase-subtitle">Scaling operations, autonomous AI systems, and real-world results.</p>
      </div>
    </div>

    <!-- PHASE 2: PROJECT 3 - INSTAGRAM BOT -->
    <section id="instagram_bot" class="story-section project-section" data-glow="#1a0f14">
      <div class="content-wrapper split-layout">
        <button class="mobile-project-toggle" type="button" aria-controls="instagram-bot-details" :aria-expanded="openMobileProject === 'instagram_bot'" @click="toggleMobileProject('instagram_bot')">
          <span>PROJECT / 03</span><span>{{ openMobileProject === 'instagram_bot' ? 'Hide summary −' : 'View project summary +' }}</span>
        </button>
        <div id="instagram-bot-details" class="project-details animate-in" :class="{ 'mobile-details-open': openMobileProject === 'instagram_bot' }">
          <span class="scene-chapter">PROJECT / 03</span>
          <h2 class="project-title">Instagram Tech Bot</h2>
          <p class="project-subtitle">Autonomous AI-Powered News Curation</p>
          
          <details class="project-story">
            <summary>Challenge &amp; approach</summary>
            <div class="project-story-content narrative-block">
              <h3 class="narrative-heading">The Challenge</h3>
              <p class="narrative-body">Publishing tech news every day means repeating research, writing, design, and posting tasks.</p>
              <h3 class="narrative-heading">The Solution</h3>
              <p class="narrative-body">Built a workflow that discovers tech news, drafts captions with language models, creates post graphics, and publishes through the Instagram Graph API.</p>
            </div>
          </details>

          <div class="narrative-block project-outcome">
            <h3 class="narrative-heading">The Outcome</h3>
            <p class="narrative-body">A repeatable publishing pipeline that reduces manual handoffs from research through posting.</p>
          </div>
          <div class="project-meta">
            <span class="meta-tag">LLM Integration</span>
            <span class="meta-tag">Automation</span>
            <span class="meta-tag">Graph API</span>
            <span class="meta-tag">System Architecture</span>
          </div>

          <div class="project-actions">
            <a class="project-link" href="https://github.com/sanjay032007/instagram-tech-bot" target="_blank" rel="noopener noreferrer" aria-label="View Instagram Tech Bot repository on GitHub in a new tab">View on GitHub <span aria-hidden="true">↗</span></a>
            <button class="explore-btn" type="button" onclick="window.openProjectModal('instagram_bot')" aria-label="Open Instagram Tech Bot project details">Project details</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. CLOSING CTA SCENE -->
    <section id="cta" class="story-section cta-scene" data-glow="#1f1107">
      <div class="content-wrapper cta-layout">
        
        <!-- Live Animated Campfire Area -->
        <div class="campfire-container animate-in">
          <div class="campfire-wood"></div>
          <div class="campfire-glow"></div>
          <div class="campfire-fire">
            <div class="fire-particle"></div>
            <div class="fire-particle"></div>
            <div class="fire-particle"></div>
            <div class="fire-particle"></div>
            <div class="fire-particle"></div>
            <div class="fire-particle"></div>
          </div>
          <div class="campfire-embers"></div>
        </div>

        <div class="cta-content-block">
          <span class="scene-chapter">Final Destination</span>
          <h2 class="cta-title animate-in">Let's build something useful.</h2>
          <p class="cta-text animate-in delay-1">
            I'm looking for an AI and automation internship where I can contribute across product, frontend, and workflow design. I bring three shipped projects and a hands-on builder's mindset.
          </p>
          <div class="cta-actions animate-in delay-2">
            <button class="primary-cta-btn" type="button" onclick="window.openContactModal()" aria-label="Open contact message form">Get in Touch</button>
            <a href="mailto:sanjaypoola1@gmail.com" class="secondary-cta-link" aria-label="Email Sanjay Poola at sanjaypoola1@gmail.com">sanjaypoola1@gmail.com</a>
          </div>
          
          <div class="social-links animate-in delay-3">
            <a href="https://github.com/sanjay032007" target="_blank" rel="noopener noreferrer" aria-label="Sanjay Poola GitHub Profile">GitHub</a>
            <span class="divider" aria-hidden="true">·</span>
            <a href="https://www.instagram.com/planexon01/" target="_blank" rel="noopener noreferrer" aria-label="Planexon01 Instagram Profile">Instagram</a>
            <span class="divider" aria-hidden="true">·</span>
            <a href="https://github.com/sanjay032007/instagram-tech-bot" target="_blank" rel="noopener noreferrer" aria-label="Instagram Tech Bot GitHub Repository">Repo</a>
            <span class="divider" aria-hidden="true">·</span>
            <a href="https://www.linkedin.com/in/sanjay-poola-30866236b/" target="_blank" rel="noopener noreferrer" aria-label="Sanjay Poola LinkedIn Profile">LinkedIn</a>
          </div>
        </div>
        
      </div>
    </section>

    <!-- VISIBLE TEXT VERSION / ACCESSIBLE INDEX -->
    <section id="text-version" class="text-version-section" aria-labelledby="text-version-heading">
      <div class="text-version-card">
        <div class="text-version-header">
          <span class="scene-chapter">TEXT VERSION</span>
          <h2 id="text-version-heading" class="text-version-title">Portfolio Index</h2>
          <p class="text-version-lead">A scannable overview of my background, shipped projects, technical skills, and contact links.</p>
        </div>

        <div class="text-version-grid">
          <section class="tv-block" aria-labelledby="tv-about-heading">
            <h3 id="tv-about-heading">About</h3>
            <p>I am Sanjay Poola, a product builder and creative technologist crafting interactive WebGL/3D web experiences and practical AI automations from prototype to production. Currently seeking AI and automation internships.</p>
          </section>

          <section class="tv-block" aria-labelledby="tv-skills-heading">
            <h3 id="tv-skills-heading">Skills</h3>
            <ul class="tv-list">
              <li><strong>Frontend &amp; 3D Web:</strong> Vue, React, Three.js, WebGL, TailwindCSS, HTML5 Canvas, UI/UX</li>
              <li><strong>AI &amp; Automation:</strong> LLM Integration, MediaPipe Computer Vision, Instagram Graph API, Workflow Automation</li>
            </ul>
          </section>

          <section class="tv-block tv-projects" aria-labelledby="tv-projects-heading">
            <h3 id="tv-projects-heading">Projects</h3>
            <div class="tv-project-list">
              <article class="tv-project-item">
                <h4>SiteCraft UI</h4>
                <p>Reusable library of modern, glassmorphic page templates and AI-ready prompts for fast web launches.</p>
                <p class="tv-stack"><strong>Stack:</strong> React, TailwindCSS, Glassmorphism, UI/UX</p>
                <div class="tv-links">
                  <a href="https://sitecraft-ui.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="SiteCraft UI live site">Live Site ↗</a>
                  <a href="https://github.com/sanjay032007/sitecraft" target="_blank" rel="noopener noreferrer" aria-label="SiteCraft UI GitHub repository">GitHub ↗</a>
                </div>
              </article>

              <article class="tv-project-item">
                <h4>Glow Finger Draw</h4>
                <p>No-contact computer vision drawing experience using MediaPipe hand tracking and the HTML5 Canvas API.</p>
                <p class="tv-stack"><strong>Stack:</strong> MediaPipe, Computer Vision, Canvas API, Interactive Art</p>
                <div class="tv-links">
                  <a href="https://glow-finger.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Glow Finger Draw live site">Live Site ↗</a>
                  <a href="https://github.com/sanjay032007/glow-finger" target="_blank" rel="noopener noreferrer" aria-label="Glow Finger Draw GitHub repository">GitHub ↗</a>
                </div>
              </article>

              <article class="tv-project-item">
                <h4>Instagram Tech Bot</h4>
                <p>Autonomous AI news curation pipeline that discovers tech news, drafts LLM captions, generates graphics, and publishes via the Instagram Graph API.</p>
                <p class="tv-stack"><strong>Stack:</strong> LLM Integration, Automation, Graph API, System Architecture</p>
                <div class="tv-links">
                  <a href="https://www.instagram.com/planexon01/" target="_blank" rel="noopener noreferrer" aria-label="Instagram Tech Bot live feed on Instagram">Live Feed ↗</a>
                  <a href="https://github.com/sanjay032007/instagram-tech-bot" target="_blank" rel="noopener noreferrer" aria-label="Instagram Tech Bot GitHub repository">GitHub ↗</a>
                </div>
              </article>
            </div>
          </section>

          <section class="tv-block" aria-labelledby="tv-certs-heading">
            <h3 id="tv-certs-heading">Certifications</h3>
            <p>Three shipped production builds across interactive web and AI automation. Verified credentials and course certificates are available on <a href="https://www.linkedin.com/in/sanjay-poola-30866236b/" target="_blank" rel="noopener noreferrer" aria-label="View Sanjay Poola credentials on LinkedIn">LinkedIn</a> or upon request.</p>
          </section>

          <section class="tv-block" aria-labelledby="tv-contact-heading">
            <h3 id="tv-contact-heading">Contact</h3>
            <p>Reach out directly via <a href="mailto:sanjaypoola1@gmail.com" aria-label="Email Sanjay Poola">sanjaypoola1@gmail.com</a> or connect on <a href="https://github.com/sanjay032007" target="_blank" rel="noopener noreferrer" aria-label="Sanjay Poola GitHub">GitHub</a>, <a href="https://www.linkedin.com/in/sanjay-poola-30866236b/" target="_blank" rel="noopener noreferrer" aria-label="Sanjay Poola LinkedIn">LinkedIn</a>, or <a href="https://www.instagram.com/planexon01/" target="_blank" rel="noopener noreferrer" aria-label="Planexon01 Instagram">Instagram</a>.</p>
          </section>
        </div>
      </div>
    </section>

    <footer class="site-footer"><span>Designed and built by Sanjay Poola</span><div class="footer-links"><a href="/llms.txt" aria-label="View machine-readable llms.txt summary">llms.txt</a><a href="#hero" aria-label="Scroll back to top">Back to top ↑</a></div></footer>  </main>

  <!-- MODAL FOR DETAILED PROJECT VIEWS -->
  <div id="project-modal" class="modal-overlay" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Project details">
    <div class="modal-container">
      <button class="modal-close-btn" onclick="window.closeProjectModal()" aria-label="Close details">×</button>
      <div class="modal-content-body">
        <!-- Injected via JavaScript -->
      </div>
    </div>
  </div>

  <!-- CONTACT FORM MODAL -->
  <div id="contact-modal" class="modal-overlay" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Contact Sanjay Poola">
    <div class="modal-container">
      <button class="modal-close-btn" onclick="window.closeContactModal()" aria-label="Close contact form">×</button>
      <div class="modal-content-body">
        <h2 class="modal-title">Get in touch</h2>
        <p class="modal-subtitle">Your email app will open with your message ready to send.</p>
        <form class="contact-form" id="portfolio-contact-form" onsubmit="window.handleContactSubmit(event)">
          <div class="form-group">
            <label for="contact-name">Name</label>
            <input type="text" id="contact-name" name="name" required placeholder="Enter your name">
          </div>
          <div class="form-group">
            <label for="contact-email">Email Address</label>
            <input type="email" id="contact-email" name="email" required placeholder="Enter your email">
          </div>
          <div class="form-group">
            <label for="contact-message">Message</label>
            <textarea id="contact-message" name="message" rows="5" required placeholder="Describe your project or vision..."></textarea>
          </div>
          <button type="submit" class="submit-form-btn">Send Message</button>
        </form>
        <div class="success-message" id="contact-success-msg">
          <p>✨ Message encrypted and sent! I will get back to you shortly.</p>
          <p>Contact me: <a href="mailto:sanjaypoola1@gmail.com">sanjaypoola1@gmail.com</a></p>
        </div>
      </div>
    </div>
  </div>
  <!-- Floating speech bubble for the 3D desk robot -->
  <div id="assistant-bubble" class="assistant-bubble hidden" aria-live="polite">
    <div class="bubble-text">Hi! I'm your dev companion. Click any project on the screen to view details!</div>
    <div class="bubble-arrow"></div>
  </div>

  <!-- Loading Screen -->
  <div id="site-loader" style="position:fixed;inset:0;background:#05070f;z-index:9999;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;transition:opacity 0.6s ease">
    <div style="width:48px;height:48px;border:3px solid rgba(234,179,8,0.2);border-top-color:#eab308;border-radius:50%;animation:spin 0.8s linear infinite"></div>
    <span style="color:#eab308;font-family:sans-serif;font-size:13px;letter-spacing:2px;opacity:0.7">LOADING</span>
  </div>
</template>
