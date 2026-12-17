/*
  ============================================================
  MODELLO 3D DELL'ALBERO  —  QUESTA È LA PARTE SOSTITUIBILE
  ============================================================
  Questo file decide SOLTANTO la FORMA: dove si trovano le luci.
  L'animazione (scene.js) non sa cos'è un albero: riceve solo
  l'elenco dei punti-bersaglio che questa funzione restituisce.

  STILE: SPIRALE GONFIA di luce dorata attorno a un cono. Per non
  sembrare un "filo di ferro" sottile, la spirale è fatta di 3 strati:
    1) FILO DOPPIO al centro: due trefoli morbidi affiancati, uno
       CHIARO (bianco caldo) e uno DORATO -> danno corpo e brillantezza.
    2) CORPO del TUBO: polvere dorata che riempie un tubo largo attorno
       al filo (grosso in basso, sottile in alto) -> volume.
    3) ALONE soffice: scintille grandi, deboli e sparse larghe -> gonfia
       e sfuma i bordi, così non è una riga secca.
  In additive + glow morbido diventa una corda di luce piena che sale.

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
      var cosA = Math.cos(angle), sinA = Math.sin(angle);

      var rrSize = 1 - t; // 1 = base, 0 = cima
      var densityComp = 0.55 + 0.45 * rrSize;

      // strato in base all'indice (interlacciati così salgono insieme):
      //  pop 0 -> trefolo CHIARO, pop 1 -> trefolo DORATO (filo doppio)
      //  pop 2..7 -> corpo del tubo,  pop 8..9 -> alone soffice
      var pop = i % 10;

      var centerR = radiusCone;
      var offR, r, g, b, size, bright;

      if (pop === 0) {
        // trefolo CHIARO (leggermente verso l'esterno)
        centerR = radiusCone + 0.018;
        offR = 0.012;
        r = 1.0; g = 0.97; b = 0.86;
        size = (0.5 + 0.5 * rrSize) * (0.9 + Math.random() * 0.3);
        bright = (1.15 + Math.random() * 0.3) * (0.7 + 0.3 * rrSize);
      } else if (pop === 1) {
        // trefolo DORATO (leggermente verso l'interno)
        centerR = radiusCone - 0.018;
        offR = 0.012;
        r = 1.0; g = 0.80; b = 0.40;
        size = (0.5 + 0.5 * rrSize) * (0.9 + Math.random() * 0.3);
        bright = (1.1 + Math.random() * 0.3) * (0.7 + 0.3 * rrSize);
      } else if (pop < 8) {
        // CORPO del TUBO: oro, tubo largo (gonfio), rastremato
        offR = 0.024 + 0.075 * rrSize;
        var rnd = Math.random();
        if (rnd < 0.14) { r = 1.0; g = 0.93; b = 0.62; }        // scintilla bianco-oro
        else if (rnd < 0.30) { r = 1.0; g = 0.66; b = 0.20; }   // ambra profonda
        else { var vgold = 0.76 + Math.random() * 0.10; r = 1.0; g = vgold; b = 0.30 + Math.random() * 0.10; }
        size = (0.26 + 0.45 * rrSize) * (0.7 + Math.random() * 0.7);
        bright = (0.75 + Math.random() * 0.4) * densityComp;
      } else {
        // ALONE soffice: scintille grandi, deboli, sparse (sfuma i bordi)
        offR = 0.040 + 0.10 * rrSize;
        r = 1.0; g = 0.82; b = 0.44;
        size = (0.7 + 0.7 * rrSize) * (0.8 + Math.random() * 0.6);
        bright = (0.20 + Math.random() * 0.16) * densityComp;
      }

      var cx = cosA * centerR;
      var cz = sinA * centerR;

      // punto a caso DENTRO una sfera di raggio offR (riempimento volume)
      var rr = offR * Math.cbrt(Math.random());
      var uu = Math.random() * Math.PI * 2;
      var vv = Math.acos(2 * Math.random() - 1);
      var sv = Math.sin(vv);
      var x = cx + rr * sv * Math.cos(uu);
      var y = y0 + rr * Math.cos(vv);
      var z = cz + rr * sv * Math.sin(uu);

      pts.push({ x: x, y: y, z: z, size: size, r: r, g: g, b: b, bright: bright });
    }

    // STELLA in cima: NON una pallina, ma una SFERA di scintille
    // (stesso stile dell'albero ma concentrato) con luci asimmetriche
    // che si spandono nell'aria. Grande e molto luminosa.
    var star = params.star != null ? params.star : 1;
    var starN = 240;
    var starCY = height + baseRadius * 0.24;
    var core = baseRadius * 0.115 * (0.85 + star * 0.4); // raggio del nucleo (più concentrato)
    // schiacciamenti casuali per renderla ASIMMETRICA (non una palla perfetta)
    var ax = 0.8 + Math.random() * 0.5, ay = 1.0 + Math.random() * 0.45, az = 0.8 + Math.random() * 0.5;
    for (var k = 0; k < starN; k++) {
      // pochi "spruzzi" vicini (concentrata, non espansa), il resto nel nucleo
      var spray = Math.random() < 0.28;
      var rad = spray ? core * (1.0 + Math.random() * Math.random() * 2.0)
                      : core * Math.cbrt(Math.random());
      var su = Math.random() * Math.PI * 2;
      var sv = Math.acos(2 * Math.random() - 1);
      var ss = Math.sin(sv);
      var sx = 0 + rad * ss * Math.cos(su) * ax;
      var sy = starCY + rad * Math.cos(sv) * ay;
      var sz = 0 + rad * ss * Math.sin(su) * az;
      // colore: bianco caldo + ALCUNE luci DORATE dentro (anche oro profondo)
      var croll = Math.random();
      var sr = 1.0, sg, sb;
      if (croll < 0.45) { sg = 0.95; sb = 0.80; }       // bianco caldo
      else if (croll < 0.74) { sg = 0.80; sb = 0.42; }  // oro
      else { sg = 0.66; sb = 0.26; }                    // oro profondo (dentro)
      var ssize = spray ? (0.45 + Math.random() * 0.7) : (0.6 + Math.random() * 0.9);
      var sbr = spray ? (0.8 + Math.random() * 0.6) : (1.1 + Math.random() * 0.8);
      pts.push({ x: sx, y: sy, z: sz, size: ssize, r: sr, g: sg, b: sb, bright: sbr });
    }

    return pts;
  }
};
