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
        // trefolo BRILLANTE (filo guida), oro chiaro caldo (non bianco)
        centerR = radiusCone + 0.018;
        offR = 0.012;
        r = 1.0; g = 0.90; b = 0.58;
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
        if (rnd < 0.06) { r = 1.0; g = 0.92; b = 0.60; }        // poche scintille oro chiaro
        else if (rnd < 0.34) { r = 1.0; g = 0.64; b = 0.18; }   // ambra profonda
        else { var vgold = 0.74 + Math.random() * 0.10; r = 1.0; g = vgold; b = 0.26 + Math.random() * 0.10; }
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

    // ====== STELLA in cima — stile foto: nucleo brillante + raggi a croce ======
    // (una stella scintillante vista di fronte: corpo compatto + raggi lunghi di luce)
    var star = params.star != null ? params.star : 1;
    var starCY = height + baseRadius * 0.24;
    var core = baseRadius * 0.085 * (0.85 + star * 0.4);   // nucleo compatto

    // 1) NUCLEO: piccola sfera densa di scintille (asimmetrica), oro + bianco caldo
    var starN = 150;
    var ax = 0.85 + Math.random() * 0.4, ay = 0.95 + Math.random() * 0.4, az = 0.85 + Math.random() * 0.4;
    for (var k = 0; k < starN; k++) {
      var spray = Math.random() < 0.22;
      var rad = spray ? core * (1.0 + Math.random() * Math.random() * 1.6)
                      : core * Math.cbrt(Math.random());
      var su = Math.random() * Math.PI * 2;
      var sv = Math.acos(2 * Math.random() - 1);
      var ss = Math.sin(sv);
      var sx = rad * ss * Math.cos(su) * ax;
      var sy = starCY + rad * Math.cos(sv) * ay;
      var sz = rad * ss * Math.sin(su) * az;
      var croll = Math.random();
      var sg, sb;
      if (croll < 0.30) { sg = 0.95; sb = 0.78; }       // bianco caldo
      else if (croll < 0.70) { sg = 0.82; sb = 0.44; }  // oro
      else { sg = 0.68; sb = 0.28; }                      // oro profondo
      var ssize = spray ? (0.40 + Math.random() * 0.5) : (0.60 + Math.random() * 0.9);
      var sbr = spray ? (0.70 + Math.random() * 0.5) : (1.10 + Math.random() * 0.8);
      pts.push({ x: sx, y: sy, z: sz, size: ssize, r: 1.0, g: sg, b: sb, bright: sbr });
    }

    // 2) BAGLIORE centrale: poche luci grandi quasi bianche = il cuore brillante
    for (var c2 = 0; c2 < 8; c2++) {
      var ba = Math.random() * Math.PI * 2, brad = core * 0.26 * Math.random();
      pts.push({ x: Math.cos(ba) * brad, y: starCY + Math.sin(ba) * brad, z: (Math.random() - 0.5) * core * 0.12,
        size: 0.9 + Math.random() * 0.7, r: 1.0, g: 0.96, b: 0.85, bright: 1.6 + Math.random() * 0.6 });
    }

    // 3) RAGGI a croce (piano frontale z~0): verticale lungo in alto, orizzontali,
    //    piccoli glint diagonali -> legge come una stella di luce, non un grumo.
    function addStarRay(dx, dy, len, segs, baseSize, baseBri) {
      for (var s = 1; s <= segs; s++) {
        var f = s / segs;
        var rr2 = len * f;
        var jx = core * 0.05, jz = core * 0.08;
        var rx = dx * rr2 + (Math.random() - 0.5) * jx;
        var ry = starCY + dy * rr2 + (Math.random() - 0.5) * jx;
        var rz = (Math.random() - 0.5) * jz;
        pts.push({ x: rx, y: ry, z: rz,
          size: baseSize * (1 - 0.7 * f) + 0.20,
          r: 1.0, g: 0.90 - 0.08 * f, b: 0.62 - 0.26 * f,
          bright: baseBri * (1.15 - f * 0.85) });
      }
    }
    addStarRay( 0,  1, core * 6.5, 17, 1.1, 1.5);   // raggio in alto (il più lungo)
    addStarRay( 0, -1, core * 4.2, 13, 1.0, 1.35);  // verso l'albero
    addStarRay(-1,  0, core * 4.8, 14, 1.05, 1.4);  // sinistra (croce evidente)
    addStarRay( 1,  0, core * 4.8, 14, 1.05, 1.4);  // destra
    var diag = core * 2.2;
    addStarRay( 0.70,  0.70, diag, 7, 0.85, 1.15);
    addStarRay(-0.70,  0.70, diag, 7, 0.85, 1.15);
    addStarRay( 0.70, -0.70, diag, 7, 0.85, 1.15);
    addStarRay(-0.70, -0.70, diag, 7, 0.85, 1.15);

    return pts;
  }
};
