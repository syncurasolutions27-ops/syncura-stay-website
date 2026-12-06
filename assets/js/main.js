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
    }, { threshold: 0.08 });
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

  // Workflow tabs on the home page
  var wfTabs = document.querySelectorAll('.workflow-tabs button');
  var wfPanels = document.querySelectorAll('.workflow-panel');
  wfTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('aria-controls');
      wfTabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab); });
      wfPanels.forEach(function (panel) {
        panel.hidden = panel.id !== target;
      });
    });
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
})();
