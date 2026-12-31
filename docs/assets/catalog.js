(function () {
  // Picture viewer on tool pages
  var items = [].slice.call(document.querySelectorAll('.cat-item'));
  if (items.length && window.HTMLDialogElement) {
    var d = document.createElement('dialog'), cur = 0;
    d.className = 'cat-view';
    d.innerHTML = '<img alt=""><div class="cat-view-bar"><p></p><button type="button" data-s="-1" aria-label="Previous picture">&larr;</button><button type="button" data-s="1" aria-label="Next picture">&rarr;</button><button type="button" data-s="0">Close</button></div>';
    document.body.appendChild(d);
    var img = d.querySelector('img'), p = d.querySelector('p');
    var show = function (i) {
      cur = (i + items.length) % items.length;
      var a = items[cur], n = a.querySelector('.cat-name').textContent, s = a.querySelector('.cat-sub');
      img.src = a.getAttribute('href'); img.alt = n;
      p.innerHTML = ''; var b = document.createElement('b'); b.textContent = n; p.appendChild(b);
      if (s) { var m = document.createElement('small'); m.textContent = s.textContent; p.appendChild(m); }
    };
    items.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault(); show(i); d.showModal();
      });
    });
    d.addEventListener('click', function (e) {
      if (e.target === d) return d.close();
      var s = e.target.getAttribute && e.target.getAttribute('data-s');
      if (s === '0') d.close(); else if (s) show(cur + (+s));
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1);
    });
  }
  // Search and groups on the catalogue page
  var q = document.getElementById('cat-q');
  if (!q) return;
  var data = JSON.parse(document.getElementById('cat-index').textContent), cat = '';
  var btns = [].slice.call(document.querySelectorAll('.cat-filter button'));
  function run() {
    var words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), shown = 0;
    var has = function (t) { t = t.toLowerCase(); return words.every(function (w) { return t.indexOf(w) > -1; }); };
    data.forEach(function (t) {
      var el = document.getElementById('tool-' + t.a), hits = el.querySelector('.cat-hits');
      var opts = words.length ? t.o.filter(function (o) { return has(o[1]); }) : [];
      var ok = (!cat || el.getAttribute('data-cat') === cat) && (!words.length || has(t.c) || opts.length);
      el.hidden = !ok; if (ok) shown++;
      hits.hidden = !opts.length; hits.textContent = opts.length ? 'Found: ' : '';
      opts.slice(0, 5).forEach(function (o) { var a = document.createElement('a'); a.href = t.u + '#' + o[0]; a.textContent = o[1]; hits.appendChild(a); });
      if (opts.length > 5) hits.appendChild(document.createTextNode('and ' + (opts.length - 5) + ' more'));
    });
    document.getElementById('cat-empty').hidden = shown > 0;
  }
  q.addEventListener('input', run);
  btns.forEach(function (b) { b.addEventListener('click', function () { cat = b.getAttribute('data-cat'); btns.forEach(function (x) { x.classList.toggle('on', x === b); }); run(); }); });
  var u = new URLSearchParams(location.search);
  if (u.get('q')) { q.value = u.get('q'); run(); }
})();
