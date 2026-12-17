/*
  ============================================================
  MODELLO 3D DELL'ALBERO  —  QUESTA È LA PARTE SOSTITUIBILE
  ============================================================
  Questo file decide SOLTANTO la FORMA: dove si trovano le luci.
  L'animazione (scene.js) non sa cos'è un albero: riceve solo
  l'elenco dei punti-bersaglio che questa funzione restituisce.

  >>> Per cambiare modello in futuro (es. un vero file .glb) <<<
  Riscrivi solo buildTargets() facendo in modo che campioni i
  punti dalla superficie del tuo modello 3D e restituisca lo
  stesso tipo di elenco. Il resto del progetto NON si tocca.

  CONTRATTO (cosa deve restituire buildTargets):
  un array di oggetti, uno per ogni luce:
    {
      x, y, z,   // posizione finale della luce (unità scena)
      size,      // grandezza relativa dell'alone (1 = normale)
      r, g, b,   // colore, valori 0..1
      bright     // intensità (1 = normale, >1 = più accesa)
    }
  Consiglio: ordina i punti dal basso verso l'alto (y crescente),
  così le luci si accendono salendo come vuole l'animazione.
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
      var y = t * height;

      // Cono: largo in basso, stretto in cima
      var radiusMax = baseRadius * (1 - t);

      // VOLUME invece di un filo: ogni luce ha un angolo CASUALE attorno
      // all'asse, non una spirale continua. E un raggio variabile dentro
      // uno "guscio" conico (dal ~55% al 100% del raggio) così l'albero
      // ha spessore e sembra addobbato, non un filo spinato a spirale.
      var angle = Math.random() * Math.PI * 2;
      var frac = 0.55 + 0.45 * Math.sqrt(Math.random()); // spinto verso l'esterno
      var radius = radiusMax * frac;

      // Un po' di disordine verticale, così non sembra un disegno perfetto
      var jitterY = (Math.random() - 0.5) * (height / count) * 2.2;
      var x = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.03;
      var z = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.03;

      // Colore: in prevalenza bianco caldo, con qualche luce oro o argento.
      var colored = params.colored != null ? params.colored : 0.3;
      var r, g, b;
      if (Math.random() < colored) {
        if (Math.random() < 0.6) {
          // ORO
          r = 1.0; g = 0.78; b = 0.30;
        } else {
          // ARGENTO (bianco freddo)
          r = 0.80; g = 0.88; b = 1.0;
        }
      } else {
        // BIANCO CALDO con leggera variazione
        var warm = 0.82 + Math.random() * 0.18;
        r = 1.0;
        g = Math.min(0.93 * warm + 0.07, 1.0);
        b = 0.78 * warm;
      }

      // Luce UNIFORME lungo tutto l'albero.
      // In cima il cono si stringe e le luci si infittiscono: sommandosi
      // "sparano" troppo. Qui le smorzo in base a quanto sono vicine all'asse,
      // così base e cima si leggono con la stessa luminosità.
      var rr = 1 - t; // 1 = base, 0 = cima
      var densityComp = 0.5 + 0.5 * rr; // ~1 alla base, ~0.5 in cima
      // VOLUME alle luci: grandi alla base, piccole in punta.
      // La parte legata a (rr) crea il gradiente; il fattore casuale
      // mantiene qualche luce più grande e qualcuna più piccola.
      var size = (0.45 + 0.95 * rr) * (0.8 + Math.random() * 0.5);
      var bright = (0.7 + Math.random() * 0.3) * densityComp;

      pts.push({ x: x, y: y + jitterY, z: z, size: size, r: r, g: g, b: b, bright: bright });
    }

    // STELLA in cima: regolabile dal cursore "Stella (cima)".
    // star = 0 -> come le altre luci; valori più alti = più grande e accesa.
    var star = params.star != null ? params.star : 1;
    pts.push({
      x: 0,
      y: height + baseRadius * 0.12,
      z: 0,
      size: 1.3 + star * 0.8,
      r: 1.0, g: 0.98, b: 0.9,
      bright: 0.5 + star * 0.7
    });

    return pts;
  }
};
