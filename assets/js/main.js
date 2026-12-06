(function () {
  var head = document.querySelector('.site-head');
  var nav = document.querySelector('.nav');
  var menu = document.querySelector('.menu-btn');

  if (head) {
    window.addEventListener('scroll', function () {
      head.classList.toggle('scrolled', window.scrollY > 8);
    }, { passive: true });
  }

  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open);
    });
  }

  // Scroll reveal
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Room board filter + interactive room inspection on the home page
  var filters = document.querySelectorAll('.tabs button');
  var roomCards = document.querySelectorAll('.room');
  var detailBox = document.getElementById('room-detail');

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      var wanted = button.dataset.filter;
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === button); });
      roomCards.forEach(function (room) {
        var show = wanted === 'all' || wanted.split(' ').some(function (c) { return room.classList.contains(c); });
        room.classList.toggle('dim', !show);
      });
    });
  });

  roomCards.forEach(function (room) {
    room.addEventListener('click', function () {
      roomCards.forEach(function (r) { r.classList.remove('selected'); });
      room.classList.add('selected');
      if (detailBox && room.dataset.info) {
        detailBox.innerHTML = room.dataset.info;
      }
    });
  });

  // Auto-cycling 2 AM readability status card
  var legendItems = document.querySelectorAll('#status-legend li');
  var statusCard = document.getElementById('status-card');
  var statusCode = document.getElementById('status-code');
  var statusDesc = document.getElementById('status-desc');
  if (legendItems.length && statusCard && statusCode && statusDesc) {
    var currentIdx = 0;
    var timerId = null;

    function showStatus(idx) {
      currentIdx = idx % legendItems.length;
      var item = legendItems[currentIdx];
      var dirClass = currentIdx % 2 === 0 ? 'slide-ltr' : 'slide-rtl';
      legendItems.forEach(function (el, i) { el.classList.toggle('active', i === currentIdx); });
      statusCard.className = 'status-card ' + item.dataset.status;
      void statusCard.offsetWidth; // restart slide animation cleanly
      statusCard.classList.add(dirClass);
      statusCode.textContent = item.dataset.code;
      statusDesc.textContent = item.dataset.label;
    }

    function startCycle() {
      if (timerId) { clearInterval(timerId); }
      timerId = setInterval(function () { showStatus(currentIdx + 1); }, 2200);
    }

    legendItems.forEach(function (item, idx) {
      item.addEventListener('click', function () {
        showStatus(idx);
        startCycle();
      });
    });

    startCycle();
  }

  // Single-open FAQ accordion (opening one closes the others)
  var faqDetails = document.querySelectorAll('.faq-grid details, .faq details');
  faqDetails.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        faqDetails.forEach(function (other) {
          if (other !== item && other.open) { other.open = false; }
        });
      }
    });
  });

  // Workflow tabs on the home page (switch smoothly on hover, focus, or click)
  var wfTabs = document.querySelectorAll('.workflow-tabs button');
  var wfPanels = document.querySelectorAll('.workflow-panel');
  function activateWorkflowTab(tab) {
    if (tab.getAttribute('aria-selected') === 'true') { return; }
    var target = tab.getAttribute('aria-controls');
    wfTabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab); });
    wfPanels.forEach(function (panel) {
      panel.hidden = panel.id !== target;
    });
  }
  wfTabs.forEach(function (tab) {
    tab.addEventListener('mouseenter', function () { activateWorkflowTab(tab); });
    tab.addEventListener('focus', function () { activateWorkflowTab(tab); });
    tab.addEventListener('click', function () { activateWorkflowTab(tab); });
  });

  // Quote / Demo form: validates and prepares email or form submission cleanly
  var form = document.getElementById('quote-form');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = document.getElementById('form-status');
      var lines = [];
      new FormData(form).forEach(function (value, key) {
        if (value) { lines.push(key + ': ' + value); }
      });
      var motelName = (form.elements['Motel name'] && form.elements['Motel name'].value) || 'Motel inquiry';
      var subject = 'Free one-month demo request: ' + motelName;
      var body = lines.join('\n');

      // Copy details to clipboard when available so visitors without a desktop mail client can still paste & send
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('To: info@syncurastay.com\nSubject: ' + subject + '\n\n' + body).catch(function () {});
      }

      window.location.href = 'mailto:info@syncurastay.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      if (status) {
        status.className = 'form-status ok';
        status.innerHTML = 'Your email app should open with your request ready to send. We also copied the details to your clipboard so you can paste them into Gmail or email <strong>info@syncurastay.com</strong> directly.';
      }
    });
  }

  // Home page quick demo form
  var homeForm = document.getElementById('home-demo-form');
  if (homeForm) {
    homeForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = document.getElementById('home-form-status');
      var lines = [];
      new FormData(homeForm).forEach(function (value, key) {
        if (value) { lines.push(key + ': ' + value); }
      });
      var subject = 'Free one-month demo request';
      var body = lines.join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('To: info@syncurastay.com\nSubject: ' + subject + '\n\n' + body).catch(function () {});
      }
      window.location.href = 'mailto:info@syncurastay.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      if (status) {
        status.className = 'cta-note ok';
        status.textContent = 'Opening your email app (and copied to clipboard for info@syncurastay.com).';
      }
    });
  }

  // Hero hover floating "Play intro" cursor + modal video player
  var hero = document.getElementById('hero');
  var playCursor = document.getElementById('play-cursor');
  var introModal = document.getElementById('intro-modal');
  var introVideo = document.getElementById('intro-video');
  var closeVideo = document.getElementById('close-video');

  if (hero && playCursor && introModal && introVideo) {
    function hidePlayCursor() {
      playCursor.classList.remove('visible');
      hero.classList.remove('play-active');
    }

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      var inHero = e.clientY >= rect.top && e.clientY <= rect.bottom - 20;
      var overInteractive = e.target.closest('a, button, .hero-curve');
      if (!inHero || overInteractive) {
        hidePlayCursor();
        return;
      }
      playCursor.style.left = e.clientX + 'px';
      playCursor.style.top = e.clientY + 'px';
      playCursor.classList.add('visible');
      hero.classList.add('play-active');
    });

    hero.addEventListener('mouseleave', hidePlayCursor);
    window.addEventListener('scroll', hidePlayCursor, { passive: true });

    hero.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) { return; }
      introModal.hidden = false;
      introVideo.currentTime = 0;
      introVideo.play().catch(function () {});
    });

    function closeIntroModal() {
      introVideo.pause();
      introModal.hidden = true;
    }

    if (closeVideo) {
      closeVideo.addEventListener('click', closeIntroModal);
    }
    introModal.addEventListener('click', function (e) {
      if (e.target === introModal) { closeIntroModal(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !introModal.hidden) { closeIntroModal(); }
    });
  }

  // Features page sticky-scroll editorial showcase
  var storyItems = document.querySelectorAll('.story-item');
  var storyFrame = document.getElementById('story-frame');
  var storyImg = document.getElementById('story-img');
  var storyNum = document.getElementById('story-num');
  var storyTag = document.getElementById('story-tag');
  var storyCaption = document.getElementById('story-caption');

  if (storyItems.length && storyFrame && storyImg && storyNum && storyTag && storyCaption) {
    var activeStory = storyItems[0];

    function setActiveStory(item) {
      if (item === activeStory) { return; }
      activeStory = item;
      storyItems.forEach(function (el) { el.classList.toggle('active', el === item); });
      storyNum.textContent = item.dataset.num || '';
      storyTag.textContent = item.dataset.tag || '';
      storyCaption.textContent = item.dataset.caption || '';
      if (item.dataset.img && storyImg.getAttribute('src') !== item.dataset.img) {
        storyFrame.classList.add('switching');
        setTimeout(function () {
          storyImg.setAttribute('src', item.dataset.img);
          storyFrame.classList.remove('switching');
        }, 160);
      }
    }

    if ('IntersectionObserver' in window) {
      var storyObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { setActiveStory(entry.target); }
        });
      }, { rootMargin: '-38% 0px -45% 0px', threshold: 0 });
      storyItems.forEach(function (item) { storyObserver.observe(item); });
    }

    storyItems.forEach(function (item) {
      item.addEventListener('click', function () { setActiveStory(item); });
    });
  }

  // ID Scanner page: auto-fill check-in form fields sequentially as scanner sweeps
  var sfName = document.getElementById('sf-name');
  var sfDob = document.getElementById('sf-dob');
  var sfCity = document.getElementById('sf-city');
  var sfExp = document.getElementById('sf-exp');
  var scanStatus = document.getElementById('scan-status');

  if (sfName && sfDob && sfCity && sfExp && scanStatus) {
    var fields = [
      { el: sfName, val: 'Jordan Sample' },
      { el: sfDob, val: '04/12/1988' },
      { el: sfCity, val: 'Springfield, OH' },
      { el: sfExp, val: '04/12/2030' }
    ];

    function runScanCycle() {
      scanStatus.textContent = 'Scanning...';
      scanStatus.classList.remove('done');
      fields.forEach(function (f) { f.el.textContent = ''; });

      fields.forEach(function (f, i) {
        setTimeout(function () {
          var text = f.val;
          var pos = 0;
          var typer = setInterval(function () {
            pos++;
            f.el.textContent = text.slice(0, pos);
            if (pos >= text.length) {
              clearInterval(typer);
              if (i === fields.length - 1) {
                scanStatus.textContent = 'Verified';
                scanStatus.classList.add('done');
              }
            }
          }, 32);
        }, 450 + i * 520);
      });
    }

    runScanCycle();
    setInterval(runScanCycle, 4600);
  }
})();
