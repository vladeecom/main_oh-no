// Бургер + мобильное меню
(function() {
  var b = document.querySelector('.burger');
  var m = document.querySelector('.mobile-menu');
  var logo = document.querySelector('.logo');
  if (!b || !m) return; // нет бургер-меню на странице — выходим
  var a = m.querySelectorAll('a');
  function toggleMenu() {
    var open = m.classList.contains('open');
    if (open) {
      m.classList.remove('open');
      setTimeout(function(){ m.style.display = 'none'; }, 300);
      b.classList.remove('active');
      b.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    } else {
      m.style.display = 'flex';
      requestAnimationFrame(function(){ m.classList.add('open'); });
      b.classList.add('active');
      b.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
  }
  b.addEventListener('click', toggleMenu);
  for (var i = 0; i < a.length; i++) {
    a[i].addEventListener('click', function() {
      if (m.classList.contains('open')) toggleMenu();
    });
  }
  if (logo) {
    logo.addEventListener('click', function() {
      if (m.classList.contains('open')) toggleMenu();
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && m.classList.contains('open')) toggleMenu();
  });
})();

// Тултипы в таблице
(function () {
  var el = null;
  var activeTip = null;
  var isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  function show() {
    var txt = this.getAttribute('data-tip');
    if (!txt) return;
    // если уже открыт для этого элемента — просто закрываем (toggle по тапу)
    if (activeTip === this) {
      hide();
      return;
    }
    hide();
    el = document.createElement('div');
    el.className = 'tip-float above';
    el.textContent = txt;
    document.body.appendChild(el);
    activeTip = this;
    this.classList.add('tip-active');
    var r = this.getBoundingClientRect();
    var tw = el.offsetWidth, th = el.offsetHeight;
    var left = r.left + r.width / 2 - tw / 2;
    var top = r.top - th - 8;
    if (left < 8) left = 8;
    if (left + tw > window.innerWidth - 8) left = window.innerWidth - tw - 8;
    if (top < 8) {
      top = r.bottom + 8;
      el.className = 'tip-float below';
    }
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    var ax = r.left + r.width / 2 - left;
    el.style.setProperty('--arrow-x', ax + 'px');
    requestAnimationFrame(function () {
      if (el) el.classList.add('visible');
    });
  }
  function hide() {
    if (el) {
      el.remove();
      el = null;
    }
    if (activeTip) {
      activeTip.classList.remove('tip-active');
      // снимаем :focus, чтобы повторный тап работал предсказуемо
      activeTip.blur && activeTip.blur();
      activeTip = null;
    }
  }
  var tips = document.querySelectorAll('.tip[data-tip]');
  for (var i = 0; i < tips.length; i++) {
    var t = tips[i];
    // На мыши оставляем ховер, на таче — только клик/тап
    if (!isTouch) {
      t.addEventListener('mouseenter', show);
      t.addEventListener('mouseleave', hide);
      t.addEventListener('focus', show);
      t.addEventListener('blur', hide);
    }
    t.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      show.call(this);
    });
  }
  function onDocPointerDown(e) {
    if (!el) return;
    if (activeTip && (activeTip === e.target || activeTip.contains(e.target))) return;
    hide();
  }
  document.addEventListener('mousedown', onDocPointerDown);
  document.addEventListener('touchstart', onDocPointerDown, { passive: true });
  window.addEventListener('scroll', hide, { passive: true });
})();


// mailto-кнопки
document.addEventListener('DOMContentLoaded', function () {
  var buttons = document.querySelectorAll('.btn-mail');
  buttons.forEach(function (el) {
    var user   = el.dataset.user;
    var domain = el.dataset.domain;
    var subj   = encodeURIComponent(el.dataset.subj || '');
    var body   = el.dataset.body || '';
    var email  = user + '@' + domain;
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var href = 'mailto:' + email;
      if (subj) href += '?subject=' + subj;
      if (body) href += (subj ? '&' : '?') + 'body=' + body;
      window.location.href = href;
    });
  });
});

// email в виде текста
document.addEventListener('DOMContentLoaded', function () {
  var nodes = document.querySelectorAll('.email-protect');
  nodes.forEach(function (el) {
    var user = el.getAttribute('data-user');
    var domain = el.getAttribute('data-domain');
    el.textContent = user + '@' + domain;
  });
});

// баннер про куки
(function(){
  var banner = document.getElementById('cookie-banner');
  if(!banner) return;
  var removed = false;
  function hasConsent(){
    return document.cookie.indexOf('ohno_cookie=1') !== -1;
  }
  function setConsent(){
    var d = new Date();
    d.setTime(d.getTime() + 30*24*60*60*1000);
    document.cookie = 'ohno_cookie=1; path=/; expires=' + d.toUTCString();
  }
  function hideBanner(){
    if(!banner || removed) return;
    banner.classList.remove('show');
    banner.classList.add('hide');
  }
  banner.addEventListener('transitionend', function(e){
    if(removed || !banner) return;
    if(e.propertyName !== 'transform') return;
    if(banner.classList.contains('hide')){
      removed = true;
      banner.remove();
      banner = null;
    }
  });
  if(!hasConsent()){
    setTimeout(function(){
      if(!removed && banner){
        banner.classList.add('show');
      }
    }, 1000); // Показ с задержкой 1s
  }
  var btnAccept  = document.getElementById('cookie-accept');
  var btnDecline = document.getElementById('cookie-decline');
  if(btnAccept){
    btnAccept.addEventListener('click', function(){
      setConsent();
      hideBanner();
    });
  }
  if(btnDecline){
    btnDecline.addEventListener('click', function(){
      hideBanner();
    });
  }
})();

// год в футере
(function(){
  try {
    if (typeof document === 'undefined') return;
    var spans = document.querySelectorAll('.footer-year');
    if (!spans || !spans.length) return;

    var now = new Date();
    if (isNaN(now.getTime())) return;

    var year = now.getFullYear();
    for (var i = 0; i < spans.length; i++) {
      if (spans[i]) spans[i].textContent = year;
    }
  } catch(e) {
  }
})();
