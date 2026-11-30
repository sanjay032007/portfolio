<script setup>
// Mascot is now positioned directly on the 3D WebGL desk mat in script.js
</script>

<template>
  <section id="hero" class="story-section hero-scene" data-glow="#0a122c">
    <div class="content-wrapper hero-layout">
      <div class="hero-text-block">
        <h1 class="hero-title animate-in">Sanjay</h1>
        <p class="hero-tagline animate-in delay-1">Product Builder & Creative Technologist</p>
        <div class="hero-kicker animate-in delay-1"><span class="status-dot"></span> Available for AI / automation internships</div>
        <div class="hero-stats animate-in delay-2" aria-label="Portfolio highlights">
          <div><strong>03</strong><span>Live products</span></div>
          <div><strong>AI</strong><span>Automation-first</span></div>
          <div><strong>Web</strong><span>Interactive builds</span></div>
        </div>
        <p class="hero-intro-text animate-in delay-2">
          I build polished web experiences and practical AI automations, taking ideas from prototype to production.
        </p>
        <div class="scroll-prompt animate-in delay-3" aria-hidden="true">
          <div class="mouse-icon">
            <span class="mouse-wheel"></span>
          </div>
          <span>Scroll to explore products</span>
        </div>
      </div>
      <div class="hero-illustration-block animate-in delay-2">
        <div class="project-3d-placeholder"></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-layout {
  position: relative;
}
</style>
