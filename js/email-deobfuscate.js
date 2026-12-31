// E-mail ontdoe-blocking: in de HTML staat "michael [at] noodlecore [dot] io"
// (leesbaar voor mensen, niet voor simpele scrapers). Dit script maakt de
// link klikbaar zodra de pagina in een echte browser draait.
(function () {
  var LOCAL = 'michael';
  var DOMAIN = 'noodlecore.io';
  document.addEventListener('DOMContentLoaded', function () {
    var nodes = document.querySelectorAll('.nc-mail');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var a = document.createElement('a');
      a.href = 'ma' + 'ilto:' + LOCAL + '@' + DOMAIN;
      a.textContent = LOCAL + '@' + DOMAIN;
      el.replaceWith(a);
    }
  });
})();
