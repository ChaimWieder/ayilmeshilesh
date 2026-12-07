// Interactive prompt for the home page. All output goes through textContent (no innerHTML).
(function () {
  'use strict';

  var screen = document.getElementById('term');
  var out = document.getElementById('term-out');
  var input = document.getElementById('term-input');
  var prompt = document.getElementById('prompt');
  var boot = document.getElementById('boot');
  if (!screen || !out || !input || !prompt) return;

  var MAX_LINES = 300;
  var MAX_HISTORY = 50;
  var started = Date.now();
  var history = [];
  var hIndex = 0;

  // Same-site pages only (cd). Anything else is rejected.
  var PAGES = { about: 'about.html', work: 'work.html', forums: 'forums.html' };

  // Forum links are read from the page so the URLs live in one place (index.html).
  var FORUMS = Object.create(null);
  var forumKeys = [];
  Array.prototype.forEach.call(document.querySelectorAll('a[data-forum]'), function (a) {
    var key = a.getAttribute('data-forum');
    if (/^[a-z]{1,12}$/.test(key) && /^https:\/\//.test(a.href)) {
      FORUMS[key] = { name: a.textContent, url: a.href };
      forumKeys.push(key);
    }
  });

  var FILES = Object.create(null);
  FILES['motd.txt'] = ['I write code, fix IT problems, take things apart, and automate whatever I am tired of doing by hand.'];
  FILES['principles.txt'] = [
    '- Read the logs first.',
    '- If I do it twice, I script it.',
    '- Secure by default, not by afterthought.',
    '- If it is code, it is in git.'
  ];
  var DIRS = ['about', 'work', 'forums'];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function line(text, cls) {
    var p = el('p', 'out' + (cls ? ' ' + cls : ''), text);
    p.setAttribute('dir', 'auto');
    out.appendChild(p);
    return p;
  }

  function trimOutput() {
    while (out.childElementCount > MAX_LINES) out.removeChild(out.firstElementChild);
  }

  function echoCommand(raw) {
    var p = el('p', 'cmd');
    var ps = el('span', 'ps');
    var u = el('span', 'u', 'ayilmeshilesh');
    u.appendChild(el('span', 'h', '@localhost'));
    ps.appendChild(u);
    ps.appendChild(el('span', 's', ':'));
    ps.appendChild(el('span', 'p', '~'));
    ps.appendChild(el('span', 's', '$'));
    p.appendChild(ps);
    p.appendChild(document.createTextNode(' '));
    var c = el('span', 'c', raw);
    c.setAttribute('dir', 'auto');
    p.appendChild(c);
    out.appendChild(p);
  }

  function pad(s, n) { while (s.length < n) s += ' '; return s; }

  function printLinks() {
    forumKeys.forEach(function (key) {
      var p = el('p', 'out');
      p.appendChild(document.createTextNode(pad(key, 10)));
      var a = el('a', '', FORUMS[key].name + ' profile');
      a.href = FORUMS[key].url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      p.appendChild(a);
      out.appendChild(p);
    });
  }

  function uptime() {
    var s = Math.floor((Date.now() - started) / 1000);
    if (s < 60) return s + 's';
    return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
  }

  var commands = Object.create(null);

  commands.help = function () {
    [
      'help      list commands',
      'whoami    who is this',
      'ls        list pages and files',
      'cd <dir>  open a page (about, work, forums)',
      'cat <f>   print a file (motd.txt, principles.txt)',
      'links     profile links',
      'open <n>  open a profile in a new tab (' + forumKeys.join(', ') + ')',
      'neofetch  system info',
      'date      current date and time',
      'echo      print text',
      'history   past commands',
      'clear     clear the screen'
    ].forEach(function (l) { line(l); });
  };

  commands.whoami = function () { line('ayilmeshilesh'); };

  commands.ls = function () {
    line(DIRS.map(function (d) { return d + '/'; }).concat(Object.keys(FILES)).join('  '));
  };

  commands.cd = function (args) {
    var target = (args[0] || '~').replace(/\/+$/, '');
    if (target === '~' || target === '..' || target === '.' || target === '') {
      if (target === '~' || target === '..') window.location.href = 'index.html';
      return;
    }
    if (Object.prototype.hasOwnProperty.call(PAGES, target)) {
      window.location.href = PAGES[target];
      return;
    }
    line('bash: cd: ' + args[0] + ': No such file or directory', 'err');
  };

  commands.cat = function (args) {
    if (!args.length) { line('cat: missing file operand', 'err'); return; }
    args.forEach(function (a) {
      var name = a.toLowerCase();
      if (name in FILES) {
        FILES[name].forEach(function (l) { line(l); });
      } else if (DIRS.indexOf(name.replace(/\/+$/, '')) !== -1) {
        line('cat: ' + a + ': Is a directory', 'err');
      } else {
        line('cat: ' + a + ': No such file or directory', 'err');
      }
    });
  };

  commands.links = function () { printLinks(); };

  commands.open = function (args) {
    var key = (args[0] || '').toLowerCase();
    if (!(key in FORUMS)) {
      line('usage: open <' + forumKeys.join('|') + '>', 'err');
      return;
    }
    line('opening ' + FORUMS[key].name + ' profile in a new tab', 'dim');
    window.open(FORUMS[key].url, '_blank', 'noopener,noreferrer');
  };

  commands.neofetch = function () {
    [
      'ayilmeshilesh@localhost',
      '-----------------------',
      'OS:        the open web (static html)',
      'Shell:     vanilla js',
      'Uptime:    ' + uptime() + ' (since you opened this page)',
      'Cookies:   none',
      'Trackers:  none'
    ].forEach(function (l) { line(l); });
  };

  commands.date = function () { line(new Date().toString()); };

  commands.echo = function (args) { line(args.join(' ')); };

  commands.history = function () {
    history.forEach(function (h, i) { line(pad(String(i + 1), 4) + h); });
  };

  commands.clear = function () {
    out.textContent = '';
    if (boot) boot.hidden = true;
  };

  commands.sudo = function () { line('guest is not in the sudoers file. This incident will be reported.', 'err'); };
  commands.rm = function () { line('rm: permission denied. Nice try.', 'err'); };

  function run(raw) {
    var text = raw.trim();
    echoCommand(raw);
    if (text) {
      history.push(text);
      if (history.length > MAX_HISTORY) history.shift();
      var parts = text.split(/\s+/);
      var name = parts[0].toLowerCase();
      if (Object.prototype.hasOwnProperty.call(commands, name)) {
        commands[name](parts.slice(1));
      } else {
        line('bash: ' + parts[0] + ': command not found', 'err');
      }
    }
    hIndex = history.length;
    trimOutput();
    prompt.scrollIntoView({ block: 'nearest' });
  }

  function complete() {
    var v = input.value;
    var m = /^(\S*)$/.exec(v);
    var pool, prefix, head = '';
    if (m) {
      pool = Object.keys(commands);
      prefix = m[1].toLowerCase();
    } else {
      var a = /^(cd|cat|open)\s+(\S*)$/i.exec(v);
      if (!a) return;
      var cmd = a[1].toLowerCase();
      pool = cmd === 'cd' ? DIRS : cmd === 'cat' ? Object.keys(FILES) : forumKeys;
      prefix = a[2].toLowerCase();
      head = a[1] + ' ';
    }
    var hits = pool.filter(function (n) { return n.indexOf(prefix) === 0; });
    if (hits.length === 1) {
      input.value = head + hits[0] + (m ? ' ' : '');
    } else if (hits.length > 1) {
      echoCommand(v);
      line(hits.join('  '));
      trimOutput();
    }
  }

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      var v = input.value;
      input.value = '';
      run(v);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hIndex > 0) { hIndex -= 1; input.value = history[hIndex]; }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hIndex < history.length - 1) { hIndex += 1; input.value = history[hIndex]; }
      else { hIndex = history.length; input.value = ''; }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      commands.clear();
    } else if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && window.getSelection().toString() === '') {
      e.preventDefault();
      echoCommand(input.value + '^C');
      input.value = '';
    }
  });

  // Click anywhere on the screen to focus the prompt, unless selecting text or clicking a link.
  screen.addEventListener('click', function (e) {
    if (e.target.closest('a')) return;
    if (window.getSelection().toString() !== '') return;
    input.focus();
  });

  prompt.hidden = false;
})();
