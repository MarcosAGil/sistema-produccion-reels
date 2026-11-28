// Hook A (el que no se eligió): el salón, ya en marcha: abrazas tu estantería torcida, que se tambalea; corazones; en
// «torcido» se tuerce más.
SHOTS[0].draw = function (ctx, lt, t) {
  const tT = T('torcido');
  const cam = conGolpes(camara(t, [[0, { x: 600, y: 1080, z: 1.32 }], [T('montado') , { x: 590, y: 1020, z: 1.14 }], [tT + .4, { x: 560, y: 960, z: 1.0 }]]), t, [[tT, 16, .25]]);
  applyCam(ctx, cam, .9); salon(ctx, t);
  applyCam(ctx, cam, 1);
  const tor = .05 + .09 * backOut(tramo(t, tT - .08, tT + .16, x => x));
  drawEstanteria(ctx, 720, 1640, 440, 980, { col: '#f6efe2', torcido: tor, tiembla: t < tT ? .5 : Math.max(0, 1 - (t - tT) / .3), t });
  tembleque(ctx, 720 + Math.tan(tor) * 980, 760, 300, tramo(t, tT, tT + .06) * (1 - tramo(t, tT + .2, tT + .32)), t);
  const yo = persona(ctx, YO, { x: 430, y: 1700, s: 880, lean: .05, pose: { arms: { L: [.5, -.3], R: hacia({ x: 430, y: 1700, s: 880 }, 610, 1170, 1) } }, cara: t < tT ? 'enamorado' : cara('enamorado', { mouth: 'wave' }), t });
  const [hx, hy] = cabeza(yo);
  corazones(ctx, hx, hy - 120, t, .1, 4, 46); corazones(ctx, hx + 40, hy - 140, t, T('quieres') + .1, 3, 40);
  if (t > tT) sweat(ctx, hx + 160, hy - 60, 1.2, 1 - tramo(t, tT + .7, tT + 1));
};
