/* Sereine dans l'app iPhone / Android : les rappels arrivent même quand l'app est fermée.
   Ce fichier n'est chargé que dans l'app (pas sur le site). Il s'appuie sur window.SereineRappels,
   que l'app fournit déjà, et sur l'extension « notifications locales » de Capacitor.
   Rien ne part sur internet : les rappels sont programmés par le téléphone lui-même. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var LN = C.Plugins && C.Plugins.LocalNotifications;
  if (!LN) return;

  var HEURE = '09:00', MAX = 60;          // iOS garde au plus 64 rappels programmés
  var perm = 'default';
  var etat = function (s) { return s === 'granted' ? 'granted' : s === 'denied' ? 'denied' : 'default'; };
  var num = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 2000000000 + 1; };
  LN.checkPermissions().then(function (r) { perm = etat(r.display); planifier(); }).catch(function () {});

  /* L'app demande les notifications comme sur le web : on répond avec celles du téléphone. */
  function Notif(titre, o) {
    o = o || {};
    var id = num(String(o.tag || titre));
    LN.getDeliveredNotifications().then(function (d) {
      if ((d.notifications || []).some(function (n) { return +n.id === id; })) return;  // déjà arrivé sur le téléphone
      return LN.schedule({notifications: [{id: id, title: titre, body: o.body || '', schedule: {at: new Date(Date.now() + 1000)}}]});
    }).catch(function () {});
  }
  Object.defineProperty(Notif, 'permission', {get: function () { return perm; }});
  Notif.requestPermission = function (cb) {
    return LN.requestPermissions().then(function (r) { perm = etat(r.display); cb && cb(perm); planifier(); return perm; },
      function () { perm = 'denied'; cb && cb(perm); return perm; });
  };
  window.Notification = Notif;

  /* Programme tous les prochains rappels. Relancé à chaque changement des données (clé sereine-v1). */
  var t = null;
  function planifier() {
    clearTimeout(t);
    t = setTimeout(function () {
      var R = window.SereineRappels;
      if (!R) return;
      LN.getPending().then(function (p) {
        var vieux = (p.notifications || []).map(function (n) { return {id: n.id}; });
        return vieux.length ? LN.cancel({notifications: vieux}) : null;
      }).then(function () {
        if (!R.actifs() || perm !== 'granted') return;
        var maintenant = Date.now();
        var liste = R.liste().map(function (r) {
          var j = r.date.split('-').map(Number), h = (r.heure || HEURE).split(':').map(Number);
          return {id: num(r.id), title: r.titre, body: r.texte, schedule: {at: new Date(j[0], j[1] - 1, j[2], h[0], h[1])}};
        }).filter(function (n) { return n.schedule.at.getTime() > maintenant; }).slice(0, MAX);
        return liste.length ? LN.schedule({notifications: liste}) : null;
      }).catch(function () {});
    }, 400);
  }
  var setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k) { setItem.apply(this, arguments); if (k === 'sereine-v1') planifier(); };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') planifier(); });
  window.addEventListener('load', planifier);
})();
