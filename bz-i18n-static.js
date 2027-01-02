/* bz-i18n-static.js - STAGING 2433
   Some of the Settings text is written by the app as plain English strings, so the language switch
   never touches it: the Home map row ("Home map", "Default", "My office" and the line under it) was
   the one he noticed, and the same shape will come up again for every other static string.
   So this is a dictionary, not a Russian branch. Each entry is keyed by the English string exactly as
   the app prints it, and holds one line per language. A new language is a new key in every entry; a
   new string is a new entry. Nothing is hard-coded to a language code anywhere in the logic.
   The pass only touches an element whose whole text is one of those keys, only inside Settings, and
   it records the key on the element as data-bzi18n so the page shows where the text came from. It
   runs again when the language changes. */
(function () {
  'use strict';
  if (window.__bzI18nStatic) return;
  window.__bzI18nStatic = 1;

  var D = {
    'OFFICE': {
      ar: 'المكتب', it: 'UFFICIO', fr: 'BUREAU', zh: '办公室', ko: '사무실',
      hi: 'ऑफ़िस', ru: 'ОФИС', pt: 'ESCRITÓRIO', es: 'OFICINA'
    ,
      vi: 'VĂN PHÒNG'
    },
    'Home map': {
      ar: 'خريطة المكتب', it: 'Mappa ufficio', fr: 'Carte du bureau', zh: '办公室地图', ko: '사무실 지도',
      hi: 'होम मैप', ru: 'Карта офиса', pt: 'Mapa do escritório', es: 'Mapa de la oficina'
    ,
      vi: 'Bản đồ văn phòng'
    },
    'Default': {
      ar: 'الافتراضي', it: 'Predefinito', fr: 'Par défaut', zh: '默认', ko: '기본',
      hi: 'डिफ़ॉल्ट', ru: 'По умолчанию', pt: 'Padrão', es: 'Predeterminada'
    ,
      vi: 'Mặc định'
    },
    'My office': {
      ar: 'مكتبي', it: 'Il mio ufficio', fr: 'Mon bureau', zh: '我的办公室', ko: '내 사무실',
      hi: 'मेरा ऑफ़िस', ru: 'Мой офис', pt: 'Meu escritório', es: 'Mi oficina'
    ,
      vi: 'Văn phòng của tôi'
    },
    'About me': {
      ar: 'نبذة عني', it: 'Su di me', fr: 'À propos de moi', zh: '关于我', ko: '내 소개',
      hi: 'मेरे बारे में', ru: 'Обо мне', pt: 'Sobre mim', es: 'Sobre mí'
    ,
      vi: 'Về tôi'
    },
    'Change username': {
      ar: 'تغيير اسم المستخدم', it: 'Cambia nome utente', fr: "Changer de nom d'utilisateur", zh: '更改用户名', ko: '사용자 이름 변경',
      hi: 'उपयोगकर्ता नाम बदलें', ru: 'Сменить имя пользователя', pt: 'Alterar nome de usuário', es: 'Cambiar nombre de usuario'
    ,
      vi: 'Đổi tên người dùng'
    },
    'You can change your username once every 7 days.': {
      ar: 'يمكنك تغيير اسم المستخدم مرة كل 7 أيام.',
      it: 'Puoi cambiare nome utente una volta ogni 7 giorni.',
      fr: "Vous pouvez changer de nom d'utilisateur une fois tous les 7 jours.",
      zh: '用户名每 7 天可以更改一次。',
      ko: '사용자 이름은 7일마다 한 번 변경할 수 있습니다.',
      hi: 'आप उपयोगकर्ता नाम हर 7 दिन में एक बार बदल सकते हैं।',
      ru: 'Имя пользователя можно менять раз в 7 дней.',
      pt: 'Você pode alterar o nome de usuário uma vez a cada 7 dias.',
      es: 'Puedes cambiar tu nombre de usuario una vez cada 7 días.'
    ,
      vi: 'Bạn có thể đổi tên người dùng 7 ngày một lần.'
    },
    'Choose which office Home shows.': {
      ar: 'اختر المكتب الذي تظهره الصفحة الرئيسية.',
      it: 'Scegli quale ufficio mostra la Home.',
      fr: "Choisissez le bureau affiché sur l'accueil.",
      zh: '选择主页显示哪个办公室。',
      ko: '홈에 표시할 사무실을 선택하세요.',
      hi: 'चुनें कि होम में कौन सा ऑफ़िस दिखे।',
      ru: 'Выберите, какой офис показывать на главной.',
      pt: 'Escolha qual escritório a Home mostra.',
      es: 'Elige qué oficina muestra el inicio.'
    ,
      vi: 'Chọn văn phòng mà trang chính hiển thị.'
    }
  };

  function lang() {
    try {
      var l = localStorage.getItem('bz2lang') || localStorage.getItem('femo-lang-v1') || 'en';
      l = String(l).replace(/^"|"$/g, '');
      return D['OFFICE'][l] ? l : 'en';
    } catch (e) { return 'en'; }
  }

  /* the app can ask for a string in the reader's language instead of writing English and waiting for
     the pass. Used where a row is rebuilt on a timer, so the text never sits in the wrong language. */
  window.__bzTr = function (en) {
    var l = lang();
    if (l === 'en') return en;
    var e = D[en];
    return (e && e[l]) || en;
  };

  function textOf(el) {
    if (el.children.length) return '';
    return (el.textContent || '').trim();
  }

  function run() {
    var L = lang();
    var roots = ['xSet', 'xSetN', 'pp', 'xEdit'];
    for (var r = 0; r < roots.length; r++) {
      var root = document.getElementById(roots[r]);
      if (!root) continue;
      var all = root.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        var key = el.getAttribute('data-bzi18n');
        if (!key) {
          var t = textOf(el);
          if (!t || !D[t]) continue;
          key = t;
          el.setAttribute('data-bzi18n', key);
        }
        var entry = D[key];
        if (!entry) continue;
        var want = L === 'en' ? key : (entry[L] || key);
        if ((el.textContent || '').trim() !== want) el.textContent = want;
      }
    }
  }

  /* A screen that is drawn a moment ago must not sit in English waiting for the next tick: the row
     that says when the username opens again is built when the sheet opens, and the 900ms interval
     left it in English long enough to see. New nodes are translated as they land, debounced so a
     busy screen does not run the pass on every insertion. The interval stays as the safety net for
     text the app rewrites in place. */
  var queued = 0;
  function soon() {
    if (queued) return;
    queued = setTimeout(function () { queued = 0; run(); }, 80);
  }
  try {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].addedNodes && muts[i].addedNodes.length) { soon(); return; }
      }
    }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(run, 900);
  if (document.readyState !== 'loading') setTimeout(run, 400);
  else document.addEventListener('DOMContentLoaded', run);
})();
