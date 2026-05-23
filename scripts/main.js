/* ============================================================
   Éclat Aesthetics — Main JavaScript
   Premium Med Spa Website Interactions
   Vanilla JS · ES6+ · No Dependencies
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ──────────────────────────────────────────────
  // UTILITY HELPERS
  // ──────────────────────────────────────────────

  /** Debounce helper — limits how often a function fires */
  const debounce = (fn, delay = 200) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  /** Throttle via requestAnimationFrame */
  const rafThrottle = (fn) => {
    let ticking = false;
    return (...args) => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          fn(...args);
          ticking = false;
        });
      }
    };
  };

  /** Clamp a number between min and max */
  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  // ──────────────────────────────────────────────
  // MODULE 1: NAVIGATION
  // ──────────────────────────────────────────────

  const nav = document.querySelector('.nav');
  const mobileToggle = document.querySelector('.nav-mobile-toggle');
  const mobileMenu = document.querySelector('.nav-mobile-menu');
  const mobileLinks = document.querySelectorAll('.nav-mobile-links a');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  // --- Scroll-aware navbar ---
  const handleNavScroll = rafThrottle(() => {
    if (!nav) return;
    if (window.scrollY > 100) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  // Fire once on load in case user refreshes mid-page
  handleNavScroll();

  // --- Mobile menu toggle ---
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.classList.toggle('active');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a mobile link is clicked
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Active nav link highlighting via IntersectionObserver ---
  if (sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle(
                'active',
                link.getAttribute('href') === `#${id}`
              );
            });
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: '-80px 0px -40% 0px',
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // ──────────────────────────────────────────────
  // MODULE 2: SMOOTH SCROLL
  // ──────────────────────────────────────────────

  const NAV_OFFSET = 80;

  document.querySelectorAll("a[href^='#']").forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const top =
        target.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET;

      window.scrollTo({
        top,
        behavior: 'smooth',
      });
    });
  });

  // ──────────────────────────────────────────────
  // MODULE 3: SCROLL REVEAL ANIMATIONS
  // ──────────────────────────────────────────────

  const revealElements = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right, .reveal-up'
  );

  if (revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;

            // Stagger delay — use data-delay or calculate from sibling index
            let delay = el.dataset.delay;
            if (!delay) {
              const parent = el.parentElement;
              if (parent) {
                const siblings = [
                  ...parent.querySelectorAll(
                    '.reveal, .reveal-left, .reveal-right, .reveal-up'
                  ),
                ];
                const idx = siblings.indexOf(el);
                delay = idx >= 0 ? idx * 100 : 0;
              } else {
                delay = 0;
              }
            }

            setTimeout(() => {
              el.classList.add('revealed');
            }, parseInt(delay, 10));

            revealObserver.unobserve(el);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // ──────────────────────────────────────────────
  // MODULE 4: TREATMENT FILTERS
  // ──────────────────────────────────────────────

  const filterTabs = document.querySelectorAll('.filter-tab');
  const treatmentCards = document.querySelectorAll('.treatment-card');

  if (filterTabs.length && treatmentCards.length) {
    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        // Update active tab
        filterTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');

        const filter = tab.dataset.filter;

        treatmentCards.forEach((card, i) => {
          const category = card.dataset.category;
          const shouldShow = filter === 'all' || category === filter;

          // Fade-out animation
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95) translateY(10px)';

          setTimeout(() => {
            if (shouldShow) {
              card.classList.remove('hidden');
              // Staggered fade-in
              setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1) translateY(0)';
              }, i * 60);
            } else {
              card.classList.add('hidden');
            }
          }, 250);
        });
      });
    });
  }

  // ──────────────────────────────────────────────
  // MODULE 5: BEFORE & AFTER SLIDERS
  // ──────────────────────────────────────────────

  const baSliders = document.querySelectorAll('.ba-slider');

  baSliders.forEach((slider) => {
    const afterEl = slider.querySelector('.ba-after');
    const handle = slider.querySelector('.ba-handle');
    let isDragging = false;

    /** Update slider position (0-100 %) */
    const updateSlider = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const x = clientX - rect.left;
      const pct = clamp((x / rect.width) * 100, 0, 100);

      if (afterEl) {
        afterEl.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      }
      if (handle) {
        handle.style.left = `${pct}%`;
      }
    };

    // Initialise at 50 %
    updateSlider(
      (slider.getBoundingClientRect().left +
        slider.getBoundingClientRect().right) /
        2
    );

    // --- Mouse events ---
    const onMouseDown = (e) => {
      isDragging = true;
      updateSlider(e.clientX);
      e.preventDefault();
    };

    const onMouseMove = (e) => {
      if (!isDragging) return;
      updateSlider(e.clientX);
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    slider.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);

    // --- Touch events ---
    slider.addEventListener(
      'touchstart',
      (e) => {
        isDragging = true;
        updateSlider(e.touches[0].clientX);
      },
      { passive: true }
    );

    document.addEventListener(
      'touchmove',
      (e) => {
        if (!isDragging) return;
        updateSlider(e.touches[0].clientX);
      },
      { passive: true }
    );

    document.addEventListener('touchend', () => {
      isDragging = false;
    });
  });

  // --- Before & After category filters ---
  const baFilterBtns = document.querySelectorAll('.ba-filter-btn');
  const baCards = document.querySelectorAll('.ba-card');

  if (baFilterBtns.length && baCards.length) {
    baFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        baFilterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        baCards.forEach((card, i) => {
          const treatment = card.dataset.treatment;
          const shouldShow = filter === 'all' || treatment === filter;

          card.style.opacity = '0';
          card.style.transform = 'scale(0.95) translateY(10px)';

          setTimeout(() => {
            if (shouldShow) {
              card.classList.remove('hidden');
              setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1) translateY(0)';
              }, i * 60);
            } else {
              card.classList.add('hidden');
            }
          }, 250);
        });
      });
    });
  }

  // ──────────────────────────────────────────────
  // MODULE 6: TESTIMONIALS CAROUSEL
  // ──────────────────────────────────────────────

  const carousel = document.querySelector('.testimonial-carousel');
  const track = document.querySelector('.testimonial-track');
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.querySelector('.carousel-prev');
  const nextBtn = document.querySelector('.carousel-next');
  const dots = document.querySelectorAll('.carousel-dot');

  if (track && cards.length) {
    let currentIndex = 0;
    let autoPlayTimer = null;
    let touchStartX = 0;
    let touchEndX = 0;

    /** How many cards are visible at once based on viewport */
    const getVisibleCount = () => {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    };

    /** Calculate the maximum index so we don't scroll past bounds */
    const getMaxIndex = () => Math.max(0, cards.length - getVisibleCount());

    /** Move the track to show the card at currentIndex */
    const updateCarousel = () => {
      if (!cards.length) return;

      const gap = parseInt(getComputedStyle(track).gap) || 0;
      const cardWidth = cards[0].getBoundingClientRect().width + gap;
      track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;

      // Update dots
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });

      // Update button disabled state
      if (prevBtn) prevBtn.disabled = currentIndex <= 0;
      if (nextBtn) nextBtn.disabled = currentIndex >= getMaxIndex();
    };

    const goNext = () => {
      if (currentIndex < getMaxIndex()) {
        currentIndex++;
        updateCarousel();
      }
    };

    const goPrev = () => {
      if (currentIndex > 0) {
        currentIndex--;
        updateCarousel();
      }
    };

    // Button clicks
    if (nextBtn) nextBtn.addEventListener('click', goNext);
    if (prevBtn) prevBtn.addEventListener('click', goPrev);

    // Dot clicks
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        currentIndex = Math.min(i, getMaxIndex());
        updateCarousel();
      });
    });

    // --- Auto-play ---
    const startAutoPlay = () => {
      stopAutoPlay();
      autoPlayTimer = setInterval(() => {
        if (currentIndex >= getMaxIndex()) {
          currentIndex = 0;
        } else {
          currentIndex++;
        }
        updateCarousel();
      }, 5000);
    };

    const stopAutoPlay = () => {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    };

    // Pause auto-play on hover
    if (carousel) {
      carousel.addEventListener('mouseenter', stopAutoPlay);
      carousel.addEventListener('mouseleave', startAutoPlay);
    }

    // --- Touch / swipe support ---
    if (track) {
      track.addEventListener(
        'touchstart',
        (e) => {
          touchStartX = e.changedTouches[0].screenX;
          stopAutoPlay();
        },
        { passive: true }
      );

      track.addEventListener(
        'touchend',
        (e) => {
          touchEndX = e.changedTouches[0].screenX;
          const diff = touchStartX - touchEndX;
          if (Math.abs(diff) > 50) {
            diff > 0 ? goNext() : goPrev();
          }
          startAutoPlay();
        },
        { passive: true }
      );
    }

    // Recalculate on resize
    window.addEventListener(
      'resize',
      debounce(() => {
        currentIndex = Math.min(currentIndex, getMaxIndex());
        updateCarousel();
      }, 250)
    );

    // Initial render
    updateCarousel();
    startAutoPlay();
  }

  // ──────────────────────────────────────────────
  // MODULE 7: FAQ ACCORDION
  // ──────────────────────────────────────────────

  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all items
      faqItems.forEach((fi) => fi.classList.remove('active'));

      // If the clicked item wasn't active, open it
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // ──────────────────────────────────────────────
  // MODULE 8: CHATBOT
  // ──────────────────────────────────────────────

  const chatbot = document.querySelector('.chatbot');
  const chatBubble = document.querySelector('.chatbot-bubble');
  const chatClose = document.querySelector('.chatbot-close');
  const chatInput = document.querySelector('.chatbot-input');
  const chatSend = document.querySelector('.chatbot-send');
  const chatMessages = document.querySelector('.chatbot-messages');

  /** Keyword → response map */
  const botResponses = [
    {
      keywords: ['book', 'appointment'],
      response:
        'I\'d love to help you book! You can use our booking form by clicking "Book Now" or call us at (310) 555-0123.',
    },
    {
      keywords: ['price', 'cost', 'how much'],
      response:
        'Our treatments range from $150–$2,500 depending on the service. Would you like to learn about our membership plans for significant savings?',
    },
    {
      keywords: ['botox'],
      response:
        'Our Botox treatments start at $12/unit. We use only FDA-approved products administered by board-certified specialists. Would you like to book a consultation?',
    },
    {
      keywords: ['filler'],
      response:
        'Our dermal filler treatments start at $650/syringe. We use premium brands like Juvéderm and Restylane for natural-looking results.',
    },
    {
      keywords: ['hours', 'open'],
      response:
        'We\'re open Monday–Friday 9 AM–7 PM, Saturday 9 AM–5 PM, and Sunday 10 AM–4 PM. Would you like to schedule a visit?',
    },
    {
      keywords: ['location', 'where', 'address'],
      response:
        'We\'re located at 9876 Wilshire Blvd, Suite 400, Beverly Hills, CA 90210. Complimentary valet parking is available!',
    },
  ];

  const defaultResponse =
    'Thank you for your interest! Our team would love to help you further. Would you like to book a complimentary consultation, or can I help with something specific?';

  /** Create a chat message element */
  const createMessage = (text, sender = 'user') => {
    const msg = document.createElement('div');
    msg.className = `chatbot-message ${sender}`;
    msg.textContent = text;
    return msg;
  };

  /** Get bot response based on keywords */
  const getBotResponse = (input) => {
    const lower = input.toLowerCase();
    for (const { keywords, response } of botResponses) {
      if (keywords.some((kw) => lower.includes(kw))) {
        return response;
      }
    }
    return defaultResponse;
  };

  /** Scroll chat to latest message */
  const scrollChat = () => {
    if (chatMessages) {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  };

  /** Process user input and generate bot reply */
  const handleChatSend = () => {
    if (!chatInput || !chatMessages) return;

    const text = chatInput.value.trim();
    if (!text) return;

    // Append user message
    chatMessages.appendChild(createMessage(text, 'user'));
    chatInput.value = '';
    scrollChat();

    // Bot typing indicator + response
    const typingEl = document.createElement('div');
    typingEl.className = 'chatbot-message bot typing';
    typingEl.textContent = '…';
    chatMessages.appendChild(typingEl);
    scrollChat();

    setTimeout(() => {
      typingEl.remove();
      chatMessages.appendChild(createMessage(getBotResponse(text), 'bot'));
      scrollChat();
    }, 1000);
  };

  // Bind events
  if (chatBubble && chatbot) {
    chatBubble.addEventListener('click', () => chatbot.classList.toggle('open'));
  }
  if (chatClose && chatbot) {
    chatClose.addEventListener('click', () => chatbot.classList.remove('open'));
  }
  if (chatSend) {
    chatSend.addEventListener('click', handleChatSend);
  }
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleChatSend();
      }
    });
  }

  // ──────────────────────────────────────────────
  // MODULE 9: BOOKING MODAL
  // ──────────────────────────────────────────────

  const bookingModal = document.querySelector('.booking-modal');
  const bookingOverlay = document.querySelector('.booking-modal-overlay');
  const bookingClose = document.querySelector('.booking-modal-close');
  const bookingSteps = document.querySelectorAll('.booking-step');
  const stepIndicators = document.querySelectorAll('.step');
  const bookingPrev = document.querySelector('.booking-prev');
  const bookingNext = document.querySelector('.booking-next');

  if (bookingModal) {
    let currentStep = 1;
    const totalSteps = bookingSteps.length || 4;

    /** Open the booking modal */
    const openModal = () => {
      bookingModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    /** Close the booking modal */
    const closeModal = () => {
      bookingModal.classList.remove('open');
      document.body.style.overflow = '';
    };

    /** Update which step is displayed */
    const updateStep = () => {
      // Step content
      bookingSteps.forEach((step) => {
        step.classList.toggle(
          'active',
          parseInt(step.dataset.step, 10) === currentStep
        );
      });

      // Step indicators
      stepIndicators.forEach((ind, i) => {
        const stepNum = i + 1;
        ind.classList.remove('active', 'completed');
        if (stepNum < currentStep) ind.classList.add('completed');
        if (stepNum === currentStep) ind.classList.add('active');
      });

      // Button visibility / labels
      if (bookingPrev) {
        bookingPrev.style.display = currentStep === 1 ? 'none' : '';
      }
      if (bookingNext) {
        bookingNext.textContent =
          currentStep === totalSteps ? 'Submit' : 'Next Step';
      }

      // Populate summary on final step
      if (currentStep === totalSteps) {
        populateSummary();
      }
    };

    /** Very basic required-field validation for current step */
    const validateStep = () => {
      const activeStep = document.querySelector(
        `.booking-step[data-step="${currentStep}"]`
      );
      if (!activeStep) return true;

      const requiredFields = activeStep.querySelectorAll('[required]');
      let valid = true;

      requiredFields.forEach((field) => {
        if (!field.value.trim()) {
          field.classList.add('error');
          valid = false;
        } else {
          field.classList.remove('error');
        }
      });

      return valid;
    };

    /** Populate the summary step with collected form data */
    const populateSummary = () => {
      const summaryEl = document.querySelector(
        `.booking-step[data-step="${totalSteps}"]`
      );
      if (!summaryEl) return;

      const form = bookingModal.querySelector('form') || bookingModal;
      const inputs = form.querySelectorAll('input, select, textarea');
      let summaryHTML = '<h3>Booking Summary</h3><ul>';

      inputs.forEach((input) => {
        const label =
          input.getAttribute('placeholder') ||
          input.getAttribute('name') ||
          input.getAttribute('aria-label') ||
          'Field';
        const value = input.value;
        if (value) {
          summaryHTML += `<li><strong>${label}:</strong> ${value}</li>`;
        }
      });
      summaryHTML += '</ul>';

      const summaryContainer = summaryEl.querySelector('.booking-summary');
      if (summaryContainer) {
        summaryContainer.innerHTML = summaryHTML;
      }
    };

    /** Handle final submission */
    const handleSubmit = () => {
      const summaryEl = document.querySelector(
        `.booking-step[data-step="${totalSteps}"]`
      );
      if (summaryEl) {
        summaryEl.innerHTML = `
          <div class="booking-confirmation">
            <div class="confirmation-icon">✓</div>
            <h3>Booking Confirmed!</h3>
            <p>Thank you for choosing Éclat Aesthetics. We'll send a confirmation to your email shortly.</p>
          </div>`;
      }

      setTimeout(() => {
        closeModal();
        // Reset
        currentStep = 1;
        updateStep();

        // Reset form fields
        const form = bookingModal.querySelector('form');
        if (form) form.reset();

        // Restore summary step HTML if needed (page will handle on next open)
        location.reload(); // simple reset
      }, 3000);
    };

    // --- Bind open triggers ---
    document.querySelectorAll('.btn-primary').forEach((btn) => {
      if (btn.textContent.toLowerCase().includes('book')) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          openModal();
        });
      }
    });

    // --- Bind close triggers ---
    if (bookingClose) bookingClose.addEventListener('click', closeModal);
    if (bookingOverlay) bookingOverlay.addEventListener('click', closeModal);

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && bookingModal.classList.contains('open')) {
        closeModal();
      }
    });

    // --- Step navigation ---
    if (bookingNext) {
      bookingNext.addEventListener('click', () => {
        if (currentStep === totalSteps) {
          handleSubmit();
          return;
        }
        if (validateStep()) {
          currentStep = Math.min(currentStep + 1, totalSteps);
          updateStep();
        }
      });
    }

    if (bookingPrev) {
      bookingPrev.addEventListener('click', () => {
        currentStep = Math.max(currentStep - 1, 1);
        updateStep();
      });
    }

    // Initialise first step
    updateStep();
  }

  // ──────────────────────────────────────────────
  // MODULE 10: STICKY BOOK BUTTON
  // ──────────────────────────────────────────────

  const stickyBtn = document.querySelector('.sticky-book-btn');

  if (stickyBtn) {
    const handleStickyScroll = rafThrottle(() => {
      if (window.scrollY > window.innerHeight) {
        stickyBtn.classList.add('visible');
      } else {
        stickyBtn.classList.remove('visible');
      }
    });

    window.addEventListener('scroll', handleStickyScroll, { passive: true });
    handleStickyScroll();
  }

  // ──────────────────────────────────────────────
  // MODULE 11: COUNTER ANIMATION
  // ──────────────────────────────────────────────

  const statNumbers = document.querySelectorAll('.about-stat-number[data-count]');

  if (statNumbers.length) {
    /** Ease-out cubic for smooth deceleration */
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    /** Animate a number from 0 to target */
    const animateCounter = (el) => {
      const target = parseInt(el.dataset.count, 10);
      if (isNaN(target)) return;

      // Detect suffix from original text (e.g. "15K+", "98%", "200+")
      const originalText = el.textContent.trim();
      const suffix = originalText.replace(/[\d,]+/g, '').trim() || '';

      const duration = 2000; // ms
      const start = performance.now();

      const tick = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutCubic(progress);
        const current = Math.round(eased * target);

        el.textContent = current.toLocaleString() + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach((el) => counterObserver.observe(el));
  }

  // ──────────────────────────────────────────────
  // MODULE 12: PARALLAX EFFECTS
  // ──────────────────────────────────────────────

  const glow1 = document.querySelector('.hero-glow-1');
  const glow2 = document.querySelector('.hero-glow-2');

  if (glow1 || glow2) {
    const handleParallax = rafThrottle(() => {
      const scrollY = window.scrollY;
      if (glow1) glow1.style.transform = `translateY(${scrollY * 0.15}px)`;
      if (glow2) glow2.style.transform = `translateY(${scrollY * -0.1}px)`;
    });

    window.addEventListener('scroll', handleParallax, { passive: true });
  }

  // ──────────────────────────────────────────────
  // MODULE 13: DYNAMIC HERO BACKGROUND
  // ──────────────────────────────────────────────
  // The CSS handles the gradient animation via @keyframes gradientShift.
  // Here we add an optional mouse-following parallax to glow elements.

  const heroSection = document.querySelector('.hero') || document.querySelector('.hero-video-bg');

  if (heroSection && (glow1 || glow2)) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 to 1

      if (glow1) {
        glow1.style.transform = `translate(${x * 30}px, ${y * 20 + window.scrollY * 0.15}px)`;
      }
      if (glow2) {
        glow2.style.transform = `translate(${x * -20}px, ${y * -15 + window.scrollY * -0.1}px)`;
      }
    });
  }

  // ──────────────────────────────────────────────
  // MODULE 14: SOCIAL FEED INTERACTIONS
  // ──────────────────────────────────────────────

  const socialItems = document.querySelectorAll('.social-item');

  if (socialItems.length) {
    // --- Lightbox overlay ---
    const lightbox = document.createElement('div');
    lightbox.className = 'social-lightbox';
    lightbox.innerHTML = `
      <div class="social-lightbox-overlay"></div>
      <div class="social-lightbox-content">
        <button class="social-lightbox-close" aria-label="Close">&times;</button>
        <img class="social-lightbox-img" src="" alt="">
      </div>`;
    document.body.appendChild(lightbox);

    const lbOverlay = lightbox.querySelector('.social-lightbox-overlay');
    const lbClose = lightbox.querySelector('.social-lightbox-close');
    const lbImg = lightbox.querySelector('.social-lightbox-img');

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };

    lbOverlay.addEventListener('click', closeLightbox);
    lbClose.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });

    socialItems.forEach((item) => {
      item.style.cursor = 'pointer';
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        if (img) {
          lbImg.src = img.src;
          lbImg.alt = img.alt || 'Social feed image';
          lightbox.classList.add('open');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    // Inject lightbox styles if not already present
    if (!document.querySelector('#social-lightbox-styles')) {
      const style = document.createElement('style');
      style.id = 'social-lightbox-styles';
      style.textContent = `
        .social-lightbox {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.4s ease, visibility 0.4s ease;
        }
        .social-lightbox.open {
          opacity: 1;
          visibility: visible;
        }
        .social-lightbox-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(8px);
        }
        .social-lightbox-content {
          position: relative;
          max-width: 90vw;
          max-height: 90vh;
          animation: lbZoomIn 0.4s ease;
        }
        .social-lightbox-img {
          display: block;
          max-width: 100%;
          max-height: 85vh;
          border-radius: 12px;
          box-shadow: 0 24px 80px rgba(0,0,0,0.5);
        }
        .social-lightbox-close {
          position: absolute;
          top: -16px;
          right: -16px;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: none;
          background: rgba(255,255,255,0.15);
          color: #fff;
          font-size: 24px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(8px);
          transition: background 0.3s ease;
        }
        .social-lightbox-close:hover {
          background: rgba(255,255,255,0.3);
        }
        @keyframes lbZoomIn {
          from { transform: scale(0.85); opacity: 0; }
          to   { transform: scale(1); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ──────────────────────────────────────────────
  // PERFORMANCE: Clean-up resize listener
  // ──────────────────────────────────────────────

  // Debounced resize handler for any global recalculations
  window.addEventListener(
    'resize',
    debounce(() => {
      // Re-initialise before/after sliders at 50 % on resize
      baSliders.forEach((slider) => {
        const afterEl = slider.querySelector('.ba-after');
        const handle = slider.querySelector('.ba-handle');
        if (afterEl) afterEl.style.clipPath = 'inset(0 50% 0 0)';
        if (handle) handle.style.left = '50%';
      });
    }, 300)
  );

  // ──────────────────────────────────────────────
  // INIT COMPLETE
  // ──────────────────────────────────────────────
  console.log(
    '%c✦ Éclat Aesthetics — All systems initialised.',
    'color:#C9A96E;font-weight:bold;font-size:12px;'
  );
});
