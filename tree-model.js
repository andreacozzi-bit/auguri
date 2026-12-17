/*
  ============================================================
  MODELLO 3D DELL'ALBERO  —  QUESTA È LA PARTE SOSTITUIBILE
  ============================================================
  Questo file decide SOLTANTO la FORMA: dove si trovano le luci.
  L'animazione (scene.js) non sa cos'è un albero: riceve solo
  l'elenco dei punti-bersaglio che questa funzione restituisce.

  STILE: NASTRO DI LUCE DORATA che sale a spirale (tipo le foto
  degli alberi "light trail"). Tante particelle fini e dorate
  addensate lungo una spirale continua, con un po' di polvere
  scintillante attorno. In additive + glow morbido diventano un
  nastro luminoso continuo, non palline separate.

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

    // rumore "a campana" (~[-1,1], concentrato verso lo 0):
    // tiene la maggior parte delle particelle VICINE alla spirale,
    // poche sparse più lontano -> nastro definito + polvere attorno.
    function bell() {
      return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    }

    for (var i = 0; i < count; i++) {
      var t = count === 1 ? 1 : i / (count - 1); // 0 = base, 1 = cima
      var y0 = t * height;

      // Cono: largo in basso, stretto in cima
      var radiusMax = baseRadius * (1 - t);

      // Spirale continua che avvolge il cono (il "nastro" di luce)
      var angle = t * wraps * Math.PI * 2;

      // Polvere attorno al nastro: scostamento in raggio, angolo e
      // altezza, piccolo e "a campana" così resta un filo luminoso
      // definito con un alone di scintille.
      var band = 0.06 + 0.30 * radiusMax;      // spessore del nastro (più ampio in basso)
      var rad = radiusMax + bell() * band;
      if (rad < 0) rad = -rad * 0.3;
      var a2 = angle + bell() * 0.14;
      var pitch = wraps > 0 ? (height / wraps) : height;
      var y = y0 + bell() * pitch * 0.10;

      var x = Math.cos(a2) * rad;
      var z = Math.sin(a2) * rad;

      // COLORE: oro caldo in prevalenza, con scintille bianco-oro
      // più accese e qualche ambra profonda. Niente bianco freddo/argento.
      var r, g, b;
      var rnd = Math.random();
      if (rnd < 0.14) {
        // scintilla bianco-oro (i punti più brillanti del nastro)
        r = 1.0; g = 0.93; b = 0.62;
      } else if (rnd < 0.30) {
        // ambra profonda
        r = 1.0; g = 0.66; b = 0.20;
      } else {
        // oro classico, con lieve variazione
        var v = 0.76 + Math.random() * 0.10;
        r = 1.0; g = v; b = 0.30 + Math.random() * 0.10;
      }

      // DIMENSIONE: scintille fini, un po' più grandi alla base e più
      // piccole in punta; fattore casuale per varietà.
      var rr = 1 - t; // 1 = base, 0 = cima
      var size = (0.30 + 0.55 * rr) * (0.7 + Math.random() * 0.7);

      // LUMINOSITÀ: in cima il cono si stringe e le scintille si
      // infittiscono -> le smorzo un po' perché base e cima si leggano uguali.
      var densityComp = 0.55 + 0.45 * rr;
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
