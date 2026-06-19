<template>
  <div class="subpage-bg-video" aria-hidden="true">
    <video class="video-element" autoplay loop muted playsinline :src="src"></video>
    <div class="video-overlay"></div>
  </div>
</template>

<script setup>
defineProps({ src: { type: String, required: true } })
</script>

<style scoped>
.subpage-bg-video {
  position: fixed; inset: 0; z-index: 0;
  width: 100%; height: 100%; overflow: hidden;
  pointer-events: none; background: #f3ede3;
}
.video-element { width: 100%; height: 100%; object-fit: cover; opacity: 0.12; }
.video-overlay {
  position: absolute; inset: 0;
  background:
    radial-gradient(circle at 12% 0%, rgba(139, 105, 20, 0.08), transparent 30%),
    radial-gradient(circle at 88% 8%, rgba(45, 107, 94, 0.05), transparent 34%),
    linear-gradient(180deg, rgba(243, 237, 227, 0.6) 0%, rgba(243, 237, 227, 0.25) 38%, rgba(243, 237, 227, 0.88) 100%);
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) { .video-element { display: none; } }
</style>
