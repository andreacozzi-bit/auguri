/*
  ============================================================
  MODELLO 3D DELL'ALBERO  —  QUESTA È LA PARTE SOSTITUIBILE
  ============================================================
  Questo file decide SOLTANTO la FORMA: dove si trovano le luci.
  L'animazione (scene.js) non sa cos'è un albero: riceve solo
  l'elenco dei punti-bersaglio che questa funzione restituisce.

  STILE: TUBO DI LUCE DORATA avvolto a spirale attorno a un cono.
  Le scintille non stanno su una fascia piatta ma dentro un
  "tubo" a sezione tonda che segue la spirale: GROSSO in basso e
  SOTTILE in alto. In additive + glow morbido diventa una corda
  di luce luminosa che sale avvolgendosi.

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

      // TUBO attorno alla linea: la scintilla sta dentro una sfera di
      // raggio "tubeR" centrata sulla spirale. Tante sfere in fila =
      // un tubo pieno. Raggio GROSSO in basso, SOTTILE in alto.
      var tubeR = 0.020 + 0.065 * (1 - t);
      // punto a caso DENTRO la sfera (riempimento uniforme del volume)
      var rr = tubeR * Math.cbrt(Math.random());
      var uu = Math.random() * Math.PI * 2;
      var vv = Math.acos(2 * Math.random() - 1);
      var sv = Math.sin(vv);
      var x = cx + rr * sv * Math.cos(uu);
      var y = cy + rr * Math.cos(vv);
      var z = cz + rr * sv * Math.sin(uu);

      // COLORE: oro caldo in prevalenza, con scintille bianco-oro
      // più accese e qualche ambra profonda. Niente bianco freddo/argento.
      var r, g, b;
      var rnd = Math.random();
      if (rnd < 0.14) {
        // scintilla bianco-oro (i punti più brillanti del tubo)
        r = 1.0; g = 0.93; b = 0.62;
      } else if (rnd < 0.30) {
        // ambra profonda
        r = 1.0; g = 0.66; b = 0.20;
      } else {
        // oro classico, con lieve variazione
        var vgold = 0.76 + Math.random() * 0.10;
        r = 1.0; g = vgold; b = 0.30 + Math.random() * 0.10;
      }

      // DIMENSIONE: scintille fini, un po' più grandi alla base e più
      // piccole in punta; fattore casuale per varietà.
      var rrSize = 1 - t; // 1 = base, 0 = cima
      var size = (0.30 + 0.55 * rrSize) * (0.7 + Math.random() * 0.7);

      // LUMINOSITÀ: in cima il cono si stringe e le scintille si
      // infittiscono -> le smorzo un po' perché base e cima si leggano uguali.
      var densityComp = 0.55 + 0.45 * rrSize;
      var bright = (0.85 + Math.random() * 0.4) * densityComp;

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
