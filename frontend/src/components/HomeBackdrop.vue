<script setup>
import { theme } from "../lib/theme.js";

// Offset each cycle so the scene is already populated on first paint.
const particles = Array.from({ length: 26 }, (_, i) => ({
  left: ((i * 37 + 4) % 100) + "%",
  "--start": ((i * 61 + 8) % 100) + "%",
  "--size": (9 + i * 7 % 14) + "px",
  "--duration": (14 + i * 5 % 13) + "s",
  animationDelay: -(i * 3.73) + "s",
}));
</script>

<template>
  <div class="backdrop" :class="theme" :key="theme" aria-hidden="true">
    <template v-if="theme === 'ocean'">
      <svg v-for="n in 3" :key="n" viewBox="0 0 1200 160" preserveAspectRatio="none">
        <path d="M0 65 Q150 -15 300 65 T600 65 T900 65 T1200 65 V160 H0Z" />
      </svg>
    </template>
    <template v-else>
      <i v-for="(style, i) in particles" :key="i" :style="style"></i>
    </template>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  color: var(--accent);
}
i {
  position: absolute;
  width: var(--size);
  top: var(--start);
  aspect-ratio: 1;
  animation-duration: var(--duration);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
.warm i {
  animation-name: rise;
  border-radius: 50%;
  background: radial-gradient(#ffc15b, currentColor 25%, transparent 72%);
}
.pine i {
  animation-name: glide;
  border-radius: 90% 0;
  background: linear-gradient(45deg, currentColor 47%, var(--card) 50%, currentColor 54%);
}
.pink i {
  animation-name: flutter;
  border-radius: 90% 12% 75% 24%;
  background: linear-gradient(135deg, currentColor, #ff86af 65%, #fff);
  clip-path: polygon(0 0, 70% 0, 76% 20%, 100% 6%, 100% 100%, 0 100%);
}
.violet i {
  animation-name: twinkle;
  background: currentColor;
  clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
  animation-duration: 5s;
}
.violet i:nth-child(even) { animation-duration: 8s; }
.ocean svg {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 200%;
  height: 21vh;
  fill: currentColor;
  opacity: .09;
  animation: tide 24s linear infinite;
}
.ocean svg:nth-child(2) { animation: tide 17s linear infinite reverse; height: 16vh; }
.ocean svg:last-child { animation-duration: 12s; height: 10vh; }
@keyframes tide { to { transform: translateX(-50%); } }
@keyframes twinkle {
  0%, 100% { opacity: .06; transform: scale(.45); }
  50% { opacity: .38; transform: scale(1) rotate(45deg); }
}
@keyframes rise {
  0% { opacity: 0; transform: translateY(25vh); }
  50% { opacity: .36; transform: translate(4vw, 0); }
  100% { opacity: 0; transform: translateY(-25vh); }
}
.pink i, .pine i { top: -30px; }
@keyframes glide {
  0% { opacity: 0; transform: translateX(-8vw) rotate(15deg); }
  25% { opacity: .26; transform: translate(4vw, 29vh) rotate(120deg); }
  60% { opacity: .18; transform: translate(-2vw, 67vh) rotate(40deg); }
  100% { opacity: 0; transform: translate(10vw, 110vh) rotate(195deg); }
}
@keyframes flutter {
  0% { opacity: 0; transform: rotate(45deg); }
  20% { opacity: .38; transform: translate(-5vw, 24vh) rotate(145deg) scaleX(.65); }
  55% { opacity: .26; transform: translate(4vw, 60vh) rotate(310deg); }
  80% { opacity: .42; transform: translate(-3vw, 88vh) rotate(425deg) scaleX(.55); }
  100% { opacity: 0; transform: translate(1vw, 110vh) rotate(510deg); }
}
@media (max-width: 600px) {
  i:nth-child(n+16) { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .backdrop { display: none; }
}
</style>
