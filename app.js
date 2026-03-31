// Configuration
const STORIES = [
  { 
    type: 'image', 
    src: './images/fotoqiz.jpg', 
    duration: 4500,
    user: 'coderwithpride',
    timeAgo: '2 saat əvvəl'
  },
  { 
    type: 'image', 
    src: './images/kolge.jpg', 
    duration: 5000,
    user: 'coderwithpride',
    timeAgo: '3 saat əvvəl'
  },
  { 
    type: 'image', 
    src: './images/sevgi.jpg', 
    duration: 4000,
    user: 'coderwithpride',
    timeAgo: '5 saat əvvəl'
  },
  { 
    type: 'image', 
    src: './images/kopek.jpg', 
    duration: 4500,
    user: 'coderwithpride',
    timeAgo: '6 saat əvvəl'
  },
];

// DOM Elements
const progressWrap = document.getElementById('progressWrap');
const storyMedia = document.getElementById('storyMedia');
const finalMessage = document.getElementById('finalMessage');
const storyFrame = document.getElementById('storyFrame');
const pauseIndicator = document.getElementById('pauseIndicator');
const likeBtn = document.getElementById('likeBtn');
const commentBtn = document.getElementById('commentBtn');
const shareBtn = document.getElementById('shareBtn');
const soundBtn = document.getElementById('soundBtn');
const sendBtn = document.getElementById('sendBtn');
const messageInput = document.getElementById('messageInput');
const viewCount = document.getElementById('viewCount');

// State
let current = 0;
let rafId = null;
let startTs = null;
let elapsedBeforePause = 0;
let isPaused = false;
let isMuted = true;
let views = 1234;

// Track likes for each story separately
let storyLikes = new Array(STORIES.length).fill(false);

// Build progress bars
STORIES.forEach(() => {
  const bar = document.createElement('div');
  bar.className = 'progress';
  const fill = document.createElement('div');
  fill.className = 'fill';
  bar.appendChild(fill);
  progressWrap.appendChild(bar);
});

const fills = Array.from(document.querySelectorAll('.progress .fill'));

// Helper to load story media
function loadStory(index) {
  storyMedia.innerHTML = '';
  const s = STORIES[index];
  if (!s) return;
  
  if (s.type === 'image') {
    const img = document.createElement('img');
    img.src = s.src;
    img.alt = 'story';
    
    // Add loading effect
    img.addEventListener('load', () => {
      img.style.opacity = '0';
      setTimeout(() => {
        img.style.transition = 'opacity 0.3s ease';
        img.style.opacity = '1';
      }, 50);
    });
    
    storyMedia.appendChild(img);
  } else if (s.type === 'video') {
    const v = document.createElement('video');
    v.src = s.src;
    v.autoplay = true;
    v.playsInline = true;
    v.muted = isMuted;
    v.addEventListener('loadeddata', () => {
      v.style.opacity = '0';
      setTimeout(() => {
        v.style.transition = 'opacity 0.3s ease';
        v.style.opacity = '1';
      }, 50);
    });
    storyMedia.appendChild(v);
  }
  
  // Update view count with animation
  views += Math.floor(Math.random() * 50) + 10;
  animateNumber(viewCount, views);
  
  // Update like button state for this story
  updateLikeButton();
}

// Update like button appearance based on current story's like status
function updateLikeButton() {
  if (storyLikes[current]) {
    likeBtn.classList.add('liked');
  } else {
    likeBtn.classList.remove('liked');
  }
}

// Animate number counting
function animateNumber(element, target) {
  const start = parseInt(element.textContent.replace(/,/g, '')) || 0;
  const duration = 500;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const current = Math.floor(start + (target - start) * progress);
    element.textContent = current.toLocaleString('en-US');
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

// Progress loop using rAF for smoothness
function startProgress() {
  cancelAnimationFrame(rafId);
  startTs = performance.now() - elapsedBeforePause;
  const duration = STORIES[current].duration;

  function loop(now) {
    const elapsed = now - startTs;
    const pct = Math.min(elapsed / duration, 1);
    fills[current].style.width = (pct * 100) + '%';

    if (pct >= 1) {
      fills[current].style.width = '100%';
      nextStory();
      return;
    }
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);
  isPaused = false;
  storyFrame.classList.remove('paused');
}

// Pause/resume logic
function pauseProgress() {
  if (isPaused) return;
  isPaused = true;
  cancelAnimationFrame(rafId);
  elapsedBeforePause = performance.now() - startTs;
  storyFrame.classList.add('paused');
  
  // Vibrate if supported
  if (navigator.vibrate) {
    navigator.vibrate(10);
  }
}

function resumeProgress() {
  if (!isPaused) return;
  startProgress();
}

// Move to next story
function nextStory() {
  fills[current].style.width = '100%';
  current++;
  elapsedBeforePause = 0;
  
  if (current >= STORIES.length) {
    showFinal();
    return;
  }
  
  loadStory(current);
  startProgress();
}

// Move to previous story
function prevStory() {
  fills[current].style.width = '0%';
  
  if (current > 0) {
    current--;
  }
  
  fills[current].style.width = '0%';
  elapsedBeforePause = 0;
  loadStory(current);
  startProgress();
}

// Show final message
function showFinal() {
  fills.forEach(f => f.style.width = '100%');
  finalMessage.classList.add('show');
  
  // Confetti effect (optional)
  if (typeof confetti !== 'undefined') {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }
}

// Tap zones
const nextZone = document.getElementById('nextZone');
const prevZone = document.getElementById('prevZone');

nextZone.addEventListener('click', (e) => {
  if (isPaused) {
    resumeProgress();
    return;
  }
  nextStory();
});

prevZone.addEventListener('click', (e) => {
  if (isPaused) {
    resumeProgress();
    return;
  }
  prevStory();
});

// Long-press to pause
let pointerDown = false;
let longPressTimer = null;

function pointerDownStart(e) {
  pointerDown = true;
  longPressTimer = setTimeout(() => {
    if (pointerDown) {
      pauseProgress();
    }
  }, 200);
}

function pointerEnd(e) {
  if (!pointerDown) return;
  clearTimeout(longPressTimer);
  pointerDown = false;
  
  if (isPaused) {
    resumeProgress();
  }
}

storyFrame.addEventListener('mousedown', pointerDownStart);
document.addEventListener('mouseup', pointerEnd);
storyFrame.addEventListener('touchstart', pointerDownStart, { passive: true });
storyFrame.addEventListener('touchend', pointerEnd);

// Action buttons
likeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  
  // Toggle like for current story only
  storyLikes[current] = !storyLikes[current];
  
  if (storyLikes[current]) {
    likeBtn.classList.add('liked');
    createHeartAnimation(e.clientX, e.clientY);
  } else {
    likeBtn.classList.remove('liked');
  }
  
  if (navigator.vibrate) {
    navigator.vibrate(20);
  }
});

commentBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  messageInput.focus();
  
  if (navigator.vibrate) {
    navigator.vibrate(10);
  }
});

shareBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  
  // Create share animation
  const icon = shareBtn.querySelector('span');
  icon.style.transform = 'translateY(-40px) scale(1.5)';
  icon.style.opacity = '0';
  
  setTimeout(() => {
    icon.style.transition = 'all 0.3s ease';
    icon.style.transform = 'translateY(0) scale(1)';
    icon.style.opacity = '1';
  }, 300);
  
  if (navigator.vibrate) {
    navigator.vibrate(15);
  }
  
  showToast('Paylaşıldı! 🎉');
});

soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  isMuted = !isMuted;
  
  const soundIcon = soundBtn.querySelector('.sound-icon');
  soundIcon.textContent = isMuted ? '🔊' : '🔇';
  
  // Update video sound if exists
  const video = storyMedia.querySelector('video');
  if (video) {
    video.muted = isMuted;
  }
  
  if (navigator.vibrate) {
    navigator.vibrate(10);
  }
});

sendBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const message = messageInput.value.trim();
  
  if (message) {
    // Animate send
    sendBtn.style.transform = 'scale(0.8) rotate(45deg)';
    setTimeout(() => {
      sendBtn.style.transform = 'scale(1) rotate(0deg)';
    }, 200);
    
    messageInput.value = '';
    showToast('Mesaj göndərildi! 💌');
    
    if (navigator.vibrate) {
      navigator.vibrate([10, 5, 10]);
    }
  }
});

messageInput.addEventListener('focus', (e) => {
  e.stopPropagation();
  pauseProgress();
});

messageInput.addEventListener('blur', () => {
  resumeProgress();
});

// Heart animation
function createHeartAnimation(x, y) {
  const heart = document.createElement('div');
  heart.textContent = '❤️';
  heart.style.position = 'fixed';
  heart.style.left = x + 'px';
  heart.style.top = y + 'px';
  heart.style.fontSize = '40px';
  heart.style.pointerEvents = 'none';
  heart.style.zIndex = '1000';
  heart.style.animation = 'floatHeart 1.5s ease-out forwards';
  
  document.body.appendChild(heart);
  
  setTimeout(() => {
    heart.remove();
  }, 1500);
}

// Add heart animation to CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes floatHeart {
    0% {
      transform: translateY(0) scale(1);
      opacity: 1;
    }
    100% {
      transform: translateY(-150px) scale(1.5);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Toast notification
function showToast(message) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 100px;
    left: 50%;
    transform: translateX(-50%) translateY(100px);
    background: rgba(0,0,0,0.8);
    color: white;
    padding: 12px 24px;
    border-radius: 24px;
    font-size: 14px;
    z-index: 10000;
    backdrop-filter: blur(10px);
    transition: transform 0.3s ease;
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.transform = 'translateX(-50%) translateY(0)';
  }, 100);
  
  setTimeout(() => {
    toast.style.transform = 'translateX(-50%) translateY(100px)';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') nextStory();
  if (e.key === 'ArrowLeft') prevStory();
  if (e.key === ' ') {
    e.preventDefault();
    isPaused ? resumeProgress() : pauseProgress();
  }
  if (e.key === 'm' || e.key === 'M') {
    soundBtn.click();
  }
  if (e.key === 'l' || e.key === 'L') {
    likeBtn.click();
  }
});

// Prevent context menu on long press
storyFrame.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

// Initialize
loadStory(current);
startProgress();

// Update view count periodically
setInterval(() => {
  if (!isPaused && current < STORIES.length) {
    views += Math.floor(Math.random() * 3) + 1;
    viewCount.textContent = views.toLocaleString('en-US');
  }
}, 3000);

console.log('🎉 Instagram Story yükləndi!');
console.log('📱 Klaviatura qısayolları:');
console.log('  ← → : Story arası keçid');
console.log('  Space: Pause/Resume');
console.log('  L: Like');
console.log('  M: Mute/Unmute');