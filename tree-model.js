/*
  ============================================================
  MODELLO 3D DELL'ALBERO  —  QUESTA È LA PARTE SOSTITUIBILE
  ============================================================
  Questo file decide SOLTANTO la FORMA: dove si trovano le luci.
  L'animazione (scene.js) non sa cos'è un albero: riceve solo
  l'elenco dei punti-bersaglio che questa funzione restituisce.

  STILE: TUBO DI LUCE DORATA avvolto a spirale attorno a un cono,
  con un FILO DI LUCE CALDA che corre al centro del tubo.
    - FILO centrale: scintille brillanti e calde quasi sulla linea
      della spirale -> una riga luminosa continua (con alone morbido).
    - POLVERE del tubo: scintille fini dorate che riempiono un tubo
      a sezione tonda attorno al filo, grosso in basso e sottile in alto.
  In additive + glow morbido diventa una corda di luce che sale.

  CONTRATTO (cosa deve restituire buildTargets):
  un array di oggetti, uno per ogni luce:
    { x, y, z, size, r, g, b, bright }
  Ordinati dal basso verso l'alto (y crescente), così le luci
  si accendono salendo come vuole l'animazione.
  ============================================================
*/
window.TreeModel = {
  buildTargets: function (count, params) {
    var height = params.height;
    var baseRadius = params.baseRadius;
    var wraps = params.wraps;
    var pts = [];

    for (var i = 0; i < count; i++) {
      var t = count === 1 ? 1 : i / (count - 1); // 0 = base, 1 = cima
      var y0 = t * height;

      // Linea guida: elica che avvolge il cono (largo in basso, stretto in cima)
      var radiusCone = baseRadius * (1 - t);
      var angle = t * wraps * Math.PI * 2;
      var cx = Math.cos(angle) * radiusCone;
      var cz = Math.sin(angle) * radiusCone;
      var cy = y0;

      var rrSize = 1 - t; // 1 = base, 0 = cima
      var densityComp = 0.55 + 0.45 * rrSize;

      // ~40% delle scintille formano il FILO centrale caldo (quasi sulla
      // linea), il resto riempie il TUBO attorno. Interlacciate (i%5)
      // così filo e polvere salgono insieme lungo tutta l'altezza.
      var isCore = (i % 5) < 2;

      var offR, r, g, b, size, bright;
      if (isCore) {
        // FILO centrale: riga di luce CALDA, brillante, con alone
        offR = 0.008;                       // quasi sulla spirale -> una riga
        r = 1.0; g = 0.84; b = 0.48;        // bianco caldo dorato
        size = (0.55 + 0.55 * rrSize) * (0.9 + Math.random() * 0.3); // un po' più grande (alone)
        bright = (1.25 + Math.random() * 0.35) * (0.65 + 0.35 * rrSize);
      } else {
        // POLVERE del TUBO attorno al filo (sezione tonda, rastremata)
        offR = 0.020 + 0.065 * rrSize;      // grosso in basso, sottile in alto
        var rnd = Math.random();
        if (rnd < 0.14) { r = 1.0; g = 0.93; b = 0.62; }        // scintilla bianco-oro
        else if (rnd < 0.30) { r = 1.0; g = 0.66; b = 0.20; }   // ambra profonda
        else { var vgold = 0.76 + Math.random() * 0.10; r = 1.0; g = vgold; b = 0.30 + Math.random() * 0.10; }
        size = (0.28 + 0.5 * rrSize) * (0.7 + Math.random() * 0.7);
        bright = (0.8 + Math.random() * 0.4) * densityComp;
      }

      // punto a caso DENTRO una sfera di raggio offR (riempimento volume)
      var rr = offR * Math.cbrt(Math.random());
      var uu = Math.random() * Math.PI * 2;
      var vv = Math.acos(2 * Math.random() - 1);
      var sv = Math.sin(vv);
      var x = cx + rr * sv * Math.cos(uu);
      var y = cy + rr * Math.cos(vv);
      var z = cz + rr * sv * Math.sin(uu);

      pts.push({ x: x, y: y, z: z, size: size, r: r, g: g, b: b, bright: bright });
    }

    // STELLA in cima: regolabile dal cursore "Stella (cima)".
    var star = params.star != null ? params.star : 1;
    pts.push({
      x: 0,
      y: height + baseRadius * 0.14,
      z: 0,
      size: 1.4 + star * 0.9,
      r: 1.0, g: 0.95, b: 0.72,
      bright: 0.7 + star * 0.8
    });

    return pts;
  }
};
