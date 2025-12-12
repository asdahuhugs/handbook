<template>
  <div class="app-container">
    <!-- 全局浮动装饰元素 -->
    <div class="floating-decorations">
      <div class="floating-item" style="--delay: 0s; --left: 10%; --size: 30px;">🌸</div>
      <div class="floating-item" style="--delay: 1s; --left: 80%; --size: 25px;">✨</div>
      <div class="floating-item" style="--delay: 2s; --left: 30%; --size: 40px;">🐻</div>
      <div class="floating-item" style="--delay: 3s; --left: 60%; --size: 35px;">🍬</div>
      <div class="floating-item" style="--delay: 4s; --left: 20%; --size: 28px;">🌟</div>
      <div class="floating-item" style="--delay: 5s; --left: 70%; --size: 32px;">🎀</div>
    </div>
    
    <router-view />
  </div>
</template>

<script setup>
// App root component
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background-color: var(--bg-color, #FFE6EA);
  transition: all 0.3s ease;
  position: relative;
  overflow-x: hidden;
}

.floating-decorations {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.floating-item {
  position: absolute;
  top: -50px;
  left: var(--left);
  font-size: var(--size);
  animation: float-down 15s ease-in infinite var(--delay);
  opacity: 0.6;
}

@keyframes float-down {
  0% {
    transform: translateY(-100px) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.6;
  }
  90% {
    opacity: 0.6;
  }
  100% {
    transform: translateY(100vh) rotate(360deg);
    opacity: 0;
  }
}
</style>