/* ==========================================================================
   Dr. Vidisha (Soul Awakening) - Core JS Interactivity (Light Theme)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Mobile Menu Toggle
    // ==========================================
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mainNav = document.getElementById('main-nav');
    
    if (mobileMenuBtn && mainNav) {
        mobileMenuBtn.addEventListener('click', () => {
            mainNav.classList.toggle('mobile-active');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon.classList.contains('fa-bars')) {
                icon.classList.replace('fa-bars', 'fa-xmark');
            } else {
                icon.classList.replace('fa-xmark', 'fa-bars');
            }
        });
        
        // Close menu when clicking nav links
        const navLinks = mainNav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('mobile-active');
                const icon = mobileMenuBtn.querySelector('i');
                if (icon) icon.classList.replace('fa-xmark', 'fa-bars');
            });
        });
    }

    // ==========================================
    // 2. Ethereal Soundscape (Web Audio API)
    // ==========================================
    const soundToggle = document.getElementById('sound-toggle');
    const soundscapeBar = document.getElementById('soundscape-bar');
    
    let audioCtx = null;
    let oscillators = [];
    let gainNodes = [];
    let isPlayingSound = false;

    // Frequencies representing a G/A minor chord alignment:
    // Fundamental G2 (98Hz), Harmonic G3 (196Hz), Healing A4 (432Hz), Harmonic G4 (392Hz)
    const frequencies = [
        { freq: 98.0, type: 'sine', volume: 0.22 },     // Grounding drone
        { freq: 196.0, type: 'sine', volume: 0.14 },    // Mid resonance
        { freq: 432.0, type: 'sine', volume: 0.12 },    // The cosmic healing frequency (A4)
        { freq: 432.4, type: 'sine', volume: 0.09 },    // Slightly detuned to create the singing bowl beating (vibrato) effect
        { freq: 648.0, type: 'triangle', volume: 0.02 } // Soft ringing overtone
    ];

    function initAudio() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
        
        // Lowpass filter to keep sound warm and remove sharp high frequencies
        const filterNode = audioCtx.createBiquadFilter();
        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(550, audioCtx.currentTime); // Warm filter cutoff
        filterNode.Q.setValueAtTime(1.0, audioCtx.currentTime);

        // Main volume master control
        const masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, audioCtx.currentTime); // start silent for fade in
        
        // Connect chain: Oscs -> Filter -> MasterGain -> Destination
        filterNode.connect(masterGain);
        masterGain.connect(audioCtx.destination);

        frequencies.forEach(spec => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = spec.type;
            osc.frequency.setValueAtTime(spec.freq, audioCtx.currentTime);

            gain.gain.setValueAtTime(spec.volume, audioCtx.currentTime);

            osc.connect(gain);
            gain.connect(filterNode);

            osc.start();
            oscillators.push(osc);
            gainNodes.push(gain);
        });

        return masterGain;
    }

    let masterGainNode = null;

    function toggleSoundscape() {
        if (!isPlayingSound) {
            // Start playing
            if (!audioCtx) {
                masterGainNode = initAudio();
            }
            
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            // Fade in master volume
            masterGainNode.gain.linearRampToValueAtTime(0.75, audioCtx.currentTime + 2.0); // 2s fade-in
            
            isPlayingSound = true;
            soundToggle.classList.add('playing');
            soundToggle.querySelector('i').classList.replace('fa-volume-xmark', 'fa-volume-high');
            if (soundscapeBar) soundscapeBar.style.display = 'block';
        } else {
            // Stop playing (fade out first)
            if (masterGainNode) {
                masterGainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.5); // 1.5s fade-out
                
                // Suspend audio context after fade out finishes
                setTimeout(() => {
                    if (!isPlayingSound && audioCtx) {
                        audioCtx.suspend();
                    }
                }, 1600);
            }
            
            isPlayingSound = false;
            soundToggle.classList.remove('playing');
            soundToggle.querySelector('i').classList.replace('fa-volume-high', 'fa-volume-xmark');
            if (soundscapeBar) soundscapeBar.style.display = 'none';
        }
    }

    if (soundToggle) {
        soundToggle.addEventListener('click', toggleSoundscape);
    }


    // ==========================================
    // 3. "Breath of Calm" Breathwork Simulator
    // ==========================================
    const breathCircleContainer = document.getElementById('breath-circle-container');
    const breathText = document.getElementById('breath-text');
    const breathTimer = document.getElementById('breath-timer');
    const breathStartBtn = document.getElementById('breath-start-btn');
    const breathPauseBtn = document.getElementById('breath-pause-btn');

    let breathInterval = null;
    let breathTimeLeft = 4;
    let breathState = 'inhale'; // States: inhale, hold, exhale
    let isBreathingRunning = false;

    function runBreathingStep() {
        breathTimeLeft--;
        if (breathTimer) {
            breathTimer.textContent = `${breathTimeLeft}s`;
        }

        if (breathTimeLeft <= 0) {
            // Transition states
            if (breathState === 'inhale') {
                breathState = 'hold';
                if (breathText) breathText.textContent = 'Hold';
                if (breathCircleContainer) breathCircleContainer.className = 'breath-outer-circle hold';
                breathTimeLeft = 4;
            } else if (breathState === 'hold') {
                breathState = 'exhale';
                if (breathText) breathText.textContent = 'Exhale';
                if (breathCircleContainer) breathCircleContainer.className = 'breath-outer-circle exhale';
                breathTimeLeft = 4;
            } else if (breathState === 'exhale') {
                breathState = 'inhale';
                if (breathText) breathText.textContent = 'Inhale';
                if (breathCircleContainer) breathCircleContainer.className = 'breath-outer-circle inhale';
                breathTimeLeft = 4;
            }
            if (breathTimer) {
                breathTimer.textContent = `${breathTimeLeft}s`;
            }
        }
    }

    function startBreathing() {
        if (isBreathingRunning) return;
        
        isBreathingRunning = true;
        if (breathStartBtn) breathStartBtn.style.display = 'none';
        if (breathPauseBtn) breathPauseBtn.style.display = 'inline-block';
        
        // Set initial classes and start sequence
        breathState = 'inhale';
        if (breathText) breathText.textContent = 'Inhale';
        breathTimeLeft = 4;
        if (breathTimer) breathTimer.textContent = '4s';
        if (breathCircleContainer) breathCircleContainer.className = 'breath-outer-circle inhale';

        breathInterval = setInterval(runBreathingStep, 1000);
    }

    function pauseBreathing() {
        if (!isBreathingRunning) return;
        
        isBreathingRunning = false;
        clearInterval(breathInterval);
        
        if (breathStartBtn) {
            breathStartBtn.style.display = 'inline-block';
            breathStartBtn.textContent = 'Resume Breathing';
        }
        if (breathPauseBtn) breathPauseBtn.style.display = 'none';
        
        if (breathText) breathText.textContent = 'Paused';
        if (breathTimer) breathTimer.textContent = '-';
        if (breathCircleContainer) breathCircleContainer.className = 'breath-outer-circle';
    }

    if (breathStartBtn && breathPauseBtn) {
        breathStartBtn.addEventListener('click', startBreathing);
        breathPauseBtn.addEventListener('click', pauseBreathing);
    }


    // ==========================================
    // 4. Testimonial Carousel Slider
    // ==========================================
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.slider-dots .dot');
    let currentSlide = 0;
    let slideInterval = null;

    function showSlide(index) {
        if (slides.length === 0 || dots.length === 0) return;
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        slides[index].classList.add('active');
        dots[index].classList.add('active');
        currentSlide = index;
    }

    function nextSlide() {
        let nextIndex = currentSlide + 1;
        if (nextIndex >= slides.length) nextIndex = 0;
        showSlide(nextIndex);
    }

    function startSlideShow() {
        if (slides.length > 0) {
            slideInterval = setInterval(nextSlide, 5000); // 5 seconds
        }
    }

    function resetSlideShow() {
        clearInterval(slideInterval);
        startSlideShow();
    }

    if (slides.length > 0 && dots.length > 0) {
        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.getAttribute('data-index'));
                showSlide(index);
                resetSlideShow();
            });
        });
        
        startSlideShow();
    }


    // ==========================================
    // 5. Services Directory Filter (services.html)
    // ==========================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const directoryCards = document.querySelectorAll('.directory-card');

    if (filterButtons.length > 0 && directoryCards.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const activeBtn = e.currentTarget;
                const filterValue = activeBtn.getAttribute('data-filter');

                // Toggle active filter button state
                filterButtons.forEach(b => b.classList.remove('active'));
                activeBtn.classList.add('active');

                // Filter directory catalog cards
                directoryCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    
                    if (filterValue === 'all' || cardCategory === filterValue) {
                        // Show and animate card
                        card.style.display = 'flex';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 50);
                    } else {
                        // Hide card
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(15px)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300); // delay to let fade animation complete
                    }
                });
            });
        });
    }




    // ==========================================
    // 7. Hero Scroll-Linked Animations & Captions (Synthesis Style)
    // ==========================================
    const heroCaption = document.getElementById('active-hero-caption');
    const heroCards = document.querySelectorAll('.parallax-card-wrapper');

    if (heroCaption && heroCards.length > 0) {
        const handleScroll = () => {
            const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
            
            // 1. Update Parallax Cards
            const baseSpeed = window.innerWidth > 1024 ? 0.08 : 0.03;
            heroCards.forEach((card, idx) => {
                const speed = baseSpeed * (idx + 1);
                const shiftY = scrollY * speed;
                card.style.transform = `translateY(${shiftY}px)`;
            });

            // 2. Update Scroll-Linked Captions (Dynamic Bounding Rect Check)
            const viewportCenter = window.innerHeight / 2;
            let activeCard = null;
            let closestDistance = Infinity;

            heroCards.forEach((card) => {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.top + rect.height / 2;
                const distance = Math.abs(cardCenter - viewportCenter);

                if (distance < closestDistance) {
                    closestDistance = distance;
                    activeCard = card;
                }
            });

            if (activeCard) {
                const newCaption = activeCard.getAttribute('data-caption');
                if (heroCaption.textContent.trim() !== newCaption && !heroCaption.classList.contains('fade-out')) {
                    heroCaption.classList.add('fade-out');
                    setTimeout(() => {
                        heroCaption.textContent = newCaption;
                        heroCaption.classList.remove('fade-out');
                    }, 300);
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('resize', handleScroll);
        
        // Run once on load to position elements correctly
        handleScroll();
    }

    // ==========================================
    // YouTube video in the home page hero
    // ==========================================
    const heroVideo = document.getElementById('hero-video');

    if (heroVideo) {
        const frame = document.getElementById('hero-video-frame');
        const soundBtn = document.getElementById('hero-video-sound');
        const ids = heroVideo.dataset.videos.split(',').map(id => id.trim()).filter(Boolean);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Browsers only allow a video to start by itself when it is muted
        const params = new URLSearchParams({
            autoplay: reduceMotion ? '0' : '1',
            mute: '1',
            playsinline: '1',
            loop: '1',
            rel: '0',
            enablejsapi: '1',
            origin: window.location.origin
        });

        let path = 'videoseries';
        if (ids.length > 0) {
            path = ids[0];
            // YouTube needs the full list here, the first video included, to play in order and loop
            params.set('playlist', ids.join(','));
        } else {
            params.set('list', heroVideo.dataset.playlist);
        }

        const iframe = document.createElement('iframe');
        iframe.title = 'Videos from Dr. Vidisha on YouTube';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.src = `https://www.youtube-nocookie.com/embed/${path}?${params}`;
        frame.appendChild(iframe);

        const send = (func) => iframe.contentWindow.postMessage(
            JSON.stringify({ event: 'command', func, args: [] }), 'https://www.youtube-nocookie.com');

        let muted = true;
        iframe.addEventListener('load', () => { soundBtn.hidden = false; });
        soundBtn.addEventListener('click', () => {
            muted = !muted;
            send(muted ? 'mute' : 'unMute');
            if (!muted) {
                send('playVideo');
                // Stop the singing bowl sound so the two don't play together
                if (soundToggle && isPlayingSound) soundToggle.click();
            }
            soundBtn.setAttribute('aria-pressed', String(!muted));
            soundBtn.querySelector('span').textContent = muted ? 'Turn sound on' : 'Turn sound off';
            soundBtn.querySelector('i').className = `fa-solid ${muted ? 'fa-volume-xmark' : 'fa-volume-high'}`;
        });
    }
});
