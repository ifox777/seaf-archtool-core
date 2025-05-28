var Xf = Object.defineProperty;
var qf = (i, t, e) => t in i ? Xf(i, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : i[t] = e;
var Le = (i, t, e) => qf(i, typeof t != "symbol" ? t + "" : t, e);
import { c as ts, g as ps, l as Qf } from "./lodash-DER-23nM.mjs";
import * as Xe from "react";
import ze, { forwardRef as Jf, createElement as Va } from "react";
import { c as sl, R as Zf } from "./react-reconciler-Cr6IYjF4.mjs";
var al = { exports: {} }, Er = {}, _r = {}, ue = {};
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i._registerNode = i.Konva = i.glob = void 0;
  const t = Math.PI / 180;
  function e() {
    return typeof window < "u" && ({}.toString.call(window) === "[object Window]" || {}.toString.call(window) === "[object global]");
  }
  i.glob = typeof ts < "u" ? ts : typeof window < "u" ? window : typeof WorkerGlobalScope < "u" ? self : {}, i.Konva = {
    _global: i.glob,
    version: "9.3.18",
    isBrowser: e(),
    isUnminified: /param/.test((function(s) {
    }).toString()),
    dblClickWindow: 400,
    getAngle(s) {
      return i.Konva.angleDeg ? s * t : s;
    },
    enableTrace: !1,
    pointerEventsEnabled: !0,
    autoDrawEnabled: !0,
    hitOnDragEnabled: !1,
    capturePointerEventsEnabled: !1,
    _mouseListenClick: !1,
    _touchListenClick: !1,
    _pointerListenClick: !1,
    _mouseInDblClickWindow: !1,
    _touchInDblClickWindow: !1,
    _pointerInDblClickWindow: !1,
    _mouseDblClickPointerId: null,
    _touchDblClickPointerId: null,
    _pointerDblClickPointerId: null,
    _fixTextRendering: !1,
    pixelRatio: typeof window < "u" && window.devicePixelRatio || 1,
    dragDistance: 3,
    angleDeg: !0,
    showWarnings: !0,
    dragButtons: [0, 1],
    isDragging() {
      return i.Konva.DD.isDragging;
    },
    isTransforming() {
      var s;
      return (s = i.Konva.Transformer) === null || s === void 0 ? void 0 : s.isTransforming();
    },
    isDragReady() {
      return !!i.Konva.DD.node;
    },
    releaseCanvasOnDestroy: !0,
    document: i.glob.document,
    _injectGlobal(s) {
      i.glob.Konva = s;
    }
  };
  const n = (s) => {
    i.Konva[s.prototype.getClassName()] = s;
  };
  i._registerNode = n, i.Konva._injectGlobal(i.Konva);
})(ue);
var Ae = {};
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.Util = i.Transform = void 0;
  const t = ue;
  class e {
    constructor(E = [1, 0, 0, 1, 0, 0]) {
      this.dirty = !1, this.m = E && E.slice() || [1, 0, 0, 1, 0, 0];
    }
    reset() {
      this.m[0] = 1, this.m[1] = 0, this.m[2] = 0, this.m[3] = 1, this.m[4] = 0, this.m[5] = 0;
    }
    copy() {
      return new e(this.m);
    }
    copyInto(E) {
      E.m[0] = this.m[0], E.m[1] = this.m[1], E.m[2] = this.m[2], E.m[3] = this.m[3], E.m[4] = this.m[4], E.m[5] = this.m[5];
    }
    point(E) {
      const T = this.m;
      return {
        x: T[0] * E.x + T[2] * E.y + T[4],
        y: T[1] * E.x + T[3] * E.y + T[5]
      };
    }
    translate(E, T) {
      return this.m[4] += this.m[0] * E + this.m[2] * T, this.m[5] += this.m[1] * E + this.m[3] * T, this;
    }
    scale(E, T) {
      return this.m[0] *= E, this.m[1] *= E, this.m[2] *= T, this.m[3] *= T, this;
    }
    rotate(E) {
      const T = Math.cos(E), O = Math.sin(E), B = this.m[0] * T + this.m[2] * O, A = this.m[1] * T + this.m[3] * O, G = this.m[0] * -O + this.m[2] * T, $ = this.m[1] * -O + this.m[3] * T;
      return this.m[0] = B, this.m[1] = A, this.m[2] = G, this.m[3] = $, this;
    }
    getTranslation() {
      return {
        x: this.m[4],
        y: this.m[5]
      };
    }
    skew(E, T) {
      const O = this.m[0] + this.m[2] * T, B = this.m[1] + this.m[3] * T, A = this.m[2] + this.m[0] * E, G = this.m[3] + this.m[1] * E;
      return this.m[0] = O, this.m[1] = B, this.m[2] = A, this.m[3] = G, this;
    }
    multiply(E) {
      const T = this.m[0] * E.m[0] + this.m[2] * E.m[1], O = this.m[1] * E.m[0] + this.m[3] * E.m[1], B = this.m[0] * E.m[2] + this.m[2] * E.m[3], A = this.m[1] * E.m[2] + this.m[3] * E.m[3], G = this.m[0] * E.m[4] + this.m[2] * E.m[5] + this.m[4], $ = this.m[1] * E.m[4] + this.m[3] * E.m[5] + this.m[5];
      return this.m[0] = T, this.m[1] = O, this.m[2] = B, this.m[3] = A, this.m[4] = G, this.m[5] = $, this;
    }
    invert() {
      const E = 1 / (this.m[0] * this.m[3] - this.m[1] * this.m[2]), T = this.m[3] * E, O = -this.m[1] * E, B = -this.m[2] * E, A = this.m[0] * E, G = E * (this.m[2] * this.m[5] - this.m[3] * this.m[4]), $ = E * (this.m[1] * this.m[4] - this.m[0] * this.m[5]);
      return this.m[0] = T, this.m[1] = O, this.m[2] = B, this.m[3] = A, this.m[4] = G, this.m[5] = $, this;
    }
    getMatrix() {
      return this.m;
    }
    decompose() {
      const E = this.m[0], T = this.m[1], O = this.m[2], B = this.m[3], A = this.m[4], G = this.m[5], $ = E * B - T * O, L = {
        x: A,
        y: G,
        rotation: 0,
        scaleX: 0,
        scaleY: 0,
        skewX: 0,
        skewY: 0
      };
      if (E != 0 || T != 0) {
        const I = Math.sqrt(E * E + T * T);
        L.rotation = T > 0 ? Math.acos(E / I) : -Math.acos(E / I), L.scaleX = I, L.scaleY = $ / I, L.skewX = (E * O + T * B) / $, L.skewY = 0;
      } else if (O != 0 || B != 0) {
        const I = Math.sqrt(O * O + B * B);
        L.rotation = Math.PI / 2 - (B > 0 ? Math.acos(-O / I) : -Math.acos(O / I)), L.scaleX = $ / I, L.scaleY = I, L.skewX = 0, L.skewY = (E * O + T * B) / $;
      }
      return L.rotation = i.Util._getRotation(L.rotation), L;
    }
  }
  i.Transform = e;
  const n = "[object Array]", s = "[object Number]", a = "[object String]", h = "[object Boolean]", c = Math.PI / 180, u = 180 / Math.PI, f = "#", p = "", v = "0", _ = "Konva warning: ", m = "Konva error: ", y = "rgb(", C = {
    aliceblue: [240, 248, 255],
    antiquewhite: [250, 235, 215],
    aqua: [0, 255, 255],
    aquamarine: [127, 255, 212],
    azure: [240, 255, 255],
    beige: [245, 245, 220],
    bisque: [255, 228, 196],
    black: [0, 0, 0],
    blanchedalmond: [255, 235, 205],
    blue: [0, 0, 255],
    blueviolet: [138, 43, 226],
    brown: [165, 42, 42],
    burlywood: [222, 184, 135],
    cadetblue: [95, 158, 160],
    chartreuse: [127, 255, 0],
    chocolate: [210, 105, 30],
    coral: [255, 127, 80],
    cornflowerblue: [100, 149, 237],
    cornsilk: [255, 248, 220],
    crimson: [220, 20, 60],
    cyan: [0, 255, 255],
    darkblue: [0, 0, 139],
    darkcyan: [0, 139, 139],
    darkgoldenrod: [184, 132, 11],
    darkgray: [169, 169, 169],
    darkgreen: [0, 100, 0],
    darkgrey: [169, 169, 169],
    darkkhaki: [189, 183, 107],
    darkmagenta: [139, 0, 139],
    darkolivegreen: [85, 107, 47],
    darkorange: [255, 140, 0],
    darkorchid: [153, 50, 204],
    darkred: [139, 0, 0],
    darksalmon: [233, 150, 122],
    darkseagreen: [143, 188, 143],
    darkslateblue: [72, 61, 139],
    darkslategray: [47, 79, 79],
    darkslategrey: [47, 79, 79],
    darkturquoise: [0, 206, 209],
    darkviolet: [148, 0, 211],
    deeppink: [255, 20, 147],
    deepskyblue: [0, 191, 255],
    dimgray: [105, 105, 105],
    dimgrey: [105, 105, 105],
    dodgerblue: [30, 144, 255],
    firebrick: [178, 34, 34],
    floralwhite: [255, 255, 240],
    forestgreen: [34, 139, 34],
    fuchsia: [255, 0, 255],
    gainsboro: [220, 220, 220],
    ghostwhite: [248, 248, 255],
    gold: [255, 215, 0],
    goldenrod: [218, 165, 32],
    gray: [128, 128, 128],
    green: [0, 128, 0],
    greenyellow: [173, 255, 47],
    grey: [128, 128, 128],
    honeydew: [240, 255, 240],
    hotpink: [255, 105, 180],
    indianred: [205, 92, 92],
    indigo: [75, 0, 130],
    ivory: [255, 255, 240],
    khaki: [240, 230, 140],
    lavender: [230, 230, 250],
    lavenderblush: [255, 240, 245],
    lawngreen: [124, 252, 0],
    lemonchiffon: [255, 250, 205],
    lightblue: [173, 216, 230],
    lightcoral: [240, 128, 128],
    lightcyan: [224, 255, 255],
    lightgoldenrodyellow: [250, 250, 210],
    lightgray: [211, 211, 211],
    lightgreen: [144, 238, 144],
    lightgrey: [211, 211, 211],
    lightpink: [255, 182, 193],
    lightsalmon: [255, 160, 122],
    lightseagreen: [32, 178, 170],
    lightskyblue: [135, 206, 250],
    lightslategray: [119, 136, 153],
    lightslategrey: [119, 136, 153],
    lightsteelblue: [176, 196, 222],
    lightyellow: [255, 255, 224],
    lime: [0, 255, 0],
    limegreen: [50, 205, 50],
    linen: [250, 240, 230],
    magenta: [255, 0, 255],
    maroon: [128, 0, 0],
    mediumaquamarine: [102, 205, 170],
    mediumblue: [0, 0, 205],
    mediumorchid: [186, 85, 211],
    mediumpurple: [147, 112, 219],
    mediumseagreen: [60, 179, 113],
    mediumslateblue: [123, 104, 238],
    mediumspringgreen: [0, 250, 154],
    mediumturquoise: [72, 209, 204],
    mediumvioletred: [199, 21, 133],
    midnightblue: [25, 25, 112],
    mintcream: [245, 255, 250],
    mistyrose: [255, 228, 225],
    moccasin: [255, 228, 181],
    navajowhite: [255, 222, 173],
    navy: [0, 0, 128],
    oldlace: [253, 245, 230],
    olive: [128, 128, 0],
    olivedrab: [107, 142, 35],
    orange: [255, 165, 0],
    orangered: [255, 69, 0],
    orchid: [218, 112, 214],
    palegoldenrod: [238, 232, 170],
    palegreen: [152, 251, 152],
    paleturquoise: [175, 238, 238],
    palevioletred: [219, 112, 147],
    papayawhip: [255, 239, 213],
    peachpuff: [255, 218, 185],
    peru: [205, 133, 63],
    pink: [255, 192, 203],
    plum: [221, 160, 203],
    powderblue: [176, 224, 230],
    purple: [128, 0, 128],
    rebeccapurple: [102, 51, 153],
    red: [255, 0, 0],
    rosybrown: [188, 143, 143],
    royalblue: [65, 105, 225],
    saddlebrown: [139, 69, 19],
    salmon: [250, 128, 114],
    sandybrown: [244, 164, 96],
    seagreen: [46, 139, 87],
    seashell: [255, 245, 238],
    sienna: [160, 82, 45],
    silver: [192, 192, 192],
    skyblue: [135, 206, 235],
    slateblue: [106, 90, 205],
    slategray: [119, 128, 144],
    slategrey: [119, 128, 144],
    snow: [255, 255, 250],
    springgreen: [0, 255, 127],
    steelblue: [70, 130, 180],
    tan: [210, 180, 140],
    teal: [0, 128, 128],
    thistle: [216, 191, 216],
    transparent: [255, 255, 255, 0],
    tomato: [255, 99, 71],
    turquoise: [64, 224, 208],
    violet: [238, 130, 238],
    wheat: [245, 222, 179],
    white: [255, 255, 255],
    whitesmoke: [245, 245, 245],
    yellow: [255, 255, 0],
    yellowgreen: [154, 205, 5]
  }, S = /rgb\((\d{1,3}),(\d{1,3}),(\d{1,3})\)/;
  let P = [];
  const F = typeof requestAnimationFrame < "u" && requestAnimationFrame || function(b) {
    setTimeout(b, 60);
  };
  i.Util = {
    _isElement(b) {
      return !!(b && b.nodeType == 1);
    },
    _isFunction(b) {
      return !!(b && b.constructor && b.call && b.apply);
    },
    _isPlainObject(b) {
      return !!b && b.constructor === Object;
    },
    _isArray(b) {
      return Object.prototype.toString.call(b) === n;
    },
    _isNumber(b) {
      return Object.prototype.toString.call(b) === s && !isNaN(b) && isFinite(b);
    },
    _isString(b) {
      return Object.prototype.toString.call(b) === a;
    },
    _isBoolean(b) {
      return Object.prototype.toString.call(b) === h;
    },
    isObject(b) {
      return b instanceof Object;
    },
    isValidSelector(b) {
      if (typeof b != "string")
        return !1;
      const E = b[0];
      return E === "#" || E === "." || E === E.toUpperCase();
    },
    _sign(b) {
      return b === 0 || b > 0 ? 1 : -1;
    },
    requestAnimFrame(b) {
      P.push(b), P.length === 1 && F(function() {
        const E = P;
        P = [], E.forEach(function(T) {
          T();
        });
      });
    },
    createCanvasElement() {
      const b = document.createElement("canvas");
      try {
        b.style = b.style || {};
      } catch {
      }
      return b;
    },
    createImageElement() {
      return document.createElement("img");
    },
    _isInDocument(b) {
      for (; b = b.parentNode; )
        if (b == document)
          return !0;
      return !1;
    },
    _urlToImage(b, E) {
      const T = i.Util.createImageElement();
      T.onload = function() {
        E(T);
      }, T.src = b;
    },
    _rgbToHex(b, E, T) {
      return ((1 << 24) + (b << 16) + (E << 8) + T).toString(16).slice(1);
    },
    _hexToRgb(b) {
      b = b.replace(f, p);
      const E = parseInt(b, 16);
      return {
        r: E >> 16 & 255,
        g: E >> 8 & 255,
        b: E & 255
      };
    },
    getRandomColor() {
      let b = (Math.random() * 16777215 << 0).toString(16);
      for (; b.length < 6; )
        b = v + b;
      return f + b;
    },
    getRGB(b) {
      let E;
      return b in C ? (E = C[b], {
        r: E[0],
        g: E[1],
        b: E[2]
      }) : b[0] === f ? this._hexToRgb(b.substring(1)) : b.substr(0, 4) === y ? (E = S.exec(b.replace(/ /g, "")), {
        r: parseInt(E[1], 10),
        g: parseInt(E[2], 10),
        b: parseInt(E[3], 10)
      }) : {
        r: 0,
        g: 0,
        b: 0
      };
    },
    colorToRGBA(b) {
      return b = b || "black", i.Util._namedColorToRBA(b) || i.Util._hex3ColorToRGBA(b) || i.Util._hex4ColorToRGBA(b) || i.Util._hex6ColorToRGBA(b) || i.Util._hex8ColorToRGBA(b) || i.Util._rgbColorToRGBA(b) || i.Util._rgbaColorToRGBA(b) || i.Util._hslColorToRGBA(b);
    },
    _namedColorToRBA(b) {
      const E = C[b.toLowerCase()];
      return E ? {
        r: E[0],
        g: E[1],
        b: E[2],
        a: 1
      } : null;
    },
    _rgbColorToRGBA(b) {
      if (b.indexOf("rgb(") === 0) {
        b = b.match(/rgb\(([^)]+)\)/)[1];
        const E = b.split(/ *, */).map(Number);
        return {
          r: E[0],
          g: E[1],
          b: E[2],
          a: 1
        };
      }
    },
    _rgbaColorToRGBA(b) {
      if (b.indexOf("rgba(") === 0) {
        b = b.match(/rgba\(([^)]+)\)/)[1];
        const E = b.split(/ *, */).map((T, O) => T.slice(-1) === "%" ? O === 3 ? parseInt(T) / 100 : parseInt(T) / 100 * 255 : Number(T));
        return {
          r: E[0],
          g: E[1],
          b: E[2],
          a: E[3]
        };
      }
    },
    _hex8ColorToRGBA(b) {
      if (b[0] === "#" && b.length === 9)
        return {
          r: parseInt(b.slice(1, 3), 16),
          g: parseInt(b.slice(3, 5), 16),
          b: parseInt(b.slice(5, 7), 16),
          a: parseInt(b.slice(7, 9), 16) / 255
        };
    },
    _hex6ColorToRGBA(b) {
      if (b[0] === "#" && b.length === 7)
        return {
          r: parseInt(b.slice(1, 3), 16),
          g: parseInt(b.slice(3, 5), 16),
          b: parseInt(b.slice(5, 7), 16),
          a: 1
        };
    },
    _hex4ColorToRGBA(b) {
      if (b[0] === "#" && b.length === 5)
        return {
          r: parseInt(b[1] + b[1], 16),
          g: parseInt(b[2] + b[2], 16),
          b: parseInt(b[3] + b[3], 16),
          a: parseInt(b[4] + b[4], 16) / 255
        };
    },
    _hex3ColorToRGBA(b) {
      if (b[0] === "#" && b.length === 4)
        return {
          r: parseInt(b[1] + b[1], 16),
          g: parseInt(b[2] + b[2], 16),
          b: parseInt(b[3] + b[3], 16),
          a: 1
        };
    },
    _hslColorToRGBA(b) {
      if (/hsl\((\d+),\s*([\d.]+)%,\s*([\d.]+)%\)/g.test(b)) {
        const [E, ...T] = /hsl\((\d+),\s*([\d.]+)%,\s*([\d.]+)%\)/g.exec(b), O = Number(T[0]) / 360, B = Number(T[1]) / 100, A = Number(T[2]) / 100;
        let G, $, L;
        if (B === 0)
          return L = A * 255, {
            r: Math.round(L),
            g: Math.round(L),
            b: Math.round(L),
            a: 1
          };
        A < 0.5 ? G = A * (1 + B) : G = A + B - A * B;
        const I = 2 * A - G, Y = [0, 0, 0];
        for (let ee = 0; ee < 3; ee++)
          $ = O + 1 / 3 * -(ee - 1), $ < 0 && $++, $ > 1 && $--, 6 * $ < 1 ? L = I + (G - I) * 6 * $ : 2 * $ < 1 ? L = G : 3 * $ < 2 ? L = I + (G - I) * (2 / 3 - $) * 6 : L = I, Y[ee] = L * 255;
        return {
          r: Math.round(Y[0]),
          g: Math.round(Y[1]),
          b: Math.round(Y[2]),
          a: 1
        };
      }
    },
    haveIntersection(b, E) {
      return !(E.x > b.x + b.width || E.x + E.width < b.x || E.y > b.y + b.height || E.y + E.height < b.y);
    },
    cloneObject(b) {
      const E = {};
      for (const T in b)
        this._isPlainObject(b[T]) ? E[T] = this.cloneObject(b[T]) : this._isArray(b[T]) ? E[T] = this.cloneArray(b[T]) : E[T] = b[T];
      return E;
    },
    cloneArray(b) {
      return b.slice(0);
    },
    degToRad(b) {
      return b * c;
    },
    radToDeg(b) {
      return b * u;
    },
    _degToRad(b) {
      return i.Util.warn("Util._degToRad is removed. Please use public Util.degToRad instead."), i.Util.degToRad(b);
    },
    _radToDeg(b) {
      return i.Util.warn("Util._radToDeg is removed. Please use public Util.radToDeg instead."), i.Util.radToDeg(b);
    },
    _getRotation(b) {
      return t.Konva.angleDeg ? i.Util.radToDeg(b) : b;
    },
    _capitalize(b) {
      return b.charAt(0).toUpperCase() + b.slice(1);
    },
    throw(b) {
      throw new Error(m + b);
    },
    error(b) {
      console.error(m + b);
    },
    warn(b) {
      t.Konva.showWarnings && console.warn(_ + b);
    },
    each(b, E) {
      for (const T in b)
        E(T, b[T]);
    },
    _inRange(b, E, T) {
      return E <= b && b < T;
    },
    _getProjectionToSegment(b, E, T, O, B, A) {
      let G, $, L;
      const I = (b - T) * (b - T) + (E - O) * (E - O);
      if (I == 0)
        G = b, $ = E, L = (B - T) * (B - T) + (A - O) * (A - O);
      else {
        const Y = ((B - b) * (T - b) + (A - E) * (O - E)) / I;
        Y < 0 ? (G = b, $ = E, L = (b - B) * (b - B) + (E - A) * (E - A)) : Y > 1 ? (G = T, $ = O, L = (T - B) * (T - B) + (O - A) * (O - A)) : (G = b + Y * (T - b), $ = E + Y * (O - E), L = (G - B) * (G - B) + ($ - A) * ($ - A));
      }
      return [G, $, L];
    },
    _getProjectionToLine(b, E, T) {
      const O = i.Util.cloneObject(b);
      let B = Number.MAX_VALUE;
      return E.forEach(function(A, G) {
        if (!T && G === E.length - 1)
          return;
        const $ = E[(G + 1) % E.length], L = i.Util._getProjectionToSegment(A.x, A.y, $.x, $.y, b.x, b.y), I = L[0], Y = L[1], ee = L[2];
        ee < B && (O.x = I, O.y = Y, B = ee);
      }), O;
    },
    _prepareArrayForTween(b, E, T) {
      const O = [], B = [];
      if (b.length > E.length) {
        const G = E;
        E = b, b = G;
      }
      for (let G = 0; G < b.length; G += 2)
        O.push({
          x: b[G],
          y: b[G + 1]
        });
      for (let G = 0; G < E.length; G += 2)
        B.push({
          x: E[G],
          y: E[G + 1]
        });
      const A = [];
      return B.forEach(function(G) {
        const $ = i.Util._getProjectionToLine(G, O, T);
        A.push($.x), A.push($.y);
      }), A;
    },
    _prepareToStringify(b) {
      let E;
      b.visitedByCircularReferenceRemoval = !0;
      for (const T in b)
        if (b.hasOwnProperty(T) && b[T] && typeof b[T] == "object") {
          if (E = Object.getOwnPropertyDescriptor(b, T), b[T].visitedByCircularReferenceRemoval || i.Util._isElement(b[T]))
            if (E.configurable)
              delete b[T];
            else
              return null;
          else if (i.Util._prepareToStringify(b[T]) === null)
            if (E.configurable)
              delete b[T];
            else
              return null;
        }
      return delete b.visitedByCircularReferenceRemoval, b;
    },
    _assign(b, E) {
      for (const T in E)
        b[T] = E[T];
      return b;
    },
    _getFirstPointerId(b) {
      return b.touches ? b.changedTouches[0].identifier : b.pointerId || 999;
    },
    releaseCanvas(...b) {
      t.Konva.releaseCanvasOnDestroy && b.forEach((E) => {
        E.width = 0, E.height = 0;
      });
    },
    drawRoundedRectPath(b, E, T, O) {
      let B = 0, A = 0, G = 0, $ = 0;
      typeof O == "number" ? B = A = G = $ = Math.min(O, E / 2, T / 2) : (B = Math.min(O[0] || 0, E / 2, T / 2), A = Math.min(O[1] || 0, E / 2, T / 2), $ = Math.min(O[2] || 0, E / 2, T / 2), G = Math.min(O[3] || 0, E / 2, T / 2)), b.moveTo(B, 0), b.lineTo(E - A, 0), b.arc(E - A, A, A, Math.PI * 3 / 2, 0, !1), b.lineTo(E, T - $), b.arc(E - $, T - $, $, 0, Math.PI / 2, !1), b.lineTo(G, T), b.arc(G, T - G, G, Math.PI / 2, Math.PI, !1), b.lineTo(0, B), b.arc(B, B, B, Math.PI, Math.PI * 3 / 2, !1);
    }
  };
})(Ae);
var Pe = {}, fe = {}, oe = {};
Object.defineProperty(oe, "__esModule", { value: !0 });
oe.RGBComponent = ed;
oe.alphaComponent = td;
oe.getNumberValidator = id;
oe.getNumberOrArrayOfNumbersValidator = rd;
oe.getNumberOrAutoValidator = nd;
oe.getStringValidator = sd;
oe.getStringOrGradientValidator = ad;
oe.getFunctionValidator = od;
oe.getNumberArrayValidator = ld;
oe.getBooleanValidator = hd;
oe.getComponentValidator = cd;
const vt = ue, Oe = Ae;
function bt(i) {
  return Oe.Util._isString(i) ? '"' + i + '"' : Object.prototype.toString.call(i) === "[object Number]" || Oe.Util._isBoolean(i) ? i : Object.prototype.toString.call(i);
}
function ed(i) {
  return i > 255 ? 255 : i < 0 ? 0 : Math.round(i);
}
function td(i) {
  return i > 1 ? 1 : i < 1e-4 ? 1e-4 : i;
}
function id() {
  if (vt.Konva.isUnminified)
    return function(i, t) {
      return Oe.Util._isNumber(i) || Oe.Util.warn(bt(i) + ' is a not valid value for "' + t + '" attribute. The value should be a number.'), i;
    };
}
function rd(i) {
  if (vt.Konva.isUnminified)
    return function(t, e) {
      let n = Oe.Util._isNumber(t), s = Oe.Util._isArray(t) && t.length == i;
      return !n && !s && Oe.Util.warn(bt(t) + ' is a not valid value for "' + e + '" attribute. The value should be a number or Array<number>(' + i + ")"), t;
    };
}
function nd() {
  if (vt.Konva.isUnminified)
    return function(i, t) {
      var e = Oe.Util._isNumber(i), n = i === "auto";
      return e || n || Oe.Util.warn(bt(i) + ' is a not valid value for "' + t + '" attribute. The value should be a number or "auto".'), i;
    };
}
function sd() {
  if (vt.Konva.isUnminified)
    return function(i, t) {
      return Oe.Util._isString(i) || Oe.Util.warn(bt(i) + ' is a not valid value for "' + t + '" attribute. The value should be a string.'), i;
    };
}
function ad() {
  if (vt.Konva.isUnminified)
    return function(i, t) {
      const e = Oe.Util._isString(i), n = Object.prototype.toString.call(i) === "[object CanvasGradient]" || i && i.addColorStop;
      return e || n || Oe.Util.warn(bt(i) + ' is a not valid value for "' + t + '" attribute. The value should be a string or a native gradient.'), i;
    };
}
function od() {
  if (vt.Konva.isUnminified)
    return function(i, t) {
      return Oe.Util._isFunction(i) || Oe.Util.warn(bt(i) + ' is a not valid value for "' + t + '" attribute. The value should be a function.'), i;
    };
}
function ld() {
  if (vt.Konva.isUnminified)
    return function(i, t) {
      const e = Int8Array ? Object.getPrototypeOf(Int8Array) : null;
      return e && i instanceof e || (Oe.Util._isArray(i) ? i.forEach(function(n) {
        Oe.Util._isNumber(n) || Oe.Util.warn('"' + t + '" attribute has non numeric element ' + n + ". Make sure that all elements are numbers.");
      }) : Oe.Util.warn(bt(i) + ' is a not valid value for "' + t + '" attribute. The value should be a array of numbers.')), i;
    };
}
function hd() {
  if (vt.Konva.isUnminified)
    return function(i, t) {
      var e = i === !0 || i === !1;
      return e || Oe.Util.warn(bt(i) + ' is a not valid value for "' + t + '" attribute. The value should be a boolean.'), i;
    };
}
function cd(i) {
  if (vt.Konva.isUnminified)
    return function(t, e) {
      return t == null || Oe.Util.isObject(t) || Oe.Util.warn(bt(t) + ' is a not valid value for "' + e + '" attribute. The value should be an object with properties ' + i), t;
    };
}
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.Factory = void 0;
  const t = Ae, e = oe, n = "get", s = "set";
  i.Factory = {
    addGetterSetter(a, h, c, u, f) {
      i.Factory.addGetter(a, h, c), i.Factory.addSetter(a, h, u, f), i.Factory.addOverloadedGetterSetter(a, h);
    },
    addGetter(a, h, c) {
      var u = n + t.Util._capitalize(h);
      a.prototype[u] = a.prototype[u] || function() {
        const f = this.attrs[h];
        return f === void 0 ? c : f;
      };
    },
    addSetter(a, h, c, u) {
      var f = s + t.Util._capitalize(h);
      a.prototype[f] || i.Factory.overWriteSetter(a, h, c, u);
    },
    overWriteSetter(a, h, c, u) {
      var f = s + t.Util._capitalize(h);
      a.prototype[f] = function(p) {
        return c && p !== void 0 && p !== null && (p = c.call(this, p, h)), this._setAttr(h, p), u && u.call(this), this;
      };
    },
    addComponentsGetterSetter(a, h, c, u, f) {
      const p = c.length, v = t.Util._capitalize, _ = n + v(h), m = s + v(h);
      a.prototype[_] = function() {
        const C = {};
        for (let S = 0; S < p; S++) {
          const P = c[S];
          C[P] = this.getAttr(h + v(P));
        }
        return C;
      };
      const y = (0, e.getComponentValidator)(c);
      a.prototype[m] = function(C) {
        const S = this.attrs[h];
        u && (C = u.call(this, C, h)), y && y.call(this, C, h);
        for (const P in C)
          C.hasOwnProperty(P) && this._setAttr(h + v(P), C[P]);
        return C || c.forEach((P) => {
          this._setAttr(h + v(P), void 0);
        }), this._fireChangeEvent(h, S, C), f && f.call(this), this;
      }, i.Factory.addOverloadedGetterSetter(a, h);
    },
    addOverloadedGetterSetter(a, h) {
      var c = t.Util._capitalize(h), u = s + c, f = n + c;
      a.prototype[h] = function() {
        return arguments.length ? (this[u](arguments[0]), this) : this[f]();
      };
    },
    addDeprecatedGetterSetter(a, h, c, u) {
      t.Util.error("Adding deprecated " + h);
      const f = n + t.Util._capitalize(h), p = h + " property is deprecated and will be removed soon. Look at Konva change log for more information.";
      a.prototype[f] = function() {
        t.Util.error(p);
        const v = this.attrs[h];
        return v === void 0 ? c : v;
      }, i.Factory.addSetter(a, h, u, function() {
        t.Util.error(p);
      }), i.Factory.addOverloadedGetterSetter(a, h);
    },
    backCompat(a, h) {
      t.Util.each(h, function(c, u) {
        const f = a.prototype[u], p = n + t.Util._capitalize(c), v = s + t.Util._capitalize(c);
        function _() {
          f.apply(this, arguments), t.Util.error('"' + c + '" method is deprecated and will be removed soon. Use ""' + u + '" instead.');
        }
        a.prototype[c] = _, a.prototype[p] = _, a.prototype[v] = _;
      });
    },
    afterSetFilter() {
      this._filterUpToDate = !1;
    }
  };
})(fe);
var nt = {}, _t = {};
Object.defineProperty(_t, "__esModule", { value: !0 });
_t.HitContext = _t.SceneContext = _t.Context = void 0;
const ol = Ae, ud = ue;
function fd(i) {
  const t = [], e = i.length, n = ol.Util;
  for (let s = 0; s < e; s++) {
    let a = i[s];
    n._isNumber(a) ? a = Math.round(a * 1e3) / 1e3 : n._isString(a) || (a = a + ""), t.push(a);
  }
  return t;
}
const Ha = ",", dd = "(", gd = ")", pd = "([", md = "])", _d = ";", vd = "()", bd = "=", Wa = [
  "arc",
  "arcTo",
  "beginPath",
  "bezierCurveTo",
  "clearRect",
  "clip",
  "closePath",
  "createLinearGradient",
  "createPattern",
  "createRadialGradient",
  "drawImage",
  "ellipse",
  "fill",
  "fillText",
  "getImageData",
  "createImageData",
  "lineTo",
  "moveTo",
  "putImageData",
  "quadraticCurveTo",
  "rect",
  "roundRect",
  "restore",
  "rotate",
  "save",
  "scale",
  "setLineDash",
  "setTransform",
  "stroke",
  "strokeText",
  "transform",
  "translate"
], yd = [
  "fillStyle",
  "strokeStyle",
  "shadowColor",
  "shadowBlur",
  "shadowOffsetX",
  "shadowOffsetY",
  "letterSpacing",
  "lineCap",
  "lineDashOffset",
  "lineJoin",
  "lineWidth",
  "miterLimit",
  "direction",
  "font",
  "textAlign",
  "textBaseline",
  "globalAlpha",
  "globalCompositeOperation",
  "imageSmoothingEnabled"
], wd = 100;
class xr {
  constructor(t) {
    this.canvas = t, ud.Konva.enableTrace && (this.traceArr = [], this._enableTrace());
  }
  fillShape(t) {
    t.fillEnabled() && this._fill(t);
  }
  _fill(t) {
  }
  strokeShape(t) {
    t.hasStroke() && this._stroke(t);
  }
  _stroke(t) {
  }
  fillStrokeShape(t) {
    t.attrs.fillAfterStrokeEnabled ? (this.strokeShape(t), this.fillShape(t)) : (this.fillShape(t), this.strokeShape(t));
  }
  getTrace(t, e) {
    let n = this.traceArr, s = n.length, a = "", h, c, u, f;
    for (h = 0; h < s; h++)
      c = n[h], u = c.method, u ? (f = c.args, a += u, t ? a += vd : ol.Util._isArray(f[0]) ? a += pd + f.join(Ha) + md : (e && (f = f.map((p) => typeof p == "number" ? Math.floor(p) : p)), a += dd + f.join(Ha) + gd)) : (a += c.property, t || (a += bd + c.val)), a += _d;
    return a;
  }
  clearTrace() {
    this.traceArr = [];
  }
  _trace(t) {
    let e = this.traceArr, n;
    e.push(t), n = e.length, n >= wd && e.shift();
  }
  reset() {
    const t = this.getCanvas().getPixelRatio();
    this.setTransform(1 * t, 0, 0, 1 * t, 0, 0);
  }
  getCanvas() {
    return this.canvas;
  }
  clear(t) {
    const e = this.getCanvas();
    t ? this.clearRect(t.x || 0, t.y || 0, t.width || 0, t.height || 0) : this.clearRect(0, 0, e.getWidth() / e.pixelRatio, e.getHeight() / e.pixelRatio);
  }
  _applyLineCap(t) {
    const e = t.attrs.lineCap;
    e && this.setAttr("lineCap", e);
  }
  _applyOpacity(t) {
    const e = t.getAbsoluteOpacity();
    e !== 1 && this.setAttr("globalAlpha", e);
  }
  _applyLineJoin(t) {
    const e = t.attrs.lineJoin;
    e && this.setAttr("lineJoin", e);
  }
  setAttr(t, e) {
    this._context[t] = e;
  }
  arc(t, e, n, s, a, h) {
    this._context.arc(t, e, n, s, a, h);
  }
  arcTo(t, e, n, s, a) {
    this._context.arcTo(t, e, n, s, a);
  }
  beginPath() {
    this._context.beginPath();
  }
  bezierCurveTo(t, e, n, s, a, h) {
    this._context.bezierCurveTo(t, e, n, s, a, h);
  }
  clearRect(t, e, n, s) {
    this._context.clearRect(t, e, n, s);
  }
  clip(...t) {
    this._context.clip.apply(this._context, t);
  }
  closePath() {
    this._context.closePath();
  }
  createImageData(t, e) {
    const n = arguments;
    if (n.length === 2)
      return this._context.createImageData(t, e);
    if (n.length === 1)
      return this._context.createImageData(t);
  }
  createLinearGradient(t, e, n, s) {
    return this._context.createLinearGradient(t, e, n, s);
  }
  createPattern(t, e) {
    return this._context.createPattern(t, e);
  }
  createRadialGradient(t, e, n, s, a, h) {
    return this._context.createRadialGradient(t, e, n, s, a, h);
  }
  drawImage(t, e, n, s, a, h, c, u, f) {
    const p = arguments, v = this._context;
    p.length === 3 ? v.drawImage(t, e, n) : p.length === 5 ? v.drawImage(t, e, n, s, a) : p.length === 9 && v.drawImage(t, e, n, s, a, h, c, u, f);
  }
  ellipse(t, e, n, s, a, h, c, u) {
    this._context.ellipse(t, e, n, s, a, h, c, u);
  }
  isPointInPath(t, e, n, s) {
    return n ? this._context.isPointInPath(n, t, e, s) : this._context.isPointInPath(t, e, s);
  }
  fill(...t) {
    this._context.fill.apply(this._context, t);
  }
  fillRect(t, e, n, s) {
    this._context.fillRect(t, e, n, s);
  }
  strokeRect(t, e, n, s) {
    this._context.strokeRect(t, e, n, s);
  }
  fillText(t, e, n, s) {
    s ? this._context.fillText(t, e, n, s) : this._context.fillText(t, e, n);
  }
  measureText(t) {
    return this._context.measureText(t);
  }
  getImageData(t, e, n, s) {
    return this._context.getImageData(t, e, n, s);
  }
  lineTo(t, e) {
    this._context.lineTo(t, e);
  }
  moveTo(t, e) {
    this._context.moveTo(t, e);
  }
  rect(t, e, n, s) {
    this._context.rect(t, e, n, s);
  }
  roundRect(t, e, n, s, a) {
    this._context.roundRect(t, e, n, s, a);
  }
  putImageData(t, e, n) {
    this._context.putImageData(t, e, n);
  }
  quadraticCurveTo(t, e, n, s) {
    this._context.quadraticCurveTo(t, e, n, s);
  }
  restore() {
    this._context.restore();
  }
  rotate(t) {
    this._context.rotate(t);
  }
  save() {
    this._context.save();
  }
  scale(t, e) {
    this._context.scale(t, e);
  }
  setLineDash(t) {
    this._context.setLineDash ? this._context.setLineDash(t) : "mozDash" in this._context ? this._context.mozDash = t : "webkitLineDash" in this._context && (this._context.webkitLineDash = t);
  }
  getLineDash() {
    return this._context.getLineDash();
  }
  setTransform(t, e, n, s, a, h) {
    this._context.setTransform(t, e, n, s, a, h);
  }
  stroke(t) {
    t ? this._context.stroke(t) : this._context.stroke();
  }
  strokeText(t, e, n, s) {
    this._context.strokeText(t, e, n, s);
  }
  transform(t, e, n, s, a, h) {
    this._context.transform(t, e, n, s, a, h);
  }
  translate(t, e) {
    this._context.translate(t, e);
  }
  _enableTrace() {
    let t = this, e = Wa.length, n = this.setAttr, s, a;
    const h = function(c) {
      let u = t[c], f;
      t[c] = function() {
        return a = fd(Array.prototype.slice.call(arguments, 0)), f = u.apply(t, arguments), t._trace({
          method: c,
          args: a
        }), f;
      };
    };
    for (s = 0; s < e; s++)
      h(Wa[s]);
    t.setAttr = function() {
      n.apply(t, arguments);
      const c = arguments[0];
      let u = arguments[1];
      (c === "shadowOffsetX" || c === "shadowOffsetY" || c === "shadowBlur") && (u = u / this.canvas.getPixelRatio()), t._trace({
        property: c,
        val: u
      });
    };
  }
  _applyGlobalCompositeOperation(t) {
    const e = t.attrs.globalCompositeOperation;
    !e || e === "source-over" || this.setAttr("globalCompositeOperation", e);
  }
}
_t.Context = xr;
yd.forEach(function(i) {
  Object.defineProperty(xr.prototype, i, {
    get() {
      return this._context[i];
    },
    set(t) {
      this._context[i] = t;
    }
  });
});
class Cd extends xr {
  constructor(t, { willReadFrequently: e = !1 } = {}) {
    super(t), this._context = t._canvas.getContext("2d", {
      willReadFrequently: e
    });
  }
  _fillColor(t) {
    const e = t.fill();
    this.setAttr("fillStyle", e), t._fillFunc(this);
  }
  _fillPattern(t) {
    this.setAttr("fillStyle", t._getFillPattern()), t._fillFunc(this);
  }
  _fillLinearGradient(t) {
    const e = t._getLinearGradient();
    e && (this.setAttr("fillStyle", e), t._fillFunc(this));
  }
  _fillRadialGradient(t) {
    const e = t._getRadialGradient();
    e && (this.setAttr("fillStyle", e), t._fillFunc(this));
  }
  _fill(t) {
    const e = t.fill(), n = t.getFillPriority();
    if (e && n === "color") {
      this._fillColor(t);
      return;
    }
    const s = t.getFillPatternImage();
    if (s && n === "pattern") {
      this._fillPattern(t);
      return;
    }
    const a = t.getFillLinearGradientColorStops();
    if (a && n === "linear-gradient") {
      this._fillLinearGradient(t);
      return;
    }
    const h = t.getFillRadialGradientColorStops();
    if (h && n === "radial-gradient") {
      this._fillRadialGradient(t);
      return;
    }
    e ? this._fillColor(t) : s ? this._fillPattern(t) : a ? this._fillLinearGradient(t) : h && this._fillRadialGradient(t);
  }
  _strokeLinearGradient(t) {
    const e = t.getStrokeLinearGradientStartPoint(), n = t.getStrokeLinearGradientEndPoint(), s = t.getStrokeLinearGradientColorStops(), a = this.createLinearGradient(e.x, e.y, n.x, n.y);
    if (s) {
      for (let h = 0; h < s.length; h += 2)
        a.addColorStop(s[h], s[h + 1]);
      this.setAttr("strokeStyle", a);
    }
  }
  _stroke(t) {
    const e = t.dash(), n = t.getStrokeScaleEnabled();
    if (t.hasStroke()) {
      if (!n) {
        this.save();
        const a = this.getCanvas().getPixelRatio();
        this.setTransform(a, 0, 0, a, 0, 0);
      }
      this._applyLineCap(t), e && t.dashEnabled() && (this.setLineDash(e), this.setAttr("lineDashOffset", t.dashOffset())), this.setAttr("lineWidth", t.strokeWidth()), t.getShadowForStrokeEnabled() || this.setAttr("shadowColor", "rgba(0,0,0,0)"), t.getStrokeLinearGradientColorStops() ? this._strokeLinearGradient(t) : this.setAttr("strokeStyle", t.stroke()), t._strokeFunc(this), n || this.restore();
    }
  }
  _applyShadow(t) {
    var e, n, s;
    const a = (e = t.getShadowRGBA()) !== null && e !== void 0 ? e : "black", h = (n = t.getShadowBlur()) !== null && n !== void 0 ? n : 5, c = (s = t.getShadowOffset()) !== null && s !== void 0 ? s : {
      x: 0,
      y: 0
    }, u = t.getAbsoluteScale(), f = this.canvas.getPixelRatio(), p = u.x * f, v = u.y * f;
    this.setAttr("shadowColor", a), this.setAttr("shadowBlur", h * Math.min(Math.abs(p), Math.abs(v))), this.setAttr("shadowOffsetX", c.x * p), this.setAttr("shadowOffsetY", c.y * v);
  }
}
_t.SceneContext = Cd;
class Sd extends xr {
  constructor(t) {
    super(t), this._context = t._canvas.getContext("2d", {
      willReadFrequently: !0
    });
  }
  _fill(t) {
    this.save(), this.setAttr("fillStyle", t.colorKey), t._fillFuncHit(this), this.restore();
  }
  strokeShape(t) {
    t.hasHitStroke() && this._stroke(t);
  }
  _stroke(t) {
    if (t.hasHitStroke()) {
      const e = t.getStrokeScaleEnabled();
      if (!e) {
        this.save();
        const a = this.getCanvas().getPixelRatio();
        this.setTransform(a, 0, 0, a, 0, 0);
      }
      this._applyLineCap(t);
      const n = t.hitStrokeWidth(), s = n === "auto" ? t.strokeWidth() : n;
      this.setAttr("lineWidth", s), this.setAttr("strokeStyle", t.colorKey), t._strokeFuncHit(this), e || this.restore();
    }
  }
}
_t.HitContext = Sd;
Object.defineProperty(nt, "__esModule", { value: !0 });
nt.HitCanvas = nt.SceneCanvas = nt.Canvas = void 0;
const vr = Ae, ll = _t, hl = ue, Ed = fe, xd = oe;
let or;
function $d() {
  if (or)
    return or;
  const i = vr.Util.createCanvasElement(), t = i.getContext("2d");
  return or = function() {
    const e = hl.Konva._global.devicePixelRatio || 1, n = t.webkitBackingStorePixelRatio || t.mozBackingStorePixelRatio || t.msBackingStorePixelRatio || t.oBackingStorePixelRatio || t.backingStorePixelRatio || 1;
    return e / n;
  }(), vr.Util.releaseCanvas(i), or;
}
class $r {
  constructor(t) {
    this.pixelRatio = 1, this.width = 0, this.height = 0, this.isCache = !1;
    const n = (t || {}).pixelRatio || hl.Konva.pixelRatio || $d();
    this.pixelRatio = n, this._canvas = vr.Util.createCanvasElement(), this._canvas.style.padding = "0", this._canvas.style.margin = "0", this._canvas.style.border = "0", this._canvas.style.background = "transparent", this._canvas.style.position = "absolute", this._canvas.style.top = "0", this._canvas.style.left = "0";
  }
  getContext() {
    return this.context;
  }
  getPixelRatio() {
    return this.pixelRatio;
  }
  setPixelRatio(t) {
    const e = this.pixelRatio;
    this.pixelRatio = t, this.setSize(this.getWidth() / e, this.getHeight() / e);
  }
  setWidth(t) {
    this.width = this._canvas.width = t * this.pixelRatio, this._canvas.style.width = t + "px";
    const e = this.pixelRatio;
    this.getContext()._context.scale(e, e);
  }
  setHeight(t) {
    this.height = this._canvas.height = t * this.pixelRatio, this._canvas.style.height = t + "px";
    const e = this.pixelRatio;
    this.getContext()._context.scale(e, e);
  }
  getWidth() {
    return this.width;
  }
  getHeight() {
    return this.height;
  }
  setSize(t, e) {
    this.setWidth(t || 0), this.setHeight(e || 0);
  }
  toDataURL(t, e) {
    try {
      return this._canvas.toDataURL(t, e);
    } catch {
      try {
        return this._canvas.toDataURL();
      } catch (s) {
        return vr.Util.error("Unable to get data URL. " + s.message + " For more info read https://konvajs.org/docs/posts/Tainted_Canvas.html."), "";
      }
    }
  }
}
nt.Canvas = $r;
Ed.Factory.addGetterSetter($r, "pixelRatio", void 0, (0, xd.getNumberValidator)());
class kd extends $r {
  constructor(t = { width: 0, height: 0, willReadFrequently: !1 }) {
    super(t), this.context = new ll.SceneContext(this, {
      willReadFrequently: t.willReadFrequently
    }), this.setSize(t.width, t.height);
  }
}
nt.SceneCanvas = kd;
class Pd extends $r {
  constructor(t = { width: 0, height: 0 }) {
    super(t), this.hitCanvas = !0, this.context = new ll.HitContext(this), this.setSize(t.width, t.height);
  }
}
nt.HitCanvas = Pd;
var kr = {};
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.DD = void 0;
  const t = ue, e = Ae;
  i.DD = {
    get isDragging() {
      let n = !1;
      return i.DD._dragElements.forEach((s) => {
        s.dragStatus === "dragging" && (n = !0);
      }), n;
    },
    justDragged: !1,
    get node() {
      let n;
      return i.DD._dragElements.forEach((s) => {
        n = s.node;
      }), n;
    },
    _dragElements: /* @__PURE__ */ new Map(),
    _drag(n) {
      const s = [];
      i.DD._dragElements.forEach((a, h) => {
        const { node: c } = a, u = c.getStage();
        u.setPointersPositions(n), a.pointerId === void 0 && (a.pointerId = e.Util._getFirstPointerId(n));
        const f = u._changedPointerPositions.find((p) => p.id === a.pointerId);
        if (f) {
          if (a.dragStatus !== "dragging") {
            const p = c.dragDistance();
            if (Math.max(Math.abs(f.x - a.startPointerPos.x), Math.abs(f.y - a.startPointerPos.y)) < p || (c.startDrag({ evt: n }), !c.isDragging()))
              return;
          }
          c._setDragPosition(n, a), s.push(c);
        }
      }), s.forEach((a) => {
        a.fire("dragmove", {
          type: "dragmove",
          target: a,
          evt: n
        }, !0);
      });
    },
    _endDragBefore(n) {
      const s = [];
      i.DD._dragElements.forEach((a) => {
        const { node: h } = a, c = h.getStage();
        if (n && c.setPointersPositions(n), !c._changedPointerPositions.find((p) => p.id === a.pointerId))
          return;
        (a.dragStatus === "dragging" || a.dragStatus === "stopped") && (i.DD.justDragged = !0, t.Konva._mouseListenClick = !1, t.Konva._touchListenClick = !1, t.Konva._pointerListenClick = !1, a.dragStatus = "stopped");
        const f = a.node.getLayer() || a.node instanceof t.Konva.Stage && a.node;
        f && s.indexOf(f) === -1 && s.push(f);
      }), s.forEach((a) => {
        a.draw();
      });
    },
    _endDragAfter(n) {
      i.DD._dragElements.forEach((s, a) => {
        s.dragStatus === "stopped" && s.node.fire("dragend", {
          type: "dragend",
          target: s.node,
          evt: n
        }, !0), s.dragStatus !== "dragging" && i.DD._dragElements.delete(a);
      });
    }
  }, t.Konva.isBrowser && (window.addEventListener("mouseup", i.DD._endDragBefore, !0), window.addEventListener("touchend", i.DD._endDragBefore, !0), window.addEventListener("touchcancel", i.DD._endDragBefore, !0), window.addEventListener("mousemove", i.DD._drag), window.addEventListener("touchmove", i.DD._drag), window.addEventListener("mouseup", i.DD._endDragAfter, !1), window.addEventListener("touchend", i.DD._endDragAfter, !1), window.addEventListener("touchcancel", i.DD._endDragAfter, !1));
})(kr);
Object.defineProperty(Pe, "__esModule", { value: !0 });
Pe.Node = void 0;
const ge = Ae, Ii = fe, Pi = nt, Et = ue, Ze = kr, Fe = oe, pr = "absoluteOpacity", lr = "allEventListeners", pt = "absoluteTransform", za = "absoluteScale", Mt = "canvas", Td = "Change", Ad = "children", Od = "konva", is = "listening", Ya = "mouseenter", Ka = "mouseleave", Xa = "set", qa = "Shape", mr = " ", Qa = "stage", $t = "transform", Nd = "Stage", rs = "visible", Rd = [
  "xChange.konva",
  "yChange.konva",
  "scaleXChange.konva",
  "scaleYChange.konva",
  "skewXChange.konva",
  "skewYChange.konva",
  "rotationChange.konva",
  "offsetXChange.konva",
  "offsetYChange.konva",
  "transformsEnabledChange.konva"
].join(mr);
let Fd = 1;
class ce {
  constructor(t) {
    this._id = Fd++, this.eventListeners = {}, this.attrs = {}, this.index = 0, this._allEventListeners = null, this.parent = null, this._cache = /* @__PURE__ */ new Map(), this._attachedDepsListeners = /* @__PURE__ */ new Map(), this._lastPos = null, this._batchingTransformChange = !1, this._needClearTransformCache = !1, this._filterUpToDate = !1, this._isUnderCache = !1, this._dragEventId = null, this._shouldFireChangeEvents = !1, this.setAttrs(t), this._shouldFireChangeEvents = !0;
  }
  hasChildren() {
    return !1;
  }
  _clearCache(t) {
    (t === $t || t === pt) && this._cache.get(t) ? this._cache.get(t).dirty = !0 : t ? this._cache.delete(t) : this._cache.clear();
  }
  _getCache(t, e) {
    let n = this._cache.get(t);
    return (n === void 0 || (t === $t || t === pt) && n.dirty === !0) && (n = e.call(this), this._cache.set(t, n)), n;
  }
  _calculate(t, e, n) {
    if (!this._attachedDepsListeners.get(t)) {
      const s = e.map((a) => a + "Change.konva").join(mr);
      this.on(s, () => {
        this._clearCache(t);
      }), this._attachedDepsListeners.set(t, !0);
    }
    return this._getCache(t, n);
  }
  _getCanvasCache() {
    return this._cache.get(Mt);
  }
  _clearSelfAndDescendantCache(t) {
    this._clearCache(t), t === pt && this.fire("absoluteTransformChange");
  }
  clearCache() {
    if (this._cache.has(Mt)) {
      const { scene: t, filter: e, hit: n } = this._cache.get(Mt);
      ge.Util.releaseCanvas(t, e, n), this._cache.delete(Mt);
    }
    return this._clearSelfAndDescendantCache(), this._requestDraw(), this;
  }
  cache(t) {
    const e = t || {};
    let n = {};
    (e.x === void 0 || e.y === void 0 || e.width === void 0 || e.height === void 0) && (n = this.getClientRect({
      skipTransform: !0,
      relativeTo: this.getParent() || void 0
    }));
    let s = Math.ceil(e.width || n.width), a = Math.ceil(e.height || n.height), h = e.pixelRatio, c = e.x === void 0 ? Math.floor(n.x) : e.x, u = e.y === void 0 ? Math.floor(n.y) : e.y, f = e.offset || 0, p = e.drawBorder || !1, v = e.hitCanvasPixelRatio || 1;
    if (!s || !a) {
      ge.Util.error("Can not cache the node. Width or height of the node equals 0. Caching is skipped.");
      return;
    }
    const _ = Math.abs(Math.round(n.x) - c) > 0.5 ? 1 : 0, m = Math.abs(Math.round(n.y) - u) > 0.5 ? 1 : 0;
    s += f * 2 + _, a += f * 2 + m, c -= f, u -= f;
    const y = new Pi.SceneCanvas({
      pixelRatio: h,
      width: s,
      height: a
    }), C = new Pi.SceneCanvas({
      pixelRatio: h,
      width: 0,
      height: 0,
      willReadFrequently: !0
    }), S = new Pi.HitCanvas({
      pixelRatio: v,
      width: s,
      height: a
    }), P = y.getContext(), F = S.getContext();
    return S.isCache = !0, y.isCache = !0, this._cache.delete(Mt), this._filterUpToDate = !1, e.imageSmoothingEnabled === !1 && (y.getContext()._context.imageSmoothingEnabled = !1, C.getContext()._context.imageSmoothingEnabled = !1), P.save(), F.save(), P.translate(-c, -u), F.translate(-c, -u), this._isUnderCache = !0, this._clearSelfAndDescendantCache(pr), this._clearSelfAndDescendantCache(za), this.drawScene(y, this), this.drawHit(S, this), this._isUnderCache = !1, P.restore(), F.restore(), p && (P.save(), P.beginPath(), P.rect(0, 0, s, a), P.closePath(), P.setAttr("strokeStyle", "red"), P.setAttr("lineWidth", 5), P.stroke(), P.restore()), this._cache.set(Mt, {
      scene: y,
      filter: C,
      hit: S,
      x: c,
      y: u
    }), this._requestDraw(), this;
  }
  isCached() {
    return this._cache.has(Mt);
  }
  getClientRect(t) {
    throw new Error('abstract "getClientRect" method call');
  }
  _transformedRect(t, e) {
    const n = [
      { x: t.x, y: t.y },
      { x: t.x + t.width, y: t.y },
      { x: t.x + t.width, y: t.y + t.height },
      { x: t.x, y: t.y + t.height }
    ];
    let s = 1 / 0, a = 1 / 0, h = -1 / 0, c = -1 / 0;
    const u = this.getAbsoluteTransform(e);
    return n.forEach(function(f) {
      const p = u.point(f);
      s === void 0 && (s = h = p.x, a = c = p.y), s = Math.min(s, p.x), a = Math.min(a, p.y), h = Math.max(h, p.x), c = Math.max(c, p.y);
    }), {
      x: s,
      y: a,
      width: h - s,
      height: c - a
    };
  }
  _drawCachedSceneCanvas(t) {
    t.save(), t._applyOpacity(this), t._applyGlobalCompositeOperation(this);
    const e = this._getCanvasCache();
    t.translate(e.x, e.y);
    const n = this._getCachedSceneCanvas(), s = n.pixelRatio;
    t.drawImage(n._canvas, 0, 0, n.width / s, n.height / s), t.restore();
  }
  _drawCachedHitCanvas(t) {
    const e = this._getCanvasCache(), n = e.hit;
    t.save(), t.translate(e.x, e.y), t.drawImage(n._canvas, 0, 0, n.width / n.pixelRatio, n.height / n.pixelRatio), t.restore();
  }
  _getCachedSceneCanvas() {
    let t = this.filters(), e = this._getCanvasCache(), n = e.scene, s = e.filter, a = s.getContext(), h, c, u, f;
    if (t) {
      if (!this._filterUpToDate) {
        const p = n.pixelRatio;
        s.setSize(n.width / n.pixelRatio, n.height / n.pixelRatio);
        try {
          for (h = t.length, a.clear(), a.drawImage(n._canvas, 0, 0, n.getWidth() / p, n.getHeight() / p), c = a.getImageData(0, 0, s.getWidth(), s.getHeight()), u = 0; u < h; u++) {
            if (f = t[u], typeof f != "function") {
              ge.Util.error("Filter should be type of function, but got " + typeof f + " instead. Please check correct filters");
              continue;
            }
            f.call(this, c), a.putImageData(c, 0, 0);
          }
        } catch (v) {
          ge.Util.error("Unable to apply filter. " + v.message + " This post my help you https://konvajs.org/docs/posts/Tainted_Canvas.html.");
        }
        this._filterUpToDate = !0;
      }
      return s;
    }
    return n;
  }
  on(t, e) {
    if (this._cache && this._cache.delete(lr), arguments.length === 3)
      return this._delegate.apply(this, arguments);
    let n = t.split(mr), s = n.length, a, h, c, u, f;
    for (a = 0; a < s; a++)
      h = n[a], c = h.split("."), u = c[0], f = c[1] || "", this.eventListeners[u] || (this.eventListeners[u] = []), this.eventListeners[u].push({
        name: f,
        handler: e
      });
    return this;
  }
  off(t, e) {
    let n = (t || "").split(mr), s = n.length, a, h, c, u, f, p;
    if (this._cache && this._cache.delete(lr), !t)
      for (h in this.eventListeners)
        this._off(h);
    for (a = 0; a < s; a++)
      if (c = n[a], u = c.split("."), f = u[0], p = u[1], f)
        this.eventListeners[f] && this._off(f, p, e);
      else
        for (h in this.eventListeners)
          this._off(h, p, e);
    return this;
  }
  dispatchEvent(t) {
    const e = {
      target: this,
      type: t.type,
      evt: t
    };
    return this.fire(t.type, e), this;
  }
  addEventListener(t, e) {
    return this.on(t, function(n) {
      e.call(this, n.evt);
    }), this;
  }
  removeEventListener(t) {
    return this.off(t), this;
  }
  _delegate(t, e, n) {
    const s = this;
    this.on(t, function(a) {
      const h = a.target.findAncestors(e, !0, s);
      for (let c = 0; c < h.length; c++)
        a = ge.Util.cloneObject(a), a.currentTarget = h[c], n.call(h[c], a);
    });
  }
  remove() {
    return this.isDragging() && this.stopDrag(), Ze.DD._dragElements.delete(this._id), this._remove(), this;
  }
  _clearCaches() {
    this._clearSelfAndDescendantCache(pt), this._clearSelfAndDescendantCache(pr), this._clearSelfAndDescendantCache(za), this._clearSelfAndDescendantCache(Qa), this._clearSelfAndDescendantCache(rs), this._clearSelfAndDescendantCache(is);
  }
  _remove() {
    this._clearCaches();
    const t = this.getParent();
    t && t.children && (t.children.splice(this.index, 1), t._setChildrenIndices(), this.parent = null);
  }
  destroy() {
    return this.remove(), this.clearCache(), this;
  }
  getAttr(t) {
    const e = "get" + ge.Util._capitalize(t);
    return ge.Util._isFunction(this[e]) ? this[e]() : this.attrs[t];
  }
  getAncestors() {
    let t = this.getParent(), e = [];
    for (; t; )
      e.push(t), t = t.getParent();
    return e;
  }
  getAttrs() {
    return this.attrs || {};
  }
  setAttrs(t) {
    return this._batchTransformChanges(() => {
      let e, n;
      if (!t)
        return this;
      for (e in t)
        e !== Ad && (n = Xa + ge.Util._capitalize(e), ge.Util._isFunction(this[n]) ? this[n](t[e]) : this._setAttr(e, t[e]));
    }), this;
  }
  isListening() {
    return this._getCache(is, this._isListening);
  }
  _isListening(t) {
    if (!this.listening())
      return !1;
    const n = this.getParent();
    return n && n !== t && this !== t ? n._isListening(t) : !0;
  }
  isVisible() {
    return this._getCache(rs, this._isVisible);
  }
  _isVisible(t) {
    if (!this.visible())
      return !1;
    const n = this.getParent();
    return n && n !== t && this !== t ? n._isVisible(t) : !0;
  }
  shouldDrawHit(t, e = !1) {
    if (t)
      return this._isVisible(t) && this._isListening(t);
    const n = this.getLayer();
    let s = !1;
    Ze.DD._dragElements.forEach((h) => {
      h.dragStatus === "dragging" && (h.node.nodeType === "Stage" || h.node.getLayer() === n) && (s = !0);
    });
    const a = !e && !Et.Konva.hitOnDragEnabled && (s || Et.Konva.isTransforming());
    return this.isListening() && this.isVisible() && !a;
  }
  show() {
    return this.visible(!0), this;
  }
  hide() {
    return this.visible(!1), this;
  }
  getZIndex() {
    return this.index || 0;
  }
  getAbsoluteZIndex() {
    let t = this.getDepth(), e = this, n = 0, s, a, h, c;
    function u(p) {
      for (s = [], a = p.length, h = 0; h < a; h++)
        c = p[h], n++, c.nodeType !== qa && (s = s.concat(c.getChildren().slice())), c._id === e._id && (h = a);
      s.length > 0 && s[0].getDepth() <= t && u(s);
    }
    const f = this.getStage();
    return e.nodeType !== Nd && f && u(f.getChildren()), n;
  }
  getDepth() {
    let t = 0, e = this.parent;
    for (; e; )
      t++, e = e.parent;
    return t;
  }
  _batchTransformChanges(t) {
    this._batchingTransformChange = !0, t(), this._batchingTransformChange = !1, this._needClearTransformCache && (this._clearCache($t), this._clearSelfAndDescendantCache(pt)), this._needClearTransformCache = !1;
  }
  setPosition(t) {
    return this._batchTransformChanges(() => {
      this.x(t.x), this.y(t.y);
    }), this;
  }
  getPosition() {
    return {
      x: this.x(),
      y: this.y()
    };
  }
  getRelativePointerPosition() {
    const t = this.getStage();
    if (!t)
      return null;
    const e = t.getPointerPosition();
    if (!e)
      return null;
    const n = this.getAbsoluteTransform().copy();
    return n.invert(), n.point(e);
  }
  getAbsolutePosition(t) {
    let e = !1, n = this.parent;
    for (; n; ) {
      if (n.isCached()) {
        e = !0;
        break;
      }
      n = n.parent;
    }
    e && !t && (t = !0);
    const s = this.getAbsoluteTransform(t).getMatrix(), a = new ge.Transform(), h = this.offset();
    return a.m = s.slice(), a.translate(h.x, h.y), a.getTranslation();
  }
  setAbsolutePosition(t) {
    const { x: e, y: n, ...s } = this._clearTransform();
    this.attrs.x = e, this.attrs.y = n, this._clearCache($t);
    const a = this._getAbsoluteTransform().copy();
    return a.invert(), a.translate(t.x, t.y), t = {
      x: this.attrs.x + a.getTranslation().x,
      y: this.attrs.y + a.getTranslation().y
    }, this._setTransform(s), this.setPosition({ x: t.x, y: t.y }), this._clearCache($t), this._clearSelfAndDescendantCache(pt), this;
  }
  _setTransform(t) {
    let e;
    for (e in t)
      this.attrs[e] = t[e];
  }
  _clearTransform() {
    const t = {
      x: this.x(),
      y: this.y(),
      rotation: this.rotation(),
      scaleX: this.scaleX(),
      scaleY: this.scaleY(),
      offsetX: this.offsetX(),
      offsetY: this.offsetY(),
      skewX: this.skewX(),
      skewY: this.skewY()
    };
    return this.attrs.x = 0, this.attrs.y = 0, this.attrs.rotation = 0, this.attrs.scaleX = 1, this.attrs.scaleY = 1, this.attrs.offsetX = 0, this.attrs.offsetY = 0, this.attrs.skewX = 0, this.attrs.skewY = 0, t;
  }
  move(t) {
    let e = t.x, n = t.y, s = this.x(), a = this.y();
    return e !== void 0 && (s += e), n !== void 0 && (a += n), this.setPosition({ x: s, y: a }), this;
  }
  _eachAncestorReverse(t, e) {
    let n = [], s = this.getParent(), a, h;
    if (!(e && e._id === this._id)) {
      for (n.unshift(this); s && (!e || s._id !== e._id); )
        n.unshift(s), s = s.parent;
      for (a = n.length, h = 0; h < a; h++)
        t(n[h]);
    }
  }
  rotate(t) {
    return this.rotation(this.rotation() + t), this;
  }
  moveToTop() {
    if (!this.parent)
      return ge.Util.warn("Node has no parent. moveToTop function is ignored."), !1;
    const t = this.index, e = this.parent.getChildren().length;
    return t < e - 1 ? (this.parent.children.splice(t, 1), this.parent.children.push(this), this.parent._setChildrenIndices(), !0) : !1;
  }
  moveUp() {
    if (!this.parent)
      return ge.Util.warn("Node has no parent. moveUp function is ignored."), !1;
    const t = this.index, e = this.parent.getChildren().length;
    return t < e - 1 ? (this.parent.children.splice(t, 1), this.parent.children.splice(t + 1, 0, this), this.parent._setChildrenIndices(), !0) : !1;
  }
  moveDown() {
    if (!this.parent)
      return ge.Util.warn("Node has no parent. moveDown function is ignored."), !1;
    const t = this.index;
    return t > 0 ? (this.parent.children.splice(t, 1), this.parent.children.splice(t - 1, 0, this), this.parent._setChildrenIndices(), !0) : !1;
  }
  moveToBottom() {
    if (!this.parent)
      return ge.Util.warn("Node has no parent. moveToBottom function is ignored."), !1;
    const t = this.index;
    return t > 0 ? (this.parent.children.splice(t, 1), this.parent.children.unshift(this), this.parent._setChildrenIndices(), !0) : !1;
  }
  setZIndex(t) {
    if (!this.parent)
      return ge.Util.warn("Node has no parent. zIndex parameter is ignored."), this;
    (t < 0 || t >= this.parent.children.length) && ge.Util.warn("Unexpected value " + t + " for zIndex property. zIndex is just index of a node in children of its parent. Expected value is from 0 to " + (this.parent.children.length - 1) + ".");
    const e = this.index;
    return this.parent.children.splice(e, 1), this.parent.children.splice(t, 0, this), this.parent._setChildrenIndices(), this;
  }
  getAbsoluteOpacity() {
    return this._getCache(pr, this._getAbsoluteOpacity);
  }
  _getAbsoluteOpacity() {
    let t = this.opacity();
    const e = this.getParent();
    return e && !e._isUnderCache && (t *= e.getAbsoluteOpacity()), t;
  }
  moveTo(t) {
    return this.getParent() !== t && (this._remove(), t.add(this)), this;
  }
  toObject() {
    let t = this.getAttrs(), e, n, s, a, h;
    const c = {
      attrs: {},
      className: this.getClassName()
    };
    for (e in t)
      n = t[e], h = ge.Util.isObject(n) && !ge.Util._isPlainObject(n) && !ge.Util._isArray(n), !h && (s = typeof this[e] == "function" && this[e], delete t[e], a = s ? s.call(this) : null, t[e] = n, a !== n && (c.attrs[e] = n));
    return ge.Util._prepareToStringify(c);
  }
  toJSON() {
    return JSON.stringify(this.toObject());
  }
  getParent() {
    return this.parent;
  }
  findAncestors(t, e, n) {
    const s = [];
    e && this._isMatch(t) && s.push(this);
    let a = this.parent;
    for (; a; ) {
      if (a === n)
        return s;
      a._isMatch(t) && s.push(a), a = a.parent;
    }
    return s;
  }
  isAncestorOf(t) {
    return !1;
  }
  findAncestor(t, e, n) {
    return this.findAncestors(t, e, n)[0];
  }
  _isMatch(t) {
    if (!t)
      return !1;
    if (typeof t == "function")
      return t(this);
    let e = t.replace(/ /g, "").split(","), n = e.length, s, a;
    for (s = 0; s < n; s++)
      if (a = e[s], ge.Util.isValidSelector(a) || (ge.Util.warn('Selector "' + a + '" is invalid. Allowed selectors examples are "#foo", ".bar" or "Group".'), ge.Util.warn('If you have a custom shape with such className, please change it to start with upper letter like "Triangle".'), ge.Util.warn("Konva is awesome, right?")), a.charAt(0) === "#") {
        if (this.id() === a.slice(1))
          return !0;
      } else if (a.charAt(0) === ".") {
        if (this.hasName(a.slice(1)))
          return !0;
      } else if (this.className === a || this.nodeType === a)
        return !0;
    return !1;
  }
  getLayer() {
    const t = this.getParent();
    return t ? t.getLayer() : null;
  }
  getStage() {
    return this._getCache(Qa, this._getStage);
  }
  _getStage() {
    const t = this.getParent();
    return t ? t.getStage() : null;
  }
  fire(t, e = {}, n) {
    return e.target = e.target || this, n ? this._fireAndBubble(t, e) : this._fire(t, e), this;
  }
  getAbsoluteTransform(t) {
    return t ? this._getAbsoluteTransform(t) : this._getCache(pt, this._getAbsoluteTransform);
  }
  _getAbsoluteTransform(t) {
    let e;
    if (t)
      return e = new ge.Transform(), this._eachAncestorReverse(function(n) {
        const s = n.transformsEnabled();
        s === "all" ? e.multiply(n.getTransform()) : s === "position" && e.translate(n.x() - n.offsetX(), n.y() - n.offsetY());
      }, t), e;
    {
      e = this._cache.get(pt) || new ge.Transform(), this.parent ? this.parent.getAbsoluteTransform().copyInto(e) : e.reset();
      const n = this.transformsEnabled();
      if (n === "all")
        e.multiply(this.getTransform());
      else if (n === "position") {
        const s = this.attrs.x || 0, a = this.attrs.y || 0, h = this.attrs.offsetX || 0, c = this.attrs.offsetY || 0;
        e.translate(s - h, a - c);
      }
      return e.dirty = !1, e;
    }
  }
  getAbsoluteScale(t) {
    let e = this;
    for (; e; )
      e._isUnderCache && (t = e), e = e.getParent();
    const s = this.getAbsoluteTransform(t).decompose();
    return {
      x: s.scaleX,
      y: s.scaleY
    };
  }
  getAbsoluteRotation() {
    return this.getAbsoluteTransform().decompose().rotation;
  }
  getTransform() {
    return this._getCache($t, this._getTransform);
  }
  _getTransform() {
    var t, e;
    const n = this._cache.get($t) || new ge.Transform();
    n.reset();
    const s = this.x(), a = this.y(), h = Et.Konva.getAngle(this.rotation()), c = (t = this.attrs.scaleX) !== null && t !== void 0 ? t : 1, u = (e = this.attrs.scaleY) !== null && e !== void 0 ? e : 1, f = this.attrs.skewX || 0, p = this.attrs.skewY || 0, v = this.attrs.offsetX || 0, _ = this.attrs.offsetY || 0;
    return (s !== 0 || a !== 0) && n.translate(s, a), h !== 0 && n.rotate(h), (f !== 0 || p !== 0) && n.skew(f, p), (c !== 1 || u !== 1) && n.scale(c, u), (v !== 0 || _ !== 0) && n.translate(-1 * v, -1 * _), n.dirty = !1, n;
  }
  clone(t) {
    let e = ge.Util.cloneObject(this.attrs), n, s, a, h, c;
    for (n in t)
      e[n] = t[n];
    const u = new this.constructor(e);
    for (n in this.eventListeners)
      for (s = this.eventListeners[n], a = s.length, h = 0; h < a; h++)
        c = s[h], c.name.indexOf(Od) < 0 && (u.eventListeners[n] || (u.eventListeners[n] = []), u.eventListeners[n].push(c));
    return u;
  }
  _toKonvaCanvas(t) {
    t = t || {};
    const e = this.getClientRect(), n = this.getStage(), s = t.x !== void 0 ? t.x : Math.floor(e.x), a = t.y !== void 0 ? t.y : Math.floor(e.y), h = t.pixelRatio || 1, c = new Pi.SceneCanvas({
      width: t.width || Math.ceil(e.width) || (n ? n.width() : 0),
      height: t.height || Math.ceil(e.height) || (n ? n.height() : 0),
      pixelRatio: h
    }), u = c.getContext(), f = new Pi.SceneCanvas({
      width: c.width / c.pixelRatio + Math.abs(s),
      height: c.height / c.pixelRatio + Math.abs(a),
      pixelRatio: c.pixelRatio
    });
    return t.imageSmoothingEnabled === !1 && (u._context.imageSmoothingEnabled = !1), u.save(), (s || a) && u.translate(-1 * s, -1 * a), this.drawScene(c, void 0, f), u.restore(), c;
  }
  toCanvas(t) {
    return this._toKonvaCanvas(t)._canvas;
  }
  toDataURL(t) {
    t = t || {};
    const e = t.mimeType || null, n = t.quality || null, s = this._toKonvaCanvas(t).toDataURL(e, n);
    return t.callback && t.callback(s), s;
  }
  toImage(t) {
    return new Promise((e, n) => {
      try {
        const s = t == null ? void 0 : t.callback;
        s && delete t.callback, ge.Util._urlToImage(this.toDataURL(t), function(a) {
          e(a), s == null || s(a);
        });
      } catch (s) {
        n(s);
      }
    });
  }
  toBlob(t) {
    return new Promise((e, n) => {
      try {
        const s = t == null ? void 0 : t.callback;
        s && delete t.callback, this.toCanvas(t).toBlob((a) => {
          e(a), s == null || s(a);
        }, t == null ? void 0 : t.mimeType, t == null ? void 0 : t.quality);
      } catch (s) {
        n(s);
      }
    });
  }
  setSize(t) {
    return this.width(t.width), this.height(t.height), this;
  }
  getSize() {
    return {
      width: this.width(),
      height: this.height()
    };
  }
  getClassName() {
    return this.className || this.nodeType;
  }
  getType() {
    return this.nodeType;
  }
  getDragDistance() {
    return this.attrs.dragDistance !== void 0 ? this.attrs.dragDistance : this.parent ? this.parent.getDragDistance() : Et.Konva.dragDistance;
  }
  _off(t, e, n) {
    let s = this.eventListeners[t], a, h, c;
    for (a = 0; a < s.length; a++)
      if (h = s[a].name, c = s[a].handler, (h !== "konva" || e === "konva") && (!e || h === e) && (!n || n === c)) {
        if (s.splice(a, 1), s.length === 0) {
          delete this.eventListeners[t];
          break;
        }
        a--;
      }
  }
  _fireChangeEvent(t, e, n) {
    this._fire(t + Td, {
      oldVal: e,
      newVal: n
    });
  }
  addName(t) {
    if (!this.hasName(t)) {
      const e = this.name(), n = e ? e + " " + t : t;
      this.name(n);
    }
    return this;
  }
  hasName(t) {
    if (!t)
      return !1;
    const e = this.name();
    return e ? (e || "").split(/\s/g).indexOf(t) !== -1 : !1;
  }
  removeName(t) {
    const e = (this.name() || "").split(/\s/g), n = e.indexOf(t);
    return n !== -1 && (e.splice(n, 1), this.name(e.join(" "))), this;
  }
  setAttr(t, e) {
    const n = this[Xa + ge.Util._capitalize(t)];
    return ge.Util._isFunction(n) ? n.call(this, e) : this._setAttr(t, e), this;
  }
  _requestDraw() {
    if (Et.Konva.autoDrawEnabled) {
      const t = this.getLayer() || this.getStage();
      t == null || t.batchDraw();
    }
  }
  _setAttr(t, e) {
    const n = this.attrs[t];
    n === e && !ge.Util.isObject(e) || (e == null ? delete this.attrs[t] : this.attrs[t] = e, this._shouldFireChangeEvents && this._fireChangeEvent(t, n, e), this._requestDraw());
  }
  _setComponentAttr(t, e, n) {
    let s;
    n !== void 0 && (s = this.attrs[t], s || (this.attrs[t] = this.getAttr(t)), this.attrs[t][e] = n, this._fireChangeEvent(t, s, n));
  }
  _fireAndBubble(t, e, n) {
    if (e && this.nodeType === qa && (e.target = this), !((t === Ya || t === Ka) && (n && (this === n || this.isAncestorOf && this.isAncestorOf(n)) || this.nodeType === "Stage" && !n))) {
      this._fire(t, e);
      const a = (t === Ya || t === Ka) && n && n.isAncestorOf && n.isAncestorOf(this) && !n.isAncestorOf(this.parent);
      (e && !e.cancelBubble || !e) && this.parent && this.parent.isListening() && !a && (n && n.parent ? this._fireAndBubble.call(this.parent, t, e, n) : this._fireAndBubble.call(this.parent, t, e));
    }
  }
  _getProtoListeners(t) {
    var e, n, s;
    const a = (e = this._cache.get(lr)) !== null && e !== void 0 ? e : {};
    let h = a == null ? void 0 : a[t];
    if (h === void 0) {
      h = [];
      let c = Object.getPrototypeOf(this);
      for (; c; ) {
        const u = (s = (n = c.eventListeners) === null || n === void 0 ? void 0 : n[t]) !== null && s !== void 0 ? s : [];
        h.push(...u), c = Object.getPrototypeOf(c);
      }
      a[t] = h, this._cache.set(lr, a);
    }
    return h;
  }
  _fire(t, e) {
    e = e || {}, e.currentTarget = this, e.type = t;
    const n = this._getProtoListeners(t);
    if (n)
      for (var s = 0; s < n.length; s++)
        n[s].handler.call(this, e);
    const a = this.eventListeners[t];
    if (a)
      for (var s = 0; s < a.length; s++)
        a[s].handler.call(this, e);
  }
  draw() {
    return this.drawScene(), this.drawHit(), this;
  }
  _createDragElement(t) {
    const e = t ? t.pointerId : void 0, n = this.getStage(), s = this.getAbsolutePosition();
    if (!n)
      return;
    const a = n._getPointerById(e) || n._changedPointerPositions[0] || s;
    Ze.DD._dragElements.set(this._id, {
      node: this,
      startPointerPos: a,
      offset: {
        x: a.x - s.x,
        y: a.y - s.y
      },
      dragStatus: "ready",
      pointerId: e
    });
  }
  startDrag(t, e = !0) {
    Ze.DD._dragElements.has(this._id) || this._createDragElement(t);
    const n = Ze.DD._dragElements.get(this._id);
    n.dragStatus = "dragging", this.fire("dragstart", {
      type: "dragstart",
      target: this,
      evt: t && t.evt
    }, e);
  }
  _setDragPosition(t, e) {
    const n = this.getStage()._getPointerById(e.pointerId);
    if (!n)
      return;
    let s = {
      x: n.x - e.offset.x,
      y: n.y - e.offset.y
    };
    const a = this.dragBoundFunc();
    if (a !== void 0) {
      const h = a.call(this, s, t);
      h ? s = h : ge.Util.warn("dragBoundFunc did not return any value. That is unexpected behavior. You must return new absolute position from dragBoundFunc.");
    }
    (!this._lastPos || this._lastPos.x !== s.x || this._lastPos.y !== s.y) && (this.setAbsolutePosition(s), this._requestDraw()), this._lastPos = s;
  }
  stopDrag(t) {
    const e = Ze.DD._dragElements.get(this._id);
    e && (e.dragStatus = "stopped"), Ze.DD._endDragBefore(t), Ze.DD._endDragAfter(t);
  }
  setDraggable(t) {
    this._setAttr("draggable", t), this._dragChange();
  }
  isDragging() {
    const t = Ze.DD._dragElements.get(this._id);
    return t ? t.dragStatus === "dragging" : !1;
  }
  _listenDrag() {
    this._dragCleanup(), this.on("mousedown.konva touchstart.konva", function(t) {
      if (!(!(t.evt.button !== void 0) || Et.Konva.dragButtons.indexOf(t.evt.button) >= 0) || this.isDragging())
        return;
      let s = !1;
      Ze.DD._dragElements.forEach((a) => {
        this.isAncestorOf(a.node) && (s = !0);
      }), s || this._createDragElement(t);
    });
  }
  _dragChange() {
    if (this.attrs.draggable)
      this._listenDrag();
    else {
      if (this._dragCleanup(), !this.getStage())
        return;
      const e = Ze.DD._dragElements.get(this._id), n = e && e.dragStatus === "dragging", s = e && e.dragStatus === "ready";
      n ? this.stopDrag() : s && Ze.DD._dragElements.delete(this._id);
    }
  }
  _dragCleanup() {
    this.off("mousedown.konva"), this.off("touchstart.konva");
  }
  isClientRectOnScreen(t = { x: 0, y: 0 }) {
    const e = this.getStage();
    if (!e)
      return !1;
    const n = {
      x: -t.x,
      y: -t.y,
      width: e.width() + 2 * t.x,
      height: e.height() + 2 * t.y
    };
    return ge.Util.haveIntersection(n, this.getClientRect());
  }
  static create(t, e) {
    return ge.Util._isString(t) && (t = JSON.parse(t)), this._createNode(t, e);
  }
  static _createNode(t, e) {
    let n = ce.prototype.getClassName.call(t), s = t.children, a, h, c;
    e && (t.attrs.container = e), Et.Konva[n] || (ge.Util.warn('Can not find a node with class name "' + n + '". Fallback to "Shape".'), n = "Shape");
    const u = Et.Konva[n];
    if (a = new u(t.attrs), s)
      for (h = s.length, c = 0; c < h; c++)
        a.add(ce._createNode(s[c]));
    return a;
  }
}
Pe.Node = ce;
ce.prototype.nodeType = "Node";
ce.prototype._attrsAffectingSize = [];
ce.prototype.eventListeners = {};
ce.prototype.on.call(ce.prototype, Rd, function() {
  if (this._batchingTransformChange) {
    this._needClearTransformCache = !0;
    return;
  }
  this._clearCache($t), this._clearSelfAndDescendantCache(pt);
});
ce.prototype.on.call(ce.prototype, "visibleChange.konva", function() {
  this._clearSelfAndDescendantCache(rs);
});
ce.prototype.on.call(ce.prototype, "listeningChange.konva", function() {
  this._clearSelfAndDescendantCache(is);
});
ce.prototype.on.call(ce.prototype, "opacityChange.konva", function() {
  this._clearSelfAndDescendantCache(pr);
});
const Ce = Ii.Factory.addGetterSetter;
Ce(ce, "zIndex");
Ce(ce, "absolutePosition");
Ce(ce, "position");
Ce(ce, "x", 0, (0, Fe.getNumberValidator)());
Ce(ce, "y", 0, (0, Fe.getNumberValidator)());
Ce(ce, "globalCompositeOperation", "source-over", (0, Fe.getStringValidator)());
Ce(ce, "opacity", 1, (0, Fe.getNumberValidator)());
Ce(ce, "name", "", (0, Fe.getStringValidator)());
Ce(ce, "id", "", (0, Fe.getStringValidator)());
Ce(ce, "rotation", 0, (0, Fe.getNumberValidator)());
Ii.Factory.addComponentsGetterSetter(ce, "scale", ["x", "y"]);
Ce(ce, "scaleX", 1, (0, Fe.getNumberValidator)());
Ce(ce, "scaleY", 1, (0, Fe.getNumberValidator)());
Ii.Factory.addComponentsGetterSetter(ce, "skew", ["x", "y"]);
Ce(ce, "skewX", 0, (0, Fe.getNumberValidator)());
Ce(ce, "skewY", 0, (0, Fe.getNumberValidator)());
Ii.Factory.addComponentsGetterSetter(ce, "offset", ["x", "y"]);
Ce(ce, "offsetX", 0, (0, Fe.getNumberValidator)());
Ce(ce, "offsetY", 0, (0, Fe.getNumberValidator)());
Ce(ce, "dragDistance", void 0, (0, Fe.getNumberValidator)());
Ce(ce, "width", 0, (0, Fe.getNumberValidator)());
Ce(ce, "height", 0, (0, Fe.getNumberValidator)());
Ce(ce, "listening", !0, (0, Fe.getBooleanValidator)());
Ce(ce, "preventDefault", !0, (0, Fe.getBooleanValidator)());
Ce(ce, "filters", void 0, function(i) {
  return this._filterUpToDate = !1, i;
});
Ce(ce, "visible", !0, (0, Fe.getBooleanValidator)());
Ce(ce, "transformsEnabled", "all", (0, Fe.getStringValidator)());
Ce(ce, "size");
Ce(ce, "dragBoundFunc");
Ce(ce, "draggable", !1, (0, Fe.getBooleanValidator)());
Ii.Factory.backCompat(ce, {
  rotateDeg: "rotate",
  setRotationDeg: "setRotation",
  getRotationDeg: "getRotation"
});
var Ut = {};
Object.defineProperty(Ut, "__esModule", { value: !0 });
Ut.Container = void 0;
const hi = fe, Ln = Pe, Pr = oe;
class Bt extends Ln.Node {
  constructor() {
    super(...arguments), this.children = [];
  }
  getChildren(t) {
    if (!t)
      return this.children || [];
    const e = this.children || [], n = [];
    return e.forEach(function(s) {
      t(s) && n.push(s);
    }), n;
  }
  hasChildren() {
    return this.getChildren().length > 0;
  }
  removeChildren() {
    return this.getChildren().forEach((t) => {
      t.parent = null, t.index = 0, t.remove();
    }), this.children = [], this._requestDraw(), this;
  }
  destroyChildren() {
    return this.getChildren().forEach((t) => {
      t.parent = null, t.index = 0, t.destroy();
    }), this.children = [], this._requestDraw(), this;
  }
  add(...t) {
    if (t.length === 0)
      return this;
    if (t.length > 1) {
      for (let n = 0; n < t.length; n++)
        this.add(t[n]);
      return this;
    }
    const e = t[0];
    return e.getParent() ? (e.moveTo(this), this) : (this._validateAdd(e), e.index = this.getChildren().length, e.parent = this, e._clearCaches(), this.getChildren().push(e), this._fire("add", {
      child: e
    }), this._requestDraw(), this);
  }
  destroy() {
    return this.hasChildren() && this.destroyChildren(), super.destroy(), this;
  }
  find(t) {
    return this._generalFind(t, !1);
  }
  findOne(t) {
    const e = this._generalFind(t, !0);
    return e.length > 0 ? e[0] : void 0;
  }
  _generalFind(t, e) {
    const n = [];
    return this._descendants((s) => {
      const a = s._isMatch(t);
      return a && n.push(s), !!(a && e);
    }), n;
  }
  _descendants(t) {
    let e = !1;
    const n = this.getChildren();
    for (const s of n) {
      if (e = t(s), e)
        return !0;
      if (s.hasChildren() && (e = s._descendants(t), e))
        return !0;
    }
    return !1;
  }
  toObject() {
    const t = Ln.Node.prototype.toObject.call(this);
    return t.children = [], this.getChildren().forEach((e) => {
      t.children.push(e.toObject());
    }), t;
  }
  isAncestorOf(t) {
    let e = t.getParent();
    for (; e; ) {
      if (e._id === this._id)
        return !0;
      e = e.getParent();
    }
    return !1;
  }
  clone(t) {
    const e = Ln.Node.prototype.clone.call(this, t);
    return this.getChildren().forEach(function(n) {
      e.add(n.clone());
    }), e;
  }
  getAllIntersections(t) {
    const e = [];
    return this.find("Shape").forEach((n) => {
      n.isVisible() && n.intersects(t) && e.push(n);
    }), e;
  }
  _clearSelfAndDescendantCache(t) {
    var e;
    super._clearSelfAndDescendantCache(t), !this.isCached() && ((e = this.children) === null || e === void 0 || e.forEach(function(n) {
      n._clearSelfAndDescendantCache(t);
    }));
  }
  _setChildrenIndices() {
    var t;
    (t = this.children) === null || t === void 0 || t.forEach(function(e, n) {
      e.index = n;
    }), this._requestDraw();
  }
  drawScene(t, e, n) {
    const s = this.getLayer(), a = t || s && s.getCanvas(), h = a && a.getContext(), c = this._getCanvasCache(), u = c && c.scene, f = a && a.isCache;
    if (!this.isVisible() && !f)
      return this;
    if (u) {
      h.save();
      const p = this.getAbsoluteTransform(e).getMatrix();
      h.transform(p[0], p[1], p[2], p[3], p[4], p[5]), this._drawCachedSceneCanvas(h), h.restore();
    } else
      this._drawChildren("drawScene", a, e, n);
    return this;
  }
  drawHit(t, e) {
    if (!this.shouldDrawHit(e))
      return this;
    const n = this.getLayer(), s = t || n && n.hitCanvas, a = s && s.getContext(), h = this._getCanvasCache();
    if (h && h.hit) {
      a.save();
      const u = this.getAbsoluteTransform(e).getMatrix();
      a.transform(u[0], u[1], u[2], u[3], u[4], u[5]), this._drawCachedHitCanvas(a), a.restore();
    } else
      this._drawChildren("drawHit", s, e);
    return this;
  }
  _drawChildren(t, e, n, s) {
    var a;
    const h = e && e.getContext(), c = this.clipWidth(), u = this.clipHeight(), f = this.clipFunc(), p = typeof c == "number" && typeof u == "number" || f, v = n === this;
    if (p) {
      h.save();
      const m = this.getAbsoluteTransform(n);
      let y = m.getMatrix();
      h.transform(y[0], y[1], y[2], y[3], y[4], y[5]), h.beginPath();
      let C;
      if (f)
        C = f.call(this, h, this);
      else {
        const S = this.clipX(), P = this.clipY();
        h.rect(S || 0, P || 0, c, u);
      }
      h.clip.apply(h, C), y = m.copy().invert().getMatrix(), h.transform(y[0], y[1], y[2], y[3], y[4], y[5]);
    }
    const _ = !v && this.globalCompositeOperation() !== "source-over" && t === "drawScene";
    _ && (h.save(), h._applyGlobalCompositeOperation(this)), (a = this.children) === null || a === void 0 || a.forEach(function(m) {
      m[t](e, n, s);
    }), _ && h.restore(), p && h.restore();
  }
  getClientRect(t = {}) {
    var e;
    const n = t.skipTransform, s = t.relativeTo;
    let a, h, c, u, f = {
      x: 1 / 0,
      y: 1 / 0,
      width: 0,
      height: 0
    };
    const p = this;
    (e = this.children) === null || e === void 0 || e.forEach(function(m) {
      if (!m.visible())
        return;
      const y = m.getClientRect({
        relativeTo: p,
        skipShadow: t.skipShadow,
        skipStroke: t.skipStroke
      });
      y.width === 0 && y.height === 0 || (a === void 0 ? (a = y.x, h = y.y, c = y.x + y.width, u = y.y + y.height) : (a = Math.min(a, y.x), h = Math.min(h, y.y), c = Math.max(c, y.x + y.width), u = Math.max(u, y.y + y.height)));
    });
    const v = this.find("Shape");
    let _ = !1;
    for (let m = 0; m < v.length; m++)
      if (v[m]._isVisible(this)) {
        _ = !0;
        break;
      }
    return _ && a !== void 0 ? f = {
      x: a,
      y: h,
      width: c - a,
      height: u - h
    } : f = {
      x: 0,
      y: 0,
      width: 0,
      height: 0
    }, n ? f : this._transformedRect(f, s);
  }
}
Ut.Container = Bt;
hi.Factory.addComponentsGetterSetter(Bt, "clip", [
  "x",
  "y",
  "width",
  "height"
]);
hi.Factory.addGetterSetter(Bt, "clipX", void 0, (0, Pr.getNumberValidator)());
hi.Factory.addGetterSetter(Bt, "clipY", void 0, (0, Pr.getNumberValidator)());
hi.Factory.addGetterSetter(Bt, "clipWidth", void 0, (0, Pr.getNumberValidator)());
hi.Factory.addGetterSetter(Bt, "clipHeight", void 0, (0, Pr.getNumberValidator)());
hi.Factory.addGetterSetter(Bt, "clipFunc");
var cl = {}, Pt = {};
Object.defineProperty(Pt, "__esModule", { value: !0 });
Pt.getCapturedShape = Md;
Pt.createEvent = ms;
Pt.hasPointerCapture = Gd;
Pt.setPointerCapture = Id;
Pt.releaseCapture = fl;
const Ld = ue, Fi = /* @__PURE__ */ new Map(), ul = Ld.Konva._global.PointerEvent !== void 0;
function Md(i) {
  return Fi.get(i);
}
function ms(i) {
  return {
    evt: i,
    pointerId: i.pointerId
  };
}
function Gd(i, t) {
  return Fi.get(i) === t;
}
function Id(i, t) {
  fl(i), t.getStage() && (Fi.set(i, t), ul && t._fire("gotpointercapture", ms(new PointerEvent("gotpointercapture"))));
}
function fl(i, t) {
  const e = Fi.get(i);
  if (!e)
    return;
  const n = e.getStage();
  n && n.content, Fi.delete(i), ul && e._fire("lostpointercapture", ms(new PointerEvent("lostpointercapture")));
}
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.Stage = i.stages = void 0;
  const t = Ae, e = fe, n = Ut, s = ue, a = nt, h = kr, c = ue, u = Pt, f = "Stage", p = "string", v = "px", _ = "mouseout", m = "mouseleave", y = "mouseover", C = "mouseenter", S = "mousemove", P = "mousedown", F = "mouseup", b = "pointermove", E = "pointerdown", T = "pointerup", O = "pointercancel", B = "lostpointercapture", A = "pointerout", G = "pointerleave", $ = "pointerover", L = "pointerenter", I = "contextmenu", Y = "touchstart", ee = "touchend", K = "touchmove", re = "touchcancel", le = "wheel", V = 5, Q = [
    [C, "_pointerenter"],
    [P, "_pointerdown"],
    [S, "_pointermove"],
    [F, "_pointerup"],
    [m, "_pointerleave"],
    [Y, "_pointerdown"],
    [K, "_pointermove"],
    [ee, "_pointerup"],
    [re, "_pointercancel"],
    [y, "_pointerover"],
    [le, "_wheel"],
    [I, "_contextmenu"],
    [E, "_pointerdown"],
    [b, "_pointermove"],
    [T, "_pointerup"],
    [O, "_pointercancel"],
    [B, "_lostpointercapture"]
  ], z = {
    mouse: {
      [A]: _,
      [G]: m,
      [$]: y,
      [L]: C,
      [b]: S,
      [E]: P,
      [T]: F,
      [O]: "mousecancel",
      pointerclick: "click",
      pointerdblclick: "dblclick"
    },
    touch: {
      [A]: "touchout",
      [G]: "touchleave",
      [$]: "touchover",
      [L]: "touchenter",
      [b]: K,
      [E]: Y,
      [T]: ee,
      [O]: re,
      pointerclick: "tap",
      pointerdblclick: "dbltap"
    },
    pointer: {
      [A]: A,
      [G]: G,
      [$]: $,
      [L]: L,
      [b]: b,
      [E]: E,
      [T]: T,
      [O]: O,
      pointerclick: "pointerclick",
      pointerdblclick: "pointerdblclick"
    }
  }, se = (Se) => Se.indexOf("pointer") >= 0 ? "pointer" : Se.indexOf("touch") >= 0 ? "touch" : "mouse", q = (Se) => {
    const N = se(Se);
    if (N === "pointer")
      return s.Konva.pointerEventsEnabled && z.pointer;
    if (N === "touch")
      return z.touch;
    if (N === "mouse")
      return z.mouse;
  };
  function ne(Se = {}) {
    return (Se.clipFunc || Se.clipWidth || Se.clipHeight) && t.Util.warn("Stage does not support clipping. Please use clip for Layers or Groups."), Se;
  }
  const he = "Pointer position is missing and not registered by the stage. Looks like it is outside of the stage container. You can set it manually from event: stage.setPointersPositions(event);";
  i.stages = [];
  class ke extends n.Container {
    constructor(N) {
      super(ne(N)), this._pointerPositions = [], this._changedPointerPositions = [], this._buildDOM(), this._bindContentEvents(), i.stages.push(this), this.on("widthChange.konva heightChange.konva", this._resizeDOM), this.on("visibleChange.konva", this._checkVisibility), this.on("clipWidthChange.konva clipHeightChange.konva clipFuncChange.konva", () => {
        ne(this.attrs);
      }), this._checkVisibility();
    }
    _validateAdd(N) {
      const H = N.getType() === "Layer", ie = N.getType() === "FastLayer";
      H || ie || t.Util.throw("You may only add layers to the stage.");
    }
    _checkVisibility() {
      if (!this.content)
        return;
      const N = this.visible() ? "" : "none";
      this.content.style.display = N;
    }
    setContainer(N) {
      if (typeof N === p) {
        if (N.charAt(0) === ".") {
          const ie = N.slice(1);
          N = document.getElementsByClassName(ie)[0];
        } else {
          var H;
          N.charAt(0) !== "#" ? H = N : H = N.slice(1), N = document.getElementById(H);
        }
        if (!N)
          throw "Can not find container in document with id " + H;
      }
      return this._setAttr("container", N), this.content && (this.content.parentElement && this.content.parentElement.removeChild(this.content), N.appendChild(this.content)), this;
    }
    shouldDrawHit() {
      return !0;
    }
    clear() {
      const N = this.children, H = N.length;
      for (let ie = 0; ie < H; ie++)
        N[ie].clear();
      return this;
    }
    clone(N) {
      return N || (N = {}), N.container = typeof document < "u" && document.createElement("div"), n.Container.prototype.clone.call(this, N);
    }
    destroy() {
      super.destroy();
      const N = this.content;
      N && t.Util._isInDocument(N) && this.container().removeChild(N);
      const H = i.stages.indexOf(this);
      return H > -1 && i.stages.splice(H, 1), t.Util.releaseCanvas(this.bufferCanvas._canvas, this.bufferHitCanvas._canvas), this;
    }
    getPointerPosition() {
      const N = this._pointerPositions[0] || this._changedPointerPositions[0];
      return N ? {
        x: N.x,
        y: N.y
      } : (t.Util.warn(he), null);
    }
    _getPointerById(N) {
      return this._pointerPositions.find((H) => H.id === N);
    }
    getPointersPositions() {
      return this._pointerPositions;
    }
    getStage() {
      return this;
    }
    getContent() {
      return this.content;
    }
    _toKonvaCanvas(N) {
      N = N || {}, N.x = N.x || 0, N.y = N.y || 0, N.width = N.width || this.width(), N.height = N.height || this.height();
      const H = new a.SceneCanvas({
        width: N.width,
        height: N.height,
        pixelRatio: N.pixelRatio || 1
      }), ie = H.getContext()._context, be = this.children;
      return (N.x || N.y) && ie.translate(-1 * N.x, -1 * N.y), be.forEach(function(me) {
        if (!me.isVisible())
          return;
        const $e = me._toKonvaCanvas(N);
        ie.drawImage($e._canvas, N.x, N.y, $e.getWidth() / $e.getPixelRatio(), $e.getHeight() / $e.getPixelRatio());
      }), H;
    }
    getIntersection(N) {
      if (!N)
        return null;
      const H = this.children, ie = H.length, be = ie - 1;
      for (let me = be; me >= 0; me--) {
        const $e = H[me].getIntersection(N);
        if ($e)
          return $e;
      }
      return null;
    }
    _resizeDOM() {
      const N = this.width(), H = this.height();
      this.content && (this.content.style.width = N + v, this.content.style.height = H + v), this.bufferCanvas.setSize(N, H), this.bufferHitCanvas.setSize(N, H), this.children.forEach((ie) => {
        ie.setSize({ width: N, height: H }), ie.draw();
      });
    }
    add(N, ...H) {
      if (arguments.length > 1) {
        for (let be = 0; be < arguments.length; be++)
          this.add(arguments[be]);
        return this;
      }
      super.add(N);
      const ie = this.children.length;
      return ie > V && t.Util.warn("The stage has " + ie + " layers. Recommended maximum number of layers is 3-5. Adding more layers into the stage may drop the performance. Rethink your tree structure, you can use Konva.Group."), N.setSize({ width: this.width(), height: this.height() }), N.draw(), s.Konva.isBrowser && this.content.appendChild(N.canvas._canvas), this;
    }
    getParent() {
      return null;
    }
    getLayer() {
      return null;
    }
    hasPointerCapture(N) {
      return u.hasPointerCapture(N, this);
    }
    setPointerCapture(N) {
      u.setPointerCapture(N, this);
    }
    releaseCapture(N) {
      u.releaseCapture(N, this);
    }
    getLayers() {
      return this.children;
    }
    _bindContentEvents() {
      s.Konva.isBrowser && Q.forEach(([N, H]) => {
        this.content.addEventListener(N, (ie) => {
          this[H](ie);
        }, { passive: !1 });
      });
    }
    _pointerenter(N) {
      this.setPointersPositions(N);
      const H = q(N.type);
      H && this._fire(H.pointerenter, {
        evt: N,
        target: this,
        currentTarget: this
      });
    }
    _pointerover(N) {
      this.setPointersPositions(N);
      const H = q(N.type);
      H && this._fire(H.pointerover, {
        evt: N,
        target: this,
        currentTarget: this
      });
    }
    _getTargetShape(N) {
      let H = this[N + "targetShape"];
      return H && !H.getStage() && (H = null), H;
    }
    _pointerleave(N) {
      const H = q(N.type), ie = se(N.type);
      if (!H)
        return;
      this.setPointersPositions(N);
      const be = this._getTargetShape(ie), me = !(s.Konva.isDragging() || s.Konva.isTransforming()) || s.Konva.hitOnDragEnabled;
      be && me ? (be._fireAndBubble(H.pointerout, { evt: N }), be._fireAndBubble(H.pointerleave, { evt: N }), this._fire(H.pointerleave, {
        evt: N,
        target: this,
        currentTarget: this
      }), this[ie + "targetShape"] = null) : me && (this._fire(H.pointerleave, {
        evt: N,
        target: this,
        currentTarget: this
      }), this._fire(H.pointerout, {
        evt: N,
        target: this,
        currentTarget: this
      })), this.pointerPos = null, this._pointerPositions = [];
    }
    _pointerdown(N) {
      const H = q(N.type), ie = se(N.type);
      if (!H)
        return;
      this.setPointersPositions(N);
      let be = !1;
      this._changedPointerPositions.forEach((me) => {
        const $e = this.getIntersection(me);
        if (h.DD.justDragged = !1, s.Konva["_" + ie + "ListenClick"] = !0, !$e || !$e.isListening()) {
          this[ie + "ClickStartShape"] = void 0;
          return;
        }
        s.Konva.capturePointerEventsEnabled && $e.setPointerCapture(me.id), this[ie + "ClickStartShape"] = $e, $e._fireAndBubble(H.pointerdown, {
          evt: N,
          pointerId: me.id
        }), be = !0;
        const Ge = N.type.indexOf("touch") >= 0;
        $e.preventDefault() && N.cancelable && Ge && N.preventDefault();
      }), be || this._fire(H.pointerdown, {
        evt: N,
        target: this,
        currentTarget: this,
        pointerId: this._pointerPositions[0].id
      });
    }
    _pointermove(N) {
      const H = q(N.type), ie = se(N.type);
      if (!H || (s.Konva.isDragging() && h.DD.node.preventDefault() && N.cancelable && N.preventDefault(), this.setPointersPositions(N), !(!(s.Konva.isDragging() || s.Konva.isTransforming()) || s.Konva.hitOnDragEnabled)))
        return;
      const me = {};
      let $e = !1;
      const Ge = this._getTargetShape(ie);
      this._changedPointerPositions.forEach((He) => {
        const _e = u.getCapturedShape(He.id) || this.getIntersection(He), qe = He.id, Ye = { evt: N, pointerId: qe }, it = Ge !== _e;
        if (it && Ge && (Ge._fireAndBubble(H.pointerout, { ...Ye }, _e), Ge._fireAndBubble(H.pointerleave, { ...Ye }, _e)), _e) {
          if (me[_e._id])
            return;
          me[_e._id] = !0;
        }
        _e && _e.isListening() ? ($e = !0, it && (_e._fireAndBubble(H.pointerover, { ...Ye }, Ge), _e._fireAndBubble(H.pointerenter, { ...Ye }, Ge), this[ie + "targetShape"] = _e), _e._fireAndBubble(H.pointermove, { ...Ye })) : Ge && (this._fire(H.pointerover, {
          evt: N,
          target: this,
          currentTarget: this,
          pointerId: qe
        }), this[ie + "targetShape"] = null);
      }), $e || this._fire(H.pointermove, {
        evt: N,
        target: this,
        currentTarget: this,
        pointerId: this._changedPointerPositions[0].id
      });
    }
    _pointerup(N) {
      const H = q(N.type), ie = se(N.type);
      if (!H)
        return;
      this.setPointersPositions(N);
      const be = this[ie + "ClickStartShape"], me = this[ie + "ClickEndShape"], $e = {};
      let Ge = !1;
      this._changedPointerPositions.forEach((He) => {
        const _e = u.getCapturedShape(He.id) || this.getIntersection(He);
        if (_e) {
          if (_e.releaseCapture(He.id), $e[_e._id])
            return;
          $e[_e._id] = !0;
        }
        const qe = He.id, Ye = { evt: N, pointerId: qe };
        let it = !1;
        s.Konva["_" + ie + "InDblClickWindow"] ? (it = !0, clearTimeout(this[ie + "DblTimeout"])) : h.DD.justDragged || (s.Konva["_" + ie + "InDblClickWindow"] = !0, clearTimeout(this[ie + "DblTimeout"])), this[ie + "DblTimeout"] = setTimeout(function() {
          s.Konva["_" + ie + "InDblClickWindow"] = !1;
        }, s.Konva.dblClickWindow), _e && _e.isListening() ? (Ge = !0, this[ie + "ClickEndShape"] = _e, _e._fireAndBubble(H.pointerup, { ...Ye }), s.Konva["_" + ie + "ListenClick"] && be && be === _e && (_e._fireAndBubble(H.pointerclick, { ...Ye }), it && me && me === _e && _e._fireAndBubble(H.pointerdblclick, { ...Ye }))) : (this[ie + "ClickEndShape"] = null, s.Konva["_" + ie + "ListenClick"] && this._fire(H.pointerclick, {
          evt: N,
          target: this,
          currentTarget: this,
          pointerId: qe
        }), it && this._fire(H.pointerdblclick, {
          evt: N,
          target: this,
          currentTarget: this,
          pointerId: qe
        }));
      }), Ge || this._fire(H.pointerup, {
        evt: N,
        target: this,
        currentTarget: this,
        pointerId: this._changedPointerPositions[0].id
      }), s.Konva["_" + ie + "ListenClick"] = !1, N.cancelable && ie !== "touch" && ie !== "pointer" && N.preventDefault();
    }
    _contextmenu(N) {
      this.setPointersPositions(N);
      const H = this.getIntersection(this.getPointerPosition());
      H && H.isListening() ? H._fireAndBubble(I, { evt: N }) : this._fire(I, {
        evt: N,
        target: this,
        currentTarget: this
      });
    }
    _wheel(N) {
      this.setPointersPositions(N);
      const H = this.getIntersection(this.getPointerPosition());
      H && H.isListening() ? H._fireAndBubble(le, { evt: N }) : this._fire(le, {
        evt: N,
        target: this,
        currentTarget: this
      });
    }
    _pointercancel(N) {
      this.setPointersPositions(N);
      const H = u.getCapturedShape(N.pointerId) || this.getIntersection(this.getPointerPosition());
      H && H._fireAndBubble(T, u.createEvent(N)), u.releaseCapture(N.pointerId);
    }
    _lostpointercapture(N) {
      u.releaseCapture(N.pointerId);
    }
    setPointersPositions(N) {
      const H = this._getContentPosition();
      let ie = null, be = null;
      N = N || window.event, N.touches !== void 0 ? (this._pointerPositions = [], this._changedPointerPositions = [], Array.prototype.forEach.call(N.touches, (me) => {
        this._pointerPositions.push({
          id: me.identifier,
          x: (me.clientX - H.left) / H.scaleX,
          y: (me.clientY - H.top) / H.scaleY
        });
      }), Array.prototype.forEach.call(N.changedTouches || N.touches, (me) => {
        this._changedPointerPositions.push({
          id: me.identifier,
          x: (me.clientX - H.left) / H.scaleX,
          y: (me.clientY - H.top) / H.scaleY
        });
      })) : (ie = (N.clientX - H.left) / H.scaleX, be = (N.clientY - H.top) / H.scaleY, this.pointerPos = {
        x: ie,
        y: be
      }, this._pointerPositions = [{ x: ie, y: be, id: t.Util._getFirstPointerId(N) }], this._changedPointerPositions = [
        { x: ie, y: be, id: t.Util._getFirstPointerId(N) }
      ]);
    }
    _setPointerPosition(N) {
      t.Util.warn('Method _setPointerPosition is deprecated. Use "stage.setPointersPositions(event)" instead.'), this.setPointersPositions(N);
    }
    _getContentPosition() {
      if (!this.content || !this.content.getBoundingClientRect)
        return {
          top: 0,
          left: 0,
          scaleX: 1,
          scaleY: 1
        };
      const N = this.content.getBoundingClientRect();
      return {
        top: N.top,
        left: N.left,
        scaleX: N.width / this.content.clientWidth || 1,
        scaleY: N.height / this.content.clientHeight || 1
      };
    }
    _buildDOM() {
      if (this.bufferCanvas = new a.SceneCanvas({
        width: this.width(),
        height: this.height()
      }), this.bufferHitCanvas = new a.HitCanvas({
        pixelRatio: 1,
        width: this.width(),
        height: this.height()
      }), !s.Konva.isBrowser)
        return;
      const N = this.container();
      if (!N)
        throw "Stage has no container. A container is required.";
      N.innerHTML = "", this.content = document.createElement("div"), this.content.style.position = "relative", this.content.style.userSelect = "none", this.content.className = "konvajs-content", this.content.setAttribute("role", "presentation"), N.appendChild(this.content), this._resizeDOM();
    }
    cache() {
      return t.Util.warn("Cache function is not allowed for stage. You may use cache only for layers, groups and shapes."), this;
    }
    clearCache() {
      return this;
    }
    batchDraw() {
      return this.getChildren().forEach(function(N) {
        N.batchDraw();
      }), this;
    }
  }
  i.Stage = ke, ke.prototype.nodeType = f, (0, c._registerNode)(ke), e.Factory.addGetterSetter(ke, "container"), s.Konva.isBrowser && document.addEventListener("visibilitychange", () => {
    i.stages.forEach((Se) => {
      Se.batchDraw();
    });
  });
})(cl);
var Di = {}, Ie = {};
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.Shape = i.shapes = void 0;
  const t = ue, e = Ae, n = fe, s = Pe, a = oe, h = ue, c = Pt, u = "hasShadow", f = "shadowRGBA", p = "patternImage", v = "linearGradient", _ = "radialGradient";
  let m;
  function y() {
    return m || (m = e.Util.createCanvasElement().getContext("2d"), m);
  }
  i.shapes = {};
  function C(G) {
    const $ = this.attrs.fillRule;
    $ ? G.fill($) : G.fill();
  }
  function S(G) {
    G.stroke();
  }
  function P(G) {
    const $ = this.attrs.fillRule;
    $ ? G.fill($) : G.fill();
  }
  function F(G) {
    G.stroke();
  }
  function b() {
    this._clearCache(u);
  }
  function E() {
    this._clearCache(f);
  }
  function T() {
    this._clearCache(p);
  }
  function O() {
    this._clearCache(v);
  }
  function B() {
    this._clearCache(_);
  }
  class A extends s.Node {
    constructor($) {
      super($);
      let L;
      for (; L = e.Util.getRandomColor(), !(L && !(L in i.shapes)); )
        ;
      this.colorKey = L, i.shapes[L] = this;
    }
    getContext() {
      return e.Util.warn("shape.getContext() method is deprecated. Please do not use it."), this.getLayer().getContext();
    }
    getCanvas() {
      return e.Util.warn("shape.getCanvas() method is deprecated. Please do not use it."), this.getLayer().getCanvas();
    }
    getSceneFunc() {
      return this.attrs.sceneFunc || this._sceneFunc;
    }
    getHitFunc() {
      return this.attrs.hitFunc || this._hitFunc;
    }
    hasShadow() {
      return this._getCache(u, this._hasShadow);
    }
    _hasShadow() {
      return this.shadowEnabled() && this.shadowOpacity() !== 0 && !!(this.shadowColor() || this.shadowBlur() || this.shadowOffsetX() || this.shadowOffsetY());
    }
    _getFillPattern() {
      return this._getCache(p, this.__getFillPattern);
    }
    __getFillPattern() {
      if (this.fillPatternImage()) {
        const L = y().createPattern(this.fillPatternImage(), this.fillPatternRepeat() || "repeat");
        if (L && L.setTransform) {
          const I = new e.Transform();
          I.translate(this.fillPatternX(), this.fillPatternY()), I.rotate(t.Konva.getAngle(this.fillPatternRotation())), I.scale(this.fillPatternScaleX(), this.fillPatternScaleY()), I.translate(-1 * this.fillPatternOffsetX(), -1 * this.fillPatternOffsetY());
          const Y = I.getMatrix(), ee = typeof DOMMatrix > "u" ? {
            a: Y[0],
            b: Y[1],
            c: Y[2],
            d: Y[3],
            e: Y[4],
            f: Y[5]
          } : new DOMMatrix(Y);
          L.setTransform(ee);
        }
        return L;
      }
    }
    _getLinearGradient() {
      return this._getCache(v, this.__getLinearGradient);
    }
    __getLinearGradient() {
      const $ = this.fillLinearGradientColorStops();
      if ($) {
        const L = y(), I = this.fillLinearGradientStartPoint(), Y = this.fillLinearGradientEndPoint(), ee = L.createLinearGradient(I.x, I.y, Y.x, Y.y);
        for (let K = 0; K < $.length; K += 2)
          ee.addColorStop($[K], $[K + 1]);
        return ee;
      }
    }
    _getRadialGradient() {
      return this._getCache(_, this.__getRadialGradient);
    }
    __getRadialGradient() {
      const $ = this.fillRadialGradientColorStops();
      if ($) {
        const L = y(), I = this.fillRadialGradientStartPoint(), Y = this.fillRadialGradientEndPoint(), ee = L.createRadialGradient(I.x, I.y, this.fillRadialGradientStartRadius(), Y.x, Y.y, this.fillRadialGradientEndRadius());
        for (let K = 0; K < $.length; K += 2)
          ee.addColorStop($[K], $[K + 1]);
        return ee;
      }
    }
    getShadowRGBA() {
      return this._getCache(f, this._getShadowRGBA);
    }
    _getShadowRGBA() {
      if (!this.hasShadow())
        return;
      const $ = e.Util.colorToRGBA(this.shadowColor());
      if ($)
        return "rgba(" + $.r + "," + $.g + "," + $.b + "," + $.a * (this.shadowOpacity() || 1) + ")";
    }
    hasFill() {
      return this._calculate("hasFill", [
        "fillEnabled",
        "fill",
        "fillPatternImage",
        "fillLinearGradientColorStops",
        "fillRadialGradientColorStops"
      ], () => this.fillEnabled() && !!(this.fill() || this.fillPatternImage() || this.fillLinearGradientColorStops() || this.fillRadialGradientColorStops()));
    }
    hasStroke() {
      return this._calculate("hasStroke", [
        "strokeEnabled",
        "strokeWidth",
        "stroke",
        "strokeLinearGradientColorStops"
      ], () => this.strokeEnabled() && this.strokeWidth() && !!(this.stroke() || this.strokeLinearGradientColorStops()));
    }
    hasHitStroke() {
      const $ = this.hitStrokeWidth();
      return $ === "auto" ? this.hasStroke() : this.strokeEnabled() && !!$;
    }
    intersects($) {
      const L = this.getStage();
      if (!L)
        return !1;
      const I = L.bufferHitCanvas;
      return I.getContext().clear(), this.drawHit(I, void 0, !0), I.context.getImageData(Math.round($.x), Math.round($.y), 1, 1).data[3] > 0;
    }
    destroy() {
      return s.Node.prototype.destroy.call(this), delete i.shapes[this.colorKey], delete this.colorKey, this;
    }
    _useBufferCanvas($) {
      var L;
      if (!((L = this.attrs.perfectDrawEnabled) !== null && L !== void 0 ? L : !0))
        return !1;
      const Y = $ || this.hasFill(), ee = this.hasStroke(), K = this.getAbsoluteOpacity() !== 1;
      if (Y && ee && K)
        return !0;
      const re = this.hasShadow(), le = this.shadowForStrokeEnabled();
      return !!(Y && ee && re && le);
    }
    setStrokeHitEnabled($) {
      e.Util.warn("strokeHitEnabled property is deprecated. Please use hitStrokeWidth instead."), $ ? this.hitStrokeWidth("auto") : this.hitStrokeWidth(0);
    }
    getStrokeHitEnabled() {
      return this.hitStrokeWidth() !== 0;
    }
    getSelfRect() {
      const $ = this.size();
      return {
        x: this._centroid ? -$.width / 2 : 0,
        y: this._centroid ? -$.height / 2 : 0,
        width: $.width,
        height: $.height
      };
    }
    getClientRect($ = {}) {
      let L = !1, I = this.getParent();
      for (; I; ) {
        if (I.isCached()) {
          L = !0;
          break;
        }
        I = I.getParent();
      }
      const Y = $.skipTransform, ee = $.relativeTo || L && this.getStage() || void 0, K = this.getSelfRect(), le = !$.skipStroke && this.hasStroke() && this.strokeWidth() || 0, V = K.width + le, Q = K.height + le, z = !$.skipShadow && this.hasShadow(), se = z ? this.shadowOffsetX() : 0, q = z ? this.shadowOffsetY() : 0, ne = V + Math.abs(se), he = Q + Math.abs(q), ke = z && this.shadowBlur() || 0, Se = ne + ke * 2, N = he + ke * 2, H = {
        width: Se,
        height: N,
        x: -(le / 2 + ke) + Math.min(se, 0) + K.x,
        y: -(le / 2 + ke) + Math.min(q, 0) + K.y
      };
      return Y ? H : this._transformedRect(H, ee);
    }
    drawScene($, L, I) {
      const Y = this.getLayer();
      let ee = $ || Y.getCanvas(), K = ee.getContext(), re = this._getCanvasCache(), le = this.getSceneFunc(), V = this.hasShadow(), Q, z;
      const se = ee.isCache, q = L === this;
      if (!this.isVisible() && !q)
        return this;
      if (re) {
        K.save();
        const he = this.getAbsoluteTransform(L).getMatrix();
        return K.transform(he[0], he[1], he[2], he[3], he[4], he[5]), this._drawCachedSceneCanvas(K), K.restore(), this;
      }
      if (!le)
        return this;
      if (K.save(), this._useBufferCanvas() && !se) {
        Q = this.getStage();
        const he = I || Q.bufferCanvas;
        z = he.getContext(), z.clear(), z.save(), z._applyLineJoin(this);
        var ne = this.getAbsoluteTransform(L).getMatrix();
        z.transform(ne[0], ne[1], ne[2], ne[3], ne[4], ne[5]), le.call(this, z, this), z.restore();
        const ke = he.pixelRatio;
        V && K._applyShadow(this), K._applyOpacity(this), K._applyGlobalCompositeOperation(this), K.drawImage(he._canvas, 0, 0, he.width / ke, he.height / ke);
      } else {
        if (K._applyLineJoin(this), !q) {
          var ne = this.getAbsoluteTransform(L).getMatrix();
          K.transform(ne[0], ne[1], ne[2], ne[3], ne[4], ne[5]), K._applyOpacity(this), K._applyGlobalCompositeOperation(this);
        }
        V && K._applyShadow(this), le.call(this, K, this);
      }
      return K.restore(), this;
    }
    drawHit($, L, I = !1) {
      if (!this.shouldDrawHit(L, I))
        return this;
      const Y = this.getLayer(), ee = $ || Y.hitCanvas, K = ee && ee.getContext(), re = this.hitFunc() || this.sceneFunc(), le = this._getCanvasCache(), V = le && le.hit;
      if (this.colorKey || e.Util.warn("Looks like your canvas has a destroyed shape in it. Do not reuse shape after you destroyed it. If you want to reuse shape you should call remove() instead of destroy()"), V) {
        K.save();
        const z = this.getAbsoluteTransform(L).getMatrix();
        return K.transform(z[0], z[1], z[2], z[3], z[4], z[5]), this._drawCachedHitCanvas(K), K.restore(), this;
      }
      if (!re)
        return this;
      if (K.save(), K._applyLineJoin(this), !(this === L)) {
        const z = this.getAbsoluteTransform(L).getMatrix();
        K.transform(z[0], z[1], z[2], z[3], z[4], z[5]);
      }
      return re.call(this, K, this), K.restore(), this;
    }
    drawHitFromCache($ = 0) {
      const L = this._getCanvasCache(), I = this._getCachedSceneCanvas(), Y = L.hit, ee = Y.getContext(), K = Y.getWidth(), re = Y.getHeight();
      ee.clear(), ee.drawImage(I._canvas, 0, 0, K, re);
      try {
        const le = ee.getImageData(0, 0, K, re), V = le.data, Q = V.length, z = e.Util._hexToRgb(this.colorKey);
        for (let se = 0; se < Q; se += 4)
          V[se + 3] > $ ? (V[se] = z.r, V[se + 1] = z.g, V[se + 2] = z.b, V[se + 3] = 255) : V[se + 3] = 0;
        ee.putImageData(le, 0, 0);
      } catch (le) {
        e.Util.error("Unable to draw hit graph from cached scene canvas. " + le.message);
      }
      return this;
    }
    hasPointerCapture($) {
      return c.hasPointerCapture($, this);
    }
    setPointerCapture($) {
      c.setPointerCapture($, this);
    }
    releaseCapture($) {
      c.releaseCapture($, this);
    }
  }
  i.Shape = A, A.prototype._fillFunc = C, A.prototype._strokeFunc = S, A.prototype._fillFuncHit = P, A.prototype._strokeFuncHit = F, A.prototype._centroid = !1, A.prototype.nodeType = "Shape", (0, h._registerNode)(A), A.prototype.eventListeners = {}, A.prototype.on.call(A.prototype, "shadowColorChange.konva shadowBlurChange.konva shadowOffsetChange.konva shadowOpacityChange.konva shadowEnabledChange.konva", b), A.prototype.on.call(A.prototype, "shadowColorChange.konva shadowOpacityChange.konva shadowEnabledChange.konva", E), A.prototype.on.call(A.prototype, "fillPriorityChange.konva fillPatternImageChange.konva fillPatternRepeatChange.konva fillPatternScaleXChange.konva fillPatternScaleYChange.konva fillPatternOffsetXChange.konva fillPatternOffsetYChange.konva fillPatternXChange.konva fillPatternYChange.konva fillPatternRotationChange.konva", T), A.prototype.on.call(A.prototype, "fillPriorityChange.konva fillLinearGradientColorStopsChange.konva fillLinearGradientStartPointXChange.konva fillLinearGradientStartPointYChange.konva fillLinearGradientEndPointXChange.konva fillLinearGradientEndPointYChange.konva", O), A.prototype.on.call(A.prototype, "fillPriorityChange.konva fillRadialGradientColorStopsChange.konva fillRadialGradientStartPointXChange.konva fillRadialGradientStartPointYChange.konva fillRadialGradientEndPointXChange.konva fillRadialGradientEndPointYChange.konva fillRadialGradientStartRadiusChange.konva fillRadialGradientEndRadiusChange.konva", B), n.Factory.addGetterSetter(A, "stroke", void 0, (0, a.getStringOrGradientValidator)()), n.Factory.addGetterSetter(A, "strokeWidth", 2, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "fillAfterStrokeEnabled", !1), n.Factory.addGetterSetter(A, "hitStrokeWidth", "auto", (0, a.getNumberOrAutoValidator)()), n.Factory.addGetterSetter(A, "strokeHitEnabled", !0, (0, a.getBooleanValidator)()), n.Factory.addGetterSetter(A, "perfectDrawEnabled", !0, (0, a.getBooleanValidator)()), n.Factory.addGetterSetter(A, "shadowForStrokeEnabled", !0, (0, a.getBooleanValidator)()), n.Factory.addGetterSetter(A, "lineJoin"), n.Factory.addGetterSetter(A, "lineCap"), n.Factory.addGetterSetter(A, "sceneFunc"), n.Factory.addGetterSetter(A, "hitFunc"), n.Factory.addGetterSetter(A, "dash"), n.Factory.addGetterSetter(A, "dashOffset", 0, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "shadowColor", void 0, (0, a.getStringValidator)()), n.Factory.addGetterSetter(A, "shadowBlur", 0, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "shadowOpacity", 1, (0, a.getNumberValidator)()), n.Factory.addComponentsGetterSetter(A, "shadowOffset", ["x", "y"]), n.Factory.addGetterSetter(A, "shadowOffsetX", 0, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "shadowOffsetY", 0, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "fillPatternImage"), n.Factory.addGetterSetter(A, "fill", void 0, (0, a.getStringOrGradientValidator)()), n.Factory.addGetterSetter(A, "fillPatternX", 0, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "fillPatternY", 0, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "fillLinearGradientColorStops"), n.Factory.addGetterSetter(A, "strokeLinearGradientColorStops"), n.Factory.addGetterSetter(A, "fillRadialGradientStartRadius", 0), n.Factory.addGetterSetter(A, "fillRadialGradientEndRadius", 0), n.Factory.addGetterSetter(A, "fillRadialGradientColorStops"), n.Factory.addGetterSetter(A, "fillPatternRepeat", "repeat"), n.Factory.addGetterSetter(A, "fillEnabled", !0), n.Factory.addGetterSetter(A, "strokeEnabled", !0), n.Factory.addGetterSetter(A, "shadowEnabled", !0), n.Factory.addGetterSetter(A, "dashEnabled", !0), n.Factory.addGetterSetter(A, "strokeScaleEnabled", !0), n.Factory.addGetterSetter(A, "fillPriority", "color"), n.Factory.addComponentsGetterSetter(A, "fillPatternOffset", ["x", "y"]), n.Factory.addGetterSetter(A, "fillPatternOffsetX", 0, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "fillPatternOffsetY", 0, (0, a.getNumberValidator)()), n.Factory.addComponentsGetterSetter(A, "fillPatternScale", ["x", "y"]), n.Factory.addGetterSetter(A, "fillPatternScaleX", 1, (0, a.getNumberValidator)()), n.Factory.addGetterSetter(A, "fillPatternScaleY", 1, (0, a.getNumberValidator)()), n.Factory.addComponentsGetterSetter(A, "fillLinearGradientStartPoint", [
    "x",
    "y"
  ]), n.Factory.addComponentsGetterSetter(A, "strokeLinearGradientStartPoint", [
    "x",
    "y"
  ]), n.Factory.addGetterSetter(A, "fillLinearGradientStartPointX", 0), n.Factory.addGetterSetter(A, "strokeLinearGradientStartPointX", 0), n.Factory.addGetterSetter(A, "fillLinearGradientStartPointY", 0), n.Factory.addGetterSetter(A, "strokeLinearGradientStartPointY", 0), n.Factory.addComponentsGetterSetter(A, "fillLinearGradientEndPoint", [
    "x",
    "y"
  ]), n.Factory.addComponentsGetterSetter(A, "strokeLinearGradientEndPoint", [
    "x",
    "y"
  ]), n.Factory.addGetterSetter(A, "fillLinearGradientEndPointX", 0), n.Factory.addGetterSetter(A, "strokeLinearGradientEndPointX", 0), n.Factory.addGetterSetter(A, "fillLinearGradientEndPointY", 0), n.Factory.addGetterSetter(A, "strokeLinearGradientEndPointY", 0), n.Factory.addComponentsGetterSetter(A, "fillRadialGradientStartPoint", [
    "x",
    "y"
  ]), n.Factory.addGetterSetter(A, "fillRadialGradientStartPointX", 0), n.Factory.addGetterSetter(A, "fillRadialGradientStartPointY", 0), n.Factory.addComponentsGetterSetter(A, "fillRadialGradientEndPoint", [
    "x",
    "y"
  ]), n.Factory.addGetterSetter(A, "fillRadialGradientEndPointX", 0), n.Factory.addGetterSetter(A, "fillRadialGradientEndPointY", 0), n.Factory.addGetterSetter(A, "fillPatternRotation", 0), n.Factory.addGetterSetter(A, "fillRule", void 0, (0, a.getStringValidator)()), n.Factory.backCompat(A, {
    dashArray: "dash",
    getDashArray: "getDash",
    setDashArray: "getDash",
    drawFunc: "sceneFunc",
    getDrawFunc: "getSceneFunc",
    setDrawFunc: "setSceneFunc",
    drawHitFunc: "hitFunc",
    getDrawHitFunc: "getHitFunc",
    setDrawHitFunc: "setHitFunc"
  });
})(Ie);
Object.defineProperty(Di, "__esModule", { value: !0 });
Di.Layer = void 0;
const gt = Ae, Mn = Ut, ri = Pe, _s = fe, Ja = nt, Dd = oe, Ud = Ie, Bd = ue, jd = "#", Vd = "beforeDraw", Hd = "draw", dl = [
  { x: 0, y: 0 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: 1, y: 1 },
  { x: -1, y: 1 }
], Wd = dl.length;
let ci = class extends Mn.Container {
  constructor(t) {
    super(t), this.canvas = new Ja.SceneCanvas(), this.hitCanvas = new Ja.HitCanvas({
      pixelRatio: 1
    }), this._waitingForDraw = !1, this.on("visibleChange.konva", this._checkVisibility), this._checkVisibility(), this.on("imageSmoothingEnabledChange.konva", this._setSmoothEnabled), this._setSmoothEnabled();
  }
  createPNGStream() {
    return this.canvas._canvas.createPNGStream();
  }
  getCanvas() {
    return this.canvas;
  }
  getNativeCanvasElement() {
    return this.canvas._canvas;
  }
  getHitCanvas() {
    return this.hitCanvas;
  }
  getContext() {
    return this.getCanvas().getContext();
  }
  clear(t) {
    return this.getContext().clear(t), this.getHitCanvas().getContext().clear(t), this;
  }
  setZIndex(t) {
    super.setZIndex(t);
    const e = this.getStage();
    return e && e.content && (e.content.removeChild(this.getNativeCanvasElement()), t < e.children.length - 1 ? e.content.insertBefore(this.getNativeCanvasElement(), e.children[t + 1].getCanvas()._canvas) : e.content.appendChild(this.getNativeCanvasElement())), this;
  }
  moveToTop() {
    ri.Node.prototype.moveToTop.call(this);
    const t = this.getStage();
    return t && t.content && (t.content.removeChild(this.getNativeCanvasElement()), t.content.appendChild(this.getNativeCanvasElement())), !0;
  }
  moveUp() {
    if (!ri.Node.prototype.moveUp.call(this))
      return !1;
    const e = this.getStage();
    return !e || !e.content ? !1 : (e.content.removeChild(this.getNativeCanvasElement()), this.index < e.children.length - 1 ? e.content.insertBefore(this.getNativeCanvasElement(), e.children[this.index + 1].getCanvas()._canvas) : e.content.appendChild(this.getNativeCanvasElement()), !0);
  }
  moveDown() {
    if (ri.Node.prototype.moveDown.call(this)) {
      const t = this.getStage();
      if (t) {
        const e = t.children;
        t.content && (t.content.removeChild(this.getNativeCanvasElement()), t.content.insertBefore(this.getNativeCanvasElement(), e[this.index + 1].getCanvas()._canvas));
      }
      return !0;
    }
    return !1;
  }
  moveToBottom() {
    if (ri.Node.prototype.moveToBottom.call(this)) {
      const t = this.getStage();
      if (t) {
        const e = t.children;
        t.content && (t.content.removeChild(this.getNativeCanvasElement()), t.content.insertBefore(this.getNativeCanvasElement(), e[1].getCanvas()._canvas));
      }
      return !0;
    }
    return !1;
  }
  getLayer() {
    return this;
  }
  remove() {
    const t = this.getNativeCanvasElement();
    return ri.Node.prototype.remove.call(this), t && t.parentNode && gt.Util._isInDocument(t) && t.parentNode.removeChild(t), this;
  }
  getStage() {
    return this.parent;
  }
  setSize({ width: t, height: e }) {
    return this.canvas.setSize(t, e), this.hitCanvas.setSize(t, e), this._setSmoothEnabled(), this;
  }
  _validateAdd(t) {
    const e = t.getType();
    e !== "Group" && e !== "Shape" && gt.Util.throw("You may only add groups and shapes to a layer.");
  }
  _toKonvaCanvas(t) {
    return t = t || {}, t.width = t.width || this.getWidth(), t.height = t.height || this.getHeight(), t.x = t.x !== void 0 ? t.x : this.x(), t.y = t.y !== void 0 ? t.y : this.y(), ri.Node.prototype._toKonvaCanvas.call(this, t);
  }
  _checkVisibility() {
    this.visible() ? this.canvas._canvas.style.display = "block" : this.canvas._canvas.style.display = "none";
  }
  _setSmoothEnabled() {
    this.getContext()._context.imageSmoothingEnabled = this.imageSmoothingEnabled();
  }
  getWidth() {
    if (this.parent)
      return this.parent.width();
  }
  setWidth() {
    gt.Util.warn('Can not change width of layer. Use "stage.width(value)" function instead.');
  }
  getHeight() {
    if (this.parent)
      return this.parent.height();
  }
  setHeight() {
    gt.Util.warn('Can not change height of layer. Use "stage.height(value)" function instead.');
  }
  batchDraw() {
    return this._waitingForDraw || (this._waitingForDraw = !0, gt.Util.requestAnimFrame(() => {
      this.draw(), this._waitingForDraw = !1;
    })), this;
  }
  getIntersection(t) {
    if (!this.isListening() || !this.isVisible())
      return null;
    let e = 1, n = !1;
    for (; ; ) {
      for (let s = 0; s < Wd; s++) {
        const a = dl[s], h = this._getIntersection({
          x: t.x + a.x * e,
          y: t.y + a.y * e
        }), c = h.shape;
        if (c)
          return c;
        if (n = !!h.antialiased, !h.antialiased)
          break;
      }
      if (n)
        e += 1;
      else
        return null;
    }
  }
  _getIntersection(t) {
    const e = this.hitCanvas.pixelRatio, n = this.hitCanvas.context.getImageData(Math.round(t.x * e), Math.round(t.y * e), 1, 1).data, s = n[3];
    if (s === 255) {
      const a = gt.Util._rgbToHex(n[0], n[1], n[2]), h = Ud.shapes[jd + a];
      return h ? {
        shape: h
      } : {
        antialiased: !0
      };
    } else if (s > 0)
      return {
        antialiased: !0
      };
    return {};
  }
  drawScene(t, e) {
    const n = this.getLayer(), s = t || n && n.getCanvas();
    return this._fire(Vd, {
      node: this
    }), this.clearBeforeDraw() && s.getContext().clear(), Mn.Container.prototype.drawScene.call(this, s, e), this._fire(Hd, {
      node: this
    }), this;
  }
  drawHit(t, e) {
    const n = this.getLayer(), s = t || n && n.hitCanvas;
    return n && n.clearBeforeDraw() && n.getHitCanvas().getContext().clear(), Mn.Container.prototype.drawHit.call(this, s, e), this;
  }
  enableHitGraph() {
    return this.hitGraphEnabled(!0), this;
  }
  disableHitGraph() {
    return this.hitGraphEnabled(!1), this;
  }
  setHitGraphEnabled(t) {
    gt.Util.warn("hitGraphEnabled method is deprecated. Please use layer.listening() instead."), this.listening(t);
  }
  getHitGraphEnabled(t) {
    return gt.Util.warn("hitGraphEnabled method is deprecated. Please use layer.listening() instead."), this.listening();
  }
  toggleHitCanvas() {
    if (!this.parent || !this.parent.content)
      return;
    const t = this.parent;
    !!this.hitCanvas._canvas.parentNode ? t.content.removeChild(this.hitCanvas._canvas) : t.content.appendChild(this.hitCanvas._canvas);
  }
  destroy() {
    return gt.Util.releaseCanvas(this.getNativeCanvasElement(), this.getHitCanvas()._canvas), super.destroy();
  }
};
Di.Layer = ci;
ci.prototype.nodeType = "Layer";
(0, Bd._registerNode)(ci);
_s.Factory.addGetterSetter(ci, "imageSmoothingEnabled", !0);
_s.Factory.addGetterSetter(ci, "clearBeforeDraw", !0);
_s.Factory.addGetterSetter(ci, "hitGraphEnabled", !0, (0, Dd.getBooleanValidator)());
var Tr = {};
Object.defineProperty(Tr, "__esModule", { value: !0 });
Tr.FastLayer = void 0;
const zd = Ae, Yd = Di, Kd = ue;
class vs extends Yd.Layer {
  constructor(t) {
    super(t), this.listening(!1), zd.Util.warn('Konva.Fast layer is deprecated. Please use "new Konva.Layer({ listening: false })" instead.');
  }
}
Tr.FastLayer = vs;
vs.prototype.nodeType = "FastLayer";
(0, Kd._registerNode)(vs);
var ui = {};
Object.defineProperty(ui, "__esModule", { value: !0 });
ui.Group = void 0;
const Xd = Ae, qd = Ut, Qd = ue;
let bs = class extends qd.Container {
  _validateAdd(t) {
    const e = t.getType();
    e !== "Group" && e !== "Shape" && Xd.Util.throw("You may only add groups and shapes to groups.");
  }
};
ui.Group = bs;
bs.prototype.nodeType = "Group";
(0, Qd._registerNode)(bs);
var fi = {};
Object.defineProperty(fi, "__esModule", { value: !0 });
fi.Animation = void 0;
const Gn = ue, Za = Ae, In = function() {
  return Gn.glob.performance && Gn.glob.performance.now ? function() {
    return Gn.glob.performance.now();
  } : function() {
    return (/* @__PURE__ */ new Date()).getTime();
  };
}();
class ht {
  constructor(t, e) {
    this.id = ht.animIdCounter++, this.frame = {
      time: 0,
      timeDiff: 0,
      lastTime: In(),
      frameRate: 0
    }, this.func = t, this.setLayers(e);
  }
  setLayers(t) {
    let e = [];
    return t && (e = Array.isArray(t) ? t : [t]), this.layers = e, this;
  }
  getLayers() {
    return this.layers;
  }
  addLayer(t) {
    const e = this.layers, n = e.length;
    for (let s = 0; s < n; s++)
      if (e[s]._id === t._id)
        return !1;
    return this.layers.push(t), !0;
  }
  isRunning() {
    const e = ht.animations, n = e.length;
    for (let s = 0; s < n; s++)
      if (e[s].id === this.id)
        return !0;
    return !1;
  }
  start() {
    return this.stop(), this.frame.timeDiff = 0, this.frame.lastTime = In(), ht._addAnimation(this), this;
  }
  stop() {
    return ht._removeAnimation(this), this;
  }
  _updateFrameObject(t) {
    this.frame.timeDiff = t - this.frame.lastTime, this.frame.lastTime = t, this.frame.time += this.frame.timeDiff, this.frame.frameRate = 1e3 / this.frame.timeDiff;
  }
  static _addAnimation(t) {
    this.animations.push(t), this._handleAnimation();
  }
  static _removeAnimation(t) {
    const e = t.id, n = this.animations, s = n.length;
    for (let a = 0; a < s; a++)
      if (n[a].id === e) {
        this.animations.splice(a, 1);
        break;
      }
  }
  static _runFrames() {
    const t = {}, e = this.animations;
    for (let n = 0; n < e.length; n++) {
      const s = e[n], a = s.layers, h = s.func;
      s._updateFrameObject(In());
      const c = a.length;
      let u;
      if (h ? u = h.call(s, s.frame) !== !1 : u = !0, !!u)
        for (let f = 0; f < c; f++) {
          const p = a[f];
          p._id !== void 0 && (t[p._id] = p);
        }
    }
    for (const n in t)
      t.hasOwnProperty(n) && t[n].batchDraw();
  }
  static _animationLoop() {
    const t = ht;
    t.animations.length ? (t._runFrames(), Za.Util.requestAnimFrame(t._animationLoop)) : t.animRunning = !1;
  }
  static _handleAnimation() {
    this.animRunning || (this.animRunning = !0, Za.Util.requestAnimFrame(this._animationLoop));
  }
}
fi.Animation = ht;
ht.animations = [];
ht.animIdCounter = 0;
ht.animRunning = !1;
var gl = {};
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.Easings = i.Tween = void 0;
  const t = Ae, e = fi, n = Pe, s = ue, a = {
    node: 1,
    duration: 1,
    easing: 1,
    onFinish: 1,
    yoyo: 1
  }, h = 1, c = 2, u = 3, f = ["fill", "stroke", "shadowColor"];
  let p = 0;
  class v {
    constructor(y, C, S, P, F, b, E) {
      this.prop = y, this.propFunc = C, this.begin = P, this._pos = P, this.duration = b, this._change = 0, this.prevPos = 0, this.yoyo = E, this._time = 0, this._position = 0, this._startTime = 0, this._finish = 0, this.func = S, this._change = F - this.begin, this.pause();
    }
    fire(y) {
      const C = this[y];
      C && C();
    }
    setTime(y) {
      y > this.duration ? this.yoyo ? (this._time = this.duration, this.reverse()) : this.finish() : y < 0 ? this.yoyo ? (this._time = 0, this.play()) : this.reset() : (this._time = y, this.update());
    }
    getTime() {
      return this._time;
    }
    setPosition(y) {
      this.prevPos = this._pos, this.propFunc(y), this._pos = y;
    }
    getPosition(y) {
      return y === void 0 && (y = this._time), this.func(y, this.begin, this._change, this.duration);
    }
    play() {
      this.state = c, this._startTime = this.getTimer() - this._time, this.onEnterFrame(), this.fire("onPlay");
    }
    reverse() {
      this.state = u, this._time = this.duration - this._time, this._startTime = this.getTimer() - this._time, this.onEnterFrame(), this.fire("onReverse");
    }
    seek(y) {
      this.pause(), this._time = y, this.update(), this.fire("onSeek");
    }
    reset() {
      this.pause(), this._time = 0, this.update(), this.fire("onReset");
    }
    finish() {
      this.pause(), this._time = this.duration, this.update(), this.fire("onFinish");
    }
    update() {
      this.setPosition(this.getPosition(this._time)), this.fire("onUpdate");
    }
    onEnterFrame() {
      const y = this.getTimer() - this._startTime;
      this.state === c ? this.setTime(y) : this.state === u && this.setTime(this.duration - y);
    }
    pause() {
      this.state = h, this.fire("onPause");
    }
    getTimer() {
      return (/* @__PURE__ */ new Date()).getTime();
    }
  }
  class _ {
    constructor(y) {
      const C = this, S = y.node, P = S._id, F = y.easing || i.Easings.Linear, b = !!y.yoyo;
      let E, T;
      typeof y.duration > "u" ? E = 0.3 : y.duration === 0 ? E = 1e-3 : E = y.duration, this.node = S, this._id = p++;
      const O = S.getLayer() || (S instanceof s.Konva.Stage ? S.getLayers() : null);
      O || t.Util.error("Tween constructor have `node` that is not in a layer. Please add node into layer first."), this.anim = new e.Animation(function() {
        C.tween.onEnterFrame();
      }, O), this.tween = new v(T, function(B) {
        C._tweenFunc(B);
      }, F, 0, 1, E * 1e3, b), this._addListeners(), _.attrs[P] || (_.attrs[P] = {}), _.attrs[P][this._id] || (_.attrs[P][this._id] = {}), _.tweens[P] || (_.tweens[P] = {});
      for (T in y)
        a[T] === void 0 && this._addAttr(T, y[T]);
      this.reset(), this.onFinish = y.onFinish, this.onReset = y.onReset, this.onUpdate = y.onUpdate;
    }
    _addAttr(y, C) {
      const S = this.node, P = S._id;
      let F, b, E, T, O;
      const B = _.tweens[P][y];
      B && delete _.attrs[P][B][y];
      let A = S.getAttr(y);
      if (t.Util._isArray(C))
        if (F = [], b = Math.max(C.length, A.length), y === "points" && C.length !== A.length && (C.length > A.length ? (T = A, A = t.Util._prepareArrayForTween(A, C, S.closed())) : (E = C, C = t.Util._prepareArrayForTween(C, A, S.closed()))), y.indexOf("fill") === 0)
          for (let G = 0; G < b; G++)
            if (G % 2 === 0)
              F.push(C[G] - A[G]);
            else {
              const $ = t.Util.colorToRGBA(A[G]);
              O = t.Util.colorToRGBA(C[G]), A[G] = $, F.push({
                r: O.r - $.r,
                g: O.g - $.g,
                b: O.b - $.b,
                a: O.a - $.a
              });
            }
        else
          for (let G = 0; G < b; G++)
            F.push(C[G] - A[G]);
      else f.indexOf(y) !== -1 ? (A = t.Util.colorToRGBA(A), O = t.Util.colorToRGBA(C), F = {
        r: O.r - A.r,
        g: O.g - A.g,
        b: O.b - A.b,
        a: O.a - A.a
      }) : F = C - A;
      _.attrs[P][this._id][y] = {
        start: A,
        diff: F,
        end: C,
        trueEnd: E,
        trueStart: T
      }, _.tweens[P][y] = this._id;
    }
    _tweenFunc(y) {
      const C = this.node, S = _.attrs[C._id][this._id];
      let P, F, b, E, T, O, B, A;
      for (P in S) {
        if (F = S[P], b = F.start, E = F.diff, A = F.end, t.Util._isArray(b))
          if (T = [], B = Math.max(b.length, A.length), P.indexOf("fill") === 0)
            for (O = 0; O < B; O++)
              O % 2 === 0 ? T.push((b[O] || 0) + E[O] * y) : T.push("rgba(" + Math.round(b[O].r + E[O].r * y) + "," + Math.round(b[O].g + E[O].g * y) + "," + Math.round(b[O].b + E[O].b * y) + "," + (b[O].a + E[O].a * y) + ")");
          else
            for (O = 0; O < B; O++)
              T.push((b[O] || 0) + E[O] * y);
        else f.indexOf(P) !== -1 ? T = "rgba(" + Math.round(b.r + E.r * y) + "," + Math.round(b.g + E.g * y) + "," + Math.round(b.b + E.b * y) + "," + (b.a + E.a * y) + ")" : T = b + E * y;
        C.setAttr(P, T);
      }
    }
    _addListeners() {
      this.tween.onPlay = () => {
        this.anim.start();
      }, this.tween.onReverse = () => {
        this.anim.start();
      }, this.tween.onPause = () => {
        this.anim.stop();
      }, this.tween.onFinish = () => {
        const y = this.node, C = _.attrs[y._id][this._id];
        C.points && C.points.trueEnd && y.setAttr("points", C.points.trueEnd), this.onFinish && this.onFinish.call(this);
      }, this.tween.onReset = () => {
        const y = this.node, C = _.attrs[y._id][this._id];
        C.points && C.points.trueStart && y.points(C.points.trueStart), this.onReset && this.onReset();
      }, this.tween.onUpdate = () => {
        this.onUpdate && this.onUpdate.call(this);
      };
    }
    play() {
      return this.tween.play(), this;
    }
    reverse() {
      return this.tween.reverse(), this;
    }
    reset() {
      return this.tween.reset(), this;
    }
    seek(y) {
      return this.tween.seek(y * 1e3), this;
    }
    pause() {
      return this.tween.pause(), this;
    }
    finish() {
      return this.tween.finish(), this;
    }
    destroy() {
      const y = this.node._id, C = this._id, S = _.tweens[y];
      this.pause();
      for (const P in S)
        delete _.tweens[y][P];
      delete _.attrs[y][C];
    }
  }
  i.Tween = _, _.attrs = {}, _.tweens = {}, n.Node.prototype.to = function(m) {
    const y = m.onFinish;
    m.node = this, m.onFinish = function() {
      this.destroy(), y && y();
    }, new _(m).play();
  }, i.Easings = {
    BackEaseIn(m, y, C, S) {
      return C * (m /= S) * m * ((1.70158 + 1) * m - 1.70158) + y;
    },
    BackEaseOut(m, y, C, S) {
      return C * ((m = m / S - 1) * m * ((1.70158 + 1) * m + 1.70158) + 1) + y;
    },
    BackEaseInOut(m, y, C, S) {
      let P = 1.70158;
      return (m /= S / 2) < 1 ? C / 2 * (m * m * (((P *= 1.525) + 1) * m - P)) + y : C / 2 * ((m -= 2) * m * (((P *= 1.525) + 1) * m + P) + 2) + y;
    },
    ElasticEaseIn(m, y, C, S, P, F) {
      let b = 0;
      return m === 0 ? y : (m /= S) === 1 ? y + C : (F || (F = S * 0.3), !P || P < Math.abs(C) ? (P = C, b = F / 4) : b = F / (2 * Math.PI) * Math.asin(C / P), -(P * Math.pow(2, 10 * (m -= 1)) * Math.sin((m * S - b) * (2 * Math.PI) / F)) + y);
    },
    ElasticEaseOut(m, y, C, S, P, F) {
      let b = 0;
      return m === 0 ? y : (m /= S) === 1 ? y + C : (F || (F = S * 0.3), !P || P < Math.abs(C) ? (P = C, b = F / 4) : b = F / (2 * Math.PI) * Math.asin(C / P), P * Math.pow(2, -10 * m) * Math.sin((m * S - b) * (2 * Math.PI) / F) + C + y);
    },
    ElasticEaseInOut(m, y, C, S, P, F) {
      let b = 0;
      return m === 0 ? y : (m /= S / 2) === 2 ? y + C : (F || (F = S * (0.3 * 1.5)), !P || P < Math.abs(C) ? (P = C, b = F / 4) : b = F / (2 * Math.PI) * Math.asin(C / P), m < 1 ? -0.5 * (P * Math.pow(2, 10 * (m -= 1)) * Math.sin((m * S - b) * (2 * Math.PI) / F)) + y : P * Math.pow(2, -10 * (m -= 1)) * Math.sin((m * S - b) * (2 * Math.PI) / F) * 0.5 + C + y);
    },
    BounceEaseOut(m, y, C, S) {
      return (m /= S) < 1 / 2.75 ? C * (7.5625 * m * m) + y : m < 2 / 2.75 ? C * (7.5625 * (m -= 1.5 / 2.75) * m + 0.75) + y : m < 2.5 / 2.75 ? C * (7.5625 * (m -= 2.25 / 2.75) * m + 0.9375) + y : C * (7.5625 * (m -= 2.625 / 2.75) * m + 0.984375) + y;
    },
    BounceEaseIn(m, y, C, S) {
      return C - i.Easings.BounceEaseOut(S - m, 0, C, S) + y;
    },
    BounceEaseInOut(m, y, C, S) {
      return m < S / 2 ? i.Easings.BounceEaseIn(m * 2, 0, C, S) * 0.5 + y : i.Easings.BounceEaseOut(m * 2 - S, 0, C, S) * 0.5 + C * 0.5 + y;
    },
    EaseIn(m, y, C, S) {
      return C * (m /= S) * m + y;
    },
    EaseOut(m, y, C, S) {
      return -C * (m /= S) * (m - 2) + y;
    },
    EaseInOut(m, y, C, S) {
      return (m /= S / 2) < 1 ? C / 2 * m * m + y : -C / 2 * (--m * (m - 2) - 1) + y;
    },
    StrongEaseIn(m, y, C, S) {
      return C * (m /= S) * m * m * m * m + y;
    },
    StrongEaseOut(m, y, C, S) {
      return C * ((m = m / S - 1) * m * m * m * m + 1) + y;
    },
    StrongEaseInOut(m, y, C, S) {
      return (m /= S / 2) < 1 ? C / 2 * m * m * m * m * m + y : C / 2 * ((m -= 2) * m * m * m * m + 2) + y;
    },
    Linear(m, y, C, S) {
      return C * m / S + y;
    }
  };
})(gl);
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.Konva = void 0;
  const t = ue, e = Ae, n = Pe, s = Ut, a = cl, h = Di, c = Tr, u = ui, f = kr, p = Ie, v = fi, _ = gl, m = _t, y = nt;
  i.Konva = e.Util._assign(t.Konva, {
    Util: e.Util,
    Transform: e.Transform,
    Node: n.Node,
    Container: s.Container,
    Stage: a.Stage,
    stages: a.stages,
    Layer: h.Layer,
    FastLayer: c.FastLayer,
    Group: u.Group,
    DD: f.DD,
    Shape: p.Shape,
    shapes: p.shapes,
    Animation: v.Animation,
    Tween: _.Tween,
    Easings: _.Easings,
    Context: m.Context,
    Canvas: y.Canvas
  }), i.default = i.Konva;
})(_r);
var Ar = {};
Object.defineProperty(Ar, "__esModule", { value: !0 });
Ar.Arc = void 0;
const Or = fe, Jd = Ie, eo = ue, Nr = oe, Zd = ue;
class yt extends Jd.Shape {
  _sceneFunc(t) {
    const e = eo.Konva.getAngle(this.angle()), n = this.clockwise();
    t.beginPath(), t.arc(0, 0, this.outerRadius(), 0, e, n), t.arc(0, 0, this.innerRadius(), e, 0, !n), t.closePath(), t.fillStrokeShape(this);
  }
  getWidth() {
    return this.outerRadius() * 2;
  }
  getHeight() {
    return this.outerRadius() * 2;
  }
  setWidth(t) {
    this.outerRadius(t / 2);
  }
  setHeight(t) {
    this.outerRadius(t / 2);
  }
  getSelfRect() {
    const t = this.innerRadius(), e = this.outerRadius(), n = this.clockwise(), s = eo.Konva.getAngle(n ? 360 - this.angle() : this.angle()), a = Math.cos(Math.min(s, Math.PI)), h = 1, c = Math.sin(Math.min(Math.max(Math.PI, s), 3 * Math.PI / 2)), u = Math.sin(Math.min(s, Math.PI / 2)), f = a * (a > 0 ? t : e), p = h * e, v = c * (c > 0 ? t : e), _ = u * (u > 0 ? e : t);
    return {
      x: f,
      y: n ? -1 * _ : v,
      width: p - f,
      height: _ - v
    };
  }
}
Ar.Arc = yt;
yt.prototype._centroid = !0;
yt.prototype.className = "Arc";
yt.prototype._attrsAffectingSize = ["innerRadius", "outerRadius"];
(0, Zd._registerNode)(yt);
Or.Factory.addGetterSetter(yt, "innerRadius", 0, (0, Nr.getNumberValidator)());
Or.Factory.addGetterSetter(yt, "outerRadius", 0, (0, Nr.getNumberValidator)());
Or.Factory.addGetterSetter(yt, "angle", 0, (0, Nr.getNumberValidator)());
Or.Factory.addGetterSetter(yt, "clockwise", !1, (0, Nr.getBooleanValidator)());
var Rr = {}, Ui = {};
Object.defineProperty(Ui, "__esModule", { value: !0 });
Ui.Line = void 0;
const Fr = fe, e0 = ue, t0 = Ie, pl = oe;
function ns(i, t, e, n, s, a, h) {
  const c = Math.sqrt(Math.pow(e - i, 2) + Math.pow(n - t, 2)), u = Math.sqrt(Math.pow(s - e, 2) + Math.pow(a - n, 2)), f = h * c / (c + u), p = h * u / (c + u), v = e - f * (s - i), _ = n - f * (a - t), m = e + p * (s - i), y = n + p * (a - t);
  return [v, _, m, y];
}
function to(i, t) {
  const e = i.length, n = [];
  for (let s = 2; s < e - 2; s += 2) {
    const a = ns(i[s - 2], i[s - 1], i[s], i[s + 1], i[s + 2], i[s + 3], t);
    isNaN(a[0]) || (n.push(a[0]), n.push(a[1]), n.push(i[s]), n.push(i[s + 1]), n.push(a[2]), n.push(a[3]));
  }
  return n;
}
let Tt = class extends t0.Shape {
  constructor(t) {
    super(t), this.on("pointsChange.konva tensionChange.konva closedChange.konva bezierChange.konva", function() {
      this._clearCache("tensionPoints");
    });
  }
  _sceneFunc(t) {
    let e = this.points(), n = e.length, s = this.tension(), a = this.closed(), h = this.bezier(), c, u, f;
    if (n) {
      if (t.beginPath(), t.moveTo(e[0], e[1]), s !== 0 && n > 4) {
        for (c = this.getTensionPoints(), u = c.length, f = a ? 0 : 4, a || t.quadraticCurveTo(c[0], c[1], c[2], c[3]); f < u - 2; )
          t.bezierCurveTo(c[f++], c[f++], c[f++], c[f++], c[f++], c[f++]);
        a || t.quadraticCurveTo(c[u - 2], c[u - 1], e[n - 2], e[n - 1]);
      } else if (h)
        for (f = 2; f < n; )
          t.bezierCurveTo(e[f++], e[f++], e[f++], e[f++], e[f++], e[f++]);
      else
        for (f = 2; f < n; f += 2)
          t.lineTo(e[f], e[f + 1]);
      a ? (t.closePath(), t.fillStrokeShape(this)) : t.strokeShape(this);
    }
  }
  getTensionPoints() {
    return this._getCache("tensionPoints", this._getTensionPoints);
  }
  _getTensionPoints() {
    return this.closed() ? this._getTensionPointsClosed() : to(this.points(), this.tension());
  }
  _getTensionPointsClosed() {
    const t = this.points(), e = t.length, n = this.tension(), s = ns(t[e - 2], t[e - 1], t[0], t[1], t[2], t[3], n), a = ns(t[e - 4], t[e - 3], t[e - 2], t[e - 1], t[0], t[1], n), h = to(t, n);
    return [s[2], s[3]].concat(h).concat([
      a[0],
      a[1],
      t[e - 2],
      t[e - 1],
      a[2],
      a[3],
      s[0],
      s[1],
      t[0],
      t[1]
    ]);
  }
  getWidth() {
    return this.getSelfRect().width;
  }
  getHeight() {
    return this.getSelfRect().height;
  }
  getSelfRect() {
    let t = this.points();
    if (t.length < 4)
      return {
        x: t[0] || 0,
        y: t[1] || 0,
        width: 0,
        height: 0
      };
    this.tension() !== 0 ? t = [
      t[0],
      t[1],
      ...this._getTensionPoints(),
      t[t.length - 2],
      t[t.length - 1]
    ] : t = this.points();
    let e = t[0], n = t[0], s = t[1], a = t[1], h, c;
    for (let u = 0; u < t.length / 2; u++)
      h = t[u * 2], c = t[u * 2 + 1], e = Math.min(e, h), n = Math.max(n, h), s = Math.min(s, c), a = Math.max(a, c);
    return {
      x: e,
      y: s,
      width: n - e,
      height: a - s
    };
  }
};
Ui.Line = Tt;
Tt.prototype.className = "Line";
Tt.prototype._attrsAffectingSize = ["points", "bezier", "tension"];
(0, e0._registerNode)(Tt);
Fr.Factory.addGetterSetter(Tt, "closed", !1);
Fr.Factory.addGetterSetter(Tt, "bezier", !1);
Fr.Factory.addGetterSetter(Tt, "tension", 0, (0, pl.getNumberValidator)());
Fr.Factory.addGetterSetter(Tt, "points", [], (0, pl.getNumberArrayValidator)());
var di = {}, ml = {};
(function(i) {
  Object.defineProperty(i, "__esModule", { value: !0 }), i.t2length = i.getQuadraticArcLength = i.getCubicArcLength = i.binomialCoefficients = i.cValues = i.tValues = void 0, i.tValues = [
    [],
    [],
    [
      -0.5773502691896257,
      0.5773502691896257
    ],
    [
      0,
      -0.7745966692414834,
      0.7745966692414834
    ],
    [
      -0.33998104358485626,
      0.33998104358485626,
      -0.8611363115940526,
      0.8611363115940526
    ],
    [
      0,
      -0.5384693101056831,
      0.5384693101056831,
      -0.906179845938664,
      0.906179845938664
    ],
    [
      0.6612093864662645,
      -0.6612093864662645,
      -0.2386191860831969,
      0.2386191860831969,
      -0.932469514203152,
      0.932469514203152
    ],
    [
      0,
      0.4058451513773972,
      -0.4058451513773972,
      -0.7415311855993945,
      0.7415311855993945,
      -0.9491079123427585,
      0.9491079123427585
    ],
    [
      -0.1834346424956498,
      0.1834346424956498,
      -0.525532409916329,
      0.525532409916329,
      -0.7966664774136267,
      0.7966664774136267,
      -0.9602898564975363,
      0.9602898564975363
    ],
    [
      0,
      -0.8360311073266358,
      0.8360311073266358,
      -0.9681602395076261,
      0.9681602395076261,
      -0.3242534234038089,
      0.3242534234038089,
      -0.6133714327005904,
      0.6133714327005904
    ],
    [
      -0.14887433898163122,
      0.14887433898163122,
      -0.4333953941292472,
      0.4333953941292472,
      -0.6794095682990244,
      0.6794095682990244,
      -0.8650633666889845,
      0.8650633666889845,
      -0.9739065285171717,
      0.9739065285171717
    ],
    [
      0,
      -0.26954315595234496,
      0.26954315595234496,
      -0.5190961292068118,
      0.5190961292068118,
      -0.7301520055740494,
      0.7301520055740494,
      -0.8870625997680953,
      0.8870625997680953,
      -0.978228658146057,
      0.978228658146057
    ],
    [
      -0.1252334085114689,
      0.1252334085114689,
      -0.3678314989981802,
      0.3678314989981802,
      -0.5873179542866175,
      0.5873179542866175,
      -0.7699026741943047,
      0.7699026741943047,
      -0.9041172563704749,
      0.9041172563704749,
      -0.9815606342467192,
      0.9815606342467192
    ],
    [
      0,
      -0.2304583159551348,
      0.2304583159551348,
      -0.44849275103644687,
      0.44849275103644687,
      -0.6423493394403402,
      0.6423493394403402,
      -0.8015780907333099,
      0.8015780907333099,
      -0.9175983992229779,
      0.9175983992229779,
      -0.9841830547185881,
      0.9841830547185881
    ],
    [
      -0.10805494870734367,
      0.10805494870734367,
      -0.31911236892788974,
      0.31911236892788974,
      -0.5152486363581541,
      0.5152486363581541,
      -0.6872929048116855,
      0.6872929048116855,
      -0.827201315069765,
      0.827201315069765,
      -0.9284348836635735,
      0.9284348836635735,
      -0.9862838086968123,
      0.9862838086968123
    ],
    [
      0,
      -0.20119409399743451,
      0.20119409399743451,
      -0.3941513470775634,
      0.3941513470775634,
      -0.5709721726085388,
      0.5709721726085388,
      -0.7244177313601701,
      0.7244177313601701,
      -0.8482065834104272,
      0.8482065834104272,
      -0.937273392400706,
      0.937273392400706,
      -0.9879925180204854,
      0.9879925180204854
    ],
    [
      -0.09501250983763744,
      0.09501250983763744,
      -0.2816035507792589,
      0.2816035507792589,
      -0.45801677765722737,
      0.45801677765722737,
      -0.6178762444026438,
      0.6178762444026438,
      -0.755404408355003,
      0.755404408355003,
      -0.8656312023878318,
      0.8656312023878318,
      -0.9445750230732326,
      0.9445750230732326,
      -0.9894009349916499,
      0.9894009349916499
    ],
    [
      0,
      -0.17848418149584785,
      0.17848418149584785,
      -0.3512317634538763,
      0.3512317634538763,
      -0.5126905370864769,
      0.5126905370864769,
      -0.6576711592166907,
      0.6576711592166907,
      -0.7815140038968014,
      0.7815140038968014,
      -0.8802391537269859,
      0.8802391537269859,
      -0.9506755217687678,
      0.9506755217687678,
      -0.9905754753144174,
      0.9905754753144174
    ],
    [
      -0.0847750130417353,
      0.0847750130417353,
      -0.2518862256915055,
      0.2518862256915055,
      -0.41175116146284263,
      0.41175116146284263,
      -0.5597708310739475,
      0.5597708310739475,
      -0.6916870430603532,
      0.6916870430603532,
      -0.8037049589725231,
      0.8037049589725231,
      -0.8926024664975557,
      0.8926024664975557,
      -0.9558239495713977,
      0.9558239495713977,
      -0.9915651684209309,
      0.9915651684209309
    ],
    [
      0,
      -0.16035864564022537,
      0.16035864564022537,
      -0.31656409996362983,
      0.31656409996362983,
      -0.46457074137596094,
      0.46457074137596094,
      -0.600545304661681,
      0.600545304661681,
      -0.7209661773352294,
      0.7209661773352294,
      -0.8227146565371428,
      0.8227146565371428,
      -0.9031559036148179,
      0.9031559036148179,
      -0.96020815213483,
      0.96020815213483,
      -0.9924068438435844,
      0.9924068438435844
    ],
    [
      -0.07652652113349734,
      0.07652652113349734,
      -0.22778585114164507,
      0.22778585114164507,
      -0.37370608871541955,
      0.37370608871541955,
      -0.5108670019508271,
      0.5108670019508271,
      -0.636053680726515,
      0.636053680726515,
      -0.7463319064601508,
      0.7463319064601508,
      -0.8391169718222188,
      0.8391169718222188,
      -0.912234428251326,
      0.912234428251326,
      -0.9639719272779138,
      0.9639719272779138,
      -0.9931285991850949,
      0.9931285991850949
    ],
    [
      0,
      -0.1455618541608951,
      0.1455618541608951,
      -0.2880213168024011,
      0.2880213168024011,
      -0.4243421202074388,
      0.4243421202074388,
      -0.5516188358872198,
      0.5516188358872198,
      -0.6671388041974123,
      0.6671388041974123,
      -0.7684399634756779,
      0.7684399634756779,
      -0.8533633645833173,
      0.8533633645833173,
      -0.9200993341504008,
      0.9200993341504008,
      -0.9672268385663063,
      0.9672268385663063,
      -0.9937521706203895,
      0.9937521706203895
    ],
    [
      -0.06973927331972223,
      0.06973927331972223,
      -0.20786042668822127,
      0.20786042668822127,
      -0.34193582089208424,
      0.34193582089208424,
      -0.469355837986757,
      0.469355837986757,
      -0.5876404035069116,
      0.5876404035069116,
      -0.6944872631866827,
      0.6944872631866827,
      -0.7878168059792081,
      0.7878168059792081,
      -0.8658125777203002,
      0.8658125777203002,
      -0.926956772187174,
      0.926956772187174,
      -0.9700604978354287,
      0.9700604978354287,
      -0.9942945854823992,
      0.9942945854823992
    ],
    [
      0,
      -0.1332568242984661,
      0.1332568242984661,
      -0.26413568097034495,
      0.26413568097034495,
      -0.3903010380302908,
      0.3903010380302908,
      -0.5095014778460075,
      0.5095014778460075,
      -0.6196098757636461,
      0.6196098757636461,
      -0.7186613631319502,
      0.7186613631319502,
      -0.8048884016188399,
      0.8048884016188399,
      -0.8767523582704416,
      0.8767523582704416,
      -0.9329710868260161,
      0.9329710868260161,
      -0.9725424712181152,
      0.9725424712181152,
      -0.9947693349975522,
      0.9947693349975522
    ],
    [
      -0.06405689286260563,
      0.06405689286260563,
      -0.1911188674736163,
      0.1911188674736163,
      -0.3150426796961634,
      0.3150426796961634,
      -0.4337935076260451,
      0.4337935076260451,
      -0.5454214713888396,
      0.5454214713888396,
      -0.6480936519369755,
      0.6480936519369755,
      -0.7401241915785544,
      0.7401241915785544,
      -0.820001985973903,
      0.820001985973903,
      -0.8864155270044011,
      0.8864155270044011,
      -0.9382745520027328,
      0.9382745520027328,
      -0.9747285559713095,
      0.9747285559713095,
      -0.9951872199970213,
      0.9951872199970213
    ]
  ], i.cValues = [
    [],
    [],
    [1, 1],
    [
      0.8888888888888888,
      0.5555555555555556,
      0.5555555555555556
    ],
    [
      0.6521451548625461,
      0.6521451548625461,
      0.34785484513745385,
      0.34785484513745385
    ],
    [
      0.5688888888888889,
      0.47862867049936647,
      0.47862867049936647,
      0.23692688505618908,
      0.23692688505618908
    ],
    [
      0.3607615730481386,
      0.3607615730481386,
      0.46791393457269104,
      0.46791393457269104,
      0.17132449237917036,
      0.17132449237917036
    ],
    [
      0.4179591836734694,
      0.3818300505051189,
      0.3818300505051189,
      0.27970539148927664,
      0.27970539148927664,
      0.1294849661688697,
      0.1294849661688697
    ],
    [
      0.362683783378362,
      0.362683783378362,
      0.31370664587788727,
      0.31370664587788727,
      0.22238103445337448,
      0.22238103445337448,
      0.10122853629037626,
      0.10122853629037626
    ],
    [
      0.3302393550012598,
      0.1806481606948574,
      0.1806481606948574,
      0.08127438836157441,
      0.08127438836157441,
      0.31234707704000286,
      0.31234707704000286,
      0.26061069640293544,
      0.26061069640293544
    ],
    [
      0.29552422471475287,
      0.29552422471475287,
      0.26926671930999635,
      0.26926671930999635,
      0.21908636251598204,
      0.21908636251598204,
      0.1494513491505806,
      0.1494513491505806,
      0.06667134430868814,
      0.06667134430868814
    ],
    [
      0.2729250867779006,
      0.26280454451024665,
      0.26280454451024665,
      0.23319376459199048,
      0.23319376459199048,
      0.18629021092773426,
      0.18629021092773426,
      0.1255803694649046,
      0.1255803694649046,
      0.05566856711617366,
      0.05566856711617366
    ],
    [
      0.24914704581340277,
      0.24914704581340277,
      0.2334925365383548,
      0.2334925365383548,
      0.20316742672306592,
      0.20316742672306592,
      0.16007832854334622,
      0.16007832854334622,
      0.10693932599531843,
      0.10693932599531843,
      0.04717533638651183,
      0.04717533638651183
    ],
    [
      0.2325515532308739,
      0.22628318026289723,
      0.22628318026289723,
      0.2078160475368885,
      0.2078160475368885,
      0.17814598076194574,
      0.17814598076194574,
      0.13887351021978725,
      0.13887351021978725,
      0.09212149983772845,
      0.09212149983772845,
      0.04048400476531588,
      0.04048400476531588
    ],
    [
      0.2152638534631578,
      0.2152638534631578,
      0.2051984637212956,
      0.2051984637212956,
      0.18553839747793782,
      0.18553839747793782,
      0.15720316715819355,
      0.15720316715819355,
      0.12151857068790319,
      0.12151857068790319,
      0.08015808715976021,
      0.08015808715976021,
      0.03511946033175186,
      0.03511946033175186
    ],
    [
      0.2025782419255613,
      0.19843148532711158,
      0.19843148532711158,
      0.1861610000155622,
      0.1861610000155622,
      0.16626920581699392,
      0.16626920581699392,
      0.13957067792615432,
      0.13957067792615432,
      0.10715922046717194,
      0.10715922046717194,
      0.07036604748810812,
      0.07036604748810812,
      0.03075324199611727,
      0.03075324199611727
    ],
    [
      0.1894506104550685,
      0.1894506104550685,
      0.18260341504492358,
      0.18260341504492358,
      0.16915651939500254,
      0.16915651939500254,
      0.14959598881657674,
      0.14959598881657674,
      0.12462897125553388,
      0.12462897125553388,
      0.09515851168249279,
      0.09515851168249279,
      0.062253523938647894,
      0.062253523938647894,
      0.027152459411754096,
      0.027152459411754096
    ],
    [
      0.17944647035620653,
      0.17656270536699264,
      0.17656270536699264,
      0.16800410215645004,
      0.16800410215645004,
      0.15404576107681028,
      0.15404576107681028,
      0.13513636846852548,
      0.13513636846852548,
      0.11188384719340397,
      0.11188384719340397,
      0.08503614831717918,
      0.08503614831717918,
      0.0554595293739872,
      0.0554595293739872,
      0.02414830286854793,
      0.02414830286854793
    ],
    [
      0.1691423829631436,
      0.1691423829631436,
      0.16427648374583273,
      0.16427648374583273,
      0.15468467512626524,
      0.15468467512626524,
      0.14064291467065065,
      0.14064291467065065,
      0.12255520671147846,
      0.12255520671147846,
      0.10094204410628717,
      0.10094204410628717,
      0.07642573025488905,
      0.07642573025488905,
      0.0497145488949698,
      0.0497145488949698,
      0.02161601352648331,
      0.02161601352648331
    ],
    [
      0.1610544498487837,
      0.15896884339395434,
      0.15896884339395434,
      0.15276604206585967,
      0.15276604206585967,
      0.1426067021736066,
      0.1426067021736066,
      0.12875396253933621,
      0.12875396253933621,
      0.11156664554733399,
      0.11156664554733399,
      0.09149002162245,
      0.09149002162245,
      0.06904454273764123,
      0.06904454273764123,
      0.0448142267656996,
      0.0448142267656996,
      0.019461788229726478,
      0.019461788229726478
    ],
    [
      0.15275338713072584,
      0.15275338713072584,
      0.14917298647260374,
      0.14917298647260374,
      0.14209610931838204,
      0.14209610931838204,
      0.13168863844917664,
      0.13168863844917664,
      0.11819453196151841,
      0.11819453196151841,
      0.10193011981724044,
      0.10193011981724044,
      0.08327674157670475,
      0.08327674157670475,
      0.06267204833410907,
      0.06267204833410907,
      0.04060142980038694,
      0.04060142980038694,
      0.017614007139152118,
      0.017614007139152118
    ],
    [
      0.14608113364969041,
      0.14452440398997005,
      0.14452440398997005,
      0.13988739479107315,
      0.13988739479107315,
      0.13226893863333747,
      0.13226893863333747,
      0.12183141605372853,
      0.12183141605372853,
      0.10879729916714838,
      0.10879729916714838,
      0.09344442345603386,
      0.09344442345603386,
      0.0761001136283793,
      0.0761001136283793,
      0.057134425426857205,
      0.057134425426857205,
      0.036953789770852494,
      0.036953789770852494,
      0.016017228257774335,
      0.016017228257774335
    ],
    [
      0.13925187285563198,
      0.13925187285563198,
      0.13654149834601517,
      0.13654149834601517,
      0.13117350478706238,
      0.13117350478706238,
      0.12325237681051242,
      0.12325237681051242,
      0.11293229608053922,
      0.11293229608053922,
      0.10041414444288096,
      0.10041414444288096,
      0.08594160621706773,
      0.08594160621706773,
      0.06979646842452049,
      0.06979646842452049,
      0.052293335152683286,
      0.052293335152683286,
      0.03377490158481415,
      0.03377490158481415,
      0.0146279952982722,
      0.0146279952982722
    ],
    [
      0.13365457218610619,
      0.1324620394046966,
      0.1324620394046966,
      0.12890572218808216,
      0.12890572218808216,
      0.12304908430672953,
      0.12304908430672953,
      0.11499664022241136,
      0.11499664022241136,
      0.10489209146454141,
      0.10489209146454141,
      0.09291576606003515,
      0.09291576606003515,
      0.07928141177671895,
      0.07928141177671895,
      0.06423242140852585,
      0.06423242140852585,
      0.04803767173108467,
      0.04803767173108467,
      0.030988005856979445,
      0.030988005856979445,
      0.013411859487141771,
      0.013411859487141771
    ],
    [
      0.12793819534675216,
      0.12793819534675216,
      0.1258374563468283,
      0.1258374563468283,
      0.12167047292780339,
      0.12167047292780339,
      0.1155056680537256,
      0.1155056680537256,
      0.10744427011596563,
      0.10744427011596563,
      0.09761865210411388,
      0.09761865210411388,
      0.08619016153195327,
      0.08619016153195327,
      0.0733464814110803,
      0.0733464814110803,
      0.05929858491543678,
      0.05929858491543678,
      0.04427743881741981,
      0.04427743881741981,
      0.028531388628933663,
      0.028531388628933663,
      0.0123412297999872,
      0.0123412297999872
    ]
  ], i.binomialCoefficients = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]];
  const t = (h, c, u) => {
    let f, p;
    const _ = u / 2;
    f = 0;
    for (let m = 0; m < 20; m++)
      p = _ * i.tValues[20][m] + _, f += i.cValues[20][m] * n(h, c, p);
    return _ * f;
  };
  i.getCubicArcLength = t;
  const e = (h, c, u) => {
    u === void 0 && (u = 1);
    const f = h[0] - 2 * h[1] + h[2], p = c[0] - 2 * c[1] + c[2], v = 2 * h[1] - 2 * h[0], _ = 2 * c[1] - 2 * c[0], m = 4 * (f * f + p * p), y = 4 * (f * v + p * _), C = v * v + _ * _;
    if (m === 0)
      return u * Math.sqrt(Math.pow(h[2] - h[0], 2) + Math.pow(c[2] - c[0], 2));
    const S = y / (2 * m), P = C / m, F = u + S, b = P - S * S, E = F * F + b > 0 ? Math.sqrt(F * F + b) : 0, T = S * S + b > 0 ? Math.sqrt(S * S + b) : 0, O = S + Math.sqrt(S * S + b) !== 0 ? b * Math.log(Math.abs((F + E) / (S + T))) : 0;
    return Math.sqrt(m) / 2 * (F * E - S * T + O);
  };
  i.getQuadraticArcLength = e;
  function n(h, c, u) {
    const f = s(1, u, h), p = s(1, u, c), v = f * f + p * p;
    return Math.sqrt(v);
  }
  const s = (h, c, u) => {
    const f = u.length - 1;
    let p, v;
    if (f === 0)
      return 0;
    if (h === 0) {
      v = 0;
      for (let _ = 0; _ <= f; _++)
        v += i.binomialCoefficients[f][_] * Math.pow(1 - c, f - _) * Math.pow(c, _) * u[_];
      return v;
    } else {
      p = new Array(f);
      for (let _ = 0; _ < f; _++)
        p[_] = f * (u[_ + 1] - u[_]);
      return s(h - 1, c, p);
    }
  }, a = (h, c, u) => {
    let f = 1, p = h / c, v = (h - u(p)) / c, _ = 0;
    for (; f > 1e-3; ) {
      const m = u(p + v), y = Math.abs(h - m) / c;
      if (y < f)
        f = y, p += v;
      else {
        const C = u(p - v), S = Math.abs(h - C) / c;
        S < f ? (f = S, p -= v) : v /= 2;
      }
      if (_++, _ > 500)
        break;
    }
    return p;
  };
  i.t2length = a;
})(ml);
Object.defineProperty(di, "__esModule", { value: !0 });
di.Path = void 0;
const i0 = fe, r0 = Ie, n0 = ue, ni = ml;
let Bi = class Ke extends r0.Shape {
  constructor(t) {
    super(t), this.dataArray = [], this.pathLength = 0, this._readDataAttribute(), this.on("dataChange.konva", function() {
      this._readDataAttribute();
    });
  }
  _readDataAttribute() {
    this.dataArray = Ke.parsePathData(this.data()), this.pathLength = Ke.getPathLength(this.dataArray);
  }
  _sceneFunc(t) {
    const e = this.dataArray;
    t.beginPath();
    let n = !1;
    for (let C = 0; C < e.length; C++) {
      const S = e[C].command, P = e[C].points;
      switch (S) {
        case "L":
          t.lineTo(P[0], P[1]);
          break;
        case "M":
          t.moveTo(P[0], P[1]);
          break;
        case "C":
          t.bezierCurveTo(P[0], P[1], P[2], P[3], P[4], P[5]);
          break;
        case "Q":
          t.quadraticCurveTo(P[0], P[1], P[2], P[3]);
          break;
        case "A":
          var s = P[0], a = P[1], h = P[2], c = P[3], u = P[4], f = P[5], p = P[6], v = P[7], _ = h > c ? h : c, m = h > c ? 1 : h / c, y = h > c ? c / h : 1;
          t.translate(s, a), t.rotate(p), t.scale(m, y), t.arc(0, 0, _, u, u + f, 1 - v), t.scale(1 / m, 1 / y), t.rotate(-p), t.translate(-s, -a);
          break;
        case "z":
          n = !0, t.closePath();
          break;
      }
    }
    !n && !this.hasFill() ? t.strokeShape(this) : t.fillStrokeShape(this);
  }
  getSelfRect() {
    let t = [];
    this.dataArray.forEach(function(u) {
      if (u.command === "A") {
        const f = u.points[4], p = u.points[5], v = u.points[4] + p;
        let _ = Math.PI / 180;
        if (Math.abs(f - v) < _ && (_ = Math.abs(f - v)), p < 0)
          for (let m = f - _; m > v; m -= _) {
            const y = Ke.getPointOnEllipticalArc(u.points[0], u.points[1], u.points[2], u.points[3], m, 0);
            t.push(y.x, y.y);
          }
        else
          for (let m = f + _; m < v; m += _) {
            const y = Ke.getPointOnEllipticalArc(u.points[0], u.points[1], u.points[2], u.points[3], m, 0);
            t.push(y.x, y.y);
          }
      } else if (u.command === "C")
        for (let f = 0; f <= 1; f += 0.01) {
          const p = Ke.getPointOnCubicBezier(f, u.start.x, u.start.y, u.points[0], u.points[1], u.points[2], u.points[3], u.points[4], u.points[5]);
          t.push(p.x, p.y);
        }
      else
        t = t.concat(u.points);
    });
    let e = t[0], n = t[0], s = t[1], a = t[1], h, c;
    for (let u = 0; u < t.length / 2; u++)
      h = t[u * 2], c = t[u * 2 + 1], isNaN(h) || (e = Math.min(e, h), n = Math.max(n, h)), isNaN(c) || (s = Math.min(s, c), a = Math.max(a, c));
    return {
      x: e,
      y: s,
      width: n - e,
      height: a - s
    };
  }
  getLength() {
    return this.pathLength;
  }
  getPointAtLength(t) {
    return Ke.getPointAtLengthOfDataArray(t, this.dataArray);
  }
  static getLineLength(t, e, n, s) {
    return Math.sqrt((n - t) * (n - t) + (s - e) * (s - e));
  }
  static getPathLength(t) {
    let e = 0;
    for (let n = 0; n < t.length; ++n)
      e += t[n].pathLength;
    return e;
  }
  static getPointAtLengthOfDataArray(t, e) {
    let n, s = 0, a = e.length;
    if (!a)
      return null;
    for (; s < a && t > e[s].pathLength; )
      t -= e[s].pathLength, ++s;
    if (s === a)
      return n = e[s - 1].points.slice(-2), {
        x: n[0],
        y: n[1]
      };
    if (t < 0.01)
      return n = e[s].points.slice(0, 2), {
        x: n[0],
        y: n[1]
      };
    const h = e[s], c = h.points;
    switch (h.command) {
      case "L":
        return Ke.getPointOnLine(t, h.start.x, h.start.y, c[0], c[1]);
      case "C":
        return Ke.getPointOnCubicBezier((0, ni.t2length)(t, Ke.getPathLength(e), (C) => (0, ni.getCubicArcLength)([h.start.x, c[0], c[2], c[4]], [h.start.y, c[1], c[3], c[5]], C)), h.start.x, h.start.y, c[0], c[1], c[2], c[3], c[4], c[5]);
      case "Q":
        return Ke.getPointOnQuadraticBezier((0, ni.t2length)(t, Ke.getPathLength(e), (C) => (0, ni.getQuadraticArcLength)([h.start.x, c[0], c[2]], [h.start.y, c[1], c[3]], C)), h.start.x, h.start.y, c[0], c[1], c[2], c[3]);
      case "A":
        var u = c[0], f = c[1], p = c[2], v = c[3], _ = c[4], m = c[5], y = c[6];
        return _ += m * t / h.pathLength, Ke.getPointOnEllipticalArc(u, f, p, v, _, y);
    }
    return null;
  }
  static getPointOnLine(t, e, n, s, a, h, c) {
    h = h ?? e, c = c ?? n;
    const u = this.getLineLength(e, n, s, a);
    if (u < 1e-10)
      return { x: e, y: n };
    if (s === e)
      return { x: h, y: c + (a > n ? t : -t) };
    const f = (a - n) / (s - e), p = Math.sqrt(t * t / (1 + f * f)) * (s < e ? -1 : 1), v = f * p;
    if (Math.abs(c - n - f * (h - e)) < 1e-10)
      return { x: h + p, y: c + v };
    const _ = ((h - e) * (s - e) + (c - n) * (a - n)) / (u * u), m = e + _ * (s - e), y = n + _ * (a - n), C = this.getLineLength(h, c, m, y), S = Math.sqrt(t * t - C * C), P = Math.sqrt(S * S / (1 + f * f)) * (s < e ? -1 : 1), F = f * P;
    return { x: m + P, y: y + F };
  }
  static getPointOnCubicBezier(t, e, n, s, a, h, c, u, f) {
    function p(S) {
      return S * S * S;
    }
    function v(S) {
      return 3 * S * S * (1 - S);
    }
    function _(S) {
      return 3 * S * (1 - S) * (1 - S);
    }
    function m(S) {
      return (1 - S) * (1 - S) * (1 - S);
    }
    const y = u * p(t) + h * v(t) + s * _(t) + e * m(t), C = f * p(t) + c * v(t) + a * _(t) + n * m(t);
    return {
      x: y,
      y: C
    };
  }
  static getPointOnQuadraticBezier(t, e, n, s, a, h, c) {
    function u(m) {
      return m * m;
    }
    function f(m) {
      return 2 * m * (1 - m);
    }
    function p(m) {
      return (1 - m) * (1 - m);
    }
    const v = h * u(t) + s * f(t) + e * p(t), _ = c * u(t) + a * f(t) + n * p(t);
    return {
      x: v,
      y: _
    };
  }
  static getPointOnEllipticalArc(t, e, n, s, a, h) {
    const c = Math.cos(h), u = Math.sin(h), f = {
      x: n * Math.cos(a),
      y: s * Math.sin(a)
    };
    return {
      x: t + (f.x * c - f.y * u),
      y: e + (f.x * u + f.y * c)
    };
  }
  static parsePathData(t) {
    if (!t)
      return [];
    let e = t;
    const n = [
      "m",
      "M",
      "l",
      "L",
      "v",
      "V",
      "h",
      "H",
      "z",
      "Z",
      "c",
      "C",
      "q",
      "Q",
      "t",
      "T",
      "s",
      "S",
      "a",
      "A"
    ];
    e = e.replace(new RegExp(" ", "g"), ",");
    for (var s = 0; s < n.length; s++)
      e = e.replace(new RegExp(n[s], "g"), "|" + n[s]);
    const a = e.split("|"), h = [], c = [];
    let u = 0, f = 0;
    const p = /([-+]?((\d+\.\d+)|((\d+)|(\.\d+)))(?:e[-+]?\d+)?)/gi;
    let v;
    for (s = 1; s < a.length; s++) {
      let A = a[s], G = A.charAt(0);
      for (A = A.slice(1), c.length = 0; v = p.exec(A); )
        c.push(v[0]);
      const $ = [];
      for (let L = 0, I = c.length; L < I; L++) {
        if (c[L] === "00") {
          $.push(0, 0);
          continue;
        }
        const Y = parseFloat(c[L]);
        isNaN(Y) ? $.push(0) : $.push(Y);
      }
      for (; $.length > 0 && !isNaN($[0]); ) {
        let L = "", I = [];
        const Y = u, ee = f;
        var _, m, y, C, S, P, F, b, E, T;
        switch (G) {
          case "l":
            u += $.shift(), f += $.shift(), L = "L", I.push(u, f);
            break;
          case "L":
            u = $.shift(), f = $.shift(), I.push(u, f);
            break;
          case "m":
            var O = $.shift(), B = $.shift();
            if (u += O, f += B, L = "M", h.length > 2 && h[h.length - 1].command === "z") {
              for (let K = h.length - 2; K >= 0; K--)
                if (h[K].command === "M") {
                  u = h[K].points[0] + O, f = h[K].points[1] + B;
                  break;
                }
            }
            I.push(u, f), G = "l";
            break;
          case "M":
            u = $.shift(), f = $.shift(), L = "M", I.push(u, f), G = "L";
            break;
          case "h":
            u += $.shift(), L = "L", I.push(u, f);
            break;
          case "H":
            u = $.shift(), L = "L", I.push(u, f);
            break;
          case "v":
            f += $.shift(), L = "L", I.push(u, f);
            break;
          case "V":
            f = $.shift(), L = "L", I.push(u, f);
            break;
          case "C":
            I.push($.shift(), $.shift(), $.shift(), $.shift()), u = $.shift(), f = $.shift(), I.push(u, f);
            break;
          case "c":
            I.push(u + $.shift(), f + $.shift(), u + $.shift(), f + $.shift()), u += $.shift(), f += $.shift(), L = "C", I.push(u, f);
            break;
          case "S":
            m = u, y = f, _ = h[h.length - 1], _.command === "C" && (m = u + (u - _.points[2]), y = f + (f - _.points[3])), I.push(m, y, $.shift(), $.shift()), u = $.shift(), f = $.shift(), L = "C", I.push(u, f);
            break;
          case "s":
            m = u, y = f, _ = h[h.length - 1], _.command === "C" && (m = u + (u - _.points[2]), y = f + (f - _.points[3])), I.push(m, y, u + $.shift(), f + $.shift()), u += $.shift(), f += $.shift(), L = "C", I.push(u, f);
            break;
          case "Q":
            I.push($.shift(), $.shift()), u = $.shift(), f = $.shift(), I.push(u, f);
            break;
          case "q":
            I.push(u + $.shift(), f + $.shift()), u += $.shift(), f += $.shift(), L = "Q", I.push(u, f);
            break;
          case "T":
            m = u, y = f, _ = h[h.length - 1], _.command === "Q" && (m = u + (u - _.points[0]), y = f + (f - _.points[1])), u = $.shift(), f = $.shift(), L = "Q", I.push(m, y, u, f);
            break;
          case "t":
            m = u, y = f, _ = h[h.length - 1], _.command === "Q" && (m = u + (u - _.points[0]), y = f + (f - _.points[1])), u += $.shift(), f += $.shift(), L = "Q", I.push(m, y, u, f);
            break;
          case "A":
            C = $.shift(), S = $.shift(), P = $.shift(), F = $.shift(), b = $.shift(), E = u, T = f, u = $.shift(), f = $.shift(), L = "A", I = this.convertEndpointToCenterParameterization(E, T, u, f, F, b, C, S, P);
            break;
          case "a":
            C = $.shift(), S = $.shift(), P = $.shift(), F = $.shift(), b = $.shift(), E = u, T = f, u += $.shift(), f += $.shift(), L = "A", I = this.convertEndpointToCenterParameterization(E, T, u, f, F, b, C, S, P);
            break;
        }
        h.push({
          command: L || G,
          points: I,
          start: {
            x: Y,
            y: ee
          },
          pathLength: this.calcLength(Y, ee, L || G, I)
        });
      }
      (G === "z" || G === "Z") && h.push({
        command: "z",
        points: [],
        start: void 0,
        pathLength: 0
      });
    }
    return h;
  }
  static calcLength(t, e, n, s) {
    let a, h, c, u;
    const f = Ke;
    switch (n) {
      case "L":
        return f.getLineLength(t, e, s[0], s[1]);
      case "C":
        return (0, ni.getCubicArcLength)([t, s[0], s[2], s[4]], [e, s[1], s[3], s[5]], 1);
      case "Q":
        return (0, ni.getQuadraticArcLength)([t, s[0], s[2]], [e, s[1], s[3]], 1);
      case "A":
        a = 0;
        var p = s[4], v = s[5], _ = s[4] + v, m = Math.PI / 180;
        if (Math.abs(p - _) < m && (m = Math.abs(p - _)), h = f.getPointOnEllipticalArc(s[0], s[1], s[2], s[3], p, 0), v < 0)
          for (u = p - m; u > _; u -= m)
            c = f.getPointOnEllipticalArc(s[0], s[1], s[2], s[3], u, 0), a += f.getLineLength(h.x, h.y, c.x, c.y), h = c;
        else
          for (u = p + m; u < _; u += m)
            c = f.getPointOnEllipticalArc(s[0], s[1], s[2], s[3], u, 0), a += f.getLineLength(h.x, h.y, c.x, c.y), h = c;
        return c = f.getPointOnEllipticalArc(s[0], s[1], s[2], s[3], _, 0), a += f.getLineLength(h.x, h.y, c.x, c.y), a;
    }
    return 0;
  }
  static convertEndpointToCenterParameterization(t, e, n, s, a, h, c, u, f) {
    const p = f * (Math.PI / 180), v = Math.cos(p) * (t - n) / 2 + Math.sin(p) * (e - s) / 2, _ = -1 * Math.sin(p) * (t - n) / 2 + Math.cos(p) * (e - s) / 2, m = v * v / (c * c) + _ * _ / (u * u);
    m > 1 && (c *= Math.sqrt(m), u *= Math.sqrt(m));
    let y = Math.sqrt((c * c * (u * u) - c * c * (_ * _) - u * u * (v * v)) / (c * c * (_ * _) + u * u * (v * v)));
    a === h && (y *= -1), isNaN(y) && (y = 0);
    const C = y * c * _ / u, S = y * -u * v / c, P = (t + n) / 2 + Math.cos(p) * C - Math.sin(p) * S, F = (e + s) / 2 + Math.sin(p) * C + Math.cos(p) * S, b = function($) {
      return Math.sqrt($[0] * $[0] + $[1] * $[1]);
    }, E = function($, L) {
      return ($[0] * L[0] + $[1] * L[1]) / (b($) * b(L));
    }, T = function($, L) {
      return ($[0] * L[1] < $[1] * L[0] ? -1 : 1) * Math.acos(E($, L));
    }, O = T([1, 0], [(v - C) / c, (_ - S) / u]), B = [(v - C) / c, (_ - S) / u], A = [(-1 * v - C) / c, (-1 * _ - S) / u];
    let G = T(B, A);
    return E(B, A) <= -1 && (G = Math.PI), E(B, A) >= 1 && (G = 0), h === 0 && G > 0 && (G = G - 2 * Math.PI), h === 1 && G < 0 && (G = G + 2 * Math.PI), [P, F, c, u, O, G, p, h];
  }
};
di.Path = Bi;
Bi.prototype.className = "Path";
Bi.prototype._attrsAffectingSize = ["data"];
(0, n0._registerNode)(Bi);
i0.Factory.addGetterSetter(Bi, "data");
Object.defineProperty(Rr, "__esModule", { value: !0 });
Rr.Arrow = void 0;
const Lr = fe, s0 = Ui, _l = oe, a0 = ue, io = di;
class jt extends s0.Line {
  _sceneFunc(t) {
    super._sceneFunc(t);
    const e = Math.PI * 2, n = this.points();
    let s = n;
    const a = this.tension() !== 0 && n.length > 4;
    a && (s = this.getTensionPoints());
    const h = this.pointerLength(), c = n.length;
    let u, f;
    if (a) {
      const _ = [
        s[s.length - 4],
        s[s.length - 3],
        s[s.length - 2],
        s[s.length - 1],
        n[c - 2],
        n[c - 1]
      ], m = io.Path.calcLength(s[s.length - 4], s[s.length - 3], "C", _), y = io.Path.getPointOnQuadraticBezier(Math.min(1, 1 - h / m), _[0], _[1], _[2], _[3], _[4], _[5]);
      u = n[c - 2] - y.x, f = n[c - 1] - y.y;
    } else
      u = n[c - 2] - n[c - 4], f = n[c - 1] - n[c - 3];
    const p = (Math.atan2(f, u) + e) % e, v = this.pointerWidth();
    this.pointerAtEnding() && (t.save(), t.beginPath(), t.translate(n[c - 2], n[c - 1]), t.rotate(p), t.moveTo(0, 0), t.lineTo(-h, v / 2), t.lineTo(-h, -v / 2), t.closePath(), t.restore(), this.__fillStroke(t)), this.pointerAtBeginning() && (t.save(), t.beginPath(), t.translate(n[0], n[1]), a ? (u = (s[0] + s[2]) / 2 - n[0], f = (s[1] + s[3]) / 2 - n[1]) : (u = n[2] - n[0], f = n[3] - n[1]), t.rotate((Math.atan2(-f, -u) + e) % e), t.moveTo(0, 0), t.lineTo(-h, v / 2), t.lineTo(-h, -v / 2), t.closePath(), t.restore(), this.__fillStroke(t));
  }
  __fillStroke(t) {
    const e = this.dashEnabled();
    e && (this.attrs.dashEnabled = !1, t.setLineDash([])), t.fillStrokeShape(this), e && (this.attrs.dashEnabled = !0);
  }
  getSelfRect() {
    const t = super.getSelfRect(), e = this.pointerWidth() / 2;
    return {
      x: t.x,
      y: t.y - e,
      width: t.width,
      height: t.height + e * 2
    };
  }
}
Rr.Arrow = jt;
jt.prototype.className = "Arrow";
(0, a0._registerNode)(jt);
Lr.Factory.addGetterSetter(jt, "pointerLength", 10, (0, _l.getNumberValidator)());
Lr.Factory.addGetterSetter(jt, "pointerWidth", 10, (0, _l.getNumberValidator)());
Lr.Factory.addGetterSetter(jt, "pointerAtBeginning", !1);
Lr.Factory.addGetterSetter(jt, "pointerAtEnding", !0);
var Mr = {};
Object.defineProperty(Mr, "__esModule", { value: !0 });
Mr.Circle = void 0;
const o0 = fe, l0 = Ie, h0 = oe, c0 = ue;
class gi extends l0.Shape {
  _sceneFunc(t) {
    t.beginPath(), t.arc(0, 0, this.attrs.radius || 0, 0, Math.PI * 2, !1), t.closePath(), t.fillStrokeShape(this);
  }
  getWidth() {
    return this.radius() * 2;
  }
  getHeight() {
    return this.radius() * 2;
  }
  setWidth(t) {
    this.radius() !== t / 2 && this.radius(t / 2);
  }
  setHeight(t) {
    this.radius() !== t / 2 && this.radius(t / 2);
  }
}
Mr.Circle = gi;
gi.prototype._centroid = !0;
gi.prototype.className = "Circle";
gi.prototype._attrsAffectingSize = ["radius"];
(0, c0._registerNode)(gi);
o0.Factory.addGetterSetter(gi, "radius", 0, (0, h0.getNumberValidator)());
var Gr = {};
Object.defineProperty(Gr, "__esModule", { value: !0 });
Gr.Ellipse = void 0;
const ys = fe, u0 = Ie, vl = oe, f0 = ue;
class At extends u0.Shape {
  _sceneFunc(t) {
    const e = this.radiusX(), n = this.radiusY();
    t.beginPath(), t.save(), e !== n && t.scale(1, n / e), t.arc(0, 0, e, 0, Math.PI * 2, !1), t.restore(), t.closePath(), t.fillStrokeShape(this);
  }
  getWidth() {
    return this.radiusX() * 2;
  }
  getHeight() {
    return this.radiusY() * 2;
  }
  setWidth(t) {
    this.radiusX(t / 2);
  }
  setHeight(t) {
    this.radiusY(t / 2);
  }
}
Gr.Ellipse = At;
At.prototype.className = "Ellipse";
At.prototype._centroid = !0;
At.prototype._attrsAffectingSize = ["radiusX", "radiusY"];
(0, f0._registerNode)(At);
ys.Factory.addComponentsGetterSetter(At, "radius", ["x", "y"]);
ys.Factory.addGetterSetter(At, "radiusX", 0, (0, vl.getNumberValidator)());
ys.Factory.addGetterSetter(At, "radiusY", 0, (0, vl.getNumberValidator)());
var Ir = {};
Object.defineProperty(Ir, "__esModule", { value: !0 });
Ir.Image = void 0;
const Dn = Ae, Vt = fe, d0 = Ie, g0 = ue, ji = oe;
class tt extends d0.Shape {
  constructor(t) {
    super(t), this.on("imageChange.konva", () => {
      this._setImageLoad();
    }), this._setImageLoad();
  }
  _setImageLoad() {
    const t = this.image();
    t && t.complete || t && t.readyState === 4 || t && t.addEventListener && t.addEventListener("load", () => {
      this._requestDraw();
    });
  }
  _useBufferCanvas() {
    const t = !!this.cornerRadius(), e = this.hasShadow();
    return t && e ? !0 : super._useBufferCanvas(!0);
  }
  _sceneFunc(t) {
    const e = this.getWidth(), n = this.getHeight(), s = this.cornerRadius(), a = this.attrs.image;
    let h;
    if (a) {
      const c = this.attrs.cropWidth, u = this.attrs.cropHeight;
      c && u ? h = [
        a,
        this.cropX(),
        this.cropY(),
        c,
        u,
        0,
        0,
        e,
        n
      ] : h = [a, 0, 0, e, n];
    }
    (this.hasFill() || this.hasStroke() || s) && (t.beginPath(), s ? Dn.Util.drawRoundedRectPath(t, e, n, s) : t.rect(0, 0, e, n), t.closePath(), t.fillStrokeShape(this)), a && (s && t.clip(), t.drawImage.apply(t, h));
  }
  _hitFunc(t) {
    const e = this.width(), n = this.height(), s = this.cornerRadius();
    t.beginPath(), s ? Dn.Util.drawRoundedRectPath(t, e, n, s) : t.rect(0, 0, e, n), t.closePath(), t.fillStrokeShape(this);
  }
  getWidth() {
    var t, e;
    return (t = this.attrs.width) !== null && t !== void 0 ? t : (e = this.image()) === null || e === void 0 ? void 0 : e.width;
  }
  getHeight() {
    var t, e;
    return (t = this.attrs.height) !== null && t !== void 0 ? t : (e = this.image()) === null || e === void 0 ? void 0 : e.height;
  }
  static fromURL(t, e, n = null) {
    const s = Dn.Util.createImageElement();
    s.onload = function() {
      const a = new tt({
        image: s
      });
      e(a);
    }, s.onerror = n, s.crossOrigin = "Anonymous", s.src = t;
  }
}
Ir.Image = tt;
tt.prototype.className = "Image";
(0, g0._registerNode)(tt);
Vt.Factory.addGetterSetter(tt, "cornerRadius", 0, (0, ji.getNumberOrArrayOfNumbersValidator)(4));
Vt.Factory.addGetterSetter(tt, "image");
Vt.Factory.addComponentsGetterSetter(tt, "crop", ["x", "y", "width", "height"]);
Vt.Factory.addGetterSetter(tt, "cropX", 0, (0, ji.getNumberValidator)());
Vt.Factory.addGetterSetter(tt, "cropY", 0, (0, ji.getNumberValidator)());
Vt.Factory.addGetterSetter(tt, "cropWidth", 0, (0, ji.getNumberValidator)());
Vt.Factory.addGetterSetter(tt, "cropHeight", 0, (0, ji.getNumberValidator)());
var ai = {};
Object.defineProperty(ai, "__esModule", { value: !0 });
ai.Tag = ai.Label = void 0;
const Dr = fe, p0 = Ie, m0 = ui, ws = oe, bl = ue, yl = [
  "fontFamily",
  "fontSize",
  "fontStyle",
  "padding",
  "lineHeight",
  "text",
  "width",
  "height",
  "pointerDirection",
  "pointerWidth",
  "pointerHeight"
], _0 = "Change.konva", v0 = "none", ss = "up", as = "right", os = "down", ls = "left", b0 = yl.length;
class Cs extends m0.Group {
  constructor(t) {
    super(t), this.on("add.konva", function(e) {
      this._addListeners(e.child), this._sync();
    });
  }
  getText() {
    return this.find("Text")[0];
  }
  getTag() {
    return this.find("Tag")[0];
  }
  _addListeners(t) {
    let e = this, n;
    const s = function() {
      e._sync();
    };
    for (n = 0; n < b0; n++)
      t.on(yl[n] + _0, s);
  }
  getWidth() {
    return this.getText().width();
  }
  getHeight() {
    return this.getText().height();
  }
  _sync() {
    let t = this.getText(), e = this.getTag(), n, s, a, h, c, u, f;
    if (t && e) {
      switch (n = t.width(), s = t.height(), a = e.pointerDirection(), h = e.pointerWidth(), f = e.pointerHeight(), c = 0, u = 0, a) {
        case ss:
          c = n / 2, u = -1 * f;
          break;
        case as:
          c = n + h, u = s / 2;
          break;
        case os:
          c = n / 2, u = s + f;
          break;
        case ls:
          c = -1 * h, u = s / 2;
          break;
      }
      e.setAttrs({
        x: -1 * c,
        y: -1 * u,
        width: n,
        height: s
      }), t.setAttrs({
        x: -1 * c,
        y: -1 * u
      });
    }
  }
}
ai.Label = Cs;
Cs.prototype.className = "Label";
(0, bl._registerNode)(Cs);
class Ht extends p0.Shape {
  _sceneFunc(t) {
    const e = this.width(), n = this.height(), s = this.pointerDirection(), a = this.pointerWidth(), h = this.pointerHeight(), c = this.cornerRadius();
    let u = 0, f = 0, p = 0, v = 0;
    typeof c == "number" ? u = f = p = v = Math.min(c, e / 2, n / 2) : (u = Math.min(c[0] || 0, e / 2, n / 2), f = Math.min(c[1] || 0, e / 2, n / 2), v = Math.min(c[2] || 0, e / 2, n / 2), p = Math.min(c[3] || 0, e / 2, n / 2)), t.beginPath(), t.moveTo(u, 0), s === ss && (t.lineTo((e - a) / 2, 0), t.lineTo(e / 2, -1 * h), t.lineTo((e + a) / 2, 0)), t.lineTo(e - f, 0), t.arc(e - f, f, f, Math.PI * 3 / 2, 0, !1), s === as && (t.lineTo(e, (n - h) / 2), t.lineTo(e + a, n / 2), t.lineTo(e, (n + h) / 2)), t.lineTo(e, n - v), t.arc(e - v, n - v, v, 0, Math.PI / 2, !1), s === os && (t.lineTo((e + a) / 2, n), t.lineTo(e / 2, n + h), t.lineTo((e - a) / 2, n)), t.lineTo(p, n), t.arc(p, n - p, p, Math.PI / 2, Math.PI, !1), s === ls && (t.lineTo(0, (n + h) / 2), t.lineTo(-1 * a, n / 2), t.lineTo(0, (n - h) / 2)), t.lineTo(0, u), t.arc(u, u, u, Math.PI, Math.PI * 3 / 2, !1), t.closePath(), t.fillStrokeShape(this);
  }
  getSelfRect() {
    let t = 0, e = 0, n = this.pointerWidth(), s = this.pointerHeight(), a = this.pointerDirection(), h = this.width(), c = this.height();
    return a === ss ? (e -= s, c += s) : a === os ? c += s : a === ls ? (t -= n * 1.5, h += n) : a === as && (h += n * 1.5), {
      x: t,
      y: e,
      width: h,
      height: c
    };
  }
}
ai.Tag = Ht;
Ht.prototype.className = "Tag";
(0, bl._registerNode)(Ht);
Dr.Factory.addGetterSetter(Ht, "pointerDirection", v0);
Dr.Factory.addGetterSetter(Ht, "pointerWidth", 0, (0, ws.getNumberValidator)());
Dr.Factory.addGetterSetter(Ht, "pointerHeight", 0, (0, ws.getNumberValidator)());
Dr.Factory.addGetterSetter(Ht, "cornerRadius", 0, (0, ws.getNumberOrArrayOfNumbersValidator)(4));
var Vi = {};
Object.defineProperty(Vi, "__esModule", { value: !0 });
Vi.Rect = void 0;
const y0 = fe, w0 = Ie, C0 = ue, S0 = Ae, E0 = oe;
let Ur = class extends w0.Shape {
  _sceneFunc(t) {
    const e = this.cornerRadius(), n = this.width(), s = this.height();
    t.beginPath(), e ? S0.Util.drawRoundedRectPath(t, n, s, e) : t.rect(0, 0, n, s), t.closePath(), t.fillStrokeShape(this);
  }
};
Vi.Rect = Ur;
Ur.prototype.className = "Rect";
(0, C0._registerNode)(Ur);
y0.Factory.addGetterSetter(Ur, "cornerRadius", 0, (0, E0.getNumberOrArrayOfNumbersValidator)(4));
var Br = {};
Object.defineProperty(Br, "__esModule", { value: !0 });
Br.RegularPolygon = void 0;
const wl = fe, x0 = Ie, Cl = oe, $0 = ue;
class Wt extends x0.Shape {
  _sceneFunc(t) {
    const e = this._getPoints();
    t.beginPath(), t.moveTo(e[0].x, e[0].y);
    for (let n = 1; n < e.length; n++)
      t.lineTo(e[n].x, e[n].y);
    t.closePath(), t.fillStrokeShape(this);
  }
  _getPoints() {
    const t = this.attrs.sides, e = this.attrs.radius || 0, n = [];
    for (let s = 0; s < t; s++)
      n.push({
        x: e * Math.sin(s * 2 * Math.PI / t),
        y: -1 * e * Math.cos(s * 2 * Math.PI / t)
      });
    return n;
  }
  getSelfRect() {
    const t = this._getPoints();
    let e = t[0].x, n = t[0].y, s = t[0].x, a = t[0].y;
    return t.forEach((h) => {
      e = Math.min(e, h.x), n = Math.max(n, h.x), s = Math.min(s, h.y), a = Math.max(a, h.y);
    }), {
      x: e,
      y: s,
      width: n - e,
      height: a - s
    };
  }
  getWidth() {
    return this.radius() * 2;
  }
  getHeight() {
    return this.radius() * 2;
  }
  setWidth(t) {
    this.radius(t / 2);
  }
  setHeight(t) {
    this.radius(t / 2);
  }
}
Br.RegularPolygon = Wt;
Wt.prototype.className = "RegularPolygon";
Wt.prototype._centroid = !0;
Wt.prototype._attrsAffectingSize = ["radius"];
(0, $0._registerNode)(Wt);
wl.Factory.addGetterSetter(Wt, "radius", 0, (0, Cl.getNumberValidator)());
wl.Factory.addGetterSetter(Wt, "sides", 0, (0, Cl.getNumberValidator)());
var jr = {};
Object.defineProperty(jr, "__esModule", { value: !0 });
jr.Ring = void 0;
const Sl = fe, k0 = Ie, El = oe, P0 = ue, ro = Math.PI * 2;
class zt extends k0.Shape {
  _sceneFunc(t) {
    t.beginPath(), t.arc(0, 0, this.innerRadius(), 0, ro, !1), t.moveTo(this.outerRadius(), 0), t.arc(0, 0, this.outerRadius(), ro, 0, !0), t.closePath(), t.fillStrokeShape(this);
  }
  getWidth() {
    return this.outerRadius() * 2;
  }
  getHeight() {
    return this.outerRadius() * 2;
  }
  setWidth(t) {
    this.outerRadius(t / 2);
  }
  setHeight(t) {
    this.outerRadius(t / 2);
  }
}
jr.Ring = zt;
zt.prototype.className = "Ring";
zt.prototype._centroid = !0;
zt.prototype._attrsAffectingSize = ["innerRadius", "outerRadius"];
(0, P0._registerNode)(zt);
Sl.Factory.addGetterSetter(zt, "innerRadius", 0, (0, El.getNumberValidator)());
Sl.Factory.addGetterSetter(zt, "outerRadius", 0, (0, El.getNumberValidator)());
var Vr = {};
Object.defineProperty(Vr, "__esModule", { value: !0 });
Vr.Sprite = void 0;
const Yt = fe, T0 = Ie, A0 = fi, xl = oe, O0 = ue;
class ct extends T0.Shape {
  constructor(t) {
    super(t), this._updated = !0, this.anim = new A0.Animation(() => {
      const e = this._updated;
      return this._updated = !1, e;
    }), this.on("animationChange.konva", function() {
      this.frameIndex(0);
    }), this.on("frameIndexChange.konva", function() {
      this._updated = !0;
    }), this.on("frameRateChange.konva", function() {
      this.anim.isRunning() && (clearInterval(this.interval), this._setInterval());
    });
  }
  _sceneFunc(t) {
    const e = this.animation(), n = this.frameIndex(), s = n * 4, a = this.animations()[e], h = this.frameOffsets(), c = a[s + 0], u = a[s + 1], f = a[s + 2], p = a[s + 3], v = this.image();
    if ((this.hasFill() || this.hasStroke()) && (t.beginPath(), t.rect(0, 0, f, p), t.closePath(), t.fillStrokeShape(this)), v)
      if (h) {
        const _ = h[e], m = n * 2;
        t.drawImage(v, c, u, f, p, _[m + 0], _[m + 1], f, p);
      } else
        t.drawImage(v, c, u, f, p, 0, 0, f, p);
  }
  _hitFunc(t) {
    const e = this.animation(), n = this.frameIndex(), s = n * 4, a = this.animations()[e], h = this.frameOffsets(), c = a[s + 2], u = a[s + 3];
    if (t.beginPath(), h) {
      const f = h[e], p = n * 2;
      t.rect(f[p + 0], f[p + 1], c, u);
    } else
      t.rect(0, 0, c, u);
    t.closePath(), t.fillShape(this);
  }
  _useBufferCanvas() {
    return super._useBufferCanvas(!0);
  }
  _setInterval() {
    const t = this;
    this.interval = setInterval(function() {
      t._updateIndex();
    }, 1e3 / this.frameRate());
  }
  start() {
    if (this.isRunning())
      return;
    const t = this.getLayer();
    this.anim.setLayers(t), this._setInterval(), this.anim.start();
  }
  stop() {
    this.anim.stop(), clearInterval(this.interval);
  }
  isRunning() {
    return this.anim.isRunning();
  }
  _updateIndex() {
    const t = this.frameIndex(), e = this.animation(), n = this.animations(), s = n[e], a = s.length / 4;
    t < a - 1 ? this.frameIndex(t + 1) : this.frameIndex(0);
  }
}
Vr.Sprite = ct;
ct.prototype.className = "Sprite";
(0, O0._registerNode)(ct);
Yt.Factory.addGetterSetter(ct, "animation");
Yt.Factory.addGetterSetter(ct, "animations");
Yt.Factory.addGetterSetter(ct, "frameOffsets");
Yt.Factory.addGetterSetter(ct, "image");
Yt.Factory.addGetterSetter(ct, "frameIndex", 0, (0, xl.getNumberValidator)());
Yt.Factory.addGetterSetter(ct, "frameRate", 17, (0, xl.getNumberValidator)());
Yt.Factory.backCompat(ct, {
  index: "frameIndex",
  getIndex: "getFrameIndex",
  setIndex: "setFrameIndex"
});
var Hr = {};
Object.defineProperty(Hr, "__esModule", { value: !0 });
Hr.Star = void 0;
const Ss = fe, N0 = Ie, Es = oe, R0 = ue;
class Ot extends N0.Shape {
  _sceneFunc(t) {
    const e = this.innerRadius(), n = this.outerRadius(), s = this.numPoints();
    t.beginPath(), t.moveTo(0, 0 - n);
    for (let a = 1; a < s * 2; a++) {
      const h = a % 2 === 0 ? n : e, c = h * Math.sin(a * Math.PI / s), u = -1 * h * Math.cos(a * Math.PI / s);
      t.lineTo(c, u);
    }
    t.closePath(), t.fillStrokeShape(this);
  }
  getWidth() {
    return this.outerRadius() * 2;
  }
  getHeight() {
    return this.outerRadius() * 2;
  }
  setWidth(t) {
    this.outerRadius(t / 2);
  }
  setHeight(t) {
    this.outerRadius(t / 2);
  }
}
Hr.Star = Ot;
Ot.prototype.className = "Star";
Ot.prototype._centroid = !0;
Ot.prototype._attrsAffectingSize = ["innerRadius", "outerRadius"];
(0, R0._registerNode)(Ot);
Ss.Factory.addGetterSetter(Ot, "numPoints", 5, (0, Es.getNumberValidator)());
Ss.Factory.addGetterSetter(Ot, "innerRadius", 0, (0, Es.getNumberValidator)());
Ss.Factory.addGetterSetter(Ot, "outerRadius", 0, (0, Es.getNumberValidator)());
var pi = {};
Object.defineProperty(pi, "__esModule", { value: !0 });
var F0 = pi.Text = void 0;
pi.stringToArray = It;
const hs = Ae, Ve = fe, L0 = Ie, Un = ue, Nt = oe, M0 = ue;
function It(i) {
  return [...i].reduce((t, e, n, s) => {
    if (new RegExp("\\p{Emoji}", "u").test(e)) {
      const a = s[n + 1];
      a && new RegExp("\\p{Emoji_Modifier}|\\u200D", "u").test(a) ? (t.push(e + a), s[n + 1] = "") : t.push(e);
    } else new RegExp("\\p{Regional_Indicator}{2}", "u").test(e + (s[n + 1] || "")) ? t.push(e + s[n + 1]) : n > 0 && new RegExp("\\p{Mn}|\\p{Me}|\\p{Mc}", "u").test(e) ? t[t.length - 1] += e : e && t.push(e);
    return t;
  }, []);
}
const si = "auto", G0 = "center", $l = "inherit", Ti = "justify", I0 = "Change.konva", D0 = "2d", no = "-", kl = "left", U0 = "text", B0 = "Text", j0 = "top", V0 = "bottom", so = "middle", Pl = "normal", H0 = "px ", hr = " ", W0 = "right", ao = "rtl", z0 = "word", Y0 = "char", oo = "none", Bn = "…", Tl = [
  "direction",
  "fontFamily",
  "fontSize",
  "fontStyle",
  "fontVariant",
  "padding",
  "align",
  "verticalAlign",
  "lineHeight",
  "text",
  "width",
  "height",
  "wrap",
  "ellipsis",
  "letterSpacing"
], K0 = Tl.length;
function X0(i) {
  return i.split(",").map((t) => {
    t = t.trim();
    const e = t.indexOf(" ") >= 0, n = t.indexOf('"') >= 0 || t.indexOf("'") >= 0;
    return e && !n && (t = `"${t}"`), t;
  }).join(", ");
}
let cr;
function jn() {
  return cr || (cr = hs.Util.createCanvasElement().getContext(D0), cr);
}
function q0(i) {
  i.fillText(this._partialText, this._partialTextX, this._partialTextY);
}
function Q0(i) {
  i.setAttr("miterLimit", 2), i.strokeText(this._partialText, this._partialTextX, this._partialTextY);
}
function J0(i) {
  return i = i || {}, !i.fillLinearGradientColorStops && !i.fillRadialGradientColorStops && !i.fillPatternImage && (i.fill = i.fill || "black"), i;
}
let Ne = class extends L0.Shape {
  constructor(t) {
    super(J0(t)), this._partialTextX = 0, this._partialTextY = 0;
    for (let e = 0; e < K0; e++)
      this.on(Tl[e] + I0, this._setTextData);
    this._setTextData();
  }
  _sceneFunc(t) {
    const e = this.textArr, n = e.length;
    if (!this.text())
      return;
    let s = this.padding(), a = this.fontSize(), h = this.lineHeight() * a, c = this.verticalAlign(), u = this.direction(), f = 0, p = this.align(), v = this.getWidth(), _ = this.letterSpacing(), m = this.fill(), y = this.textDecoration(), C = y.indexOf("underline") !== -1, S = y.indexOf("line-through") !== -1, P;
    u = u === $l ? t.direction : u;
    let F = h / 2, b = so;
    if (Un.Konva._fixTextRendering) {
      const I = this.measureSize("M");
      b = "alphabetic", F = (I.fontBoundingBoxAscent - I.fontBoundingBoxDescent) / 2 + h / 2;
    }
    var E = 0, T = 0;
    for (u === ao && t.setAttr("direction", u), t.setAttr("font", this._getContextFont()), t.setAttr("textBaseline", b), t.setAttr("textAlign", kl), c === so ? f = (this.getHeight() - n * h - s * 2) / 2 : c === V0 && (f = this.getHeight() - n * h - s * 2), t.translate(s, f + s), P = 0; P < n; P++) {
      var E = 0, T = 0, O = e[P], B = O.text, A = O.width, G = O.lastInParagraph, $, L;
      if (t.save(), p === W0 ? E += v - A - s * 2 : p === G0 && (E += (v - A - s * 2) / 2), C) {
        t.save(), t.beginPath();
        const ee = Un.Konva._fixTextRendering ? Math.round(a / 4) : Math.round(a / 2), K = E, re = F + T + ee;
        t.moveTo(K, re), $ = B.split(" ").length - 1, L = p === Ti && !G ? v - s * 2 : A, t.lineTo(K + Math.round(L), re), t.lineWidth = a / 15;
        const le = this._getLinearGradient();
        t.strokeStyle = le || m, t.stroke(), t.restore();
      }
      if (S) {
        t.save(), t.beginPath();
        const ee = Un.Konva._fixTextRendering ? -Math.round(a / 4) : 0;
        t.moveTo(E, F + T + ee), $ = B.split(" ").length - 1, L = p === Ti && !G ? v - s * 2 : A, t.lineTo(E + Math.round(L), F + T + ee), t.lineWidth = a / 15;
        const K = this._getLinearGradient();
        t.strokeStyle = K || m, t.stroke(), t.restore();
      }
      if (u !== ao && (_ !== 0 || p === Ti)) {
        $ = B.split(" ").length - 1;
        const ee = It(B);
        for (let K = 0; K < ee.length; K++) {
          const re = ee[K];
          re === " " && !G && p === Ti && (E += (v - s * 2 - A) / $), this._partialTextX = E, this._partialTextY = F + T, this._partialText = re, t.fillStrokeShape(this), E += this.measureSize(re).width + _;
        }
      } else
        _ !== 0 && t.setAttr("letterSpacing", `${_}px`), this._partialTextX = E, this._partialTextY = F + T, this._partialText = B, t.fillStrokeShape(this);
      t.restore(), n > 1 && (F += h);
    }
  }
  _hitFunc(t) {
    const e = this.getWidth(), n = this.getHeight();
    t.beginPath(), t.rect(0, 0, e, n), t.closePath(), t.fillStrokeShape(this);
  }
  setText(t) {
    const e = hs.Util._isString(t) ? t : t == null ? "" : t + "";
    return this._setAttr(U0, e), this;
  }
  getWidth() {
    return this.attrs.width === si || this.attrs.width === void 0 ? this.getTextWidth() + this.padding() * 2 : this.attrs.width;
  }
  getHeight() {
    return this.attrs.height === si || this.attrs.height === void 0 ? this.fontSize() * this.textArr.length * this.lineHeight() + this.padding() * 2 : this.attrs.height;
  }
  getTextWidth() {
    return this.textWidth;
  }
  getTextHeight() {
    return hs.Util.warn("text.getTextHeight() method is deprecated. Use text.height() - for full height and text.fontSize() - for one line height."), this.textHeight;
  }
  measureSize(t) {
    var e, n, s, a, h, c, u, f, p, v, _;
    let m = jn(), y = this.fontSize(), C;
    m.save(), m.font = this._getContextFont(), C = m.measureText(t), m.restore();
    const S = y / 100;
    return {
      actualBoundingBoxAscent: (e = C.actualBoundingBoxAscent) !== null && e !== void 0 ? e : 71.58203125 * S,
      actualBoundingBoxDescent: (n = C.actualBoundingBoxDescent) !== null && n !== void 0 ? n : 0,
      actualBoundingBoxLeft: (s = C.actualBoundingBoxLeft) !== null && s !== void 0 ? s : -7.421875 * S,
      actualBoundingBoxRight: (a = C.actualBoundingBoxRight) !== null && a !== void 0 ? a : 75.732421875 * S,
      alphabeticBaseline: (h = C.alphabeticBaseline) !== null && h !== void 0 ? h : 0,
      emHeightAscent: (c = C.emHeightAscent) !== null && c !== void 0 ? c : 100 * S,
      emHeightDescent: (u = C.emHeightDescent) !== null && u !== void 0 ? u : -20 * S,
      fontBoundingBoxAscent: (f = C.fontBoundingBoxAscent) !== null && f !== void 0 ? f : 91 * S,
      fontBoundingBoxDescent: (p = C.fontBoundingBoxDescent) !== null && p !== void 0 ? p : 21 * S,
      hangingBaseline: (v = C.hangingBaseline) !== null && v !== void 0 ? v : 72.80000305175781 * S,
      ideographicBaseline: (_ = C.ideographicBaseline) !== null && _ !== void 0 ? _ : -21 * S,
      width: C.width,
      height: y
    };
  }
  _getContextFont() {
    return this.fontStyle() + hr + this.fontVariant() + hr + (this.fontSize() + H0) + X0(this.fontFamily());
  }
  _addTextLine(t) {
    this.align() === Ti && (t = t.trim());
    const n = this._getTextWidth(t);
    return this.textArr.push({
      text: t,
      width: n,
      lastInParagraph: !1
    });
  }
  _getTextWidth(t) {
    const e = this.letterSpacing(), n = t.length;
    return jn().measureText(t).width + e * n;
  }
  _setTextData() {
    let t = this.text().split(`
`), e = +this.fontSize(), n = 0, s = this.lineHeight() * e, a = this.attrs.width, h = this.attrs.height, c = a !== si && a !== void 0, u = h !== si && h !== void 0, f = this.padding(), p = a - f * 2, v = h - f * 2, _ = 0, m = this.wrap(), y = m !== oo, C = m !== Y0 && y, S = this.ellipsis();
    this.textArr = [], jn().font = this._getContextFont();
    const P = S ? this._getTextWidth(Bn) : 0;
    for (let F = 0, b = t.length; F < b; ++F) {
      let E = t[F], T = this._getTextWidth(E);
      if (c && T > p)
        for (; E.length > 0; ) {
          let O = 0, B = It(E).length, A = "", G = 0;
          for (; O < B; ) {
            const $ = O + B >>> 1, L = It(E), I = L.slice(0, $ + 1).join(""), Y = this._getTextWidth(I) + P;
            Y <= p ? (O = $ + 1, A = I, G = Y) : B = $;
          }
          if (A) {
            if (C) {
              const I = It(E), Y = It(A), ee = I[Y.length], K = ee === hr || ee === no;
              let re;
              if (K && G <= p)
                re = Y.length;
              else {
                const le = Y.lastIndexOf(hr), V = Y.lastIndexOf(no);
                re = Math.max(le, V) + 1;
              }
              re > 0 && (O = re, A = I.slice(0, O).join(""), G = this._getTextWidth(A));
            }
            if (A = A.trimRight(), this._addTextLine(A), n = Math.max(n, G), _ += s, this._shouldHandleEllipsis(_)) {
              this._tryToAddEllipsisToLastLine();
              break;
            }
            if (E = It(E).slice(O).join("").trimLeft(), E.length > 0 && (T = this._getTextWidth(E), T <= p)) {
              this._addTextLine(E), _ += s, n = Math.max(n, T);
              break;
            }
          } else
            break;
        }
      else
        this._addTextLine(E), _ += s, n = Math.max(n, T), this._shouldHandleEllipsis(_) && F < b - 1 && this._tryToAddEllipsisToLastLine();
      if (this.textArr[this.textArr.length - 1] && (this.textArr[this.textArr.length - 1].lastInParagraph = !0), u && _ + s > v)
        break;
    }
    this.textHeight = e, this.textWidth = n;
  }
  _shouldHandleEllipsis(t) {
    const e = +this.fontSize(), n = this.lineHeight() * e, s = this.attrs.height, a = s !== si && s !== void 0, h = this.padding(), c = s - h * 2;
    return !(this.wrap() !== oo) || a && t + n > c;
  }
  _tryToAddEllipsisToLastLine() {
    const t = this.attrs.width, e = t !== si && t !== void 0, n = this.padding(), s = t - n * 2, a = this.ellipsis(), h = this.textArr[this.textArr.length - 1];
    !h || !a || (e && (this._getTextWidth(h.text + Bn) < s || (h.text = h.text.slice(0, h.text.length - 3))), this.textArr.splice(this.textArr.length - 1, 1), this._addTextLine(h.text + Bn));
  }
  getStrokeScaleEnabled() {
    return !0;
  }
  _useBufferCanvas() {
    const t = this.textDecoration().indexOf("underline") !== -1 || this.textDecoration().indexOf("line-through") !== -1, e = this.hasShadow();
    return t && e ? !0 : super._useBufferCanvas();
  }
};
F0 = pi.Text = Ne;
Ne.prototype._fillFunc = q0;
Ne.prototype._strokeFunc = Q0;
Ne.prototype.className = B0;
Ne.prototype._attrsAffectingSize = [
  "text",
  "fontSize",
  "padding",
  "wrap",
  "lineHeight",
  "letterSpacing"
];
(0, M0._registerNode)(Ne);
Ve.Factory.overWriteSetter(Ne, "width", (0, Nt.getNumberOrAutoValidator)());
Ve.Factory.overWriteSetter(Ne, "height", (0, Nt.getNumberOrAutoValidator)());
Ve.Factory.addGetterSetter(Ne, "direction", $l);
Ve.Factory.addGetterSetter(Ne, "fontFamily", "Arial");
Ve.Factory.addGetterSetter(Ne, "fontSize", 12, (0, Nt.getNumberValidator)());
Ve.Factory.addGetterSetter(Ne, "fontStyle", Pl);
Ve.Factory.addGetterSetter(Ne, "fontVariant", Pl);
Ve.Factory.addGetterSetter(Ne, "padding", 0, (0, Nt.getNumberValidator)());
Ve.Factory.addGetterSetter(Ne, "align", kl);
Ve.Factory.addGetterSetter(Ne, "verticalAlign", j0);
Ve.Factory.addGetterSetter(Ne, "lineHeight", 1, (0, Nt.getNumberValidator)());
Ve.Factory.addGetterSetter(Ne, "wrap", z0);
Ve.Factory.addGetterSetter(Ne, "ellipsis", !1, (0, Nt.getBooleanValidator)());
Ve.Factory.addGetterSetter(Ne, "letterSpacing", 0, (0, Nt.getNumberValidator)());
Ve.Factory.addGetterSetter(Ne, "text", "", (0, Nt.getStringValidator)());
Ve.Factory.addGetterSetter(Ne, "textDecoration", "");
var Wr = {};
Object.defineProperty(Wr, "__esModule", { value: !0 });
Wr.TextPath = void 0;
const Vn = Ae, st = fe, Z0 = Ie, Ai = di, Hn = pi, Al = oe, e1 = ue, t1 = "", Ol = "normal";
function Nl(i) {
  i.fillText(this.partialText, 0, 0);
}
function Rl(i) {
  i.strokeText(this.partialText, 0, 0);
}
class De extends Z0.Shape {
  constructor(t) {
    super(t), this.dummyCanvas = Vn.Util.createCanvasElement(), this.dataArray = [], this._readDataAttribute(), this.on("dataChange.konva", function() {
      this._readDataAttribute(), this._setTextData();
    }), this.on("textChange.konva alignChange.konva letterSpacingChange.konva kerningFuncChange.konva fontSizeChange.konva fontFamilyChange.konva", this._setTextData), this._setTextData();
  }
  _getTextPathLength() {
    return Ai.Path.getPathLength(this.dataArray);
  }
  _getPointAtLength(t) {
    if (!this.attrs.data)
      return null;
    const e = this.pathLength;
    return t - 1 > e ? null : Ai.Path.getPointAtLengthOfDataArray(t, this.dataArray);
  }
  _readDataAttribute() {
    this.dataArray = Ai.Path.parsePathData(this.attrs.data), this.pathLength = this._getTextPathLength();
  }
  _sceneFunc(t) {
    t.setAttr("font", this._getContextFont()), t.setAttr("textBaseline", this.textBaseline()), t.setAttr("textAlign", "left"), t.save();
    const e = this.textDecoration(), n = this.fill(), s = this.fontSize(), a = this.glyphInfo;
    e === "underline" && t.beginPath();
    for (let h = 0; h < a.length; h++) {
      t.save();
      const c = a[h].p0;
      t.translate(c.x, c.y), t.rotate(a[h].rotation), this.partialText = a[h].text, t.fillStrokeShape(this), e === "underline" && (h === 0 && t.moveTo(0, s / 2 + 1), t.lineTo(s, s / 2 + 1)), t.restore();
    }
    e === "underline" && (t.strokeStyle = n, t.lineWidth = s / 20, t.stroke()), t.restore();
  }
  _hitFunc(t) {
    t.beginPath();
    const e = this.glyphInfo;
    if (e.length >= 1) {
      const n = e[0].p0;
      t.moveTo(n.x, n.y);
    }
    for (let n = 0; n < e.length; n++) {
      const s = e[n].p1;
      t.lineTo(s.x, s.y);
    }
    t.setAttr("lineWidth", this.fontSize()), t.setAttr("strokeStyle", this.colorKey), t.stroke();
  }
  getTextWidth() {
    return this.textWidth;
  }
  getTextHeight() {
    return Vn.Util.warn("text.getTextHeight() method is deprecated. Use text.height() - for full height and text.fontSize() - for one line height."), this.textHeight;
  }
  setText(t) {
    return Hn.Text.prototype.setText.call(this, t);
  }
  _getContextFont() {
    return Hn.Text.prototype._getContextFont.call(this);
  }
  _getTextSize(t) {
    const n = this.dummyCanvas.getContext("2d");
    n.save(), n.font = this._getContextFont();
    const s = n.measureText(t);
    return n.restore(), {
      width: s.width,
      height: parseInt(`${this.fontSize()}`, 10)
    };
  }
  _setTextData() {
    const { width: t, height: e } = this._getTextSize(this.attrs.text);
    if (this.textWidth = t, this.textHeight = e, this.glyphInfo = [], !this.attrs.data)
      return null;
    const n = this.letterSpacing(), s = this.align(), a = this.kerningFunc(), h = Math.max(this.textWidth + ((this.attrs.text || "").length - 1) * n, 0);
    let c = 0;
    s === "center" && (c = Math.max(0, this.pathLength / 2 - h / 2)), s === "right" && (c = Math.max(0, this.pathLength - h));
    const u = (0, Hn.stringToArray)(this.text());
    let f = c;
    for (let p = 0; p < u.length; p++) {
      const v = this._getPointAtLength(f);
      if (!v)
        return;
      let _ = this._getTextSize(u[p]).width + n;
      if (u[p] === " " && s === "justify") {
        const F = this.text().split(" ").length - 1;
        _ += (this.pathLength - h) / F;
      }
      const m = this._getPointAtLength(f + _);
      if (!m)
        return;
      const y = Ai.Path.getLineLength(v.x, v.y, m.x, m.y);
      let C = 0;
      if (a)
        try {
          C = a(u[p - 1], u[p]) * this.fontSize();
        } catch {
          C = 0;
        }
      v.x += C, m.x += C, this.textWidth += C;
      const S = Ai.Path.getPointOnLine(C + y / 2, v.x, v.y, m.x, m.y), P = Math.atan2(m.y - v.y, m.x - v.x);
      this.glyphInfo.push({
        transposeX: S.x,
        transposeY: S.y,
        text: u[p],
        rotation: P,
        p0: v,
        p1: m
      }), f += _;
    }
  }
  getSelfRect() {
    if (!this.glyphInfo.length)
      return {
        x: 0,
        y: 0,
        width: 0,
        height: 0
      };
    const t = [];
    this.glyphInfo.forEach(function(f) {
      t.push(f.p0.x), t.push(f.p0.y), t.push(f.p1.x), t.push(f.p1.y);
    });
    let e = t[0] || 0, n = t[0] || 0, s = t[1] || 0, a = t[1] || 0, h, c;
    for (let f = 0; f < t.length / 2; f++)
      h = t[f * 2], c = t[f * 2 + 1], e = Math.min(e, h), n = Math.max(n, h), s = Math.min(s, c), a = Math.max(a, c);
    const u = this.fontSize();
    return {
      x: e - u / 2,
      y: s - u / 2,
      width: n - e + u,
      height: a - s + u
    };
  }
  destroy() {
    return Vn.Util.releaseCanvas(this.dummyCanvas), super.destroy();
  }
}
Wr.TextPath = De;
De.prototype._fillFunc = Nl;
De.prototype._strokeFunc = Rl;
De.prototype._fillFuncHit = Nl;
De.prototype._strokeFuncHit = Rl;
De.prototype.className = "TextPath";
De.prototype._attrsAffectingSize = ["text", "fontSize", "data"];
(0, e1._registerNode)(De);
st.Factory.addGetterSetter(De, "data");
st.Factory.addGetterSetter(De, "fontFamily", "Arial");
st.Factory.addGetterSetter(De, "fontSize", 12, (0, Al.getNumberValidator)());
st.Factory.addGetterSetter(De, "fontStyle", Ol);
st.Factory.addGetterSetter(De, "align", "left");
st.Factory.addGetterSetter(De, "letterSpacing", 0, (0, Al.getNumberValidator)());
st.Factory.addGetterSetter(De, "textBaseline", "middle");
st.Factory.addGetterSetter(De, "fontVariant", Ol);
st.Factory.addGetterSetter(De, "text", t1);
st.Factory.addGetterSetter(De, "textDecoration", "");
st.Factory.addGetterSetter(De, "kerningFunc", void 0);
var zr = {};
Object.defineProperty(zr, "__esModule", { value: !0 });
zr.Transformer = void 0;
const we = Ae, ve = fe, lo = Pe, i1 = Ie, r1 = Vi, ho = ui, rt = ue, Rt = oe, n1 = ue, Fl = "tr-konva", s1 = [
  "resizeEnabledChange",
  "rotateAnchorOffsetChange",
  "rotateEnabledChange",
  "enabledAnchorsChange",
  "anchorSizeChange",
  "borderEnabledChange",
  "borderStrokeChange",
  "borderStrokeWidthChange",
  "borderDashChange",
  "anchorStrokeChange",
  "anchorStrokeWidthChange",
  "anchorFillChange",
  "anchorCornerRadiusChange",
  "ignoreStrokeChange",
  "anchorStyleFuncChange"
].map((i) => i + `.${Fl}`).join(" "), co = "nodesRect", a1 = [
  "widthChange",
  "heightChange",
  "scaleXChange",
  "scaleYChange",
  "skewXChange",
  "skewYChange",
  "rotationChange",
  "offsetXChange",
  "offsetYChange",
  "transformsEnabledChange",
  "strokeWidthChange"
], o1 = {
  "top-left": -45,
  "top-center": 0,
  "top-right": 45,
  "middle-right": -90,
  "middle-left": 90,
  "bottom-left": -135,
  "bottom-center": 180,
  "bottom-right": 135
}, l1 = "ontouchstart" in rt.Konva._global;
function h1(i, t, e) {
  if (i === "rotater")
    return e;
  t += we.Util.degToRad(o1[i] || 0);
  const n = (we.Util.radToDeg(t) % 360 + 360) % 360;
  return we.Util._inRange(n, 315 + 22.5, 360) || we.Util._inRange(n, 0, 22.5) ? "ns-resize" : we.Util._inRange(n, 45 - 22.5, 45 + 22.5) ? "nesw-resize" : we.Util._inRange(n, 90 - 22.5, 90 + 22.5) ? "ew-resize" : we.Util._inRange(n, 135 - 22.5, 135 + 22.5) ? "nwse-resize" : we.Util._inRange(n, 180 - 22.5, 180 + 22.5) ? "ns-resize" : we.Util._inRange(n, 225 - 22.5, 225 + 22.5) ? "nesw-resize" : we.Util._inRange(n, 270 - 22.5, 270 + 22.5) ? "ew-resize" : we.Util._inRange(n, 315 - 22.5, 315 + 22.5) ? "nwse-resize" : (we.Util.error("Transformer has unknown angle for cursor detection: " + n), "pointer");
}
const br = [
  "top-left",
  "top-center",
  "top-right",
  "middle-right",
  "middle-left",
  "bottom-left",
  "bottom-center",
  "bottom-right"
];
function c1(i) {
  return {
    x: i.x + i.width / 2 * Math.cos(i.rotation) + i.height / 2 * Math.sin(-i.rotation),
    y: i.y + i.height / 2 * Math.cos(i.rotation) + i.width / 2 * Math.sin(i.rotation)
  };
}
function Ll(i, t, e) {
  const n = e.x + (i.x - e.x) * Math.cos(t) - (i.y - e.y) * Math.sin(t), s = e.y + (i.x - e.x) * Math.sin(t) + (i.y - e.y) * Math.cos(t);
  return {
    ...i,
    rotation: i.rotation + t,
    x: n,
    y: s
  };
}
function u1(i, t) {
  const e = c1(i);
  return Ll(i, t, e);
}
function f1(i, t, e) {
  let n = t;
  for (let s = 0; s < i.length; s++) {
    const a = rt.Konva.getAngle(i[s]), h = Math.abs(a - t) % (Math.PI * 2);
    Math.min(h, Math.PI * 2 - h) < e && (n = a);
  }
  return n;
}
let cs = 0;
class pe extends ho.Group {
  constructor(t) {
    super(t), this._movingAnchorName = null, this._transforming = !1, this._createElements(), this._handleMouseMove = this._handleMouseMove.bind(this), this._handleMouseUp = this._handleMouseUp.bind(this), this.update = this.update.bind(this), this.on(s1, this.update), this.getNode() && this.update();
  }
  attachTo(t) {
    return this.setNode(t), this;
  }
  setNode(t) {
    return we.Util.warn("tr.setNode(shape), tr.node(shape) and tr.attachTo(shape) methods are deprecated. Please use tr.nodes(nodesArray) instead."), this.setNodes([t]);
  }
  getNode() {
    return this._nodes && this._nodes[0];
  }
  _getEventNamespace() {
    return Fl + this._id;
  }
  setNodes(t = []) {
    this._nodes && this._nodes.length && this.detach();
    const e = t.filter((s) => s.isAncestorOf(this) ? (we.Util.error("Konva.Transformer cannot be an a child of the node you are trying to attach"), !1) : !0);
    return this._nodes = t = e, t.length === 1 && this.useSingleNodeRotation() ? this.rotation(t[0].getAbsoluteRotation()) : this.rotation(0), this._nodes.forEach((s) => {
      const a = () => {
        this.nodes().length === 1 && this.useSingleNodeRotation() && this.rotation(this.nodes()[0].getAbsoluteRotation()), this._resetTransformCache(), !this._transforming && !this.isDragging() && this.update();
      }, h = s._attrsAffectingSize.map((c) => c + "Change." + this._getEventNamespace()).join(" ");
      s.on(h, a), s.on(a1.map((c) => c + `.${this._getEventNamespace()}`).join(" "), a), s.on(`absoluteTransformChange.${this._getEventNamespace()}`, a), this._proxyDrag(s);
    }), this._resetTransformCache(), !!this.findOne(".top-left") && this.update(), this;
  }
  _proxyDrag(t) {
    let e;
    t.on(`dragstart.${this._getEventNamespace()}`, (n) => {
      e = t.getAbsolutePosition(), !this.isDragging() && t !== this.findOne(".back") && this.startDrag(n, !1);
    }), t.on(`dragmove.${this._getEventNamespace()}`, (n) => {
      if (!e)
        return;
      const s = t.getAbsolutePosition(), a = s.x - e.x, h = s.y - e.y;
      this.nodes().forEach((c) => {
        if (c === t || c.isDragging())
          return;
        const u = c.getAbsolutePosition();
        c.setAbsolutePosition({
          x: u.x + a,
          y: u.y + h
        }), c.startDrag(n);
      }), e = null;
    });
  }
  getNodes() {
    return this._nodes || [];
  }
  getActiveAnchor() {
    return this._movingAnchorName;
  }
  detach() {
    this._nodes && this._nodes.forEach((t) => {
      t.off("." + this._getEventNamespace());
    }), this._nodes = [], this._resetTransformCache();
  }
  _resetTransformCache() {
    this._clearCache(co), this._clearCache("transform"), this._clearSelfAndDescendantCache("absoluteTransform");
  }
  _getNodeRect() {
    return this._getCache(co, this.__getNodeRect);
  }
  __getNodeShape(t, e = this.rotation(), n) {
    const s = t.getClientRect({
      skipTransform: !0,
      skipShadow: !0,
      skipStroke: this.ignoreStroke()
    }), a = t.getAbsoluteScale(n), h = t.getAbsolutePosition(n), c = s.x * a.x - t.offsetX() * a.x, u = s.y * a.y - t.offsetY() * a.y, f = (rt.Konva.getAngle(t.getAbsoluteRotation()) + Math.PI * 2) % (Math.PI * 2), p = {
      x: h.x + c * Math.cos(f) + u * Math.sin(-f),
      y: h.y + u * Math.cos(f) + c * Math.sin(f),
      width: s.width * a.x,
      height: s.height * a.y,
      rotation: f
    };
    return Ll(p, -rt.Konva.getAngle(e), {
      x: 0,
      y: 0
    });
  }
  __getNodeRect() {
    if (!this.getNode())
      return {
        x: -1e8,
        y: -1e8,
        width: 0,
        height: 0,
        rotation: 0
      };
    const e = [];
    this.nodes().map((f) => {
      const p = f.getClientRect({
        skipTransform: !0,
        skipShadow: !0,
        skipStroke: this.ignoreStroke()
      }), v = [
        { x: p.x, y: p.y },
        { x: p.x + p.width, y: p.y },
        { x: p.x + p.width, y: p.y + p.height },
        { x: p.x, y: p.y + p.height }
      ], _ = f.getAbsoluteTransform();
      v.forEach(function(m) {
        const y = _.point(m);
        e.push(y);
      });
    });
    const n = new we.Transform();
    n.rotate(-rt.Konva.getAngle(this.rotation()));
    let s = 1 / 0, a = 1 / 0, h = -1 / 0, c = -1 / 0;
    e.forEach(function(f) {
      const p = n.point(f);
      s === void 0 && (s = h = p.x, a = c = p.y), s = Math.min(s, p.x), a = Math.min(a, p.y), h = Math.max(h, p.x), c = Math.max(c, p.y);
    }), n.invert();
    const u = n.point({ x: s, y: a });
    return {
      x: u.x,
      y: u.y,
      width: h - s,
      height: c - a,
      rotation: rt.Konva.getAngle(this.rotation())
    };
  }
  getX() {
    return this._getNodeRect().x;
  }
  getY() {
    return this._getNodeRect().y;
  }
  getWidth() {
    return this._getNodeRect().width;
  }
  getHeight() {
    return this._getNodeRect().height;
  }
  _createElements() {
    this._createBack(), br.forEach((t) => {
      this._createAnchor(t);
    }), this._createAnchor("rotater");
  }
  _createAnchor(t) {
    const e = new r1.Rect({
      stroke: "rgb(0, 161, 255)",
      fill: "white",
      strokeWidth: 1,
      name: t + " _anchor",
      dragDistance: 0,
      draggable: !0,
      hitStrokeWidth: l1 ? 10 : "auto"
    }), n = this;
    e.on("mousedown touchstart", function(s) {
      n._handleMouseDown(s);
    }), e.on("dragstart", (s) => {
      e.stopDrag(), s.cancelBubble = !0;
    }), e.on("dragend", (s) => {
      s.cancelBubble = !0;
    }), e.on("mouseenter", () => {
      const s = rt.Konva.getAngle(this.rotation()), a = this.rotateAnchorCursor(), h = h1(t, s, a);
      e.getStage().content && (e.getStage().content.style.cursor = h), this._cursorChange = !0;
    }), e.on("mouseout", () => {
      e.getStage().content && (e.getStage().content.style.cursor = ""), this._cursorChange = !1;
    }), this.add(e);
  }
  _createBack() {
    const t = new i1.Shape({
      name: "back",
      width: 0,
      height: 0,
      draggable: !0,
      sceneFunc(e, n) {
        const s = n.getParent(), a = s.padding();
        e.beginPath(), e.rect(-a, -a, n.width() + a * 2, n.height() + a * 2), e.moveTo(n.width() / 2, -a), s.rotateEnabled() && s.rotateLineVisible() && e.lineTo(n.width() / 2, -s.rotateAnchorOffset() * we.Util._sign(n.height()) - a), e.fillStrokeShape(n);
      },
      hitFunc: (e, n) => {
        if (!this.shouldOverdrawWholeArea())
          return;
        const s = this.padding();
        e.beginPath(), e.rect(-s, -s, n.width() + s * 2, n.height() + s * 2), e.fillStrokeShape(n);
      }
    });
    this.add(t), this._proxyDrag(t), t.on("dragstart", (e) => {
      e.cancelBubble = !0;
    }), t.on("dragmove", (e) => {
      e.cancelBubble = !0;
    }), t.on("dragend", (e) => {
      e.cancelBubble = !0;
    }), this.on("dragmove", (e) => {
      this.update();
    });
  }
  _handleMouseDown(t) {
    if (this._transforming)
      return;
    this._movingAnchorName = t.target.name().split(" ")[0];
    const e = this._getNodeRect(), n = e.width, s = e.height, a = Math.sqrt(Math.pow(n, 2) + Math.pow(s, 2));
    this.sin = Math.abs(s / a), this.cos = Math.abs(n / a), typeof window < "u" && (window.addEventListener("mousemove", this._handleMouseMove), window.addEventListener("touchmove", this._handleMouseMove), window.addEventListener("mouseup", this._handleMouseUp, !0), window.addEventListener("touchend", this._handleMouseUp, !0)), this._transforming = !0;
    const h = t.target.getAbsolutePosition(), c = t.target.getStage().getPointerPosition();
    this._anchorDragOffset = {
      x: c.x - h.x,
      y: c.y - h.y
    }, cs++, this._fire("transformstart", { evt: t.evt, target: this.getNode() }), this._nodes.forEach((u) => {
      u._fire("transformstart", { evt: t.evt, target: u });
    });
  }
  _handleMouseMove(t) {
    let e, n, s;
    const a = this.findOne("." + this._movingAnchorName), h = a.getStage();
    h.setPointersPositions(t);
    const c = h.getPointerPosition();
    let u = {
      x: c.x - this._anchorDragOffset.x,
      y: c.y - this._anchorDragOffset.y
    };
    const f = a.getAbsolutePosition();
    this.anchorDragBoundFunc() && (u = this.anchorDragBoundFunc()(f, u, t)), a.setAbsolutePosition(u);
    const p = a.getAbsolutePosition();
    if (f.x === p.x && f.y === p.y)
      return;
    if (this._movingAnchorName === "rotater") {
      const T = this._getNodeRect();
      e = a.x() - T.width / 2, n = -a.y() + T.height / 2;
      let O = Math.atan2(-n, e) + Math.PI / 2;
      T.height < 0 && (O -= Math.PI);
      const A = rt.Konva.getAngle(this.rotation()) + O, G = rt.Konva.getAngle(this.rotationSnapTolerance()), L = f1(this.rotationSnaps(), A, G) - T.rotation, I = u1(T, L);
      this._fitNodesInto(I, t);
      return;
    }
    const v = this.shiftBehavior();
    let _;
    v === "inverted" ? _ = this.keepRatio() && !t.shiftKey : v === "none" ? _ = this.keepRatio() : _ = this.keepRatio() || t.shiftKey;
    var P = this.centeredScaling() || t.altKey;
    if (this._movingAnchorName === "top-left") {
      if (_) {
        var m = P ? {
          x: this.width() / 2,
          y: this.height() / 2
        } : {
          x: this.findOne(".bottom-right").x(),
          y: this.findOne(".bottom-right").y()
        };
        s = Math.sqrt(Math.pow(m.x - a.x(), 2) + Math.pow(m.y - a.y(), 2));
        var y = this.findOne(".top-left").x() > m.x ? -1 : 1, C = this.findOne(".top-left").y() > m.y ? -1 : 1;
        e = s * this.cos * y, n = s * this.sin * C, this.findOne(".top-left").x(m.x - e), this.findOne(".top-left").y(m.y - n);
      }
    } else if (this._movingAnchorName === "top-center")
      this.findOne(".top-left").y(a.y());
    else if (this._movingAnchorName === "top-right") {
      if (_) {
        var m = P ? {
          x: this.width() / 2,
          y: this.height() / 2
        } : {
          x: this.findOne(".bottom-left").x(),
          y: this.findOne(".bottom-left").y()
        };
        s = Math.sqrt(Math.pow(a.x() - m.x, 2) + Math.pow(m.y - a.y(), 2));
        var y = this.findOne(".top-right").x() < m.x ? -1 : 1, C = this.findOne(".top-right").y() > m.y ? -1 : 1;
        e = s * this.cos * y, n = s * this.sin * C, this.findOne(".top-right").x(m.x + e), this.findOne(".top-right").y(m.y - n);
      }
      var S = a.position();
      this.findOne(".top-left").y(S.y), this.findOne(".bottom-right").x(S.x);
    } else if (this._movingAnchorName === "middle-left")
      this.findOne(".top-left").x(a.x());
    else if (this._movingAnchorName === "middle-right")
      this.findOne(".bottom-right").x(a.x());
    else if (this._movingAnchorName === "bottom-left") {
      if (_) {
        var m = P ? {
          x: this.width() / 2,
          y: this.height() / 2
        } : {
          x: this.findOne(".top-right").x(),
          y: this.findOne(".top-right").y()
        };
        s = Math.sqrt(Math.pow(m.x - a.x(), 2) + Math.pow(a.y() - m.y, 2));
        var y = m.x < a.x() ? -1 : 1, C = a.y() < m.y ? -1 : 1;
        e = s * this.cos * y, n = s * this.sin * C, a.x(m.x - e), a.y(m.y + n);
      }
      S = a.position(), this.findOne(".top-left").x(S.x), this.findOne(".bottom-right").y(S.y);
    } else if (this._movingAnchorName === "bottom-center")
      this.findOne(".bottom-right").y(a.y());
    else if (this._movingAnchorName === "bottom-right") {
      if (_) {
        var m = P ? {
          x: this.width() / 2,
          y: this.height() / 2
        } : {
          x: this.findOne(".top-left").x(),
          y: this.findOne(".top-left").y()
        };
        s = Math.sqrt(Math.pow(a.x() - m.x, 2) + Math.pow(a.y() - m.y, 2));
        var y = this.findOne(".bottom-right").x() < m.x ? -1 : 1, C = this.findOne(".bottom-right").y() < m.y ? -1 : 1;
        e = s * this.cos * y, n = s * this.sin * C, this.findOne(".bottom-right").x(m.x + e), this.findOne(".bottom-right").y(m.y + n);
      }
    } else
      console.error(new Error("Wrong position argument of selection resizer: " + this._movingAnchorName));
    var P = this.centeredScaling() || t.altKey;
    if (P) {
      const T = this.findOne(".top-left"), O = this.findOne(".bottom-right"), B = T.x(), A = T.y(), G = this.getWidth() - O.x(), $ = this.getHeight() - O.y();
      O.move({
        x: -B,
        y: -A
      }), T.move({
        x: G,
        y: $
      });
    }
    const F = this.findOne(".top-left").getAbsolutePosition();
    e = F.x, n = F.y;
    const b = this.findOne(".bottom-right").x() - this.findOne(".top-left").x(), E = this.findOne(".bottom-right").y() - this.findOne(".top-left").y();
    this._fitNodesInto({
      x: e,
      y: n,
      width: b,
      height: E,
      rotation: rt.Konva.getAngle(this.rotation())
    }, t);
  }
  _handleMouseUp(t) {
    this._removeEvents(t);
  }
  getAbsoluteTransform() {
    return this.getTransform();
  }
  _removeEvents(t) {
    var e;
    if (this._transforming) {
      this._transforming = !1, typeof window < "u" && (window.removeEventListener("mousemove", this._handleMouseMove), window.removeEventListener("touchmove", this._handleMouseMove), window.removeEventListener("mouseup", this._handleMouseUp, !0), window.removeEventListener("touchend", this._handleMouseUp, !0));
      const n = this.getNode();
      cs--, this._fire("transformend", { evt: t, target: n }), (e = this.getLayer()) === null || e === void 0 || e.batchDraw(), n && this._nodes.forEach((s) => {
        var a;
        s._fire("transformend", { evt: t, target: s }), (a = s.getLayer()) === null || a === void 0 || a.batchDraw();
      }), this._movingAnchorName = null;
    }
  }
  _fitNodesInto(t, e) {
    const n = this._getNodeRect(), s = 1;
    if (we.Util._inRange(t.width, -this.padding() * 2 - s, s)) {
      this.update();
      return;
    }
    if (we.Util._inRange(t.height, -this.padding() * 2 - s, s)) {
      this.update();
      return;
    }
    const a = new we.Transform();
    if (a.rotate(rt.Konva.getAngle(this.rotation())), this._movingAnchorName && t.width < 0 && this._movingAnchorName.indexOf("left") >= 0) {
      const _ = a.point({
        x: -this.padding() * 2,
        y: 0
      });
      t.x += _.x, t.y += _.y, t.width += this.padding() * 2, this._movingAnchorName = this._movingAnchorName.replace("left", "right"), this._anchorDragOffset.x -= _.x, this._anchorDragOffset.y -= _.y;
    } else if (this._movingAnchorName && t.width < 0 && this._movingAnchorName.indexOf("right") >= 0) {
      const _ = a.point({
        x: this.padding() * 2,
        y: 0
      });
      this._movingAnchorName = this._movingAnchorName.replace("right", "left"), this._anchorDragOffset.x -= _.x, this._anchorDragOffset.y -= _.y, t.width += this.padding() * 2;
    }
    if (this._movingAnchorName && t.height < 0 && this._movingAnchorName.indexOf("top") >= 0) {
      const _ = a.point({
        x: 0,
        y: -this.padding() * 2
      });
      t.x += _.x, t.y += _.y, this._movingAnchorName = this._movingAnchorName.replace("top", "bottom"), this._anchorDragOffset.x -= _.x, this._anchorDragOffset.y -= _.y, t.height += this.padding() * 2;
    } else if (this._movingAnchorName && t.height < 0 && this._movingAnchorName.indexOf("bottom") >= 0) {
      const _ = a.point({
        x: 0,
        y: this.padding() * 2
      });
      this._movingAnchorName = this._movingAnchorName.replace("bottom", "top"), this._anchorDragOffset.x -= _.x, this._anchorDragOffset.y -= _.y, t.height += this.padding() * 2;
    }
    if (this.boundBoxFunc()) {
      const _ = this.boundBoxFunc()(n, t);
      _ ? t = _ : we.Util.warn("boundBoxFunc returned falsy. You should return new bound rect from it!");
    }
    const h = 1e7, c = new we.Transform();
    c.translate(n.x, n.y), c.rotate(n.rotation), c.scale(n.width / h, n.height / h);
    const u = new we.Transform(), f = t.width / h, p = t.height / h;
    this.flipEnabled() === !1 ? (u.translate(t.x, t.y), u.rotate(t.rotation), u.translate(t.width < 0 ? t.width : 0, t.height < 0 ? t.height : 0), u.scale(Math.abs(f), Math.abs(p))) : (u.translate(t.x, t.y), u.rotate(t.rotation), u.scale(f, p));
    const v = u.multiply(c.invert());
    this._nodes.forEach((_) => {
      var m;
      const y = _.getParent().getAbsoluteTransform(), C = _.getTransform().copy();
      C.translate(_.offsetX(), _.offsetY());
      const S = new we.Transform();
      S.multiply(y.copy().invert()).multiply(v).multiply(y).multiply(C);
      const P = S.decompose();
      _.setAttrs(P), (m = _.getLayer()) === null || m === void 0 || m.batchDraw();
    }), this.rotation(we.Util._getRotation(t.rotation)), this._nodes.forEach((_) => {
      this._fire("transform", { evt: e, target: _ }), _._fire("transform", { evt: e, target: _ });
    }), this._resetTransformCache(), this.update(), this.getLayer().batchDraw();
  }
  forceUpdate() {
    this._resetTransformCache(), this.update();
  }
  _batchChangeChild(t, e) {
    this.findOne(t).setAttrs(e);
  }
  update() {
    var t;
    const e = this._getNodeRect();
    this.rotation(we.Util._getRotation(e.rotation));
    const n = e.width, s = e.height, a = this.enabledAnchors(), h = this.resizeEnabled(), c = this.padding(), u = this.anchorSize(), f = this.find("._anchor");
    f.forEach((v) => {
      v.setAttrs({
        width: u,
        height: u,
        offsetX: u / 2,
        offsetY: u / 2,
        stroke: this.anchorStroke(),
        strokeWidth: this.anchorStrokeWidth(),
        fill: this.anchorFill(),
        cornerRadius: this.anchorCornerRadius()
      });
    }), this._batchChangeChild(".top-left", {
      x: 0,
      y: 0,
      offsetX: u / 2 + c,
      offsetY: u / 2 + c,
      visible: h && a.indexOf("top-left") >= 0
    }), this._batchChangeChild(".top-center", {
      x: n / 2,
      y: 0,
      offsetY: u / 2 + c,
      visible: h && a.indexOf("top-center") >= 0
    }), this._batchChangeChild(".top-right", {
      x: n,
      y: 0,
      offsetX: u / 2 - c,
      offsetY: u / 2 + c,
      visible: h && a.indexOf("top-right") >= 0
    }), this._batchChangeChild(".middle-left", {
      x: 0,
      y: s / 2,
      offsetX: u / 2 + c,
      visible: h && a.indexOf("middle-left") >= 0
    }), this._batchChangeChild(".middle-right", {
      x: n,
      y: s / 2,
      offsetX: u / 2 - c,
      visible: h && a.indexOf("middle-right") >= 0
    }), this._batchChangeChild(".bottom-left", {
      x: 0,
      y: s,
      offsetX: u / 2 + c,
      offsetY: u / 2 - c,
      visible: h && a.indexOf("bottom-left") >= 0
    }), this._batchChangeChild(".bottom-center", {
      x: n / 2,
      y: s,
      offsetY: u / 2 - c,
      visible: h && a.indexOf("bottom-center") >= 0
    }), this._batchChangeChild(".bottom-right", {
      x: n,
      y: s,
      offsetX: u / 2 - c,
      offsetY: u / 2 - c,
      visible: h && a.indexOf("bottom-right") >= 0
    }), this._batchChangeChild(".rotater", {
      x: n / 2,
      y: -this.rotateAnchorOffset() * we.Util._sign(s) - c,
      visible: this.rotateEnabled()
    }), this._batchChangeChild(".back", {
      width: n,
      height: s,
      visible: this.borderEnabled(),
      stroke: this.borderStroke(),
      strokeWidth: this.borderStrokeWidth(),
      dash: this.borderDash(),
      x: 0,
      y: 0
    });
    const p = this.anchorStyleFunc();
    p && f.forEach((v) => {
      p(v);
    }), (t = this.getLayer()) === null || t === void 0 || t.batchDraw();
  }
  isTransforming() {
    return this._transforming;
  }
  stopTransform() {
    if (this._transforming) {
      this._removeEvents();
      const t = this.findOne("." + this._movingAnchorName);
      t && t.stopDrag();
    }
  }
  destroy() {
    return this.getStage() && this._cursorChange && this.getStage().content && (this.getStage().content.style.cursor = ""), ho.Group.prototype.destroy.call(this), this.detach(), this._removeEvents(), this;
  }
  toObject() {
    return lo.Node.prototype.toObject.call(this);
  }
  clone(t) {
    return lo.Node.prototype.clone.call(this, t);
  }
  getClientRect() {
    return this.nodes().length > 0 ? super.getClientRect() : { x: 0, y: 0, width: 0, height: 0 };
  }
}
zr.Transformer = pe;
pe.isTransforming = () => cs > 0;
function d1(i) {
  return i instanceof Array || we.Util.warn("enabledAnchors value should be an array"), i instanceof Array && i.forEach(function(t) {
    br.indexOf(t) === -1 && we.Util.warn("Unknown anchor name: " + t + ". Available names are: " + br.join(", "));
  }), i || [];
}
pe.prototype.className = "Transformer";
(0, n1._registerNode)(pe);
ve.Factory.addGetterSetter(pe, "enabledAnchors", br, d1);
ve.Factory.addGetterSetter(pe, "flipEnabled", !0, (0, Rt.getBooleanValidator)());
ve.Factory.addGetterSetter(pe, "resizeEnabled", !0);
ve.Factory.addGetterSetter(pe, "anchorSize", 10, (0, Rt.getNumberValidator)());
ve.Factory.addGetterSetter(pe, "rotateEnabled", !0);
ve.Factory.addGetterSetter(pe, "rotateLineVisible", !0);
ve.Factory.addGetterSetter(pe, "rotationSnaps", []);
ve.Factory.addGetterSetter(pe, "rotateAnchorOffset", 50, (0, Rt.getNumberValidator)());
ve.Factory.addGetterSetter(pe, "rotateAnchorCursor", "crosshair");
ve.Factory.addGetterSetter(pe, "rotationSnapTolerance", 5, (0, Rt.getNumberValidator)());
ve.Factory.addGetterSetter(pe, "borderEnabled", !0);
ve.Factory.addGetterSetter(pe, "anchorStroke", "rgb(0, 161, 255)");
ve.Factory.addGetterSetter(pe, "anchorStrokeWidth", 1, (0, Rt.getNumberValidator)());
ve.Factory.addGetterSetter(pe, "anchorFill", "white");
ve.Factory.addGetterSetter(pe, "anchorCornerRadius", 0, (0, Rt.getNumberValidator)());
ve.Factory.addGetterSetter(pe, "borderStroke", "rgb(0, 161, 255)");
ve.Factory.addGetterSetter(pe, "borderStrokeWidth", 1, (0, Rt.getNumberValidator)());
ve.Factory.addGetterSetter(pe, "borderDash");
ve.Factory.addGetterSetter(pe, "keepRatio", !0);
ve.Factory.addGetterSetter(pe, "shiftBehavior", "default");
ve.Factory.addGetterSetter(pe, "centeredScaling", !1);
ve.Factory.addGetterSetter(pe, "ignoreStroke", !1);
ve.Factory.addGetterSetter(pe, "padding", 0, (0, Rt.getNumberValidator)());
ve.Factory.addGetterSetter(pe, "nodes");
ve.Factory.addGetterSetter(pe, "node");
ve.Factory.addGetterSetter(pe, "boundBoxFunc");
ve.Factory.addGetterSetter(pe, "anchorDragBoundFunc");
ve.Factory.addGetterSetter(pe, "anchorStyleFunc");
ve.Factory.addGetterSetter(pe, "shouldOverdrawWholeArea", !1);
ve.Factory.addGetterSetter(pe, "useSingleNodeRotation", !0);
ve.Factory.backCompat(pe, {
  lineEnabled: "borderEnabled",
  rotateHandlerOffset: "rotateAnchorOffset",
  enabledHandlers: "enabledAnchors"
});
var Yr = {};
Object.defineProperty(Yr, "__esModule", { value: !0 });
Yr.Wedge = void 0;
const Kr = fe, g1 = Ie, p1 = ue, Ml = oe, m1 = ue;
class wt extends g1.Shape {
  _sceneFunc(t) {
    t.beginPath(), t.arc(0, 0, this.radius(), 0, p1.Konva.getAngle(this.angle()), this.clockwise()), t.lineTo(0, 0), t.closePath(), t.fillStrokeShape(this);
  }
  getWidth() {
    return this.radius() * 2;
  }
  getHeight() {
    return this.radius() * 2;
  }
  setWidth(t) {
    this.radius(t / 2);
  }
  setHeight(t) {
    this.radius(t / 2);
  }
}
Yr.Wedge = wt;
wt.prototype.className = "Wedge";
wt.prototype._centroid = !0;
wt.prototype._attrsAffectingSize = ["radius"];
(0, m1._registerNode)(wt);
Kr.Factory.addGetterSetter(wt, "radius", 0, (0, Ml.getNumberValidator)());
Kr.Factory.addGetterSetter(wt, "angle", 0, (0, Ml.getNumberValidator)());
Kr.Factory.addGetterSetter(wt, "clockwise", !1);
Kr.Factory.backCompat(wt, {
  angleDeg: "angle",
  getAngleDeg: "getAngle",
  setAngleDeg: "setAngle"
});
var Xr = {};
Object.defineProperty(Xr, "__esModule", { value: !0 });
Xr.Blur = void 0;
const uo = fe, _1 = Pe, v1 = oe;
function fo() {
  this.r = 0, this.g = 0, this.b = 0, this.a = 0, this.next = null;
}
const b1 = [
  512,
  512,
  456,
  512,
  328,
  456,
  335,
  512,
  405,
  328,
  271,
  456,
  388,
  335,
  292,
  512,
  454,
  405,
  364,
  328,
  298,
  271,
  496,
  456,
  420,
  388,
  360,
  335,
  312,
  292,
  273,
  512,
  482,
  454,
  428,
  405,
  383,
  364,
  345,
  328,
  312,
  298,
  284,
  271,
  259,
  496,
  475,
  456,
  437,
  420,
  404,
  388,
  374,
  360,
  347,
  335,
  323,
  312,
  302,
  292,
  282,
  273,
  265,
  512,
  497,
  482,
  468,
  454,
  441,
  428,
  417,
  405,
  394,
  383,
  373,
  364,
  354,
  345,
  337,
  328,
  320,
  312,
  305,
  298,
  291,
  284,
  278,
  271,
  265,
  259,
  507,
  496,
  485,
  475,
  465,
  456,
  446,
  437,
  428,
  420,
  412,
  404,
  396,
  388,
  381,
  374,
  367,
  360,
  354,
  347,
  341,
  335,
  329,
  323,
  318,
  312,
  307,
  302,
  297,
  292,
  287,
  282,
  278,
  273,
  269,
  265,
  261,
  512,
  505,
  497,
  489,
  482,
  475,
  468,
  461,
  454,
  447,
  441,
  435,
  428,
  422,
  417,
  411,
  405,
  399,
  394,
  389,
  383,
  378,
  373,
  368,
  364,
  359,
  354,
  350,
  345,
  341,
  337,
  332,
  328,
  324,
  320,
  316,
  312,
  309,
  305,
  301,
  298,
  294,
  291,
  287,
  284,
  281,
  278,
  274,
  271,
  268,
  265,
  262,
  259,
  257,
  507,
  501,
  496,
  491,
  485,
  480,
  475,
  470,
  465,
  460,
  456,
  451,
  446,
  442,
  437,
  433,
  428,
  424,
  420,
  416,
  412,
  408,
  404,
  400,
  396,
  392,
  388,
  385,
  381,
  377,
  374,
  370,
  367,
  363,
  360,
  357,
  354,
  350,
  347,
  344,
  341,
  338,
  335,
  332,
  329,
  326,
  323,
  320,
  318,
  315,
  312,
  310,
  307,
  304,
  302,
  299,
  297,
  294,
  292,
  289,
  287,
  285,
  282,
  280,
  278,
  275,
  273,
  271,
  269,
  267,
  265,
  263,
  261,
  259
], y1 = [
  9,
  11,
  12,
  13,
  13,
  14,
  14,
  15,
  15,
  15,
  15,
  16,
  16,
  16,
  16,
  17,
  17,
  17,
  17,
  17,
  17,
  17,
  18,
  18,
  18,
  18,
  18,
  18,
  18,
  18,
  18,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  19,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  20,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  21,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  22,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  23,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24
];
function w1(i, t) {
  const e = i.data, n = i.width, s = i.height;
  let a, h, c, u, f, p, v, _, m, y, C, S, P, F, b, E, T, O, B, A, G, $, L, I;
  const Y = t + t + 1, ee = n - 1, K = s - 1, re = t + 1, le = re * (re + 1) / 2, V = new fo(), Q = b1[t], z = y1[t];
  let se = null, q = V, ne = null, he = null;
  for (c = 1; c < Y; c++)
    q = q.next = new fo(), c === re && (se = q);
  for (q.next = V, v = p = 0, h = 0; h < s; h++) {
    for (E = T = O = B = _ = m = y = C = 0, S = re * (A = e[p]), P = re * (G = e[p + 1]), F = re * ($ = e[p + 2]), b = re * (L = e[p + 3]), _ += le * A, m += le * G, y += le * $, C += le * L, q = V, c = 0; c < re; c++)
      q.r = A, q.g = G, q.b = $, q.a = L, q = q.next;
    for (c = 1; c < re; c++)
      u = p + ((ee < c ? ee : c) << 2), _ += (q.r = A = e[u]) * (I = re - c), m += (q.g = G = e[u + 1]) * I, y += (q.b = $ = e[u + 2]) * I, C += (q.a = L = e[u + 3]) * I, E += A, T += G, O += $, B += L, q = q.next;
    for (ne = V, he = se, a = 0; a < n; a++)
      e[p + 3] = L = C * Q >> z, L !== 0 ? (L = 255 / L, e[p] = (_ * Q >> z) * L, e[p + 1] = (m * Q >> z) * L, e[p + 2] = (y * Q >> z) * L) : e[p] = e[p + 1] = e[p + 2] = 0, _ -= S, m -= P, y -= F, C -= b, S -= ne.r, P -= ne.g, F -= ne.b, b -= ne.a, u = v + ((u = a + t + 1) < ee ? u : ee) << 2, E += ne.r = e[u], T += ne.g = e[u + 1], O += ne.b = e[u + 2], B += ne.a = e[u + 3], _ += E, m += T, y += O, C += B, ne = ne.next, S += A = he.r, P += G = he.g, F += $ = he.b, b += L = he.a, E -= A, T -= G, O -= $, B -= L, he = he.next, p += 4;
    v += n;
  }
  for (a = 0; a < n; a++) {
    for (T = O = B = E = m = y = C = _ = 0, p = a << 2, S = re * (A = e[p]), P = re * (G = e[p + 1]), F = re * ($ = e[p + 2]), b = re * (L = e[p + 3]), _ += le * A, m += le * G, y += le * $, C += le * L, q = V, c = 0; c < re; c++)
      q.r = A, q.g = G, q.b = $, q.a = L, q = q.next;
    for (f = n, c = 1; c <= t; c++)
      p = f + a << 2, _ += (q.r = A = e[p]) * (I = re - c), m += (q.g = G = e[p + 1]) * I, y += (q.b = $ = e[p + 2]) * I, C += (q.a = L = e[p + 3]) * I, E += A, T += G, O += $, B += L, q = q.next, c < K && (f += n);
    for (p = a, ne = V, he = se, h = 0; h < s; h++)
      u = p << 2, e[u + 3] = L = C * Q >> z, L > 0 ? (L = 255 / L, e[u] = (_ * Q >> z) * L, e[u + 1] = (m * Q >> z) * L, e[u + 2] = (y * Q >> z) * L) : e[u] = e[u + 1] = e[u + 2] = 0, _ -= S, m -= P, y -= F, C -= b, S -= ne.r, P -= ne.g, F -= ne.b, b -= ne.a, u = a + ((u = h + re) < K ? u : K) * n << 2, _ += E += ne.r = e[u], m += T += ne.g = e[u + 1], y += O += ne.b = e[u + 2], C += B += ne.a = e[u + 3], ne = ne.next, S += A = he.r, P += G = he.g, F += $ = he.b, b += L = he.a, E -= A, T -= G, O -= $, B -= L, he = he.next, p += n;
  }
}
const C1 = function(t) {
  const e = Math.round(this.blurRadius());
  e > 0 && w1(t, e);
};
Xr.Blur = C1;
uo.Factory.addGetterSetter(_1.Node, "blurRadius", 0, (0, v1.getNumberValidator)(), uo.Factory.afterSetFilter);
var qr = {};
Object.defineProperty(qr, "__esModule", { value: !0 });
qr.Brighten = void 0;
const go = fe, S1 = Pe, E1 = oe, x1 = function(i) {
  const t = this.brightness() * 255, e = i.data, n = e.length;
  for (let s = 0; s < n; s += 4)
    e[s] += t, e[s + 1] += t, e[s + 2] += t;
};
qr.Brighten = x1;
go.Factory.addGetterSetter(S1.Node, "brightness", 0, (0, E1.getNumberValidator)(), go.Factory.afterSetFilter);
var Qr = {};
Object.defineProperty(Qr, "__esModule", { value: !0 });
Qr.Contrast = void 0;
const po = fe, $1 = Pe, k1 = oe, P1 = function(i) {
  const t = Math.pow((this.contrast() + 100) / 100, 2), e = i.data, n = e.length;
  let s = 150, a = 150, h = 150;
  for (let c = 0; c < n; c += 4)
    s = e[c], a = e[c + 1], h = e[c + 2], s /= 255, s -= 0.5, s *= t, s += 0.5, s *= 255, a /= 255, a -= 0.5, a *= t, a += 0.5, a *= 255, h /= 255, h -= 0.5, h *= t, h += 0.5, h *= 255, s = s < 0 ? 0 : s > 255 ? 255 : s, a = a < 0 ? 0 : a > 255 ? 255 : a, h = h < 0 ? 0 : h > 255 ? 255 : h, e[c] = s, e[c + 1] = a, e[c + 2] = h;
};
Qr.Contrast = P1;
po.Factory.addGetterSetter($1.Node, "contrast", 0, (0, k1.getNumberValidator)(), po.Factory.afterSetFilter);
var Jr = {};
Object.defineProperty(Jr, "__esModule", { value: !0 });
Jr.Emboss = void 0;
const kt = fe, Zr = Pe, T1 = Ae, Gl = oe, A1 = function(i) {
  const t = this.embossStrength() * 10, e = this.embossWhiteLevel() * 255, n = this.embossDirection(), s = this.embossBlend(), a = i.data, h = i.width, c = i.height, u = h * 4;
  let f = 0, p = 0, v = c;
  switch (n) {
    case "top-left":
      f = -1, p = -1;
      break;
    case "top":
      f = -1, p = 0;
      break;
    case "top-right":
      f = -1, p = 1;
      break;
    case "right":
      f = 0, p = 1;
      break;
    case "bottom-right":
      f = 1, p = 1;
      break;
    case "bottom":
      f = 1, p = 0;
      break;
    case "bottom-left":
      f = 1, p = -1;
      break;
    case "left":
      f = 0, p = -1;
      break;
    default:
      T1.Util.error("Unknown emboss direction: " + n);
  }
  do {
    const _ = (v - 1) * u;
    let m = f;
    v + m < 1 && (m = 0), v + m > c && (m = 0);
    const y = (v - 1 + m) * h * 4;
    let C = h;
    do {
      const S = _ + (C - 1) * 4;
      let P = p;
      C + P < 1 && (P = 0), C + P > h && (P = 0);
      const F = y + (C - 1 + P) * 4, b = a[S] - a[F], E = a[S + 1] - a[F + 1], T = a[S + 2] - a[F + 2];
      let O = b;
      const B = O > 0 ? O : -O, A = E > 0 ? E : -E, G = T > 0 ? T : -T;
      if (A > B && (O = E), G > B && (O = T), O *= t, s) {
        const $ = a[S] + O, L = a[S + 1] + O, I = a[S + 2] + O;
        a[S] = $ > 255 ? 255 : $ < 0 ? 0 : $, a[S + 1] = L > 255 ? 255 : L < 0 ? 0 : L, a[S + 2] = I > 255 ? 255 : I < 0 ? 0 : I;
      } else {
        let $ = e - O;
        $ < 0 ? $ = 0 : $ > 255 && ($ = 255), a[S] = a[S + 1] = a[S + 2] = $;
      }
    } while (--C);
  } while (--v);
};
Jr.Emboss = A1;
kt.Factory.addGetterSetter(Zr.Node, "embossStrength", 0.5, (0, Gl.getNumberValidator)(), kt.Factory.afterSetFilter);
kt.Factory.addGetterSetter(Zr.Node, "embossWhiteLevel", 0.5, (0, Gl.getNumberValidator)(), kt.Factory.afterSetFilter);
kt.Factory.addGetterSetter(Zr.Node, "embossDirection", "top-left", void 0, kt.Factory.afterSetFilter);
kt.Factory.addGetterSetter(Zr.Node, "embossBlend", !1, void 0, kt.Factory.afterSetFilter);
var en = {};
Object.defineProperty(en, "__esModule", { value: !0 });
en.Enhance = void 0;
const mo = fe, O1 = Pe, N1 = oe;
function Wn(i, t, e, n, s) {
  const a = e - t, h = s - n;
  if (a === 0)
    return n + h / 2;
  if (h === 0)
    return n;
  let c = (i - t) / a;
  return c = h * c + n, c;
}
const R1 = function(i) {
  const t = i.data, e = t.length;
  let n = t[0], s = n, a, h = t[1], c = h, u, f = t[2], p = f, v;
  const _ = this.enhance();
  if (_ === 0)
    return;
  for (let O = 0; O < e; O += 4)
    a = t[O + 0], a < n ? n = a : a > s && (s = a), u = t[O + 1], u < h ? h = u : u > c && (c = u), v = t[O + 2], v < f ? f = v : v > p && (p = v);
  s === n && (s = 255, n = 0), c === h && (c = 255, h = 0), p === f && (p = 255, f = 0);
  let m, y, C, S, P, F, b, E, T;
  _ > 0 ? (y = s + _ * (255 - s), C = n - _ * (n - 0), P = c + _ * (255 - c), F = h - _ * (h - 0), E = p + _ * (255 - p), T = f - _ * (f - 0)) : (m = (s + n) * 0.5, y = s + _ * (s - m), C = n + _ * (n - m), S = (c + h) * 0.5, P = c + _ * (c - S), F = h + _ * (h - S), b = (p + f) * 0.5, E = p + _ * (p - b), T = f + _ * (f - b));
  for (let O = 0; O < e; O += 4)
    t[O + 0] = Wn(t[O + 0], n, s, C, y), t[O + 1] = Wn(t[O + 1], h, c, F, P), t[O + 2] = Wn(t[O + 2], f, p, T, E);
};
en.Enhance = R1;
mo.Factory.addGetterSetter(O1.Node, "enhance", 0, (0, N1.getNumberValidator)(), mo.Factory.afterSetFilter);
var tn = {};
Object.defineProperty(tn, "__esModule", { value: !0 });
tn.Grayscale = void 0;
const F1 = function(i) {
  const t = i.data, e = t.length;
  for (let n = 0; n < e; n += 4) {
    const s = 0.34 * t[n] + 0.5 * t[n + 1] + 0.16 * t[n + 2];
    t[n] = s, t[n + 1] = s, t[n + 2] = s;
  }
};
tn.Grayscale = F1;
var rn = {};
Object.defineProperty(rn, "__esModule", { value: !0 });
rn.HSL = void 0;
const oi = fe, xs = Pe, $s = oe;
oi.Factory.addGetterSetter(xs.Node, "hue", 0, (0, $s.getNumberValidator)(), oi.Factory.afterSetFilter);
oi.Factory.addGetterSetter(xs.Node, "saturation", 0, (0, $s.getNumberValidator)(), oi.Factory.afterSetFilter);
oi.Factory.addGetterSetter(xs.Node, "luminance", 0, (0, $s.getNumberValidator)(), oi.Factory.afterSetFilter);
const L1 = function(i) {
  const t = i.data, e = t.length, n = 1, s = Math.pow(2, this.saturation()), a = Math.abs(this.hue() + 360) % 360, h = this.luminance() * 127, c = n * s * Math.cos(a * Math.PI / 180), u = n * s * Math.sin(a * Math.PI / 180), f = 0.299 * n + 0.701 * c + 0.167 * u, p = 0.587 * n - 0.587 * c + 0.33 * u, v = 0.114 * n - 0.114 * c - 0.497 * u, _ = 0.299 * n - 0.299 * c - 0.328 * u, m = 0.587 * n + 0.413 * c + 0.035 * u, y = 0.114 * n - 0.114 * c + 0.293 * u, C = 0.299 * n - 0.3 * c + 1.25 * u, S = 0.587 * n - 0.586 * c - 1.05 * u, P = 0.114 * n + 0.886 * c - 0.2 * u;
  let F, b, E, T;
  for (let O = 0; O < e; O += 4)
    F = t[O + 0], b = t[O + 1], E = t[O + 2], T = t[O + 3], t[O + 0] = f * F + p * b + v * E + h, t[O + 1] = _ * F + m * b + y * E + h, t[O + 2] = C * F + S * b + P * E + h, t[O + 3] = T;
};
rn.HSL = L1;
var nn = {};
Object.defineProperty(nn, "__esModule", { value: !0 });
nn.HSV = void 0;
const li = fe, ks = Pe, Ps = oe, M1 = function(i) {
  const t = i.data, e = t.length, n = Math.pow(2, this.value()), s = Math.pow(2, this.saturation()), a = Math.abs(this.hue() + 360) % 360, h = n * s * Math.cos(a * Math.PI / 180), c = n * s * Math.sin(a * Math.PI / 180), u = 0.299 * n + 0.701 * h + 0.167 * c, f = 0.587 * n - 0.587 * h + 0.33 * c, p = 0.114 * n - 0.114 * h - 0.497 * c, v = 0.299 * n - 0.299 * h - 0.328 * c, _ = 0.587 * n + 0.413 * h + 0.035 * c, m = 0.114 * n - 0.114 * h + 0.293 * c, y = 0.299 * n - 0.3 * h + 1.25 * c, C = 0.587 * n - 0.586 * h - 1.05 * c, S = 0.114 * n + 0.886 * h - 0.2 * c;
  let P, F, b, E;
  for (let T = 0; T < e; T += 4)
    P = t[T + 0], F = t[T + 1], b = t[T + 2], E = t[T + 3], t[T + 0] = u * P + f * F + p * b, t[T + 1] = v * P + _ * F + m * b, t[T + 2] = y * P + C * F + S * b, t[T + 3] = E;
};
nn.HSV = M1;
li.Factory.addGetterSetter(ks.Node, "hue", 0, (0, Ps.getNumberValidator)(), li.Factory.afterSetFilter);
li.Factory.addGetterSetter(ks.Node, "saturation", 0, (0, Ps.getNumberValidator)(), li.Factory.afterSetFilter);
li.Factory.addGetterSetter(ks.Node, "value", 0, (0, Ps.getNumberValidator)(), li.Factory.afterSetFilter);
var sn = {};
Object.defineProperty(sn, "__esModule", { value: !0 });
sn.Invert = void 0;
const G1 = function(i) {
  const t = i.data, e = t.length;
  for (let n = 0; n < e; n += 4)
    t[n] = 255 - t[n], t[n + 1] = 255 - t[n + 1], t[n + 2] = 255 - t[n + 2];
};
sn.Invert = G1;
var an = {};
Object.defineProperty(an, "__esModule", { value: !0 });
an.Kaleidoscope = void 0;
const yr = fe, Il = Pe, _o = Ae, Dl = oe, I1 = function(i, t, e) {
  const n = i.data, s = t.data, a = i.width, h = i.height, c = e.polarCenterX || a / 2, u = e.polarCenterY || h / 2;
  let f = Math.sqrt(c * c + u * u), p = a - c, v = h - u;
  const _ = Math.sqrt(p * p + v * v);
  f = _ > f ? _ : f;
  const m = h, y = a, C = 360 / y * Math.PI / 180;
  for (let S = 0; S < y; S += 1) {
    const P = Math.sin(S * C), F = Math.cos(S * C);
    for (let b = 0; b < m; b += 1) {
      p = Math.floor(c + f * b / m * F), v = Math.floor(u + f * b / m * P);
      let E = (v * a + p) * 4;
      const T = n[E + 0], O = n[E + 1], B = n[E + 2], A = n[E + 3];
      E = (S + b * a) * 4, s[E + 0] = T, s[E + 1] = O, s[E + 2] = B, s[E + 3] = A;
    }
  }
}, D1 = function(i, t, e) {
  const n = i.data, s = t.data, a = i.width, h = i.height, c = e.polarCenterX || a / 2, u = e.polarCenterY || h / 2;
  let f = Math.sqrt(c * c + u * u), p = a - c, v = h - u;
  const _ = Math.sqrt(p * p + v * v);
  f = _ > f ? _ : f;
  const m = h, y = a, C = 0;
  let S, P;
  for (p = 0; p < a; p += 1)
    for (v = 0; v < h; v += 1) {
      const F = p - c, b = v - u, E = Math.sqrt(F * F + b * b) * m / f;
      let T = (Math.atan2(b, F) * 180 / Math.PI + 360 + C) % 360;
      T = T * y / 360, S = Math.floor(T), P = Math.floor(E);
      let O = (P * a + S) * 4;
      const B = n[O + 0], A = n[O + 1], G = n[O + 2], $ = n[O + 3];
      O = (v * a + p) * 4, s[O + 0] = B, s[O + 1] = A, s[O + 2] = G, s[O + 3] = $;
    }
}, U1 = function(i) {
  const t = i.width, e = i.height;
  let n, s, a, h, c, u, f, p, v, _, m = Math.round(this.kaleidoscopePower());
  const y = Math.round(this.kaleidoscopeAngle()), C = Math.floor(t * (y % 360) / 360);
  if (m < 1)
    return;
  const S = _o.Util.createCanvasElement();
  S.width = t, S.height = e;
  const P = S.getContext("2d").getImageData(0, 0, t, e);
  _o.Util.releaseCanvas(S), I1(i, P, {
    polarCenterX: t / 2,
    polarCenterY: e / 2
  });
  let F = t / Math.pow(2, m);
  for (; F <= 8; )
    F = F * 2, m -= 1;
  F = Math.ceil(F);
  let b = F, E = 0, T = b, O = 1;
  for (C + F > t && (E = b, T = 0, O = -1), s = 0; s < e; s += 1)
    for (n = E; n !== T; n += O)
      a = Math.round(n + C) % t, v = (t * s + a) * 4, c = P.data[v + 0], u = P.data[v + 1], f = P.data[v + 2], p = P.data[v + 3], _ = (t * s + n) * 4, P.data[_ + 0] = c, P.data[_ + 1] = u, P.data[_ + 2] = f, P.data[_ + 3] = p;
  for (s = 0; s < e; s += 1)
    for (b = Math.floor(F), h = 0; h < m; h += 1) {
      for (n = 0; n < b + 1; n += 1)
        v = (t * s + n) * 4, c = P.data[v + 0], u = P.data[v + 1], f = P.data[v + 2], p = P.data[v + 3], _ = (t * s + b * 2 - n - 1) * 4, P.data[_ + 0] = c, P.data[_ + 1] = u, P.data[_ + 2] = f, P.data[_ + 3] = p;
      b *= 2;
    }
  D1(P, i, {});
};
an.Kaleidoscope = U1;
yr.Factory.addGetterSetter(Il.Node, "kaleidoscopePower", 2, (0, Dl.getNumberValidator)(), yr.Factory.afterSetFilter);
yr.Factory.addGetterSetter(Il.Node, "kaleidoscopeAngle", 0, (0, Dl.getNumberValidator)(), yr.Factory.afterSetFilter);
var on = {};
Object.defineProperty(on, "__esModule", { value: !0 });
on.Mask = void 0;
const vo = fe, B1 = Pe, j1 = oe;
function ur(i, t, e) {
  let n = (e * i.width + t) * 4;
  const s = [];
  return s.push(i.data[n++], i.data[n++], i.data[n++], i.data[n++]), s;
}
function Oi(i, t) {
  return Math.sqrt(Math.pow(i[0] - t[0], 2) + Math.pow(i[1] - t[1], 2) + Math.pow(i[2] - t[2], 2));
}
function V1(i) {
  const t = [0, 0, 0];
  for (let e = 0; e < i.length; e++)
    t[0] += i[e][0], t[1] += i[e][1], t[2] += i[e][2];
  return t[0] /= i.length, t[1] /= i.length, t[2] /= i.length, t;
}
function H1(i, t) {
  const e = ur(i, 0, 0), n = ur(i, i.width - 1, 0), s = ur(i, 0, i.height - 1), a = ur(i, i.width - 1, i.height - 1), h = t || 10;
  if (Oi(e, n) < h && Oi(n, a) < h && Oi(a, s) < h && Oi(s, e) < h) {
    const c = V1([n, e, a, s]), u = [];
    for (let f = 0; f < i.width * i.height; f++) {
      const p = Oi(c, [
        i.data[f * 4],
        i.data[f * 4 + 1],
        i.data[f * 4 + 2]
      ]);
      u[f] = p < h ? 0 : 255;
    }
    return u;
  }
}
function W1(i, t) {
  for (let e = 0; e < i.width * i.height; e++)
    i.data[4 * e + 3] = t[e];
}
function z1(i, t, e) {
  const n = [1, 1, 1, 1, 0, 1, 1, 1, 1], s = Math.round(Math.sqrt(n.length)), a = Math.floor(s / 2), h = [];
  for (let c = 0; c < e; c++)
    for (let u = 0; u < t; u++) {
      const f = c * t + u;
      let p = 0;
      for (let v = 0; v < s; v++)
        for (let _ = 0; _ < s; _++) {
          const m = c + v - a, y = u + _ - a;
          if (m >= 0 && m < e && y >= 0 && y < t) {
            const C = m * t + y, S = n[v * s + _];
            p += i[C] * S;
          }
        }
      h[f] = p === 255 * 8 ? 255 : 0;
    }
  return h;
}
function Y1(i, t, e) {
  const n = [1, 1, 1, 1, 1, 1, 1, 1, 1], s = Math.round(Math.sqrt(n.length)), a = Math.floor(s / 2), h = [];
  for (let c = 0; c < e; c++)
    for (let u = 0; u < t; u++) {
      const f = c * t + u;
      let p = 0;
      for (let v = 0; v < s; v++)
        for (let _ = 0; _ < s; _++) {
          const m = c + v - a, y = u + _ - a;
          if (m >= 0 && m < e && y >= 0 && y < t) {
            const C = m * t + y, S = n[v * s + _];
            p += i[C] * S;
          }
        }
      h[f] = p >= 255 * 4 ? 255 : 0;
    }
  return h;
}
function K1(i, t, e) {
  const n = [0.1111111111111111, 0.1111111111111111, 0.1111111111111111, 0.1111111111111111, 0.1111111111111111, 0.1111111111111111, 0.1111111111111111, 0.1111111111111111, 0.1111111111111111], s = Math.round(Math.sqrt(n.length)), a = Math.floor(s / 2), h = [];
  for (let c = 0; c < e; c++)
    for (let u = 0; u < t; u++) {
      const f = c * t + u;
      let p = 0;
      for (let v = 0; v < s; v++)
        for (let _ = 0; _ < s; _++) {
          const m = c + v - a, y = u + _ - a;
          if (m >= 0 && m < e && y >= 0 && y < t) {
            const C = m * t + y, S = n[v * s + _];
            p += i[C] * S;
          }
        }
      h[f] = p;
    }
  return h;
}
const X1 = function(i) {
  const t = this.threshold();
  let e = H1(i, t);
  return e && (e = z1(e, i.width, i.height), e = Y1(e, i.width, i.height), e = K1(e, i.width, i.height), W1(i, e)), i;
};
on.Mask = X1;
vo.Factory.addGetterSetter(B1.Node, "threshold", 0, (0, j1.getNumberValidator)(), vo.Factory.afterSetFilter);
var ln = {};
Object.defineProperty(ln, "__esModule", { value: !0 });
ln.Noise = void 0;
const bo = fe, q1 = Pe, Q1 = oe, J1 = function(i) {
  const t = this.noise() * 255, e = i.data, n = e.length, s = t / 2;
  for (let a = 0; a < n; a += 4)
    e[a + 0] += s - 2 * s * Math.random(), e[a + 1] += s - 2 * s * Math.random(), e[a + 2] += s - 2 * s * Math.random();
};
ln.Noise = J1;
bo.Factory.addGetterSetter(q1.Node, "noise", 0.2, (0, Q1.getNumberValidator)(), bo.Factory.afterSetFilter);
var hn = {};
Object.defineProperty(hn, "__esModule", { value: !0 });
hn.Pixelate = void 0;
const yo = fe, Z1 = Ae, eg = Pe, tg = oe, ig = function(i) {
  let t = Math.ceil(this.pixelSize()), e = i.width, n = i.height, s, a, h, c, u, f, p, v = Math.ceil(e / t), _ = Math.ceil(n / t), m, y, C, S, P, F, b, E = i.data;
  if (t <= 0) {
    Z1.Util.error("pixelSize value can not be <= 0");
    return;
  }
  for (P = 0; P < v; P += 1)
    for (F = 0; F < _; F += 1) {
      for (c = 0, u = 0, f = 0, p = 0, m = P * t, y = m + t, C = F * t, S = C + t, b = 0, s = m; s < y; s += 1)
        if (!(s >= e))
          for (a = C; a < S; a += 1)
            a >= n || (h = (e * a + s) * 4, c += E[h + 0], u += E[h + 1], f += E[h + 2], p += E[h + 3], b += 1);
      for (c = c / b, u = u / b, f = f / b, p = p / b, s = m; s < y; s += 1)
        if (!(s >= e))
          for (a = C; a < S; a += 1)
            a >= n || (h = (e * a + s) * 4, E[h + 0] = c, E[h + 1] = u, E[h + 2] = f, E[h + 3] = p);
    }
};
hn.Pixelate = ig;
yo.Factory.addGetterSetter(eg.Node, "pixelSize", 8, (0, tg.getNumberValidator)(), yo.Factory.afterSetFilter);
var cn = {};
Object.defineProperty(cn, "__esModule", { value: !0 });
cn.Posterize = void 0;
const wo = fe, rg = Pe, ng = oe, sg = function(i) {
  const t = Math.round(this.levels() * 254) + 1, e = i.data, n = e.length, s = 255 / t;
  for (let a = 0; a < n; a += 1)
    e[a] = Math.floor(e[a] / s) * s;
};
cn.Posterize = sg;
wo.Factory.addGetterSetter(rg.Node, "levels", 0.5, (0, ng.getNumberValidator)(), wo.Factory.afterSetFilter);
var un = {};
Object.defineProperty(un, "__esModule", { value: !0 });
un.RGB = void 0;
const wr = fe, Ts = Pe, ag = oe, og = function(i) {
  const t = i.data, e = t.length, n = this.red(), s = this.green(), a = this.blue();
  for (let h = 0; h < e; h += 4) {
    const c = (0.34 * t[h] + 0.5 * t[h + 1] + 0.16 * t[h + 2]) / 255;
    t[h] = c * n, t[h + 1] = c * s, t[h + 2] = c * a, t[h + 3] = t[h + 3];
  }
};
un.RGB = og;
wr.Factory.addGetterSetter(Ts.Node, "red", 0, function(i) {
  return this._filterUpToDate = !1, i > 255 ? 255 : i < 0 ? 0 : Math.round(i);
});
wr.Factory.addGetterSetter(Ts.Node, "green", 0, function(i) {
  return this._filterUpToDate = !1, i > 255 ? 255 : i < 0 ? 0 : Math.round(i);
});
wr.Factory.addGetterSetter(Ts.Node, "blue", 0, ag.RGBComponent, wr.Factory.afterSetFilter);
var fn = {};
Object.defineProperty(fn, "__esModule", { value: !0 });
fn.RGBA = void 0;
const Li = fe, dn = Pe, lg = oe, hg = function(i) {
  const t = i.data, e = t.length, n = this.red(), s = this.green(), a = this.blue(), h = this.alpha();
  for (let c = 0; c < e; c += 4) {
    const u = 1 - h;
    t[c] = n * h + t[c] * u, t[c + 1] = s * h + t[c + 1] * u, t[c + 2] = a * h + t[c + 2] * u;
  }
};
fn.RGBA = hg;
Li.Factory.addGetterSetter(dn.Node, "red", 0, function(i) {
  return this._filterUpToDate = !1, i > 255 ? 255 : i < 0 ? 0 : Math.round(i);
});
Li.Factory.addGetterSetter(dn.Node, "green", 0, function(i) {
  return this._filterUpToDate = !1, i > 255 ? 255 : i < 0 ? 0 : Math.round(i);
});
Li.Factory.addGetterSetter(dn.Node, "blue", 0, lg.RGBComponent, Li.Factory.afterSetFilter);
Li.Factory.addGetterSetter(dn.Node, "alpha", 1, function(i) {
  return this._filterUpToDate = !1, i > 1 ? 1 : i < 0 ? 0 : i;
});
var gn = {};
Object.defineProperty(gn, "__esModule", { value: !0 });
gn.Sepia = void 0;
const cg = function(i) {
  const t = i.data, e = t.length;
  for (let n = 0; n < e; n += 4) {
    const s = t[n + 0], a = t[n + 1], h = t[n + 2];
    t[n + 0] = Math.min(255, s * 0.393 + a * 0.769 + h * 0.189), t[n + 1] = Math.min(255, s * 0.349 + a * 0.686 + h * 0.168), t[n + 2] = Math.min(255, s * 0.272 + a * 0.534 + h * 0.131);
  }
};
gn.Sepia = cg;
var pn = {};
Object.defineProperty(pn, "__esModule", { value: !0 });
pn.Solarize = void 0;
const ug = function(i) {
  const t = i.data, e = i.width, n = i.height, s = e * 4;
  let a = n;
  do {
    const h = (a - 1) * s;
    let c = e;
    do {
      const u = h + (c - 1) * 4;
      let f = t[u], p = t[u + 1], v = t[u + 2];
      f > 127 && (f = 255 - f), p > 127 && (p = 255 - p), v > 127 && (v = 255 - v), t[u] = f, t[u + 1] = p, t[u + 2] = v;
    } while (--c);
  } while (--a);
};
pn.Solarize = ug;
var mn = {};
Object.defineProperty(mn, "__esModule", { value: !0 });
mn.Threshold = void 0;
const Co = fe, fg = Pe, dg = oe, gg = function(i) {
  const t = this.threshold() * 255, e = i.data, n = e.length;
  for (let s = 0; s < n; s += 1)
    e[s] = e[s] < t ? 0 : 255;
};
mn.Threshold = gg;
Co.Factory.addGetterSetter(fg.Node, "threshold", 0.5, (0, dg.getNumberValidator)(), Co.Factory.afterSetFilter);
Object.defineProperty(Er, "__esModule", { value: !0 });
Er.Konva = void 0;
const So = _r, pg = Ar, mg = Rr, _g = Mr, vg = Gr, bg = Ir, Eo = ai, yg = Ui, wg = di, Cg = Vi, Sg = Br, Eg = jr, xg = Vr, $g = Hr, kg = pi, Pg = Wr, Tg = zr, Ag = Yr, Og = Xr, Ng = qr, Rg = Qr, Fg = Jr, Lg = en, Mg = tn, Gg = rn, Ig = nn, Dg = sn, Ug = an, Bg = on, jg = ln, Vg = hn, Hg = cn, Wg = un, zg = fn, Yg = gn, Kg = pn, Xg = mn;
Er.Konva = So.Konva.Util._assign(So.Konva, {
  Arc: pg.Arc,
  Arrow: mg.Arrow,
  Circle: _g.Circle,
  Ellipse: vg.Ellipse,
  Image: bg.Image,
  Label: Eo.Label,
  Tag: Eo.Tag,
  Line: yg.Line,
  Path: wg.Path,
  Rect: Cg.Rect,
  RegularPolygon: Sg.RegularPolygon,
  Ring: Eg.Ring,
  Sprite: xg.Sprite,
  Star: $g.Star,
  Text: kg.Text,
  TextPath: Pg.TextPath,
  Transformer: Tg.Transformer,
  Wedge: Ag.Wedge,
  Filters: {
    Blur: Og.Blur,
    Brighten: Ng.Brighten,
    Contrast: Rg.Contrast,
    Emboss: Fg.Emboss,
    Enhance: Lg.Enhance,
    Grayscale: Mg.Grayscale,
    HSL: Gg.HSL,
    HSV: Ig.HSV,
    Invert: Dg.Invert,
    Kaleidoscope: Ug.Kaleidoscope,
    Mask: Bg.Mask,
    Noise: jg.Noise,
    Pixelate: Vg.Pixelate,
    Posterize: Hg.Posterize,
    RGB: Wg.RGB,
    RGBA: zg.RGBA,
    Sepia: Yg.Sepia,
    Solarize: Kg.Solarize,
    Threshold: Xg.Threshold
  }
});
var qg = al.exports;
Object.defineProperty(qg, "__esModule", { value: !0 });
const Qg = Er;
al.exports = Qg.Konva;
var us = { exports: {} };
(function(i, t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.Konva = void 0;
  var e = _r;
  Object.defineProperty(t, "Konva", { enumerable: !0, get: function() {
    return e.Konva;
  } });
  const n = _r;
  i.exports = n.Konva;
})(us, us.exports);
var Jg = us.exports;
const Mi = /* @__PURE__ */ ps(Jg);
var fr = { exports: {} }, zn = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var xo;
function Zg() {
  return xo || (xo = 1, function(i) {
    function t(V, Q) {
      var z = V.length;
      V.push(Q);
      e: for (; 0 < z; ) {
        var se = z - 1 >>> 1, q = V[se];
        if (0 < s(q, Q)) V[se] = Q, V[z] = q, z = se;
        else break e;
      }
    }
    function e(V) {
      return V.length === 0 ? null : V[0];
    }
    function n(V) {
      if (V.length === 0) return null;
      var Q = V[0], z = V.pop();
      if (z !== Q) {
        V[0] = z;
        e: for (var se = 0, q = V.length, ne = q >>> 1; se < ne; ) {
          var he = 2 * (se + 1) - 1, ke = V[he], Se = he + 1, N = V[Se];
          if (0 > s(ke, z)) Se < q && 0 > s(N, ke) ? (V[se] = N, V[Se] = z, se = Se) : (V[se] = ke, V[he] = z, se = he);
          else if (Se < q && 0 > s(N, z)) V[se] = N, V[Se] = z, se = Se;
          else break e;
        }
      }
      return Q;
    }
    function s(V, Q) {
      var z = V.sortIndex - Q.sortIndex;
      return z !== 0 ? z : V.id - Q.id;
    }
    if (typeof performance == "object" && typeof performance.now == "function") {
      var a = performance;
      i.unstable_now = function() {
        return a.now();
      };
    } else {
      var h = Date, c = h.now();
      i.unstable_now = function() {
        return h.now() - c;
      };
    }
    var u = [], f = [], p = 1, v = null, _ = 3, m = !1, y = !1, C = !1, S = typeof setTimeout == "function" ? setTimeout : null, P = typeof clearTimeout == "function" ? clearTimeout : null, F = typeof setImmediate < "u" ? setImmediate : null;
    typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
    function b(V) {
      for (var Q = e(f); Q !== null; ) {
        if (Q.callback === null) n(f);
        else if (Q.startTime <= V) n(f), Q.sortIndex = Q.expirationTime, t(u, Q);
        else break;
        Q = e(f);
      }
    }
    function E(V) {
      if (C = !1, b(V), !y) if (e(u) !== null) y = !0, re(T);
      else {
        var Q = e(f);
        Q !== null && le(E, Q.startTime - V);
      }
    }
    function T(V, Q) {
      y = !1, C && (C = !1, P(A), A = -1), m = !0;
      var z = _;
      try {
        for (b(Q), v = e(u); v !== null && (!(v.expirationTime > Q) || V && !L()); ) {
          var se = v.callback;
          if (typeof se == "function") {
            v.callback = null, _ = v.priorityLevel;
            var q = se(v.expirationTime <= Q);
            Q = i.unstable_now(), typeof q == "function" ? v.callback = q : v === e(u) && n(u), b(Q);
          } else n(u);
          v = e(u);
        }
        if (v !== null) var ne = !0;
        else {
          var he = e(f);
          he !== null && le(E, he.startTime - Q), ne = !1;
        }
        return ne;
      } finally {
        v = null, _ = z, m = !1;
      }
    }
    var O = !1, B = null, A = -1, G = 5, $ = -1;
    function L() {
      return !(i.unstable_now() - $ < G);
    }
    function I() {
      if (B !== null) {
        var V = i.unstable_now();
        $ = V;
        var Q = !0;
        try {
          Q = B(!0, V);
        } finally {
          Q ? Y() : (O = !1, B = null);
        }
      } else O = !1;
    }
    var Y;
    if (typeof F == "function") Y = function() {
      F(I);
    };
    else if (typeof MessageChannel < "u") {
      var ee = new MessageChannel(), K = ee.port2;
      ee.port1.onmessage = I, Y = function() {
        K.postMessage(null);
      };
    } else Y = function() {
      S(I, 0);
    };
    function re(V) {
      B = V, O || (O = !0, Y());
    }
    function le(V, Q) {
      A = S(function() {
        V(i.unstable_now());
      }, Q);
    }
    i.unstable_IdlePriority = 5, i.unstable_ImmediatePriority = 1, i.unstable_LowPriority = 4, i.unstable_NormalPriority = 3, i.unstable_Profiling = null, i.unstable_UserBlockingPriority = 2, i.unstable_cancelCallback = function(V) {
      V.callback = null;
    }, i.unstable_continueExecution = function() {
      y || m || (y = !0, re(T));
    }, i.unstable_forceFrameRate = function(V) {
      0 > V || 125 < V ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : G = 0 < V ? Math.floor(1e3 / V) : 5;
    }, i.unstable_getCurrentPriorityLevel = function() {
      return _;
    }, i.unstable_getFirstCallbackNode = function() {
      return e(u);
    }, i.unstable_next = function(V) {
      switch (_) {
        case 1:
        case 2:
        case 3:
          var Q = 3;
          break;
        default:
          Q = _;
      }
      var z = _;
      _ = Q;
      try {
        return V();
      } finally {
        _ = z;
      }
    }, i.unstable_pauseExecution = function() {
    }, i.unstable_requestPaint = function() {
    }, i.unstable_runWithPriority = function(V, Q) {
      switch (V) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          V = 3;
      }
      var z = _;
      _ = V;
      try {
        return Q();
      } finally {
        _ = z;
      }
    }, i.unstable_scheduleCallback = function(V, Q, z) {
      var se = i.unstable_now();
      switch (typeof z == "object" && z !== null ? (z = z.delay, z = typeof z == "number" && 0 < z ? se + z : se) : z = se, V) {
        case 1:
          var q = -1;
          break;
        case 2:
          q = 250;
          break;
        case 5:
          q = 1073741823;
          break;
        case 4:
          q = 1e4;
          break;
        default:
          q = 5e3;
      }
      return q = z + q, V = { id: p++, callback: Q, priorityLevel: V, startTime: z, expirationTime: q, sortIndex: -1 }, z > se ? (V.sortIndex = z, t(f, V), e(u) === null && V === e(f) && (C ? (P(A), A = -1) : C = !0, le(E, z - se))) : (V.sortIndex = q, t(u, V), y || m || (y = !0, re(T))), V;
    }, i.unstable_shouldYield = L, i.unstable_wrapCallback = function(V) {
      var Q = _;
      return function() {
        var z = _;
        _ = Q;
        try {
          return V.apply(this, arguments);
        } finally {
          _ = z;
        }
      };
    };
  }(zn)), zn;
}
var Yn = {};
/**
 * @license React
 * scheduler.development.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var $o;
function e2() {
  return $o || ($o = 1, function(i) {
    process.env.NODE_ENV !== "production" && function() {
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart == "function" && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(new Error());
      var t = !1, e = 5;
      function n(J, ae) {
        var de = J.length;
        J.push(ae), h(J, ae, de);
      }
      function s(J) {
        return J.length === 0 ? null : J[0];
      }
      function a(J) {
        if (J.length === 0)
          return null;
        var ae = J[0], de = J.pop();
        return de !== ae && (J[0] = de, c(J, de, 0)), ae;
      }
      function h(J, ae, de) {
        for (var Ee = de; Ee > 0; ) {
          var Re = Ee - 1 >>> 1, We = J[Re];
          if (u(We, ae) > 0)
            J[Re] = ae, J[Ee] = We, Ee = Re;
          else
            return;
        }
      }
      function c(J, ae, de) {
        for (var Ee = de, Re = J.length, We = Re >>> 1; Ee < We; ) {
          var Ue = (Ee + 1) * 2 - 1, ft = J[Ue], je = Ue + 1, Xt = J[je];
          if (u(ft, ae) < 0)
            je < Re && u(Xt, ft) < 0 ? (J[Ee] = Xt, J[je] = ae, Ee = je) : (J[Ee] = ft, J[Ue] = ae, Ee = Ue);
          else if (je < Re && u(Xt, ae) < 0)
            J[Ee] = Xt, J[je] = ae, Ee = je;
          else
            return;
        }
      }
      function u(J, ae) {
        var de = J.sortIndex - ae.sortIndex;
        return de !== 0 ? de : J.id - ae.id;
      }
      var f = 1, p = 2, v = 3, _ = 4, m = 5;
      function y(J, ae) {
      }
      var C = typeof performance == "object" && typeof performance.now == "function";
      if (C) {
        var S = performance;
        i.unstable_now = function() {
          return S.now();
        };
      } else {
        var P = Date, F = P.now();
        i.unstable_now = function() {
          return P.now() - F;
        };
      }
      var b = 1073741823, E = -1, T = 250, O = 5e3, B = 1e4, A = b, G = [], $ = [], L = 1, I = null, Y = v, ee = !1, K = !1, re = !1, le = typeof setTimeout == "function" ? setTimeout : null, V = typeof clearTimeout == "function" ? clearTimeout : null, Q = typeof setImmediate < "u" ? setImmediate : null;
      typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
      function z(J) {
        for (var ae = s($); ae !== null; ) {
          if (ae.callback === null)
            a($);
          else if (ae.startTime <= J)
            a($), ae.sortIndex = ae.expirationTime, n(G, ae);
          else
            return;
          ae = s($);
        }
      }
      function se(J) {
        if (re = !1, z(J), !K)
          if (s(G) !== null)
            K = !0, vi(q);
          else {
            var ae = s($);
            ae !== null && bi(se, ae.startTime - J);
          }
      }
      function q(J, ae) {
        K = !1, re && (re = !1, Wi()), ee = !0;
        var de = Y;
        try {
          var Ee;
          if (!t) return ne(J, ae);
        } finally {
          I = null, Y = de, ee = !1;
        }
      }
      function ne(J, ae) {
        var de = ae;
        for (z(de), I = s(G); I !== null && !(I.expirationTime > de && (!J || it())); ) {
          var Ee = I.callback;
          if (typeof Ee == "function") {
            I.callback = null, Y = I.priorityLevel;
            var Re = I.expirationTime <= de, We = Ee(Re);
            de = i.unstable_now(), typeof We == "function" ? I.callback = We : I === s(G) && a(G), z(de);
          } else
            a(G);
          I = s(G);
        }
        if (I !== null)
          return !0;
        var Ue = s($);
        return Ue !== null && bi(se, Ue.startTime - de), !1;
      }
      function he(J, ae) {
        switch (J) {
          case f:
          case p:
          case v:
          case _:
          case m:
            break;
          default:
            J = v;
        }
        var de = Y;
        Y = J;
        try {
          return ae();
        } finally {
          Y = de;
        }
      }
      function ke(J) {
        var ae;
        switch (Y) {
          case f:
          case p:
          case v:
            ae = v;
            break;
          default:
            ae = Y;
            break;
        }
        var de = Y;
        Y = ae;
        try {
          return J();
        } finally {
          Y = de;
        }
      }
      function Se(J) {
        var ae = Y;
        return function() {
          var de = Y;
          Y = ae;
          try {
            return J.apply(this, arguments);
          } finally {
            Y = de;
          }
        };
      }
      function N(J, ae, de) {
        var Ee = i.unstable_now(), Re;
        if (typeof de == "object" && de !== null) {
          var We = de.delay;
          typeof We == "number" && We > 0 ? Re = Ee + We : Re = Ee;
        } else
          Re = Ee;
        var Ue;
        switch (J) {
          case f:
            Ue = E;
            break;
          case p:
            Ue = T;
            break;
          case m:
            Ue = A;
            break;
          case _:
            Ue = B;
            break;
          case v:
          default:
            Ue = O;
            break;
        }
        var ft = Re + Ue, je = {
          id: L++,
          callback: ae,
          priorityLevel: J,
          startTime: Re,
          expirationTime: ft,
          sortIndex: -1
        };
        return Re > Ee ? (je.sortIndex = Re, n($, je), s(G) === null && je === s($) && (re ? Wi() : re = !0, bi(se, Re - Ee))) : (je.sortIndex = ft, n(G, je), !K && !ee && (K = !0, vi(q))), je;
      }
      function H() {
      }
      function ie() {
        !K && !ee && (K = !0, vi(q));
      }
      function be() {
        return s(G);
      }
      function me(J) {
        J.callback = null;
      }
      function $e() {
        return Y;
      }
      var Ge = !1, He = null, _e = -1, qe = e, Ye = -1;
      function it() {
        var J = i.unstable_now() - Ye;
        return !(J < qe);
      }
      function wn() {
      }
      function Cn(J) {
        if (J < 0 || J > 125) {
          console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported");
          return;
        }
        J > 0 ? qe = Math.floor(1e3 / J) : qe = e;
      }
      var mi = function() {
        if (He !== null) {
          var J = i.unstable_now();
          Ye = J;
          var ae = !0, de = !0;
          try {
            de = He(ae, J);
          } finally {
            de ? Lt() : (Ge = !1, He = null);
          }
        } else
          Ge = !1;
      }, Lt;
      if (typeof Q == "function")
        Lt = function() {
          Q(mi);
        };
      else if (typeof MessageChannel < "u") {
        var Hi = new MessageChannel(), _i = Hi.port2;
        Hi.port1.onmessage = mi, Lt = function() {
          _i.postMessage(null);
        };
      } else
        Lt = function() {
          le(mi, 0);
        };
      function vi(J) {
        He = J, Ge || (Ge = !0, Lt());
      }
      function bi(J, ae) {
        _e = le(function() {
          J(i.unstable_now());
        }, ae);
      }
      function Wi() {
        V(_e), _e = -1;
      }
      var ut = wn, zi = null;
      i.unstable_IdlePriority = m, i.unstable_ImmediatePriority = f, i.unstable_LowPriority = _, i.unstable_NormalPriority = v, i.unstable_Profiling = zi, i.unstable_UserBlockingPriority = p, i.unstable_cancelCallback = me, i.unstable_continueExecution = ie, i.unstable_forceFrameRate = Cn, i.unstable_getCurrentPriorityLevel = $e, i.unstable_getFirstCallbackNode = be, i.unstable_next = ke, i.unstable_pauseExecution = H, i.unstable_requestPaint = ut, i.unstable_runWithPriority = he, i.unstable_scheduleCallback = N, i.unstable_shouldYield = it, i.unstable_wrapCallback = Se, typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop == "function" && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(new Error());
    }();
  }(Yn)), Yn;
}
var ko;
function t2() {
  return ko || (ko = 1, process.env.NODE_ENV === "production" ? fr.exports = Zg() : fr.exports = e2()), fr.exports;
}
const Po = {
  children: !0,
  ref: !0,
  key: !0,
  style: !0,
  forwardedRef: !0,
  unstable_applyCache: !0,
  unstable_applyDrawHitFromCache: !0
};
let To = !1, Ao = !1;
const As = ".react-konva-event", i2 = `ReactKonva: You have a Konva node with draggable = true and position defined but no onDragMove or onDragEnd events are handled.
Position of a node will be changed during drag&drop, so you should update state of the react app as well.
Consider to add onDragMove or onDragEnd events.
For more info see: https://github.com/konvajs/react-konva/issues/256
`, r2 = `ReactKonva: You are using "zIndex" attribute for a Konva node.
react-konva may get confused with ordering. Just define correct order of elements in your render function of a component.
For more info see: https://github.com/konvajs/react-konva/issues/194
`, n2 = {};
function _n(i, t, e = n2) {
  if (!To && "zIndex" in t && (console.warn(r2), To = !0), !Ao && t.draggable) {
    var n = t.x !== void 0 || t.y !== void 0, s = t.onDragEnd || t.onDragMove;
    n && !s && (console.warn(i2), Ao = !0);
  }
  for (var a in e)
    if (!Po[a]) {
      var h = a.slice(0, 2) === "on", c = e[a] !== t[a];
      if (h && c) {
        var u = a.substr(2).toLowerCase();
        u.substr(0, 7) === "content" && (u = "content" + u.substr(7, 1).toUpperCase() + u.substr(8)), i.off(u, e[a]);
      }
      var f = !t.hasOwnProperty(a);
      f && i.setAttr(a, void 0);
    }
  var p = t._useStrictMode, v = {}, _ = !1;
  const m = {};
  for (var a in t)
    if (!Po[a]) {
      var h = a.slice(0, 2) === "on", y = e[a] !== t[a];
      if (h && y) {
        var u = a.substr(2).toLowerCase();
        u.substr(0, 7) === "content" && (u = "content" + u.substr(7, 1).toUpperCase() + u.substr(8)), t[a] && (m[u] = t[a]);
      }
      !h && (t[a] !== e[a] || p && t[a] !== i.getAttr(a)) && (_ = !0, v[a] = t[a]);
    }
  _ && (i.setAttrs(v), Ft(i));
  for (var u in m)
    i.on(u + As, m[u]);
}
function Ft(i) {
  if (!ue.Konva.autoDrawEnabled) {
    var t = i.getLayer() || i.getStage();
    t && t.batchDraw();
  }
}
var Kn = t2();
const Ul = {}, s2 = {};
Mi.Node.prototype._applyProps = _n;
function a2(i, t) {
  if (typeof t == "string") {
    console.error(`Do not use plain text as child of Konva.Node. You are using text: ${t}`);
    return;
  }
  i.add(t), Ft(i);
}
function o2(i, t, e) {
  let n = Mi[i];
  n || (console.error(`Konva has no node with the type ${i}. Group will be used instead. If you use minimal version of react-konva, just import required nodes into Konva: "import "konva/lib/shapes/${i}"  If you want to render DOM elements as part of canvas tree take a look into this demo: https://konvajs.github.io/docs/react/DOM_Portal.html`), n = Mi.Group);
  const s = {}, a = {};
  for (var h in t) {
    var c = h.slice(0, 2) === "on";
    c ? a[h] = t[h] : s[h] = t[h];
  }
  const u = new n(s);
  return _n(u, a), u;
}
function l2(i, t, e) {
  console.error(`Text components are not supported for now in ReactKonva. Your text is: "${i}"`);
}
function h2(i, t, e) {
  return !1;
}
function c2(i) {
  return i;
}
function u2() {
  return null;
}
function f2() {
  return null;
}
function d2(i, t, e, n) {
  return s2;
}
function g2() {
}
function p2(i) {
}
function m2(i, t) {
  return !1;
}
function _2() {
  return Ul;
}
function v2() {
  return Ul;
}
const b2 = setTimeout, y2 = clearTimeout, w2 = -1;
function C2(i, t) {
  return !1;
}
const S2 = !1, E2 = !0, x2 = !0;
function $2(i, t) {
  t.parent === i ? t.moveToTop() : i.add(t), Ft(i);
}
function k2(i, t) {
  t.parent === i ? t.moveToTop() : i.add(t), Ft(i);
}
function Bl(i, t, e) {
  t._remove(), i.add(t), t.setZIndex(e.getZIndex()), Ft(i);
}
function P2(i, t, e) {
  Bl(i, t, e);
}
function T2(i, t) {
  t.destroy(), t.off(As), Ft(i);
}
function A2(i, t) {
  t.destroy(), t.off(As), Ft(i);
}
function O2(i, t, e) {
  console.error(`Text components are not yet supported in ReactKonva. You text is: "${e}"`);
}
function N2(i, t, e) {
}
function R2(i, t, e, n, s) {
  _n(i, s, n);
}
function F2(i) {
  i.hide(), Ft(i);
}
function L2(i) {
}
function M2(i, t) {
  (t.visible == null || t.visible) && i.show();
}
function G2(i, t) {
}
function I2(i) {
}
function D2() {
}
const U2 = () => sl.DefaultEventPriority, B2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  appendChild: $2,
  appendChildToContainer: k2,
  appendInitialChild: a2,
  cancelTimeout: y2,
  clearContainer: I2,
  commitMount: N2,
  commitTextUpdate: O2,
  commitUpdate: R2,
  createInstance: o2,
  createTextInstance: l2,
  detachDeletedInstance: D2,
  finalizeInitialChildren: h2,
  getChildHostContext: v2,
  getCurrentEventPriority: U2,
  getPublicInstance: c2,
  getRootHostContext: _2,
  hideInstance: F2,
  hideTextInstance: L2,
  idlePriority: Kn.unstable_IdlePriority,
  insertBefore: Bl,
  insertInContainerBefore: P2,
  isPrimaryRenderer: S2,
  noTimeout: w2,
  now: Kn.unstable_now,
  prepareForCommit: u2,
  preparePortalMount: f2,
  prepareUpdate: d2,
  removeChild: T2,
  removeChildFromContainer: A2,
  resetAfterCommit: g2,
  resetTextContent: p2,
  run: Kn.unstable_runWithPriority,
  scheduleTimeout: b2,
  shouldDeprioritizeSubtree: m2,
  shouldSetTextContent: C2,
  supportsMutation: x2,
  unhideInstance: M2,
  unhideTextInstance: G2,
  warnsIfNotActing: E2
}, Symbol.toStringTag, { value: "Module" }));
var j2 = Object.defineProperty, V2 = Object.defineProperties, H2 = Object.getOwnPropertyDescriptors, Oo = Object.getOwnPropertySymbols, W2 = Object.prototype.hasOwnProperty, z2 = Object.prototype.propertyIsEnumerable, No = (i, t, e) => t in i ? j2(i, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : i[t] = e, Ro = (i, t) => {
  for (var e in t || (t = {}))
    W2.call(t, e) && No(i, e, t[e]);
  if (Oo)
    for (var e of Oo(t))
      z2.call(t, e) && No(i, e, t[e]);
  return i;
}, Y2 = (i, t) => V2(i, H2(t)), Fo, Lo;
typeof window < "u" && ((Fo = window.document) != null && Fo.createElement || ((Lo = window.navigator) == null ? void 0 : Lo.product) === "ReactNative") ? Xe.useLayoutEffect : Xe.useEffect;
function jl(i, t, e) {
  if (!i)
    return;
  if (e(i) === !0)
    return i;
  let n = i.child;
  for (; n; ) {
    const s = jl(n, t, e);
    if (s)
      return s;
    n = n.sibling;
  }
}
function Vl(i) {
  try {
    return Object.defineProperties(i, {
      _currentRenderer: {
        get() {
          return null;
        },
        set() {
        }
      },
      _currentRenderer2: {
        get() {
          return null;
        },
        set() {
        }
      }
    });
  } catch {
    return i;
  }
}
const Mo = console.error;
console.error = function() {
  const i = [...arguments].join("");
  if (i != null && i.startsWith("Warning:") && i.includes("useContext")) {
    console.error = Mo;
    return;
  }
  return Mo.apply(this, arguments);
};
const Os = Vl(Xe.createContext(null));
class Hl extends Xe.Component {
  render() {
    return /* @__PURE__ */ Xe.createElement(Os.Provider, {
      value: this._reactInternals
    }, this.props.children);
  }
}
function K2() {
  const i = Xe.useContext(Os);
  if (i === null)
    throw new Error("its-fine: useFiber must be called within a <FiberProvider />!");
  const t = Xe.useId();
  return Xe.useMemo(() => {
    for (const n of [i, i == null ? void 0 : i.alternate]) {
      if (!n)
        continue;
      const s = jl(n, !1, (a) => {
        let h = a.memoizedState;
        for (; h; ) {
          if (h.memoizedState === t)
            return !0;
          h = h.next;
        }
      });
      if (s)
        return s;
    }
  }, [i, t]);
}
function X2() {
  const i = K2(), [t] = Xe.useState(() => /* @__PURE__ */ new Map());
  t.clear();
  let e = i;
  for (; e; ) {
    if (e.type && typeof e.type == "object") {
      const s = e.type._context === void 0 && e.type.Provider === e.type ? e.type : e.type._context;
      s && s !== Os && !t.has(s) && t.set(s, Xe.useContext(Vl(s)));
    }
    e = e.return;
  }
  return t;
}
function q2() {
  const i = X2();
  return Xe.useMemo(
    () => Array.from(i.keys()).reduce(
      (t, e) => (n) => /* @__PURE__ */ Xe.createElement(t, null, /* @__PURE__ */ Xe.createElement(e.Provider, Y2(Ro({}, n), {
        value: i.get(e)
      }))),
      (t) => /* @__PURE__ */ Xe.createElement(Hl, Ro({}, t))
    ),
    [i]
  );
}
function Q2(i) {
  const t = ze.useRef({});
  return ze.useLayoutEffect(() => {
    t.current = i;
  }), ze.useLayoutEffect(() => () => {
    t.current = {};
  }, []), t.current;
}
const J2 = (i) => {
  const t = ze.useRef(), e = ze.useRef(), n = ze.useRef(), s = Q2(i), a = q2(), h = (c) => {
    const { forwardedRef: u } = i;
    u && (typeof u == "function" ? u(c) : u.current = c);
  };
  return ze.useLayoutEffect(() => (e.current = new Mi.Stage({
    width: i.width,
    height: i.height,
    container: t.current
  }), h(e.current), n.current = Ni.createContainer(e.current, sl.LegacyRoot, !1, null), Ni.updateContainer(ze.createElement(a, {}, i.children), n.current), () => {
    Mi.isBrowser && (h(null), Ni.updateContainer(null, n.current, null), e.current.destroy());
  }), []), ze.useLayoutEffect(() => {
    h(e.current), _n(e.current, i, s), Ni.updateContainer(ze.createElement(a, {}, i.children), n.current, null);
  }), ze.createElement("div", {
    ref: t,
    id: i.id,
    accessKey: i.accessKey,
    className: i.className,
    role: i.role,
    style: i.style,
    tabIndex: i.tabIndex,
    title: i.title
  });
}, x6 = "Layer", $6 = "Group", k6 = "Rect", P6 = "Line", T6 = "Text", A6 = "Path", Ni = Zf(B2);
Ni.injectIntoDevTools({
  // @ts-ignore
  findHostInstanceByFiber: () => null,
  bundleType: process.env.NODE_ENV !== "production" ? 1 : 0,
  version: ze.version,
  rendererPackageName: "react-konva"
});
const O6 = ze.forwardRef((i, t) => ze.createElement(Hl, {}, ze.createElement(J2, { ...i, forwardedRef: t })));
var Z2 = "\0", Gt = "\0", Go = "";
let ep = class {
  constructor(t) {
    Le(this, "_isDirected", !0);
    Le(this, "_isMultigraph", !1);
    Le(this, "_isCompound", !1);
    // Label for the graph itself
    Le(this, "_label");
    // Defaults to be set when creating a new node
    Le(this, "_defaultNodeLabelFn", () => {
    });
    // Defaults to be set when creating a new edge
    Le(this, "_defaultEdgeLabelFn", () => {
    });
    // v -> label
    Le(this, "_nodes", {});
    // v -> edgeObj
    Le(this, "_in", {});
    // u -> v -> Number
    Le(this, "_preds", {});
    // v -> edgeObj
    Le(this, "_out", {});
    // v -> w -> Number
    Le(this, "_sucs", {});
    // e -> edgeObj
    Le(this, "_edgeObjs", {});
    // e -> label
    Le(this, "_edgeLabels", {});
    /* Number of nodes in the graph. Should only be changed by the implementation. */
    Le(this, "_nodeCount", 0);
    /* Number of edges in the graph. Should only be changed by the implementation. */
    Le(this, "_edgeCount", 0);
    Le(this, "_parent");
    Le(this, "_children");
    t && (this._isDirected = Object.hasOwn(t, "directed") ? t.directed : !0, this._isMultigraph = Object.hasOwn(t, "multigraph") ? t.multigraph : !1, this._isCompound = Object.hasOwn(t, "compound") ? t.compound : !1), this._isCompound && (this._parent = {}, this._children = {}, this._children[Gt] = {});
  }
  /* === Graph functions ========= */
  /**
   * Whether graph was created with 'directed' flag set to true or not.
   */
  isDirected() {
    return this._isDirected;
  }
  /**
   * Whether graph was created with 'multigraph' flag set to true or not.
   */
  isMultigraph() {
    return this._isMultigraph;
  }
  /**
   * Whether graph was created with 'compound' flag set to true or not.
   */
  isCompound() {
    return this._isCompound;
  }
  /**
   * Sets the label of the graph.
   */
  setGraph(t) {
    return this._label = t, this;
  }
  /**
   * Gets the graph label.
   */
  graph() {
    return this._label;
  }
  /* === Node functions ========== */
  /**
   * Sets the default node label. If newDefault is a function, it will be
   * invoked ach time when setting a label for a node. Otherwise, this label
   * will be assigned as default label in case if no label was specified while
   * setting a node.
   * Complexity: O(1).
   */
  setDefaultNodeLabel(t) {
    return this._defaultNodeLabelFn = t, typeof t != "function" && (this._defaultNodeLabelFn = () => t), this;
  }
  /**
   * Gets the number of nodes in the graph.
   * Complexity: O(1).
   */
  nodeCount() {
    return this._nodeCount;
  }
  /**
   * Gets all nodes of the graph. Note, the in case of compound graph subnodes are
   * not included in list.
   * Complexity: O(1).
   */
  nodes() {
    return Object.keys(this._nodes);
  }
  /**
   * Gets list of nodes without in-edges.
   * Complexity: O(|V|).
   */
  sources() {
    var t = this;
    return this.nodes().filter((e) => Object.keys(t._in[e]).length === 0);
  }
  /**
   * Gets list of nodes without out-edges.
   * Complexity: O(|V|).
   */
  sinks() {
    var t = this;
    return this.nodes().filter((e) => Object.keys(t._out[e]).length === 0);
  }
  /**
   * Invokes setNode method for each node in names list.
   * Complexity: O(|names|).
   */
  setNodes(t, e) {
    var n = arguments, s = this;
    return t.forEach(function(a) {
      n.length > 1 ? s.setNode(a, e) : s.setNode(a);
    }), this;
  }
  /**
   * Creates or updates the value for the node v in the graph. If label is supplied
   * it is set as the value for the node. If label is not supplied and the node was
   * created by this call then the default node label will be assigned.
   * Complexity: O(1).
   */
  setNode(t, e) {
    return Object.hasOwn(this._nodes, t) ? (arguments.length > 1 && (this._nodes[t] = e), this) : (this._nodes[t] = arguments.length > 1 ? e : this._defaultNodeLabelFn(t), this._isCompound && (this._parent[t] = Gt, this._children[t] = {}, this._children[Gt][t] = !0), this._in[t] = {}, this._preds[t] = {}, this._out[t] = {}, this._sucs[t] = {}, ++this._nodeCount, this);
  }
  /**
   * Gets the label of node with specified name.
   * Complexity: O(|V|).
   */
  node(t) {
    return this._nodes[t];
  }
  /**
   * Detects whether graph has a node with specified name or not.
   */
  hasNode(t) {
    return Object.hasOwn(this._nodes, t);
  }
  /**
   * Remove the node with the name from the graph or do nothing if the node is not in
   * the graph. If the node was removed this function also removes any incident
   * edges.
   * Complexity: O(1).
   */
  removeNode(t) {
    var e = this;
    if (Object.hasOwn(this._nodes, t)) {
      var n = (s) => e.removeEdge(e._edgeObjs[s]);
      delete this._nodes[t], this._isCompound && (this._removeFromParentsChildList(t), delete this._parent[t], this.children(t).forEach(function(s) {
        e.setParent(s);
      }), delete this._children[t]), Object.keys(this._in[t]).forEach(n), delete this._in[t], delete this._preds[t], Object.keys(this._out[t]).forEach(n), delete this._out[t], delete this._sucs[t], --this._nodeCount;
    }
    return this;
  }
  /**
   * Sets node p as a parent for node v if it is defined, or removes the
   * parent for v if p is undefined. Method throws an exception in case of
   * invoking it in context of noncompound graph.
   * Average-case complexity: O(1).
   */
  setParent(t, e) {
    if (!this._isCompound)
      throw new Error("Cannot set parent in a non-compound graph");
    if (e === void 0)
      e = Gt;
    else {
      e += "";
      for (var n = e; n !== void 0; n = this.parent(n))
        if (n === t)
          throw new Error("Setting " + e + " as parent of " + t + " would create a cycle");
      this.setNode(e);
    }
    return this.setNode(t), this._removeFromParentsChildList(t), this._parent[t] = e, this._children[e][t] = !0, this;
  }
  _removeFromParentsChildList(t) {
    delete this._children[this._parent[t]][t];
  }
  /**
   * Gets parent node for node v.
   * Complexity: O(1).
   */
  parent(t) {
    if (this._isCompound) {
      var e = this._parent[t];
      if (e !== Gt)
        return e;
    }
  }
  /**
   * Gets list of direct children of node v.
   * Complexity: O(1).
   */
  children(t = Gt) {
    if (this._isCompound) {
      var e = this._children[t];
      if (e)
        return Object.keys(e);
    } else {
      if (t === Gt)
        return this.nodes();
      if (this.hasNode(t))
        return [];
    }
  }
  /**
   * Return all nodes that are predecessors of the specified node or undefined if node v is not in
   * the graph. Behavior is undefined for undirected graphs - use neighbors instead.
   * Complexity: O(|V|).
   */
  predecessors(t) {
    var e = this._preds[t];
    if (e)
      return Object.keys(e);
  }
  /**
   * Return all nodes that are successors of the specified node or undefined if node v is not in
   * the graph. Behavior is undefined for undirected graphs - use neighbors instead.
   * Complexity: O(|V|).
   */
  successors(t) {
    var e = this._sucs[t];
    if (e)
      return Object.keys(e);
  }
  /**
   * Return all nodes that are predecessors or successors of the specified node or undefined if
   * node v is not in the graph.
   * Complexity: O(|V|).
   */
  neighbors(t) {
    var e = this.predecessors(t);
    if (e) {
      const s = new Set(e);
      for (var n of this.successors(t))
        s.add(n);
      return Array.from(s.values());
    }
  }
  isLeaf(t) {
    var e;
    return this.isDirected() ? e = this.successors(t) : e = this.neighbors(t), e.length === 0;
  }
  /**
   * Creates new graph with nodes filtered via filter. Edges incident to rejected node
   * are also removed. In case of compound graph, if parent is rejected by filter,
   * than all its children are rejected too.
   * Average-case complexity: O(|E|+|V|).
   */
  filterNodes(t) {
    var e = new this.constructor({
      directed: this._isDirected,
      multigraph: this._isMultigraph,
      compound: this._isCompound
    });
    e.setGraph(this.graph());
    var n = this;
    Object.entries(this._nodes).forEach(function([h, c]) {
      t(h) && e.setNode(h, c);
    }), Object.values(this._edgeObjs).forEach(function(h) {
      e.hasNode(h.v) && e.hasNode(h.w) && e.setEdge(h, n.edge(h));
    });
    var s = {};
    function a(h) {
      var c = n.parent(h);
      return c === void 0 || e.hasNode(c) ? (s[h] = c, c) : c in s ? s[c] : a(c);
    }
    return this._isCompound && e.nodes().forEach((h) => e.setParent(h, a(h))), e;
  }
  /* === Edge functions ========== */
  /**
   * Sets the default edge label or factory function. This label will be
   * assigned as default label in case if no label was specified while setting
   * an edge or this function will be invoked each time when setting an edge
   * with no label specified and returned value * will be used as a label for edge.
   * Complexity: O(1).
   */
  setDefaultEdgeLabel(t) {
    return this._defaultEdgeLabelFn = t, typeof t != "function" && (this._defaultEdgeLabelFn = () => t), this;
  }
  /**
   * Gets the number of edges in the graph.
   * Complexity: O(1).
   */
  edgeCount() {
    return this._edgeCount;
  }
  /**
   * Gets edges of the graph. In case of compound graph subgraphs are not considered.
   * Complexity: O(|E|).
   */
  edges() {
    return Object.values(this._edgeObjs);
  }
  /**
   * Establish an edges path over the nodes in nodes list. If some edge is already
   * exists, it will update its label, otherwise it will create an edge between pair
   * of nodes with label provided or default label if no label provided.
   * Complexity: O(|nodes|).
   */
  setPath(t, e) {
    var n = this, s = arguments;
    return t.reduce(function(a, h) {
      return s.length > 1 ? n.setEdge(a, h, e) : n.setEdge(a, h), h;
    }), this;
  }
  /**
   * Creates or updates the label for the edge (v, w) with the optionally supplied
   * name. If label is supplied it is set as the value for the edge. If label is not
   * supplied and the edge was created by this call then the default edge label will
   * be assigned. The name parameter is only useful with multigraphs.
   */
  setEdge() {
    var t, e, n, s, a = !1, h = arguments[0];
    typeof h == "object" && h !== null && "v" in h ? (t = h.v, e = h.w, n = h.name, arguments.length === 2 && (s = arguments[1], a = !0)) : (t = h, e = arguments[1], n = arguments[3], arguments.length > 2 && (s = arguments[2], a = !0)), t = "" + t, e = "" + e, n !== void 0 && (n = "" + n);
    var c = Ri(this._isDirected, t, e, n);
    if (Object.hasOwn(this._edgeLabels, c))
      return a && (this._edgeLabels[c] = s), this;
    if (n !== void 0 && !this._isMultigraph)
      throw new Error("Cannot set a named edge when isMultigraph = false");
    this.setNode(t), this.setNode(e), this._edgeLabels[c] = a ? s : this._defaultEdgeLabelFn(t, e, n);
    var u = tp(this._isDirected, t, e, n);
    return t = u.v, e = u.w, Object.freeze(u), this._edgeObjs[c] = u, Io(this._preds[e], t), Io(this._sucs[t], e), this._in[e][c] = u, this._out[t][c] = u, this._edgeCount++, this;
  }
  /**
   * Gets the label for the specified edge.
   * Complexity: O(1).
   */
  edge(t, e, n) {
    var s = arguments.length === 1 ? Xn(this._isDirected, arguments[0]) : Ri(this._isDirected, t, e, n);
    return this._edgeLabels[s];
  }
  /**
   * Gets the label for the specified edge and converts it to an object.
   * Complexity: O(1)
   */
  edgeAsObj() {
    const t = this.edge(...arguments);
    return typeof t != "object" ? { label: t } : t;
  }
  /**
   * Detects whether the graph contains specified edge or not. No subgraphs are considered.
   * Complexity: O(1).
   */
  hasEdge(t, e, n) {
    var s = arguments.length === 1 ? Xn(this._isDirected, arguments[0]) : Ri(this._isDirected, t, e, n);
    return Object.hasOwn(this._edgeLabels, s);
  }
  /**
   * Removes the specified edge from the graph. No subgraphs are considered.
   * Complexity: O(1).
   */
  removeEdge(t, e, n) {
    var s = arguments.length === 1 ? Xn(this._isDirected, arguments[0]) : Ri(this._isDirected, t, e, n), a = this._edgeObjs[s];
    return a && (t = a.v, e = a.w, delete this._edgeLabels[s], delete this._edgeObjs[s], Do(this._preds[e], t), Do(this._sucs[t], e), delete this._in[e][s], delete this._out[t][s], this._edgeCount--), this;
  }
  /**
   * Return all edges that point to the node v. Optionally filters those edges down to just those
   * coming from node u. Behavior is undefined for undirected graphs - use nodeEdges instead.
   * Complexity: O(|E|).
   */
  inEdges(t, e) {
    var n = this._in[t];
    if (n) {
      var s = Object.values(n);
      return e ? s.filter((a) => a.v === e) : s;
    }
  }
  /**
   * Return all edges that are pointed at by node v. Optionally filters those edges down to just
   * those point to w. Behavior is undefined for undirected graphs - use nodeEdges instead.
   * Complexity: O(|E|).
   */
  outEdges(t, e) {
    var n = this._out[t];
    if (n) {
      var s = Object.values(n);
      return e ? s.filter((a) => a.w === e) : s;
    }
  }
  /**
   * Returns all edges to or from node v regardless of direction. Optionally filters those edges
   * down to just those between nodes v and w regardless of direction.
   * Complexity: O(|E|).
   */
  nodeEdges(t, e) {
    var n = this.inEdges(t, e);
    if (n)
      return n.concat(this.outEdges(t, e));
  }
};
function Io(i, t) {
  i[t] ? i[t]++ : i[t] = 1;
}
function Do(i, t) {
  --i[t] || delete i[t];
}
function Ri(i, t, e, n) {
  var s = "" + t, a = "" + e;
  if (!i && s > a) {
    var h = s;
    s = a, a = h;
  }
  return s + Go + a + Go + (n === void 0 ? Z2 : n);
}
function tp(i, t, e, n) {
  var s = "" + t, a = "" + e;
  if (!i && s > a) {
    var h = s;
    s = a, a = h;
  }
  var c = { v: s, w: a };
  return n && (c.name = n), c;
}
function Xn(i, t) {
  return Ri(i, t.v, t.w, t.name);
}
var Ns = ep, ip = "2.2.4", rp = {
  Graph: Ns,
  version: ip
}, np = Ns, sp = {
  write: ap,
  read: hp
};
function ap(i) {
  var t = {
    options: {
      directed: i.isDirected(),
      multigraph: i.isMultigraph(),
      compound: i.isCompound()
    },
    nodes: op(i),
    edges: lp(i)
  };
  return i.graph() !== void 0 && (t.value = structuredClone(i.graph())), t;
}
function op(i) {
  return i.nodes().map(function(t) {
    var e = i.node(t), n = i.parent(t), s = { v: t };
    return e !== void 0 && (s.value = e), n !== void 0 && (s.parent = n), s;
  });
}
function lp(i) {
  return i.edges().map(function(t) {
    var e = i.edge(t), n = { v: t.v, w: t.w };
    return t.name !== void 0 && (n.name = t.name), e !== void 0 && (n.value = e), n;
  });
}
function hp(i) {
  var t = new np(i.options).setGraph(i.value);
  return i.nodes.forEach(function(e) {
    t.setNode(e.v, e.value), e.parent && t.setParent(e.v, e.parent);
  }), i.edges.forEach(function(e) {
    t.setEdge({ v: e.v, w: e.w, name: e.name }, e.value);
  }), t;
}
var cp = up;
function up(i) {
  var t = {}, e = [], n;
  function s(a) {
    Object.hasOwn(t, a) || (t[a] = !0, n.push(a), i.successors(a).forEach(s), i.predecessors(a).forEach(s));
  }
  return i.nodes().forEach(function(a) {
    n = [], s(a), n.length && e.push(n);
  }), e;
}
let fp = class {
  constructor() {
    Le(this, "_arr", []);
    Le(this, "_keyIndices", {});
  }
  /**
   * Returns the number of elements in the queue. Takes `O(1)` time.
   */
  size() {
    return this._arr.length;
  }
  /**
   * Returns the keys that are in the queue. Takes `O(n)` time.
   */
  keys() {
    return this._arr.map(function(t) {
      return t.key;
    });
  }
  /**
   * Returns `true` if **key** is in the queue and `false` if not.
   */
  has(t) {
    return Object.hasOwn(this._keyIndices, t);
  }
  /**
   * Returns the priority for **key**. If **key** is not present in the queue
   * then this function returns `undefined`. Takes `O(1)` time.
   *
   * @param {Object} key
   */
  priority(t) {
    var e = this._keyIndices[t];
    if (e !== void 0)
      return this._arr[e].priority;
  }
  /**
   * Returns the key for the minimum element in this queue. If the queue is
   * empty this function throws an Error. Takes `O(1)` time.
   */
  min() {
    if (this.size() === 0)
      throw new Error("Queue underflow");
    return this._arr[0].key;
  }
  /**
   * Inserts a new key into the priority queue. If the key already exists in
   * the queue this function returns `false`; otherwise it will return `true`.
   * Takes `O(n)` time.
   *
   * @param {Object} key the key to add
   * @param {Number} priority the initial priority for the key
   */
  add(t, e) {
    var n = this._keyIndices;
    if (t = String(t), !Object.hasOwn(n, t)) {
      var s = this._arr, a = s.length;
      return n[t] = a, s.push({ key: t, priority: e }), this._decrease(a), !0;
    }
    return !1;
  }
  /**
   * Removes and returns the smallest key in the queue. Takes `O(log n)` time.
   */
  removeMin() {
    this._swap(0, this._arr.length - 1);
    var t = this._arr.pop();
    return delete this._keyIndices[t.key], this._heapify(0), t.key;
  }
  /**
   * Decreases the priority for **key** to **priority**. If the new priority is
   * greater than the previous priority, this function will throw an Error.
   *
   * @param {Object} key the key for which to raise priority
   * @param {Number} priority the new priority for the key
   */
  decrease(t, e) {
    var n = this._keyIndices[t];
    if (e > this._arr[n].priority)
      throw new Error("New priority is greater than current priority. Key: " + t + " Old: " + this._arr[n].priority + " New: " + e);
    this._arr[n].priority = e, this._decrease(n);
  }
  _heapify(t) {
    var e = this._arr, n = 2 * t, s = n + 1, a = t;
    n < e.length && (a = e[n].priority < e[a].priority ? n : a, s < e.length && (a = e[s].priority < e[a].priority ? s : a), a !== t && (this._swap(t, a), this._heapify(a)));
  }
  _decrease(t) {
    for (var e = this._arr, n = e[t].priority, s; t !== 0 && (s = t >> 1, !(e[s].priority < n)); )
      this._swap(t, s), t = s;
  }
  _swap(t, e) {
    var n = this._arr, s = this._keyIndices, a = n[t], h = n[e];
    n[t] = h, n[e] = a, s[h.key] = t, s[a.key] = e;
  }
};
var Wl = fp, dp = Wl, zl = pp, gp = () => 1;
function pp(i, t, e, n) {
  return mp(
    i,
    String(t),
    e || gp,
    n || function(s) {
      return i.outEdges(s);
    }
  );
}
function mp(i, t, e, n) {
  var s = {}, a = new dp(), h, c, u = function(f) {
    var p = f.v !== h ? f.v : f.w, v = s[p], _ = e(f), m = c.distance + _;
    if (_ < 0)
      throw new Error("dijkstra does not allow negative edge weights. Bad edge: " + f + " Weight: " + _);
    m < v.distance && (v.distance = m, v.predecessor = h, a.decrease(p, m));
  };
  for (i.nodes().forEach(function(f) {
    var p = f === t ? 0 : Number.POSITIVE_INFINITY;
    s[f] = { distance: p }, a.add(f, p);
  }); a.size() > 0 && (h = a.removeMin(), c = s[h], c.distance !== Number.POSITIVE_INFINITY); )
    n(h).forEach(u);
  return s;
}
var _p = zl, vp = bp;
function bp(i, t, e) {
  return i.nodes().reduce(function(n, s) {
    return n[s] = _p(i, s, t, e), n;
  }, {});
}
var Yl = yp;
function yp(i) {
  var t = 0, e = [], n = {}, s = [];
  function a(h) {
    var c = n[h] = {
      onStack: !0,
      lowlink: t,
      index: t++
    };
    if (e.push(h), i.successors(h).forEach(function(p) {
      Object.hasOwn(n, p) ? n[p].onStack && (c.lowlink = Math.min(c.lowlink, n[p].index)) : (a(p), c.lowlink = Math.min(c.lowlink, n[p].lowlink));
    }), c.lowlink === c.index) {
      var u = [], f;
      do
        f = e.pop(), n[f].onStack = !1, u.push(f);
      while (h !== f);
      s.push(u);
    }
  }
  return i.nodes().forEach(function(h) {
    Object.hasOwn(n, h) || a(h);
  }), s;
}
var wp = Yl, Cp = Sp;
function Sp(i) {
  return wp(i).filter(function(t) {
    return t.length > 1 || t.length === 1 && i.hasEdge(t[0], t[0]);
  });
}
var Ep = $p, xp = () => 1;
function $p(i, t, e) {
  return kp(
    i,
    t || xp,
    e || function(n) {
      return i.outEdges(n);
    }
  );
}
function kp(i, t, e) {
  var n = {}, s = i.nodes();
  return s.forEach(function(a) {
    n[a] = {}, n[a][a] = { distance: 0 }, s.forEach(function(h) {
      a !== h && (n[a][h] = { distance: Number.POSITIVE_INFINITY });
    }), e(a).forEach(function(h) {
      var c = h.v === a ? h.w : h.v, u = t(h);
      n[a][c] = { distance: u, predecessor: a };
    });
  }), s.forEach(function(a) {
    var h = n[a];
    s.forEach(function(c) {
      var u = n[c];
      s.forEach(function(f) {
        var p = u[a], v = h[f], _ = u[f], m = p.distance + v.distance;
        m < _.distance && (_.distance = m, _.predecessor = v.predecessor);
      });
    });
  }), n;
}
function Kl(i) {
  var t = {}, e = {}, n = [];
  function s(a) {
    if (Object.hasOwn(e, a))
      throw new fs();
    Object.hasOwn(t, a) || (e[a] = !0, t[a] = !0, i.predecessors(a).forEach(s), delete e[a], n.push(a));
  }
  if (i.sinks().forEach(s), Object.keys(t).length !== i.nodeCount())
    throw new fs();
  return n;
}
class fs extends Error {
  constructor() {
    super(...arguments);
  }
}
var Xl = Kl;
Kl.CycleException = fs;
var Uo = Xl, Pp = Tp;
function Tp(i) {
  try {
    Uo(i);
  } catch (t) {
    if (t instanceof Uo.CycleException)
      return !1;
    throw t;
  }
  return !0;
}
var ql = Ap;
function Ap(i, t, e) {
  Array.isArray(t) || (t = [t]);
  var n = i.isDirected() ? (c) => i.successors(c) : (c) => i.neighbors(c), s = e === "post" ? Op : Np, a = [], h = {};
  return t.forEach((c) => {
    if (!i.hasNode(c))
      throw new Error("Graph does not have node: " + c);
    s(c, n, h, a);
  }), a;
}
function Op(i, t, e, n) {
  for (var s = [[i, !1]]; s.length > 0; ) {
    var a = s.pop();
    a[1] ? n.push(a[0]) : Object.hasOwn(e, a[0]) || (e[a[0]] = !0, s.push([a[0], !0]), Ql(t(a[0]), (h) => s.push([h, !1])));
  }
}
function Np(i, t, e, n) {
  for (var s = [i]; s.length > 0; ) {
    var a = s.pop();
    Object.hasOwn(e, a) || (e[a] = !0, n.push(a), Ql(t(a), (h) => s.push(h)));
  }
}
function Ql(i, t) {
  for (var e = i.length; e--; )
    t(i[e], e, i);
  return i;
}
var Rp = ql, Fp = Lp;
function Lp(i, t) {
  return Rp(i, t, "post");
}
var Mp = ql, Gp = Ip;
function Ip(i, t) {
  return Mp(i, t, "pre");
}
var Dp = Ns, Up = Wl, Bp = jp;
function jp(i, t) {
  var e = new Dp(), n = {}, s = new Up(), a;
  function h(u) {
    var f = u.v === a ? u.w : u.v, p = s.priority(f);
    if (p !== void 0) {
      var v = t(u);
      v < p && (n[f] = a, s.decrease(f, v));
    }
  }
  if (i.nodeCount() === 0)
    return e;
  i.nodes().forEach(function(u) {
    s.add(u, Number.POSITIVE_INFINITY), e.setNode(u);
  }), s.decrease(i.nodes()[0], 0);
  for (var c = !1; s.size() > 0; ) {
    if (a = s.removeMin(), Object.hasOwn(n, a))
      e.setEdge(a, n[a]);
    else {
      if (c)
        throw new Error("Input graph is not connected: " + i);
      c = !0;
    }
    i.nodeEdges(a).forEach(h);
  }
  return e;
}
var Vp = {
  components: cp,
  dijkstra: zl,
  dijkstraAll: vp,
  findCycles: Cp,
  floydWarshall: Ep,
  isAcyclic: Pp,
  postorder: Fp,
  preorder: Gp,
  prim: Bp,
  tarjan: Yl,
  topsort: Xl
}, Bo = rp, at = {
  Graph: Bo.Graph,
  json: sp,
  alg: Vp,
  version: Bo.version
};
let Hp = class {
  constructor() {
    let t = {};
    t._next = t._prev = t, this._sentinel = t;
  }
  dequeue() {
    let t = this._sentinel, e = t._prev;
    if (e !== t)
      return jo(e), e;
  }
  enqueue(t) {
    let e = this._sentinel;
    t._prev && t._next && jo(t), t._next = e._next, e._next._prev = t, e._next = t, t._prev = e;
  }
  toString() {
    let t = [], e = this._sentinel, n = e._prev;
    for (; n !== e; )
      t.push(JSON.stringify(n, Wp)), n = n._prev;
    return "[" + t.join(", ") + "]";
  }
};
function jo(i) {
  i._prev._next = i._next, i._next._prev = i._prev, delete i._next, delete i._prev;
}
function Wp(i, t) {
  if (i !== "_next" && i !== "_prev")
    return t;
}
var zp = Hp;
let Yp = at.Graph, Kp = zp;
var Xp = Qp;
let qp = () => 1;
function Qp(i, t) {
  if (i.nodeCount() <= 1)
    return [];
  let e = Zp(i, t || qp);
  return Jp(e.graph, e.buckets, e.zeroIdx).flatMap((s) => i.outEdges(s.v, s.w));
}
function Jp(i, t, e) {
  let n = [], s = t[t.length - 1], a = t[0], h;
  for (; i.nodeCount(); ) {
    for (; h = a.dequeue(); )
      qn(i, t, e, h);
    for (; h = s.dequeue(); )
      qn(i, t, e, h);
    if (i.nodeCount()) {
      for (let c = t.length - 2; c > 0; --c)
        if (h = t[c].dequeue(), h) {
          n = n.concat(qn(i, t, e, h, !0));
          break;
        }
    }
  }
  return n;
}
function qn(i, t, e, n, s) {
  let a = s ? [] : void 0;
  return i.inEdges(n.v).forEach((h) => {
    let c = i.edge(h), u = i.node(h.v);
    s && a.push({ v: h.v, w: h.w }), u.out -= c, ds(t, e, u);
  }), i.outEdges(n.v).forEach((h) => {
    let c = i.edge(h), u = h.w, f = i.node(u);
    f.in -= c, ds(t, e, f);
  }), i.removeNode(n.v), a;
}
function Zp(i, t) {
  let e = new Yp(), n = 0, s = 0;
  i.nodes().forEach((c) => {
    e.setNode(c, { v: c, in: 0, out: 0 });
  }), i.edges().forEach((c) => {
    let u = e.edge(c.v, c.w) || 0, f = t(c), p = u + f;
    e.setEdge(c.v, c.w, p), s = Math.max(s, e.node(c.v).out += f), n = Math.max(n, e.node(c.w).in += f);
  });
  let a = e5(s + n + 3).map(() => new Kp()), h = n + 1;
  return e.nodes().forEach((c) => {
    ds(a, h, e.node(c));
  }), { graph: e, buckets: a, zeroIdx: h };
}
function ds(i, t, e) {
  e.out ? e.in ? i[e.out - e.in + t].enqueue(e) : i[i.length - 1].enqueue(e) : i[0].enqueue(e);
}
function e5(i) {
  const t = [];
  for (let e = 0; e < i; e++)
    t.push(e);
  return t;
}
let Jl = at.Graph;
var Me = {
  addBorderNode: h5,
  addDummyNode: Zl,
  applyWithChunking: vn,
  asNonCompoundGraph: i5,
  buildLayerMatrix: a5,
  intersectRect: s5,
  mapValues: m5,
  maxRank: th,
  normalizeRanks: o5,
  notime: d5,
  partition: u5,
  pick: p5,
  predecessorWeights: n5,
  range: rh,
  removeEmptyRanks: l5,
  simplify: t5,
  successorWeights: r5,
  time: f5,
  uniqueId: ih,
  zipObject: Rs
};
function Zl(i, t, e, n) {
  let s;
  do
    s = ih(n);
  while (i.hasNode(s));
  return e.dummy = t, i.setNode(s, e), s;
}
function t5(i) {
  let t = new Jl().setGraph(i.graph());
  return i.nodes().forEach((e) => t.setNode(e, i.node(e))), i.edges().forEach((e) => {
    let n = t.edge(e.v, e.w) || { weight: 0, minlen: 1 }, s = i.edge(e);
    t.setEdge(e.v, e.w, {
      weight: n.weight + s.weight,
      minlen: Math.max(n.minlen, s.minlen)
    });
  }), t;
}
function i5(i) {
  let t = new Jl({ multigraph: i.isMultigraph() }).setGraph(i.graph());
  return i.nodes().forEach((e) => {
    i.children(e).length || t.setNode(e, i.node(e));
  }), i.edges().forEach((e) => {
    t.setEdge(e, i.edge(e));
  }), t;
}
function r5(i) {
  let t = i.nodes().map((e) => {
    let n = {};
    return i.outEdges(e).forEach((s) => {
      n[s.w] = (n[s.w] || 0) + i.edge(s).weight;
    }), n;
  });
  return Rs(i.nodes(), t);
}
function n5(i) {
  let t = i.nodes().map((e) => {
    let n = {};
    return i.inEdges(e).forEach((s) => {
      n[s.v] = (n[s.v] || 0) + i.edge(s).weight;
    }), n;
  });
  return Rs(i.nodes(), t);
}
function s5(i, t) {
  let e = i.x, n = i.y, s = t.x - e, a = t.y - n, h = i.width / 2, c = i.height / 2;
  if (!s && !a)
    throw new Error("Not possible to find intersection inside of the rectangle");
  let u, f;
  return Math.abs(a) * h > Math.abs(s) * c ? (a < 0 && (c = -c), u = c * s / a, f = c) : (s < 0 && (h = -h), u = h, f = h * a / s), { x: e + u, y: n + f };
}
function a5(i) {
  let t = rh(th(i) + 1).map(() => []);
  return i.nodes().forEach((e) => {
    let n = i.node(e), s = n.rank;
    s !== void 0 && (t[s][n.order] = e);
  }), t;
}
function o5(i) {
  let t = i.nodes().map((n) => {
    let s = i.node(n).rank;
    return s === void 0 ? Number.MAX_VALUE : s;
  }), e = vn(Math.min, t);
  i.nodes().forEach((n) => {
    let s = i.node(n);
    Object.hasOwn(s, "rank") && (s.rank -= e);
  });
}
function l5(i) {
  let t = i.nodes().map((h) => i.node(h).rank), e = vn(Math.min, t), n = [];
  i.nodes().forEach((h) => {
    let c = i.node(h).rank - e;
    n[c] || (n[c] = []), n[c].push(h);
  });
  let s = 0, a = i.graph().nodeRankFactor;
  Array.from(n).forEach((h, c) => {
    h === void 0 && c % a !== 0 ? --s : h !== void 0 && s && h.forEach((u) => i.node(u).rank += s);
  });
}
function h5(i, t, e, n) {
  let s = {
    width: 0,
    height: 0
  };
  return arguments.length >= 4 && (s.rank = e, s.order = n), Zl(i, "border", s, t);
}
function c5(i, t = eh) {
  const e = [];
  for (let n = 0; n < i.length; n += t) {
    const s = i.slice(n, n + t);
    e.push(s);
  }
  return e;
}
const eh = 65535;
function vn(i, t) {
  if (t.length > eh) {
    const e = c5(t);
    return i.apply(null, e.map((n) => i.apply(null, n)));
  } else
    return i.apply(null, t);
}
function th(i) {
  const e = i.nodes().map((n) => {
    let s = i.node(n).rank;
    return s === void 0 ? Number.MIN_VALUE : s;
  });
  return vn(Math.max, e);
}
function u5(i, t) {
  let e = { lhs: [], rhs: [] };
  return i.forEach((n) => {
    t(n) ? e.lhs.push(n) : e.rhs.push(n);
  }), e;
}
function f5(i, t) {
  let e = Date.now();
  try {
    return t();
  } finally {
    console.log(i + " time: " + (Date.now() - e) + "ms");
  }
}
function d5(i, t) {
  return t();
}
let g5 = 0;
function ih(i) {
  var t = ++g5;
  return toString(i) + t;
}
function rh(i, t, e = 1) {
  t == null && (t = i, i = 0);
  let n = (a) => a < t;
  e < 0 && (n = (a) => t < a);
  const s = [];
  for (let a = i; n(a); a += e)
    s.push(a);
  return s;
}
function p5(i, t) {
  const e = {};
  for (const n of t)
    i[n] !== void 0 && (e[n] = i[n]);
  return e;
}
function m5(i, t) {
  let e = t;
  return typeof t == "string" && (e = (n) => n[t]), Object.entries(i).reduce((n, [s, a]) => (n[s] = e(a, s), n), {});
}
function Rs(i, t) {
  return i.reduce((e, n, s) => (e[n] = t[s], e), {});
}
let _5 = Xp, v5 = Me.uniqueId;
var b5 = {
  run: y5,
  undo: C5
};
function y5(i) {
  (i.graph().acyclicer === "greedy" ? _5(i, e(i)) : w5(i)).forEach((n) => {
    let s = i.edge(n);
    i.removeEdge(n), s.forwardName = n.name, s.reversed = !0, i.setEdge(n.w, n.v, s, v5("rev"));
  });
  function e(n) {
    return (s) => n.edge(s).weight;
  }
}
function w5(i) {
  let t = [], e = {}, n = {};
  function s(a) {
    Object.hasOwn(n, a) || (n[a] = !0, e[a] = !0, i.outEdges(a).forEach((h) => {
      Object.hasOwn(e, h.w) ? t.push(h) : s(h.w);
    }), delete e[a]);
  }
  return i.nodes().forEach(s), t;
}
function C5(i) {
  i.edges().forEach((t) => {
    let e = i.edge(t);
    if (e.reversed) {
      i.removeEdge(t);
      let n = e.forwardName;
      delete e.reversed, delete e.forwardName, i.setEdge(t.w, t.v, e, n);
    }
  });
}
let S5 = Me;
var E5 = {
  run: x5,
  undo: k5
};
function x5(i) {
  i.graph().dummyChains = [], i.edges().forEach((t) => $5(i, t));
}
function $5(i, t) {
  let e = t.v, n = i.node(e).rank, s = t.w, a = i.node(s).rank, h = t.name, c = i.edge(t), u = c.labelRank;
  if (a === n + 1) return;
  i.removeEdge(t);
  let f, p, v;
  for (v = 0, ++n; n < a; ++v, ++n)
    c.points = [], p = {
      width: 0,
      height: 0,
      edgeLabel: c,
      edgeObj: t,
      rank: n
    }, f = S5.addDummyNode(i, "edge", p, "_d"), n === u && (p.width = c.width, p.height = c.height, p.dummy = "edge-label", p.labelpos = c.labelpos), i.setEdge(e, f, { weight: c.weight }, h), v === 0 && i.graph().dummyChains.push(f), e = f;
  i.setEdge(e, s, { weight: c.weight }, h);
}
function k5(i) {
  i.graph().dummyChains.forEach((t) => {
    let e = i.node(t), n = e.edgeLabel, s;
    for (i.setEdge(e.edgeObj, n); e.dummy; )
      s = i.successors(t)[0], i.removeNode(t), n.points.push({ x: e.x, y: e.y }), e.dummy === "edge-label" && (n.x = e.x, n.y = e.y, n.width = e.width, n.height = e.height), t = s, e = i.node(t);
  });
}
const { applyWithChunking: P5 } = Me;
var bn = {
  longestPath: T5,
  slack: A5
};
function T5(i) {
  var t = {};
  function e(n) {
    var s = i.node(n);
    if (Object.hasOwn(t, n))
      return s.rank;
    t[n] = !0;
    let a = i.outEdges(n).map((c) => c == null ? Number.POSITIVE_INFINITY : e(c.w) - i.edge(c).minlen);
    var h = P5(Math.min, a);
    return h === Number.POSITIVE_INFINITY && (h = 0), s.rank = h;
  }
  i.sources().forEach(e);
}
function A5(i, t) {
  return i.node(t.w).rank - i.node(t.v).rank - i.edge(t).minlen;
}
var O5 = at.Graph, Cr = bn.slack, nh = N5;
function N5(i) {
  var t = new O5({ directed: !1 }), e = i.nodes()[0], n = i.nodeCount();
  t.setNode(e, {});
  for (var s, a; R5(t, i) < n; )
    s = F5(t, i), a = t.hasNode(s.v) ? Cr(i, s) : -Cr(i, s), L5(t, i, a);
  return t;
}
function R5(i, t) {
  function e(n) {
    t.nodeEdges(n).forEach((s) => {
      var a = s.v, h = n === a ? s.w : a;
      !i.hasNode(h) && !Cr(t, s) && (i.setNode(h, {}), i.setEdge(n, h, {}), e(h));
    });
  }
  return i.nodes().forEach(e), i.nodeCount();
}
function F5(i, t) {
  return t.edges().reduce((n, s) => {
    let a = Number.POSITIVE_INFINITY;
    return i.hasNode(s.v) !== i.hasNode(s.w) && (a = Cr(t, s)), a < n[0] ? [a, s] : n;
  }, [Number.POSITIVE_INFINITY, null])[1];
}
function L5(i, t, e) {
  i.nodes().forEach((n) => t.node(n).rank += e);
}
var M5 = nh, Vo = bn.slack, G5 = bn.longestPath, I5 = at.alg.preorder, D5 = at.alg.postorder, U5 = Me.simplify, B5 = Kt;
Kt.initLowLimValues = Ls;
Kt.initCutValues = Fs;
Kt.calcCutValue = sh;
Kt.leaveEdge = oh;
Kt.enterEdge = lh;
Kt.exchangeEdges = hh;
function Kt(i) {
  i = U5(i), G5(i);
  var t = M5(i);
  Ls(t), Fs(t, i);
  for (var e, n; e = oh(t); )
    n = lh(t, i, e), hh(t, i, e, n);
}
function Fs(i, t) {
  var e = D5(i, i.nodes());
  e = e.slice(0, e.length - 1), e.forEach((n) => j5(i, t, n));
}
function j5(i, t, e) {
  var n = i.node(e), s = n.parent;
  i.edge(e, s).cutvalue = sh(i, t, e);
}
function sh(i, t, e) {
  var n = i.node(e), s = n.parent, a = !0, h = t.edge(e, s), c = 0;
  return h || (a = !1, h = t.edge(s, e)), c = h.weight, t.nodeEdges(e).forEach((u) => {
    var f = u.v === e, p = f ? u.w : u.v;
    if (p !== s) {
      var v = f === a, _ = t.edge(u).weight;
      if (c += v ? _ : -_, H5(i, e, p)) {
        var m = i.edge(e, p).cutvalue;
        c += v ? -m : m;
      }
    }
  }), c;
}
function Ls(i, t) {
  arguments.length < 2 && (t = i.nodes()[0]), ah(i, {}, 1, t);
}
function ah(i, t, e, n, s) {
  var a = e, h = i.node(n);
  return t[n] = !0, i.neighbors(n).forEach((c) => {
    Object.hasOwn(t, c) || (e = ah(i, t, e, c, n));
  }), h.low = a, h.lim = e++, s ? h.parent = s : delete h.parent, e;
}
function oh(i) {
  return i.edges().find((t) => i.edge(t).cutvalue < 0);
}
function lh(i, t, e) {
  var n = e.v, s = e.w;
  t.hasEdge(n, s) || (n = e.w, s = e.v);
  var a = i.node(n), h = i.node(s), c = a, u = !1;
  a.lim > h.lim && (c = h, u = !0);
  var f = t.edges().filter((p) => u === Ho(i, i.node(p.v), c) && u !== Ho(i, i.node(p.w), c));
  return f.reduce((p, v) => Vo(t, v) < Vo(t, p) ? v : p);
}
function hh(i, t, e, n) {
  var s = e.v, a = e.w;
  i.removeEdge(s, a), i.setEdge(n.v, n.w, {}), Ls(i), Fs(i, t), V5(i, t);
}
function V5(i, t) {
  var e = i.nodes().find((s) => !t.node(s).parent), n = I5(i, e);
  n = n.slice(1), n.forEach((s) => {
    var a = i.node(s).parent, h = t.edge(s, a), c = !1;
    h || (h = t.edge(a, s), c = !0), t.node(s).rank = t.node(a).rank + (c ? h.minlen : -h.minlen);
  });
}
function H5(i, t, e) {
  return i.hasEdge(t, e);
}
function Ho(i, t, e) {
  return e.low <= t.lim && t.lim <= e.lim;
}
var W5 = bn, ch = W5.longestPath, z5 = nh, Y5 = B5, K5 = X5;
function X5(i) {
  switch (i.graph().ranker) {
    case "network-simplex":
      Wo(i);
      break;
    case "tight-tree":
      Q5(i);
      break;
    case "longest-path":
      q5(i);
      break;
    default:
      Wo(i);
  }
}
var q5 = ch;
function Q5(i) {
  ch(i), z5(i);
}
function Wo(i) {
  Y5(i);
}
var J5 = Z5;
function Z5(i) {
  let t = t3(i);
  i.graph().dummyChains.forEach((e) => {
    let n = i.node(e), s = n.edgeObj, a = e3(i, t, s.v, s.w), h = a.path, c = a.lca, u = 0, f = h[u], p = !0;
    for (; e !== s.w; ) {
      if (n = i.node(e), p) {
        for (; (f = h[u]) !== c && i.node(f).maxRank < n.rank; )
          u++;
        f === c && (p = !1);
      }
      if (!p) {
        for (; u < h.length - 1 && i.node(f = h[u + 1]).minRank <= n.rank; )
          u++;
        f = h[u];
      }
      i.setParent(e, f), e = i.successors(e)[0];
    }
  });
}
function e3(i, t, e, n) {
  let s = [], a = [], h = Math.min(t[e].low, t[n].low), c = Math.max(t[e].lim, t[n].lim), u, f;
  u = e;
  do
    u = i.parent(u), s.push(u);
  while (u && (t[u].low > h || c > t[u].lim));
  for (f = u, u = n; (u = i.parent(u)) !== f; )
    a.push(u);
  return { path: s.concat(a.reverse()), lca: f };
}
function t3(i) {
  let t = {}, e = 0;
  function n(s) {
    let a = e;
    i.children(s).forEach(n), t[s] = { low: a, lim: e++ };
  }
  return i.children().forEach(n), t;
}
let Sr = Me;
var i3 = {
  run: r3,
  cleanup: a3
};
function r3(i) {
  let t = Sr.addDummyNode(i, "root", {}, "_root"), e = n3(i), n = Object.values(e), s = Sr.applyWithChunking(Math.max, n) - 1, a = 2 * s + 1;
  i.graph().nestingRoot = t, i.edges().forEach((c) => i.edge(c).minlen *= a);
  let h = s3(i) + 1;
  i.children().forEach((c) => uh(i, t, a, h, s, e, c)), i.graph().nodeRankFactor = a;
}
function uh(i, t, e, n, s, a, h) {
  let c = i.children(h);
  if (!c.length) {
    h !== t && i.setEdge(t, h, { weight: 0, minlen: e });
    return;
  }
  let u = Sr.addBorderNode(i, "_bt"), f = Sr.addBorderNode(i, "_bb"), p = i.node(h);
  i.setParent(u, h), p.borderTop = u, i.setParent(f, h), p.borderBottom = f, c.forEach((v) => {
    uh(i, t, e, n, s, a, v);
    let _ = i.node(v), m = _.borderTop ? _.borderTop : v, y = _.borderBottom ? _.borderBottom : v, C = _.borderTop ? n : 2 * n, S = m !== y ? 1 : s - a[h] + 1;
    i.setEdge(u, m, {
      weight: C,
      minlen: S,
      nestingEdge: !0
    }), i.setEdge(y, f, {
      weight: C,
      minlen: S,
      nestingEdge: !0
    });
  }), i.parent(h) || i.setEdge(t, u, { weight: 0, minlen: s + a[h] });
}
function n3(i) {
  var t = {};
  function e(n, s) {
    var a = i.children(n);
    a && a.length && a.forEach((h) => e(h, s + 1)), t[n] = s;
  }
  return i.children().forEach((n) => e(n, 1)), t;
}
function s3(i) {
  return i.edges().reduce((t, e) => t + i.edge(e).weight, 0);
}
function a3(i) {
  var t = i.graph();
  i.removeNode(t.nestingRoot), delete t.nestingRoot, i.edges().forEach((e) => {
    var n = i.edge(e);
    n.nestingEdge && i.removeEdge(e);
  });
}
let o3 = Me;
var l3 = h3;
function h3(i) {
  function t(e) {
    let n = i.children(e), s = i.node(e);
    if (n.length && n.forEach(t), Object.hasOwn(s, "minRank")) {
      s.borderLeft = [], s.borderRight = [];
      for (let a = s.minRank, h = s.maxRank + 1; a < h; ++a)
        zo(i, "borderLeft", "_bl", e, s, a), zo(i, "borderRight", "_br", e, s, a);
    }
  }
  i.children().forEach(t);
}
function zo(i, t, e, n, s, a) {
  let h = { width: 0, height: 0, rank: a, borderType: t }, c = s[t][a - 1], u = o3.addDummyNode(i, "border", h, e);
  s[t][a] = u, i.setParent(u, n), c && i.setEdge(c, u, { weight: 1 });
}
var c3 = {
  adjust: u3,
  undo: f3
};
function u3(i) {
  let t = i.graph().rankdir.toLowerCase();
  (t === "lr" || t === "rl") && fh(i);
}
function f3(i) {
  let t = i.graph().rankdir.toLowerCase();
  (t === "bt" || t === "rl") && d3(i), (t === "lr" || t === "rl") && (g3(i), fh(i));
}
function fh(i) {
  i.nodes().forEach((t) => Yo(i.node(t))), i.edges().forEach((t) => Yo(i.edge(t)));
}
function Yo(i) {
  let t = i.width;
  i.width = i.height, i.height = t;
}
function d3(i) {
  i.nodes().forEach((t) => Qn(i.node(t))), i.edges().forEach((t) => {
    let e = i.edge(t);
    e.points.forEach(Qn), Object.hasOwn(e, "y") && Qn(e);
  });
}
function Qn(i) {
  i.y = -i.y;
}
function g3(i) {
  i.nodes().forEach((t) => Jn(i.node(t))), i.edges().forEach((t) => {
    let e = i.edge(t);
    e.points.forEach(Jn), Object.hasOwn(e, "x") && Jn(e);
  });
}
function Jn(i) {
  let t = i.x;
  i.x = i.y, i.y = t;
}
let Ko = Me;
var p3 = m3;
function m3(i) {
  let t = {}, e = i.nodes().filter((u) => !i.children(u).length), n = e.map((u) => i.node(u).rank), s = Ko.applyWithChunking(Math.max, n), a = Ko.range(s + 1).map(() => []);
  function h(u) {
    if (t[u]) return;
    t[u] = !0;
    let f = i.node(u);
    a[f.rank].push(u), i.successors(u).forEach(h);
  }
  return e.sort((u, f) => i.node(u).rank - i.node(f).rank).forEach(h), a;
}
let _3 = Me.zipObject;
var v3 = b3;
function b3(i, t) {
  let e = 0;
  for (let n = 1; n < t.length; ++n)
    e += y3(i, t[n - 1], t[n]);
  return e;
}
function y3(i, t, e) {
  let n = _3(e, e.map((f, p) => p)), s = t.flatMap((f) => i.outEdges(f).map((p) => ({ pos: n[p.w], weight: i.edge(p).weight })).sort((p, v) => p.pos - v.pos)), a = 1;
  for (; a < e.length; ) a <<= 1;
  let h = 2 * a - 1;
  a -= 1;
  let c = new Array(h).fill(0), u = 0;
  return s.forEach((f) => {
    let p = f.pos + a;
    c[p] += f.weight;
    let v = 0;
    for (; p > 0; )
      p % 2 && (v += c[p + 1]), p = p - 1 >> 1, c[p] += f.weight;
    u += f.weight * v;
  }), u;
}
var w3 = C3;
function C3(i, t = []) {
  return t.map((e) => {
    let n = i.inEdges(e);
    if (n.length) {
      let s = n.reduce((a, h) => {
        let c = i.edge(h), u = i.node(h.v);
        return {
          sum: a.sum + c.weight * u.order,
          weight: a.weight + c.weight
        };
      }, { sum: 0, weight: 0 });
      return {
        v: e,
        barycenter: s.sum / s.weight,
        weight: s.weight
      };
    } else
      return { v: e };
  });
}
let S3 = Me;
var E3 = x3;
function x3(i, t) {
  let e = {};
  i.forEach((s, a) => {
    let h = e[s.v] = {
      indegree: 0,
      in: [],
      out: [],
      vs: [s.v],
      i: a
    };
    s.barycenter !== void 0 && (h.barycenter = s.barycenter, h.weight = s.weight);
  }), t.edges().forEach((s) => {
    let a = e[s.v], h = e[s.w];
    a !== void 0 && h !== void 0 && (h.indegree++, a.out.push(e[s.w]));
  });
  let n = Object.values(e).filter((s) => !s.indegree);
  return $3(n);
}
function $3(i) {
  let t = [];
  function e(s) {
    return (a) => {
      a.merged || (a.barycenter === void 0 || s.barycenter === void 0 || a.barycenter >= s.barycenter) && k3(s, a);
    };
  }
  function n(s) {
    return (a) => {
      a.in.push(s), --a.indegree === 0 && i.push(a);
    };
  }
  for (; i.length; ) {
    let s = i.pop();
    t.push(s), s.in.reverse().forEach(e(s)), s.out.forEach(n(s));
  }
  return t.filter((s) => !s.merged).map((s) => S3.pick(s, ["vs", "i", "barycenter", "weight"]));
}
function k3(i, t) {
  let e = 0, n = 0;
  i.weight && (e += i.barycenter * i.weight, n += i.weight), t.weight && (e += t.barycenter * t.weight, n += t.weight), i.vs = t.vs.concat(i.vs), i.barycenter = e / n, i.weight = n, i.i = Math.min(t.i, i.i), t.merged = !0;
}
let P3 = Me;
var T3 = A3;
function A3(i, t) {
  let e = P3.partition(i, (p) => Object.hasOwn(p, "barycenter")), n = e.lhs, s = e.rhs.sort((p, v) => v.i - p.i), a = [], h = 0, c = 0, u = 0;
  n.sort(O3(!!t)), u = Xo(a, s, u), n.forEach((p) => {
    u += p.vs.length, a.push(p.vs), h += p.barycenter * p.weight, c += p.weight, u = Xo(a, s, u);
  });
  let f = { vs: a.flat(!0) };
  return c && (f.barycenter = h / c, f.weight = c), f;
}
function Xo(i, t, e) {
  let n;
  for (; t.length && (n = t[t.length - 1]).i <= e; )
    t.pop(), i.push(n.vs), e++;
  return e;
}
function O3(i) {
  return (t, e) => t.barycenter < e.barycenter ? -1 : t.barycenter > e.barycenter ? 1 : i ? e.i - t.i : t.i - e.i;
}
let N3 = w3, R3 = E3, F3 = T3;
var L3 = dh;
function dh(i, t, e, n) {
  let s = i.children(t), a = i.node(t), h = a ? a.borderLeft : void 0, c = a ? a.borderRight : void 0, u = {};
  h && (s = s.filter((_) => _ !== h && _ !== c));
  let f = N3(i, s);
  f.forEach((_) => {
    if (i.children(_.v).length) {
      let m = dh(i, _.v, e, n);
      u[_.v] = m, Object.hasOwn(m, "barycenter") && G3(_, m);
    }
  });
  let p = R3(f, e);
  M3(p, u);
  let v = F3(p, n);
  if (h && (v.vs = [h, v.vs, c].flat(!0), i.predecessors(h).length)) {
    let _ = i.node(i.predecessors(h)[0]), m = i.node(i.predecessors(c)[0]);
    Object.hasOwn(v, "barycenter") || (v.barycenter = 0, v.weight = 0), v.barycenter = (v.barycenter * v.weight + _.order + m.order) / (v.weight + 2), v.weight += 2;
  }
  return v;
}
function M3(i, t) {
  i.forEach((e) => {
    e.vs = e.vs.flatMap((n) => t[n] ? t[n].vs : n);
  });
}
function G3(i, t) {
  i.barycenter !== void 0 ? (i.barycenter = (i.barycenter * i.weight + t.barycenter * t.weight) / (i.weight + t.weight), i.weight += t.weight) : (i.barycenter = t.barycenter, i.weight = t.weight);
}
let I3 = at.Graph, D3 = Me;
var U3 = B3;
function B3(i, t, e) {
  let n = j3(i), s = new I3({ compound: !0 }).setGraph({ root: n }).setDefaultNodeLabel((a) => i.node(a));
  return i.nodes().forEach((a) => {
    let h = i.node(a), c = i.parent(a);
    (h.rank === t || h.minRank <= t && t <= h.maxRank) && (s.setNode(a), s.setParent(a, c || n), i[e](a).forEach((u) => {
      let f = u.v === a ? u.w : u.v, p = s.edge(f, a), v = p !== void 0 ? p.weight : 0;
      s.setEdge(f, a, { weight: i.edge(u).weight + v });
    }), Object.hasOwn(h, "minRank") && s.setNode(a, {
      borderLeft: h.borderLeft[t],
      borderRight: h.borderRight[t]
    }));
  }), s;
}
function j3(i) {
  for (var t; i.hasNode(t = D3.uniqueId("_root")); ) ;
  return t;
}
var V3 = H3;
function H3(i, t, e) {
  let n = {}, s;
  e.forEach((a) => {
    let h = i.parent(a), c, u;
    for (; h; ) {
      if (c = i.parent(h), c ? (u = n[c], n[c] = h) : (u = s, s = h), u && u !== h) {
        t.setEdge(u, h);
        return;
      }
      h = c;
    }
  });
}
let W3 = p3, z3 = v3, Y3 = L3, K3 = U3, X3 = V3, q3 = at.Graph, dr = Me;
var Q3 = gh;
function gh(i, t) {
  if (t && typeof t.customOrder == "function") {
    t.customOrder(i, gh);
    return;
  }
  let e = dr.maxRank(i), n = qo(i, dr.range(1, e + 1), "inEdges"), s = qo(i, dr.range(e - 1, -1, -1), "outEdges"), a = W3(i);
  if (Qo(i, a), t && t.disableOptimalOrderHeuristic)
    return;
  let h = Number.POSITIVE_INFINITY, c;
  for (let u = 0, f = 0; f < 4; ++u, ++f) {
    J3(u % 2 ? n : s, u % 4 >= 2), a = dr.buildLayerMatrix(i);
    let p = z3(i, a);
    p < h && (f = 0, c = Object.assign({}, a), h = p);
  }
  Qo(i, c);
}
function qo(i, t, e) {
  return t.map(function(n) {
    return K3(i, n, e);
  });
}
function J3(i, t) {
  let e = new q3();
  i.forEach(function(n) {
    let s = n.graph().root, a = Y3(n, s, e, t);
    a.vs.forEach((h, c) => n.node(h).order = c), X3(n, e, a.vs);
  });
}
function Qo(i, t) {
  Object.values(t).forEach((e) => e.forEach((n, s) => i.node(n).order = s));
}
let Z3 = at.Graph, mt = Me;
var e4 = {
  positionX: u4
};
function t4(i, t) {
  let e = {};
  function n(s, a) {
    let h = 0, c = 0, u = s.length, f = a[a.length - 1];
    return a.forEach((p, v) => {
      let _ = r4(i, p), m = _ ? i.node(_).order : u;
      (_ || p === f) && (a.slice(c, v + 1).forEach((y) => {
        i.predecessors(y).forEach((C) => {
          let S = i.node(C), P = S.order;
          (P < h || m < P) && !(S.dummy && i.node(y).dummy) && ph(e, C, y);
        });
      }), c = v + 1, h = m);
    }), a;
  }
  return t.length && t.reduce(n), e;
}
function i4(i, t) {
  let e = {};
  function n(a, h, c, u, f) {
    let p;
    mt.range(h, c).forEach((v) => {
      p = a[v], i.node(p).dummy && i.predecessors(p).forEach((_) => {
        let m = i.node(_);
        m.dummy && (m.order < u || m.order > f) && ph(e, _, p);
      });
    });
  }
  function s(a, h) {
    let c = -1, u, f = 0;
    return h.forEach((p, v) => {
      if (i.node(p).dummy === "border") {
        let _ = i.predecessors(p);
        _.length && (u = i.node(_[0]).order, n(h, f, v, c, u), f = v, c = u);
      }
      n(h, f, h.length, u, a.length);
    }), h;
  }
  return t.length && t.reduce(s), e;
}
function r4(i, t) {
  if (i.node(t).dummy)
    return i.predecessors(t).find((e) => i.node(e).dummy);
}
function ph(i, t, e) {
  if (t > e) {
    let s = t;
    t = e, e = s;
  }
  let n = i[t];
  n || (i[t] = n = {}), n[e] = !0;
}
function n4(i, t, e) {
  if (t > e) {
    let n = t;
    t = e, e = n;
  }
  return !!i[t] && Object.hasOwn(i[t], e);
}
function s4(i, t, e, n) {
  let s = {}, a = {}, h = {};
  return t.forEach((c) => {
    c.forEach((u, f) => {
      s[u] = u, a[u] = u, h[u] = f;
    });
  }), t.forEach((c) => {
    let u = -1;
    c.forEach((f) => {
      let p = n(f);
      if (p.length) {
        p = p.sort((_, m) => h[_] - h[m]);
        let v = (p.length - 1) / 2;
        for (let _ = Math.floor(v), m = Math.ceil(v); _ <= m; ++_) {
          let y = p[_];
          a[f] === f && u < h[y] && !n4(e, f, y) && (a[y] = f, a[f] = s[f] = s[y], u = h[y]);
        }
      }
    });
  }), { root: s, align: a };
}
function a4(i, t, e, n, s) {
  let a = {}, h = o4(i, t, e, s), c = s ? "borderLeft" : "borderRight";
  function u(v, _) {
    let m = h.nodes(), y = m.pop(), C = {};
    for (; y; )
      C[y] ? v(y) : (C[y] = !0, m.push(y), m = m.concat(_(y))), y = m.pop();
  }
  function f(v) {
    a[v] = h.inEdges(v).reduce((_, m) => Math.max(_, a[m.v] + h.edge(m)), 0);
  }
  function p(v) {
    let _ = h.outEdges(v).reduce((y, C) => Math.min(y, a[C.w] - h.edge(C)), Number.POSITIVE_INFINITY), m = i.node(v);
    _ !== Number.POSITIVE_INFINITY && m.borderType !== c && (a[v] = Math.max(a[v], _));
  }
  return u(f, h.predecessors.bind(h)), u(p, h.successors.bind(h)), Object.keys(n).forEach((v) => a[v] = a[e[v]]), a;
}
function o4(i, t, e, n) {
  let s = new Z3(), a = i.graph(), h = f4(a.nodesep, a.edgesep, n);
  return t.forEach((c) => {
    let u;
    c.forEach((f) => {
      let p = e[f];
      if (s.setNode(p), u) {
        var v = e[u], _ = s.edge(v, p);
        s.setEdge(v, p, Math.max(h(i, f, u), _ || 0));
      }
      u = f;
    });
  }), s;
}
function l4(i, t) {
  return Object.values(t).reduce((e, n) => {
    let s = Number.NEGATIVE_INFINITY, a = Number.POSITIVE_INFINITY;
    Object.entries(n).forEach(([c, u]) => {
      let f = d4(i, c) / 2;
      s = Math.max(u + f, s), a = Math.min(u - f, a);
    });
    const h = s - a;
    return h < e[0] && (e = [h, n]), e;
  }, [Number.POSITIVE_INFINITY, null])[1];
}
function h4(i, t) {
  let e = Object.values(t), n = mt.applyWithChunking(Math.min, e), s = mt.applyWithChunking(Math.max, e);
  ["u", "d"].forEach((a) => {
    ["l", "r"].forEach((h) => {
      let c = a + h, u = i[c];
      if (u === t) return;
      let f = Object.values(u), p = n - mt.applyWithChunking(Math.min, f);
      h !== "l" && (p = s - mt.applyWithChunking(Math.max, f)), p && (i[c] = mt.mapValues(u, (v) => v + p));
    });
  });
}
function c4(i, t) {
  return mt.mapValues(i.ul, (e, n) => {
    if (t)
      return i[t.toLowerCase()][n];
    {
      let s = Object.values(i).map((a) => a[n]).sort((a, h) => a - h);
      return (s[1] + s[2]) / 2;
    }
  });
}
function u4(i) {
  let t = mt.buildLayerMatrix(i), e = Object.assign(
    t4(i, t),
    i4(i, t)
  ), n = {}, s;
  ["u", "d"].forEach((h) => {
    s = h === "u" ? t : Object.values(t).reverse(), ["l", "r"].forEach((c) => {
      c === "r" && (s = s.map((v) => Object.values(v).reverse()));
      let u = (h === "u" ? i.predecessors : i.successors).bind(i), f = s4(i, s, e, u), p = a4(
        i,
        s,
        f.root,
        f.align,
        c === "r"
      );
      c === "r" && (p = mt.mapValues(p, (v) => -v)), n[h + c] = p;
    });
  });
  let a = l4(i, n);
  return h4(n, a), c4(n, i.graph().align);
}
function f4(i, t, e) {
  return (n, s, a) => {
    let h = n.node(s), c = n.node(a), u = 0, f;
    if (u += h.width / 2, Object.hasOwn(h, "labelpos"))
      switch (h.labelpos.toLowerCase()) {
        case "l":
          f = -h.width / 2;
          break;
        case "r":
          f = h.width / 2;
          break;
      }
    if (f && (u += e ? f : -f), f = 0, u += (h.dummy ? t : i) / 2, u += (c.dummy ? t : i) / 2, u += c.width / 2, Object.hasOwn(c, "labelpos"))
      switch (c.labelpos.toLowerCase()) {
        case "l":
          f = c.width / 2;
          break;
        case "r":
          f = -c.width / 2;
          break;
      }
    return f && (u += e ? f : -f), f = 0, u;
  };
}
function d4(i, t) {
  return i.node(t).width;
}
let mh = Me, g4 = e4.positionX;
var p4 = m4;
function m4(i) {
  i = mh.asNonCompoundGraph(i), _4(i), Object.entries(g4(i)).forEach(([t, e]) => i.node(t).x = e);
}
function _4(i) {
  let t = mh.buildLayerMatrix(i), e = i.graph().ranksep, n = 0;
  t.forEach((s) => {
    const a = s.reduce((h, c) => {
      const u = i.node(c).height;
      return h > u ? h : u;
    }, 0);
    s.forEach((h) => i.node(h).y = n + a / 2), n += a + e;
  });
}
let Jo = b5, Zo = E5, v4 = K5, b4 = Me.normalizeRanks, y4 = J5, w4 = Me.removeEmptyRanks, el = i3, C4 = l3, tl = c3, S4 = Q3, E4 = p4, et = Me, x4 = at.Graph;
var $4 = k4;
function k4(i, t) {
  let e = t && t.debugTiming ? et.time : et.notime;
  e("layout", () => {
    let n = e("  buildLayoutGraph", () => G4(i));
    e("  runLayout", () => P4(n, e, t)), e("  updateInputGraph", () => T4(i, n));
  });
}
function P4(i, t, e) {
  t("    makeSpaceForEdgeLabels", () => I4(i)), t("    removeSelfEdges", () => Y4(i)), t("    acyclic", () => Jo.run(i)), t("    nestingGraph.run", () => el.run(i)), t("    rank", () => v4(et.asNonCompoundGraph(i))), t("    injectEdgeLabelProxies", () => D4(i)), t("    removeEmptyRanks", () => w4(i)), t("    nestingGraph.cleanup", () => el.cleanup(i)), t("    normalizeRanks", () => b4(i)), t("    assignRankMinMax", () => U4(i)), t("    removeEdgeLabelProxies", () => B4(i)), t("    normalize.run", () => Zo.run(i)), t("    parentDummyChains", () => y4(i)), t("    addBorderSegments", () => C4(i)), t("    order", () => S4(i, e)), t("    insertSelfEdges", () => K4(i)), t("    adjustCoordinateSystem", () => tl.adjust(i)), t("    position", () => E4(i)), t("    positionSelfEdges", () => X4(i)), t("    removeBorderNodes", () => z4(i)), t("    normalize.undo", () => Zo.undo(i)), t("    fixupEdgeLabelCoords", () => H4(i)), t("    undoCoordinateSystem", () => tl.undo(i)), t("    translateGraph", () => j4(i)), t("    assignNodeIntersects", () => V4(i)), t("    reversePoints", () => W4(i)), t("    acyclic.undo", () => Jo.undo(i));
}
function T4(i, t) {
  i.nodes().forEach((e) => {
    let n = i.node(e), s = t.node(e);
    n && (n.x = s.x, n.y = s.y, n.rank = s.rank, t.children(e).length && (n.width = s.width, n.height = s.height));
  }), i.edges().forEach((e) => {
    let n = i.edge(e), s = t.edge(e);
    n.points = s.points, Object.hasOwn(s, "x") && (n.x = s.x, n.y = s.y);
  }), i.graph().width = t.graph().width, i.graph().height = t.graph().height;
}
let A4 = ["nodesep", "edgesep", "ranksep", "marginx", "marginy"], O4 = { ranksep: 50, edgesep: 20, nodesep: 50, rankdir: "tb" }, N4 = ["acyclicer", "ranker", "rankdir", "align"], R4 = ["width", "height"], il = { width: 0, height: 0 }, F4 = ["minlen", "weight", "width", "height", "labeloffset"], L4 = {
  minlen: 1,
  weight: 1,
  width: 0,
  height: 0,
  labeloffset: 10,
  labelpos: "r"
}, M4 = ["labelpos"];
function G4(i) {
  let t = new x4({ multigraph: !0, compound: !0 }), e = es(i.graph());
  return t.setGraph(Object.assign(
    {},
    O4,
    Zn(e, A4),
    et.pick(e, N4)
  )), i.nodes().forEach((n) => {
    let s = es(i.node(n));
    const a = Zn(s, R4);
    Object.keys(il).forEach((h) => {
      a[h] === void 0 && (a[h] = il[h]);
    }), t.setNode(n, a), t.setParent(n, i.parent(n));
  }), i.edges().forEach((n) => {
    let s = es(i.edge(n));
    t.setEdge(n, Object.assign(
      {},
      L4,
      Zn(s, F4),
      et.pick(s, M4)
    ));
  }), t;
}
function I4(i) {
  let t = i.graph();
  t.ranksep /= 2, i.edges().forEach((e) => {
    let n = i.edge(e);
    n.minlen *= 2, n.labelpos.toLowerCase() !== "c" && (t.rankdir === "TB" || t.rankdir === "BT" ? n.width += n.labeloffset : n.height += n.labeloffset);
  });
}
function D4(i) {
  i.edges().forEach((t) => {
    let e = i.edge(t);
    if (e.width && e.height) {
      let n = i.node(t.v), a = { rank: (i.node(t.w).rank - n.rank) / 2 + n.rank, e: t };
      et.addDummyNode(i, "edge-proxy", a, "_ep");
    }
  });
}
function U4(i) {
  let t = 0;
  i.nodes().forEach((e) => {
    let n = i.node(e);
    n.borderTop && (n.minRank = i.node(n.borderTop).rank, n.maxRank = i.node(n.borderBottom).rank, t = Math.max(t, n.maxRank));
  }), i.graph().maxRank = t;
}
function B4(i) {
  i.nodes().forEach((t) => {
    let e = i.node(t);
    e.dummy === "edge-proxy" && (i.edge(e.e).labelRank = e.rank, i.removeNode(t));
  });
}
function j4(i) {
  let t = Number.POSITIVE_INFINITY, e = 0, n = Number.POSITIVE_INFINITY, s = 0, a = i.graph(), h = a.marginx || 0, c = a.marginy || 0;
  function u(f) {
    let p = f.x, v = f.y, _ = f.width, m = f.height;
    t = Math.min(t, p - _ / 2), e = Math.max(e, p + _ / 2), n = Math.min(n, v - m / 2), s = Math.max(s, v + m / 2);
  }
  i.nodes().forEach((f) => u(i.node(f))), i.edges().forEach((f) => {
    let p = i.edge(f);
    Object.hasOwn(p, "x") && u(p);
  }), t -= h, n -= c, i.nodes().forEach((f) => {
    let p = i.node(f);
    p.x -= t, p.y -= n;
  }), i.edges().forEach((f) => {
    let p = i.edge(f);
    p.points.forEach((v) => {
      v.x -= t, v.y -= n;
    }), Object.hasOwn(p, "x") && (p.x -= t), Object.hasOwn(p, "y") && (p.y -= n);
  }), a.width = e - t + h, a.height = s - n + c;
}
function V4(i) {
  i.edges().forEach((t) => {
    let e = i.edge(t), n = i.node(t.v), s = i.node(t.w), a, h;
    e.points ? (a = e.points[0], h = e.points[e.points.length - 1]) : (e.points = [], a = s, h = n), e.points.unshift(et.intersectRect(n, a)), e.points.push(et.intersectRect(s, h));
  });
}
function H4(i) {
  i.edges().forEach((t) => {
    let e = i.edge(t);
    if (Object.hasOwn(e, "x"))
      switch ((e.labelpos === "l" || e.labelpos === "r") && (e.width -= e.labeloffset), e.labelpos) {
        case "l":
          e.x -= e.width / 2 + e.labeloffset;
          break;
        case "r":
          e.x += e.width / 2 + e.labeloffset;
          break;
      }
  });
}
function W4(i) {
  i.edges().forEach((t) => {
    let e = i.edge(t);
    e.reversed && e.points.reverse();
  });
}
function z4(i) {
  i.nodes().forEach((t) => {
    if (i.children(t).length) {
      let e = i.node(t), n = i.node(e.borderTop), s = i.node(e.borderBottom), a = i.node(e.borderLeft[e.borderLeft.length - 1]), h = i.node(e.borderRight[e.borderRight.length - 1]);
      e.width = Math.abs(h.x - a.x), e.height = Math.abs(s.y - n.y), e.x = a.x + e.width / 2, e.y = n.y + e.height / 2;
    }
  }), i.nodes().forEach((t) => {
    i.node(t).dummy === "border" && i.removeNode(t);
  });
}
function Y4(i) {
  i.edges().forEach((t) => {
    if (t.v === t.w) {
      var e = i.node(t.v);
      e.selfEdges || (e.selfEdges = []), e.selfEdges.push({ e: t, label: i.edge(t) }), i.removeEdge(t);
    }
  });
}
function K4(i) {
  var t = et.buildLayerMatrix(i);
  t.forEach((e) => {
    var n = 0;
    e.forEach((s, a) => {
      var h = i.node(s);
      h.order = a + n, (h.selfEdges || []).forEach((c) => {
        et.addDummyNode(i, "selfedge", {
          width: c.label.width,
          height: c.label.height,
          rank: h.rank,
          order: a + ++n,
          e: c.e,
          label: c.label
        }, "_se");
      }), delete h.selfEdges;
    });
  });
}
function X4(i) {
  i.nodes().forEach((t) => {
    var e = i.node(t);
    if (e.dummy === "selfedge") {
      var n = i.node(e.e.v), s = n.x + n.width / 2, a = n.y, h = e.x - s, c = n.height / 2;
      i.setEdge(e.e, e.label), i.removeNode(t), e.label.points = [
        { x: s + 2 * h / 3, y: a - c },
        { x: s + 5 * h / 6, y: a - c },
        { x: s + h, y: a },
        { x: s + 5 * h / 6, y: a + c },
        { x: s + 2 * h / 3, y: a + c }
      ], e.label.x = e.x, e.label.y = e.y;
    }
  });
}
function Zn(i, t) {
  return et.mapValues(et.pick(i, t), Number);
}
function es(i) {
  var t = {};
  return i && Object.entries(i).forEach(([e, n]) => {
    typeof e == "string" && (e = e.toLowerCase()), t[e] = n;
  }), t;
}
let q4 = Me, Q4 = at.Graph;
var J4 = {
  debugOrdering: Z4
};
function Z4(i) {
  let t = q4.buildLayerMatrix(i), e = new Q4({ compound: !0, multigraph: !0 }).setGraph({});
  return i.nodes().forEach((n) => {
    e.setNode(n, { label: n }), e.setParent(n, "layer" + i.node(n).rank);
  }), i.edges().forEach((n) => e.setEdge(n.v, n.w, {}, n.name)), t.forEach((n, s) => {
    let a = "layer" + s;
    e.setNode(a, { rank: "same" }), n.reduce((h, c) => (e.setEdge(h, c, { style: "invis" }), c));
  }), e;
}
var e6 = "1.1.4", t6 = {
  graphlib: at,
  layout: $4,
  debug: J4,
  util: {
    time: Me.time,
    notime: Me.notime
  },
  version: e6
};
const L6 = /* @__PURE__ */ ps(t6);
var _h = { exports: {} };
(function(i) {
  var t = Object.prototype.hasOwnProperty, e = "~";
  function n() {
  }
  Object.create && (n.prototype = /* @__PURE__ */ Object.create(null), new n().__proto__ || (e = !1));
  function s(u, f, p) {
    this.fn = u, this.context = f, this.once = p || !1;
  }
  function a(u, f, p, v, _) {
    if (typeof p != "function")
      throw new TypeError("The listener must be a function");
    var m = new s(p, v || u, _), y = e ? e + f : f;
    return u._events[y] ? u._events[y].fn ? u._events[y] = [u._events[y], m] : u._events[y].push(m) : (u._events[y] = m, u._eventsCount++), u;
  }
  function h(u, f) {
    --u._eventsCount === 0 ? u._events = new n() : delete u._events[f];
  }
  function c() {
    this._events = new n(), this._eventsCount = 0;
  }
  c.prototype.eventNames = function() {
    var f = [], p, v;
    if (this._eventsCount === 0) return f;
    for (v in p = this._events)
      t.call(p, v) && f.push(e ? v.slice(1) : v);
    return Object.getOwnPropertySymbols ? f.concat(Object.getOwnPropertySymbols(p)) : f;
  }, c.prototype.listeners = function(f) {
    var p = e ? e + f : f, v = this._events[p];
    if (!v) return [];
    if (v.fn) return [v.fn];
    for (var _ = 0, m = v.length, y = new Array(m); _ < m; _++)
      y[_] = v[_].fn;
    return y;
  }, c.prototype.listenerCount = function(f) {
    var p = e ? e + f : f, v = this._events[p];
    return v ? v.fn ? 1 : v.length : 0;
  }, c.prototype.emit = function(f, p, v, _, m, y) {
    var C = e ? e + f : f;
    if (!this._events[C]) return !1;
    var S = this._events[C], P = arguments.length, F, b;
    if (S.fn) {
      switch (S.once && this.removeListener(f, S.fn, void 0, !0), P) {
        case 1:
          return S.fn.call(S.context), !0;
        case 2:
          return S.fn.call(S.context, p), !0;
        case 3:
          return S.fn.call(S.context, p, v), !0;
        case 4:
          return S.fn.call(S.context, p, v, _), !0;
        case 5:
          return S.fn.call(S.context, p, v, _, m), !0;
        case 6:
          return S.fn.call(S.context, p, v, _, m, y), !0;
      }
      for (b = 1, F = new Array(P - 1); b < P; b++)
        F[b - 1] = arguments[b];
      S.fn.apply(S.context, F);
    } else {
      var E = S.length, T;
      for (b = 0; b < E; b++)
        switch (S[b].once && this.removeListener(f, S[b].fn, void 0, !0), P) {
          case 1:
            S[b].fn.call(S[b].context);
            break;
          case 2:
            S[b].fn.call(S[b].context, p);
            break;
          case 3:
            S[b].fn.call(S[b].context, p, v);
            break;
          case 4:
            S[b].fn.call(S[b].context, p, v, _);
            break;
          default:
            if (!F) for (T = 1, F = new Array(P - 1); T < P; T++)
              F[T - 1] = arguments[T];
            S[b].fn.apply(S[b].context, F);
        }
    }
    return !0;
  }, c.prototype.on = function(f, p, v) {
    return a(this, f, p, v, !1);
  }, c.prototype.once = function(f, p, v) {
    return a(this, f, p, v, !0);
  }, c.prototype.removeListener = function(f, p, v, _) {
    var m = e ? e + f : f;
    if (!this._events[m]) return this;
    if (!p)
      return h(this, m), this;
    var y = this._events[m];
    if (y.fn)
      y.fn === p && (!_ || y.once) && (!v || y.context === v) && h(this, m);
    else {
      for (var C = 0, S = [], P = y.length; C < P; C++)
        (y[C].fn !== p || _ && !y[C].once || v && y[C].context !== v) && S.push(y[C]);
      S.length ? this._events[m] = S.length === 1 ? S[0] : S : h(this, m);
    }
    return this;
  }, c.prototype.removeAllListeners = function(f) {
    var p;
    return f ? (p = e ? e + f : f, this._events[p] && h(this, p)) : (this._events = new n(), this._eventsCount = 0), this;
  }, c.prototype.off = c.prototype.removeListener, c.prototype.addListener = c.prototype.on, c.prefixed = e, c.EventEmitter = c, i.exports = c;
})(_h);
var i6 = _h.exports;
const M6 = /* @__PURE__ */ ps(i6);
/**
 * @license lucide-react v0.365.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var r6 = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.365.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const n6 = (i) => i.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
/**
 * @license lucide-react v0.365.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const yn = (i, t) => {
  const e = Jf(
    ({
      color: n = "currentColor",
      size: s = 24,
      strokeWidth: a = 2,
      absoluteStrokeWidth: h,
      className: c = "",
      children: u,
      ...f
    }, p) => Va(
      "svg",
      {
        ref: p,
        ...r6,
        width: s,
        height: s,
        stroke: n,
        strokeWidth: h ? Number(a) * 24 / Number(s) : a,
        className: ["lucide", `lucide-${n6(i)}`, c].join(" "),
        ...f
      },
      [
        ...t.map(([v, _]) => Va(v, _)),
        ...Array.isArray(u) ? u : [u]
      ]
    )
  );
  return e.displayName = `${i}`, e;
};
/**
 * @license lucide-react v0.365.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const G6 = yn("KeyRound", [
  ["path", { d: "M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z", key: "167ctg" }],
  ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]
]);
/**
 * @license lucide-react v0.365.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const I6 = yn("LayoutPanelLeft", [
  ["rect", { width: "7", height: "18", x: "3", y: "3", rx: "1", key: "2obqm" }],
  ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
  ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }]
]);
/**
 * @license lucide-react v0.365.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const D6 = yn("PanelTop", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M3 9h18", key: "1pudct" }]
]);
/**
 * @license lucide-react v0.365.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const U6 = yn("PanelsTopLeft", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M3 9h18", key: "1pudct" }],
  ["path", { d: "M9 21V9", key: "1oto5p" }]
]);
function s6(i) {
  throw new Error('Could not dynamically require "' + i + '". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.');
}
var a6 = { exports: {} };
(function(i, t) {
  (function(e, n) {
    typeof s6 == "function" ? i.exports = n() : e.pluralize = n();
  })(ts, function() {
    var e = [], n = [], s = {}, a = {}, h = {};
    function c(C) {
      return typeof C == "string" ? new RegExp("^" + C + "$", "i") : C;
    }
    function u(C, S) {
      return C === S ? S : C === C.toLowerCase() ? S.toLowerCase() : C === C.toUpperCase() ? S.toUpperCase() : C[0] === C[0].toUpperCase() ? S.charAt(0).toUpperCase() + S.substr(1).toLowerCase() : S.toLowerCase();
    }
    function f(C, S) {
      return C.replace(/\$(\d{1,2})/g, function(P, F) {
        return S[F] || "";
      });
    }
    function p(C, S) {
      return C.replace(S[0], function(P, F) {
        var b = f(S[1], arguments);
        return u(P === "" ? C[F - 1] : P, b);
      });
    }
    function v(C, S, P) {
      if (!C.length || s.hasOwnProperty(C))
        return S;
      for (var F = P.length; F--; ) {
        var b = P[F];
        if (b[0].test(S)) return p(S, b);
      }
      return S;
    }
    function _(C, S, P) {
      return function(F) {
        var b = F.toLowerCase();
        return S.hasOwnProperty(b) ? u(F, b) : C.hasOwnProperty(b) ? u(F, C[b]) : v(b, F, P);
      };
    }
    function m(C, S, P, F) {
      return function(b) {
        var E = b.toLowerCase();
        return S.hasOwnProperty(E) ? !0 : C.hasOwnProperty(E) ? !1 : v(E, E, P) === E;
      };
    }
    function y(C, S, P) {
      var F = S === 1 ? y.singular(C) : y.plural(C);
      return (P ? S + " " : "") + F;
    }
    return y.plural = _(
      h,
      a,
      e
    ), y.isPlural = m(
      h,
      a,
      e
    ), y.singular = _(
      a,
      h,
      n
    ), y.isSingular = m(
      a,
      h,
      n
    ), y.addPluralRule = function(C, S) {
      e.push([c(C), S]);
    }, y.addSingularRule = function(C, S) {
      n.push([c(C), S]);
    }, y.addUncountableRule = function(C) {
      if (typeof C == "string") {
        s[C.toLowerCase()] = !0;
        return;
      }
      y.addPluralRule(C, "$0"), y.addSingularRule(C, "$0");
    }, y.addIrregularRule = function(C, S) {
      S = S.toLowerCase(), C = C.toLowerCase(), h[C] = S, a[S] = C;
    }, [
      // Pronouns.
      ["I", "we"],
      ["me", "us"],
      ["he", "they"],
      ["she", "they"],
      ["them", "them"],
      ["myself", "ourselves"],
      ["yourself", "yourselves"],
      ["itself", "themselves"],
      ["herself", "themselves"],
      ["himself", "themselves"],
      ["themself", "themselves"],
      ["is", "are"],
      ["was", "were"],
      ["has", "have"],
      ["this", "these"],
      ["that", "those"],
      // Words ending in with a consonant and `o`.
      ["echo", "echoes"],
      ["dingo", "dingoes"],
      ["volcano", "volcanoes"],
      ["tornado", "tornadoes"],
      ["torpedo", "torpedoes"],
      // Ends with `us`.
      ["genus", "genera"],
      ["viscus", "viscera"],
      // Ends with `ma`.
      ["stigma", "stigmata"],
      ["stoma", "stomata"],
      ["dogma", "dogmata"],
      ["lemma", "lemmata"],
      ["schema", "schemata"],
      ["anathema", "anathemata"],
      // Other irregular rules.
      ["ox", "oxen"],
      ["axe", "axes"],
      ["die", "dice"],
      ["yes", "yeses"],
      ["foot", "feet"],
      ["eave", "eaves"],
      ["goose", "geese"],
      ["tooth", "teeth"],
      ["quiz", "quizzes"],
      ["human", "humans"],
      ["proof", "proofs"],
      ["carve", "carves"],
      ["valve", "valves"],
      ["looey", "looies"],
      ["thief", "thieves"],
      ["groove", "grooves"],
      ["pickaxe", "pickaxes"],
      ["passerby", "passersby"]
    ].forEach(function(C) {
      return y.addIrregularRule(C[0], C[1]);
    }), [
      [/s?$/i, "s"],
      [/[^\u0000-\u007F]$/i, "$0"],
      [/([^aeiou]ese)$/i, "$1"],
      [/(ax|test)is$/i, "$1es"],
      [/(alias|[^aou]us|t[lm]as|gas|ris)$/i, "$1es"],
      [/(e[mn]u)s?$/i, "$1s"],
      [/([^l]ias|[aeiou]las|[ejzr]as|[iu]am)$/i, "$1"],
      [/(alumn|syllab|vir|radi|nucle|fung|cact|stimul|termin|bacill|foc|uter|loc|strat)(?:us|i)$/i, "$1i"],
      [/(alumn|alg|vertebr)(?:a|ae)$/i, "$1ae"],
      [/(seraph|cherub)(?:im)?$/i, "$1im"],
      [/(her|at|gr)o$/i, "$1oes"],
      [/(agend|addend|millenni|dat|extrem|bacteri|desiderat|strat|candelabr|errat|ov|symposi|curricul|automat|quor)(?:a|um)$/i, "$1a"],
      [/(apheli|hyperbat|periheli|asyndet|noumen|phenomen|criteri|organ|prolegomen|hedr|automat)(?:a|on)$/i, "$1a"],
      [/sis$/i, "ses"],
      [/(?:(kni|wi|li)fe|(ar|l|ea|eo|oa|hoo)f)$/i, "$1$2ves"],
      [/([^aeiouy]|qu)y$/i, "$1ies"],
      [/([^ch][ieo][ln])ey$/i, "$1ies"],
      [/(x|ch|ss|sh|zz)$/i, "$1es"],
      [/(matr|cod|mur|sil|vert|ind|append)(?:ix|ex)$/i, "$1ices"],
      [/\b((?:tit)?m|l)(?:ice|ouse)$/i, "$1ice"],
      [/(pe)(?:rson|ople)$/i, "$1ople"],
      [/(child)(?:ren)?$/i, "$1ren"],
      [/eaux$/i, "$0"],
      [/m[ae]n$/i, "men"],
      ["thou", "you"]
    ].forEach(function(C) {
      return y.addPluralRule(C[0], C[1]);
    }), [
      [/s$/i, ""],
      [/(ss)$/i, "$1"],
      [/(wi|kni|(?:after|half|high|low|mid|non|night|[^\w]|^)li)ves$/i, "$1fe"],
      [/(ar|(?:wo|[ae])l|[eo][ao])ves$/i, "$1f"],
      [/ies$/i, "y"],
      [/\b([pl]|zomb|(?:neck|cross)?t|coll|faer|food|gen|goon|group|lass|talk|goal|cut)ies$/i, "$1ie"],
      [/\b(mon|smil)ies$/i, "$1ey"],
      [/\b((?:tit)?m|l)ice$/i, "$1ouse"],
      [/(seraph|cherub)im$/i, "$1"],
      [/(x|ch|ss|sh|zz|tto|go|cho|alias|[^aou]us|t[lm]as|gas|(?:her|at|gr)o|[aeiou]ris)(?:es)?$/i, "$1"],
      [/(analy|diagno|parenthe|progno|synop|the|empha|cri|ne)(?:sis|ses)$/i, "$1sis"],
      [/(movie|twelve|abuse|e[mn]u)s$/i, "$1"],
      [/(test)(?:is|es)$/i, "$1is"],
      [/(alumn|syllab|vir|radi|nucle|fung|cact|stimul|termin|bacill|foc|uter|loc|strat)(?:us|i)$/i, "$1us"],
      [/(agend|addend|millenni|dat|extrem|bacteri|desiderat|strat|candelabr|errat|ov|symposi|curricul|quor)a$/i, "$1um"],
      [/(apheli|hyperbat|periheli|asyndet|noumen|phenomen|criteri|organ|prolegomen|hedr|automat)a$/i, "$1on"],
      [/(alumn|alg|vertebr)ae$/i, "$1a"],
      [/(cod|mur|sil|vert|ind)ices$/i, "$1ex"],
      [/(matr|append)ices$/i, "$1ix"],
      [/(pe)(rson|ople)$/i, "$1rson"],
      [/(child)ren$/i, "$1"],
      [/(eau)x?$/i, "$1"],
      [/men$/i, "man"]
    ].forEach(function(C) {
      return y.addSingularRule(C[0], C[1]);
    }), [
      // Singular words with no plurals.
      "adulthood",
      "advice",
      "agenda",
      "aid",
      "aircraft",
      "alcohol",
      "ammo",
      "analytics",
      "anime",
      "athletics",
      "audio",
      "bison",
      "blood",
      "bream",
      "buffalo",
      "butter",
      "carp",
      "cash",
      "chassis",
      "chess",
      "clothing",
      "cod",
      "commerce",
      "cooperation",
      "corps",
      "debris",
      "diabetes",
      "digestion",
      "elk",
      "energy",
      "equipment",
      "excretion",
      "expertise",
      "firmware",
      "flounder",
      "fun",
      "gallows",
      "garbage",
      "graffiti",
      "hardware",
      "headquarters",
      "health",
      "herpes",
      "highjinks",
      "homework",
      "housework",
      "information",
      "jeans",
      "justice",
      "kudos",
      "labour",
      "literature",
      "machinery",
      "mackerel",
      "mail",
      "media",
      "mews",
      "moose",
      "music",
      "mud",
      "manga",
      "news",
      "only",
      "personnel",
      "pike",
      "plankton",
      "pliers",
      "police",
      "pollution",
      "premises",
      "rain",
      "research",
      "rice",
      "salmon",
      "scissors",
      "series",
      "sewage",
      "shambles",
      "shrimp",
      "software",
      "species",
      "staff",
      "swine",
      "tennis",
      "traffic",
      "transportation",
      "trout",
      "tuna",
      "wealth",
      "welfare",
      "whiting",
      "wildebeest",
      "wildlife",
      "you",
      /pok[eé]mon$/i,
      // Regexes.
      /[^aeiou]ese$/i,
      // "chinese", "japanese"
      /deer$/i,
      // "deer", "reindeer"
      /fish$/i,
      // "fish", "blowfish", "angelfish"
      /measles$/i,
      /o[iu]s$/i,
      // "carnivorous"
      /pox$/i,
      // "chickpox", "smallpox"
      /sheep$/i
    ].forEach(y.addUncountableRule), y;
  });
})(a6);
function Gi(i) {
  "@babel/helpers - typeof";
  return Gi = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, Gi(i);
}
function rl(i) {
  return c6(i) || h6(i) || l6(i) || o6();
}
function o6() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function l6(i, t) {
  if (i) {
    if (typeof i == "string") return gs(i, t);
    var e = Object.prototype.toString.call(i).slice(8, -1);
    if (e === "Object" && i.constructor && (e = i.constructor.name), e === "Map" || e === "Set") return Array.from(i);
    if (e === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(e)) return gs(i, t);
  }
}
function h6(i) {
  if (typeof Symbol < "u" && i[Symbol.iterator] != null || i["@@iterator"] != null) return Array.from(i);
}
function c6(i) {
  if (Array.isArray(i)) return gs(i);
}
function gs(i, t) {
  (t == null || t > i.length) && (t = i.length);
  for (var e = 0, n = new Array(t); e < t; e++) n[e] = i[e];
  return n;
}
function nl(i, t) {
  var e = Object.keys(i);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(i);
    t && (n = n.filter(function(s) {
      return Object.getOwnPropertyDescriptor(i, s).enumerable;
    })), e.push.apply(e, n);
  }
  return e;
}
function xt(i) {
  for (var t = 1; t < arguments.length; t++) {
    var e = arguments[t] != null ? arguments[t] : {};
    t % 2 ? nl(Object(e), !0).forEach(function(n) {
      u6(i, n, e[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(i, Object.getOwnPropertyDescriptors(e)) : nl(Object(e)).forEach(function(n) {
      Object.defineProperty(i, n, Object.getOwnPropertyDescriptor(e, n));
    });
  }
  return i;
}
function u6(i, t, e) {
  return t = f6(t), t in i ? Object.defineProperty(i, t, { value: e, enumerable: !0, configurable: !0, writable: !0 }) : i[t] = e, i;
}
function f6(i) {
  var t = d6(i, "string");
  return Gi(t) === "symbol" ? t : String(t);
}
function d6(i, t) {
  if (Gi(i) !== "object" || i === null) return i;
  var e = i[Symbol.toPrimitive];
  if (e !== void 0) {
    var n = e.call(i, t);
    if (Gi(n) !== "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(i);
}
var gr = Qf;
function g6(i, t) {
  function e() {
    this.constructor = i;
  }
  e.prototype = t.prototype, i.prototype = new e();
}
function Dt(i, t, e, n) {
  this.message = i, this.expected = t, this.found = e, this.location = n, this.name = "SyntaxError", typeof Error.captureStackTrace == "function" && Error.captureStackTrace(this, Dt);
}
g6(Dt, Error);
Dt.buildMessage = function(i, t) {
  var e = {
    literal: function(p) {
      return '"' + s(p.text) + '"';
    },
    class: function(p) {
      var v = "", _;
      for (_ = 0; _ < p.parts.length; _++)
        v += p.parts[_] instanceof Array ? a(p.parts[_][0]) + "-" + a(p.parts[_][1]) : a(p.parts[_]);
      return "[" + (p.inverted ? "^" : "") + v + "]";
    },
    any: function(p) {
      return "any character";
    },
    end: function(p) {
      return "end of input";
    },
    other: function(p) {
      return p.description;
    }
  };
  function n(f) {
    return f.charCodeAt(0).toString(16).toUpperCase();
  }
  function s(f) {
    return f.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(p) {
      return "\\x0" + n(p);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(p) {
      return "\\x" + n(p);
    });
  }
  function a(f) {
    return f.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(p) {
      return "\\x0" + n(p);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(p) {
      return "\\x" + n(p);
    });
  }
  function h(f) {
    return e[f.type](f);
  }
  function c(f) {
    var p = new Array(f.length), v, _;
    for (v = 0; v < f.length; v++)
      p[v] = h(f[v]);
    if (p.sort(), p.length > 0) {
      for (v = 1, _ = 1; v < p.length; v++)
        p[v - 1] !== p[v] && (p[_] = p[v], _++);
      p.length = _;
    }
    switch (p.length) {
      case 1:
        return p[0];
      case 2:
        return p[0] + " or " + p[1];
      default:
        return p.slice(0, -1).join(", ") + ", or " + p[p.length - 1];
    }
  }
  function u(f) {
    return f ? '"' + s(f) + '"' : "end of input";
  }
  return "Expected " + c(i) + " but " + u(t) + " found.";
};
function p6(i, t) {
  t = t !== void 0 ? t : {};
  var e = {}, n = {
    rules: la
  }, s = la, a = function() {
    return Be;
  }, h = function(l) {
    Be.tables.push(l);
  }, c = function(l) {
    Be.refs.push(l);
  }, u = function(l) {
    Be.enums.push(l);
  }, f = function(l) {
    Be.tableGroups.push(l);
  }, p = function(l) {
    Ba += 1, Ba > 1 && aa("Project is already defined"), Be.project = l, Be.tables = Be.tables.concat(l.tables), Be.refs = Be.refs.concat(l.refs), Be.enums = Be.enums.concat(l.enums), Be.tableGroups = Be.tableGroups.concat(l.tableGroups);
  }, v = "{", _ = te("{", !1), m = "}", y = te("}", !1), C = function(l, d) {
    return xt({
      name: l ? l[1] : null
    }, d);
  }, S = function(l) {
    var d = [], g = [], w = [], x = [], M = null, D = {};
    return l.forEach(function(j) {
      j.type === "table" ? d.push(j.value) : j.type === "ref" ? g.push(j.value) : j.type === "enum" ? w.push(j.value) : j.type === "table_group" ? x.push(j.value) : j.type === "note" ? M = j.value : D[j.value.name] = j.value.value;
    }), xt({
      tables: d,
      refs: g,
      enums: w,
      tableGroups: x,
      note: M
    }, D);
  }, P = function(l) {
    return {
      type: "note",
      value: l
    };
  }, F = function(l) {
    return {
      type: "table",
      value: l
    };
  }, b = function(l) {
    return {
      type: "ref",
      value: l
    };
  }, E = function(l) {
    return {
      type: "enum",
      value: l
    };
  }, T = function(l) {
    return {
      type: "table_group",
      value: l
    };
  }, O = function(l) {
    return {
      type: "element",
      value: l
    };
  }, B = ":", A = te(":", !1), G = function(l, d) {
    return {
      name: l,
      value: d.value
    };
  }, $ = function(l, d, g) {
    return {
      name: d,
      schemaName: l,
      tables: g,
      token: Qe()
    };
  }, L = function(l) {
    return l.map(function(d) {
      return {
        name: d[1],
        schemaName: d[0]
      };
    });
  }, I = function(l) {
    var d = l.endpoints[0].schemaName;
    return xt(xt({}, l), {}, {
      schemaName: d
    });
  }, Y = function(l, d) {
    var g = {
      name: l ? l[1] : null,
      endpoints: d.endpoints,
      token: Qe()
    };
    return Object.assign(g, d.settings), g;
  }, ee = function(l, d, g, w) {
    var x = ja(d), M = [{
      schemaName: l.schemaName,
      tableName: l.tableName,
      fieldNames: l.fieldNames,
      relation: x[0],
      token: Qe()
    }, {
      schemaName: g.schemaName,
      tableName: g.tableName,
      fieldNames: g.fieldNames,
      relation: x[1],
      token: Qe()
    }];
    return {
      endpoints: M,
      settings: w
    };
  }, K = function(l) {
    return typeof l == "string" && (l = [l]), l;
  }, re = function(l) {
    return l;
  }, le = "(", V = te("(", !1), Q = ")", z = te(")", !1), se = function(l, d) {
    var g = [l].concat(d.map(function(w) {
      return w[3];
    }));
    return g;
  }, q = "[", ne = te("[", !1), he = "]", ke = te("]", !1), Se = function(l, d) {
    var g = [l].concat(d.map(function(x) {
      return x[1];
    })), w = {};
    return g.forEach(function(x) {
      x.type === "update" && (w.onUpdate = x.value), x.type === "delete" && (w.onDelete = x.value);
    }), w;
  }, N = function(l) {
    return {
      type: "update",
      value: l
    };
  }, H = function(l) {
    return {
      type: "delete",
      value: l
    };
  }, ie = "update:", be = te("update:", !0), me = function(l) {
    return l;
  }, $e = "delete:", Ge = te("delete:", !0), He = function(l, d, g, w, x) {
    var M = x.fields || [], D = x.indexes || [];
    M.forEach(function(Z) {
      (Z.inline_refs || []).forEach(function(ye) {
        var ii = ja(ye.relation), Yf = [{
          schemaName: ye.schemaName,
          tableName: ye.tableName,
          fieldNames: ye.fieldNames,
          relation: ii[1],
          token: ye.token
        }, {
          schemaName: l,
          tableName: d,
          fieldNames: [Z.name],
          relation: ii[0],
          token: ye.token
        }], Kf = {
          schemaName: l,
          name: null,
          // no name
          endpoints: Yf,
          token: ye.token
        };
        Be.refs.push(Kf);
      });
    }), g && (Be.aliases.find(function(Z) {
      return Z.name === g;
    }) && aa('Alias "'.concat(g, '" is already defined')), Be.aliases.push({
      name: g,
      kind: "table",
      value: {
        tableName: d,
        schemaName: l
      }
    }));
    var j = xt({
      name: d,
      schemaName: l,
      alias: g,
      fields: M,
      token: Qe(),
      indexes: D
    }, w);
    return x.note && (j = xt(xt({}, j), {}, {
      note: x.note
    })), j;
  }, _e = function(l, d) {
    var g = gr.flatMap(d.filter(function(D) {
      return D.type === "indexes";
    }), function(D) {
      return D.value;
    }), w = d.slice().reverse().find(function(D) {
      return D.type === "note";
    }), x = [];
    if (l.forEach(function(D) {
      D.pk && x.push(D);
    }), x.length > 1) {
      var M = x.map(function(D) {
        return {
          value: D.name,
          type: "column"
        };
      });
      x.forEach(function(D) {
        return delete D.pk;
      }), g.push({
        columns: M,
        token: gr.head(x).token,
        pk: !0
      });
    }
    return {
      fields: l,
      indexes: g,
      note: w ? w.value : null
    };
  }, qe = function(l) {
    return {
      type: "indexes",
      value: l
    };
  }, Ye = function(l, d, g, w, x) {
    var M = {
      name: l,
      type: xt({
        schemaName: d
      }, g),
      token: Qe(),
      inline_refs: []
    };
    return Object.assign.apply(Object, [M].concat(rl(w.map(function(D) {
      return D[1];
    })))), x && Object.assign(M, x[1]), M;
  }, it = function(l, d, g) {
    return {
      name: d,
      schemaName: l,
      token: Qe(),
      values: g.enum_values
    };
  }, wn = function(l) {
    return {
      enum_values: l
    };
  }, Cn = function(l, d) {
    var g = {
      name: l,
      token: Qe()
    };
    return Object.assign(g, d), g;
  }, mi = function(l) {
    return {
      note: l
    };
  }, Lt = function(l, d) {
    var g = [l].concat(d.map(function(x) {
      return x[1];
    })), w = {
      inline_refs: []
    };
    return g.forEach(function(x) {
      typeof x == "string" ? (x.toLowerCase() == "not null" && (w.not_null = !0), x.toLowerCase() == "null" && (w.not_null = !1), (x.toLowerCase() == "primary key" || x.toLowerCase() == "pk") && (w.pk = !0), x.toLowerCase() == "unique" && (w.unique = !0), x.toLowerCase() == "increment" && (w.increment = !0)) : (x.type === "note" && (w.note = x.value), x.type === "ref_inline" && w.inline_refs.push(x.value), x.type === "default" && (w.dbdefault = x.value));
    }), w;
  }, Hi = function(l, d) {
    var g = [l].concat(rl(d.map(function(x) {
      return x[1];
    }))), w = {};
    return g.forEach(function(x) {
      typeof x == "string" ? x.startsWith("#") && (w.headerColor = x.toUpperCase()) : x.type === "note" && (w.note = x.value);
    }), w;
  }, _i = function(l) {
    return {
      type: "note",
      value: l
    };
  }, vi = function(l) {
    return l;
  }, bi = "not null", Wi = te("not null", !0), ut = function(l) {
    return l;
  }, zi = "null", J = te("null", !0), ae = "primary key", de = te("primary key", !0), Ee = "pk", Re = te("pk", !0), We = "unique", Ue = te("unique", !0), ft = "increment", je = te("increment", !1), Xt = function(l) {
    return {
      type: "ref_inline",
      value: l
    };
  }, vh = function(l) {
    return {
      type: "default",
      value: l
    };
  }, bh = function(l) {
    return l;
  }, yh = function(l) {
    return l;
  }, wh = function(l) {
    return l;
  }, Ch = function(l, d) {
    var g = {
      columns: [l],
      token: Qe()
    };
    return Object.assign(g, d), g;
  }, Sh = function(l, d) {
    var g = {
      columns: l,
      token: Qe()
    };
    return Object.assign(g, d), g;
  }, Eh = function(l) {
    var d = {
      value: l,
      type: "column"
    };
    return d;
  }, Ms = "`", Gs = te("`", !1), Is = /^[^`]/, Ds = lt(["`"], !0, !1), xh = function(l) {
    return {
      value: l.join(""),
      type: "expression"
    };
  }, $h = function(l, d) {
    var g = [l].concat(d.map(function(w) {
      return w[2];
    }));
    return g;
  }, kh = function(l, d) {
    var g = [l].concat(d.map(function(x) {
      return x[1];
    })), w = {};
    return g.forEach(function(x) {
      typeof x == "string" ? w[x.toLowerCase()] = !0 : w[x.type] = x.value;
    }), w;
  }, Ph = function(l) {
    return {
      type: "name",
      value: l
    };
  }, Th = function(l) {
    return {
      type: "type",
      value: l
    };
  }, Ah = function() {
    return {
      type: "pk",
      value: !0
    };
  }, Oh = "name:", Nh = te("name:", !0), Rh = function(l) {
    return l.value;
  }, Fh = function(l) {
    return l;
  }, Lh = "note", Mh = te("note", !0), Us = function(l) {
    return {
      value: l.value,
      token: Qe()
    };
  }, Gh = "note:", Ih = te("note:", !0), Dh = "type:", Uh = te("type:", !0), Bs = "ref:", Bh = te("ref:", !1), jh = function(l, d) {
    return {
      schemaName: d.schemaName,
      tableName: d.tableName,
      fieldNames: [d.fieldName],
      relation: l,
      token: Qe()
    };
  }, Vh = "default:", Hh = te("default:", !0), Wh = function(l) {
    return l;
  }, js = "as", zh = te("as", !1), Yh = function(l) {
    return l;
  }, Kh = function(l, d) {
    return l + d.join("");
  }, Xh = xe("project"), qh = "project", Qh = te("project", !0), Jh = xe("table"), Zh = "table", ec = te("table", !0), tc = xe("references"), ic = "ref", rc = te("ref", !0), nc = xe("unique"), sc = function() {
    return {
      unique: !0
    };
  }, ac = xe("PK"), oc = function() {
    return {
      pk: !0
    };
  }, lc = xe("indexes"), hc = "indexes", cc = te("indexes", !0), uc = xe("btree"), fc = "btree", dc = te("btree", !0), gc = xe("hash"), pc = "hash", mc = te("hash", !0), _c = xe("enum"), vc = "enum", bc = te("enum", !0), yc = "headercolor", wc = te("headercolor", !0), Cc = xe("Table Group"), Sc = "tablegroup", Ec = te("TableGroup", !0), xc = xe("no action"), $c = "no action", kc = te("no action", !0), Pc = xe("restrict"), Tc = "restrict", Ac = te("restrict", !0), Oc = xe("cascade"), Nc = "cascade", Rc = te("cascade", !0), Fc = xe("set null"), Lc = "set null", Mc = te("set null", !0), Gc = xe("set default"), Ic = "set default", Dc = te("set default", !0), Uc = xe("<>, >, - or <"), Vs = "<>", Bc = te("<>", !1), jc = ">", Vc = te(">", !1), Hc = "<", Wc = te("<", !1), Hs = "-", Ws = te("-", !1), zs = xe("valid name"), Yi = function(l) {
    return l.join("");
  }, Ki = /^[^"\n]/, Xi = lt(['"', `
`], !0, !1), zc = xe("schema name"), Ct = ".", St = te(".", !1), Yc = function(l) {
    return l;
  }, Kc = function(l, d, g) {
    return {
      schemaName: l,
      tableName: d,
      fieldNames: g
    };
  }, Xc = function(l, d) {
    return {
      schemaName: null,
      tableName: l,
      fieldNames: d
    };
  }, qc = function(l, d, g) {
    return {
      schemaName: l,
      tableName: d,
      fieldName: g
    };
  }, Qc = function(l, d) {
    return {
      schemaName: null,
      tableName: l,
      fieldName: d
    };
  }, Jc = xe("type"), Zc = function(l, d) {
    return d = d ? d[3] : null, l.toLowerCase() !== "enum" && (l = d ? l + "(" + d + ")" : l), {
      type_name: l,
      args: d
    };
  }, eu = xe("expression"), tu = function(l) {
    return gr.flattenDeep(l).join("");
  }, Ys = ",", Ks = te(",", !1), qi = ");", Xs = te(");", !1), Qi = Wu(), iu = function(l) {
    return gr.flattenDeep(l).join("");
  }, ru = /^[',.a-z0-9_+-`]/i, nu = lt(["'", ",", ".", ["a", "z"], ["0", "9"], "_", ["+", "`"]], !1, !0), su = /^['.a-z0-9_+\-]/i, au = lt(["'", ".", ["a", "z"], ["0", "9"], "_", "+", "-"], !1, !0), ou = /^[[\]]/, lu = lt(["[", "]"], !1, !1), hu = xe("letter, number or underscore"), cu = /^[a-z0-9_]/i, uu = lt([["a", "z"], ["0", "9"], "_"], !1, !0), fu = /^[0-9a-fA-F]/, du = lt([["0", "9"], ["a", "f"], ["A", "F"]], !1, !1), gu = function(l) {
    return l.toLowerCase();
  }, yi = '"', wi = te('"', !1), pu = xe("endline"), mu = "	", _u = te("	", !1), qs = "//", vu = te("//", !1), Qs = /^[^\n]/, Js = lt([`
`], !0, !1), Zs = "/*", bu = te("/*", !1), qt = "*/", Sn = te("*/", !1), yu = xe("comment"), wu = xe("newline"), ea = `\r
`, Cu = te(`\r
`, !1), ta = `
`, ia = te(`
`, !1), Su = xe("whitespace"), Eu = /^[ \t\r\n\r]/, xu = lt([" ", "	", "\r", `
`, "\r"], !1, !1), $u = " ", ku = te(" ", !1), Pu = "#", Tu = te("#", !1), Au = function() {
    return "#";
  }, Ou = xe("string"), ra = function(l) {
    return {
      value: l.join(""),
      type: "string"
    };
  }, Qt = "'''", En = te("'''", !1), Nu = function(l) {
    var d = l.join(""), g = d.split(/\n|\r\n?/), w = function(Z) {
      for (var ye = 0; ye < Z.length && Z[ye] === " "; )
        ye += 1;
      return ye;
    }, x = g.filter(function(j) {
      return j.replace(/\s+/g, "");
    }).reduce(function(j, Z) {
      return Math.min(j, w(Z));
    }, Number.MAX_SAFE_INTEGER);
    g = g.map(function(j) {
      return j && j.slice(x);
    });
    var M = function(Z) {
      for (var ye = 0; ye < Z.length && !Z[ye].replace(/\s+/g, ""); )
        ye += 1;
      return ye;
    };
    g.splice(0, M(g)), g.splice(g.length - M(g.slice().reverse()));
    var D = g.join(`
`);
    return {
      value: D,
      type: "string"
    };
  }, xn = "'", $n = te("'", !1), Ci = "\\", Si = te("\\", !1), Ru = function() {
    return '"';
  }, kn = function() {
    return Hu();
  }, Ji = "\\'", na = te("\\'", !1), sa = function() {
    return "'";
  }, Fu = function(l) {
    return l.join("");
  }, Lu = function() {
    return "";
  }, Jt = /^[0-9]/, Zt = lt([["0", "9"]], !1, !1), Mu = "true", Gu = te("true", !0), Iu = "false", Du = te("false", !0), Uu = function(l) {
    return {
      type: "boolean",
      value: l
    };
  }, Bu = function(l, d) {
    return {
      type: "number",
      value: l ? -d : d
    };
  }, ju = function(l, d) {
    return parseFloat(l.join("") + "." + d.join(""));
  }, Vu = function(l) {
    return parseInt(l.join(""), 10);
  }, o = 0, U = 0, Zi = [{
    line: 1,
    column: 1
  }], ot = 0, Pn = [], k = 0, er;
  if ("startRule" in t) {
    if (!(t.startRule in n))
      throw new Error(`Can't start parsing from rule "` + t.startRule + '".');
    s = n[t.startRule];
  }
  function Hu() {
    return i.substring(U, o);
  }
  function Qe() {
    return tr(U, o);
  }
  function aa(r, l) {
    throw l = l !== void 0 ? l : tr(U, o), Yu(r, l);
  }
  function te(r, l) {
    return {
      type: "literal",
      text: r,
      ignoreCase: l
    };
  }
  function lt(r, l, d) {
    return {
      type: "class",
      parts: r,
      inverted: l,
      ignoreCase: d
    };
  }
  function Wu() {
    return {
      type: "any"
    };
  }
  function zu() {
    return {
      type: "end"
    };
  }
  function xe(r) {
    return {
      type: "other",
      description: r
    };
  }
  function oa(r) {
    var l = Zi[r], d;
    if (l)
      return l;
    for (d = r - 1; !Zi[d]; )
      d--;
    for (l = Zi[d], l = {
      line: l.line,
      column: l.column
    }; d < r; )
      i.charCodeAt(d) === 10 ? (l.line++, l.column = 1) : l.column++, d++;
    return Zi[r] = l, l;
  }
  function tr(r, l) {
    var d = oa(r), g = oa(l);
    return {
      start: {
        offset: r,
        line: d.line,
        column: d.column
      },
      end: {
        offset: l,
        line: g.line,
        column: g.column
      }
    };
  }
  function R(r) {
    o < ot || (o > ot && (ot = o, Pn = []), Pn.push(r));
  }
  function Yu(r, l) {
    return new Dt(r, null, null, l);
  }
  function Ku(r, l, d) {
    return new Dt(Dt.buildMessage(r, l), r, l, d);
  }
  function la() {
    var r, l, d;
    for (r = o, l = [], d = ha(); d !== e; )
      l.push(d), d = ha();
    return l !== e && (U = r, l = a()), r = l, r;
  }
  function ha() {
    var r, l;
    return r = o, l = pa(), l !== e && (U = r, l = h(l)), r = l, r === e && (r = o, l = fa(), l !== e && (U = r, l = c(l)), r = l, r === e && (r = o, l = va(), l !== e && (U = r, l = u(l)), r = l, r === e && (r = o, l = ua(), l !== e && (U = r, l = f(l)), r = l, r === e && (r = o, l = Xu(), l !== e && (U = r, l = p(l)), r = l, r === e && (r = $i()))))), r;
  }
  function Xu() {
    var r, l, d, g, w, x, M, D, j;
    return r = o, l = $f(), l !== e ? (d = o, g = $i(), g !== e ? (w = Te(), w !== e ? (g = [g, w], d = g) : (o = d, d = e)) : (o = d, d = e), d === e && (d = null), d !== e ? (g = W(), g !== e ? (i.charCodeAt(o) === 123 ? (w = v, o++) : (w = e, k === 0 && R(_)), w !== e ? (x = W(), x !== e ? (M = qu(), M !== e ? (D = W(), D !== e ? (i.charCodeAt(o) === 125 ? (j = m, o++) : (j = e, k === 0 && R(y)), j !== e ? (U = r, l = C(d, M), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function qu() {
    var r, l, d, g;
    if (r = o, l = W(), l !== e) {
      for (d = [], g = ca(); g !== e; )
        d.push(g), g = ca();
      d !== e ? (g = W(), g !== e ? (U = r, l = S(d), r = l) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function ca() {
    var r, l, d, g;
    return r = o, l = W(), l !== e ? (d = Sa(), d !== e ? (g = W(), g !== e ? (U = r, l = P(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = pa(), d !== e ? (g = W(), g !== e ? (U = r, l = F(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = fa(), d !== e ? (g = W(), g !== e ? (U = r, l = b(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = va(), d !== e ? (g = W(), g !== e ? (U = r, l = E(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = ua(), l !== e ? (d = W(), d !== e ? (U = r, l = T(l), r = l) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = Qu(), d !== e ? (g = W(), g !== e ? (U = r, l = O(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)))))), r;
  }
  function Qu() {
    var r, l, d, g, w, x;
    return r = o, l = Te(), l !== e ? (d = W(), d !== e ? (i.charCodeAt(o) === 58 ? (g = B, o++) : (g = e, k === 0 && R(A)), g !== e ? (w = W(), w !== e ? (x = ki(), x !== e ? (U = r, l = G(l, x), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function ua() {
    var r, l, d, g, w, x, M, D, j, Z, ye;
    if (r = o, l = Ff(), l !== e) {
      if (d = [], g = X(), g !== e)
        for (; g !== e; )
          d.push(g), g = X();
      else
        d = e;
      d !== e ? (g = ei(), g === e && (g = null), g !== e ? (w = Te(), w !== e ? (x = W(), x !== e ? (i.charCodeAt(o) === 123 ? (M = v, o++) : (M = e, k === 0 && R(_)), M !== e ? (D = W(), D !== e ? (j = Ju(), j !== e ? (Z = W(), Z !== e ? (i.charCodeAt(o) === 125 ? (ye = m, o++) : (ye = e, k === 0 && R(y)), ye !== e ? (U = r, l = $(g, w, j), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function Ju() {
    var r, l, d, g, w, x;
    for (r = o, l = [], d = o, g = ei(), g === e && (g = null), g !== e ? (w = Te(), w !== e ? (x = $i(), x !== e ? (g = [g, w, x], d = g) : (o = d, d = e)) : (o = d, d = e)) : (o = d, d = e); d !== e; )
      l.push(d), d = o, g = ei(), g === e && (g = null), g !== e ? (w = Te(), w !== e ? (x = $i(), x !== e ? (g = [g, w, x], d = g) : (o = d, d = e)) : (o = d, d = e)) : (o = d, d = e);
    return l !== e && (U = r, l = L(l)), r = l, r;
  }
  function fa() {
    var r, l;
    return r = o, l = Zu(), l === e && (l = ef()), l !== e && (U = r, l = I(l)), r = l, r;
  }
  function Zu() {
    var r, l, d, g, w, x, M, D, j;
    return r = o, l = xa(), l !== e ? (d = o, g = $i(), g !== e ? (w = Te(), w !== e ? (g = [g, w], d = g) : (o = d, d = e)) : (o = d, d = e), d === e && (d = null), d !== e ? (g = W(), g !== e ? (i.charCodeAt(o) === 123 ? (w = v, o++) : (w = e, k === 0 && R(_)), w !== e ? (x = W(), x !== e ? (M = da(), M !== e ? (D = W(), D !== e ? (i.charCodeAt(o) === 125 ? (j = m, o++) : (j = e, k === 0 && R(y)), j !== e ? (U = r, l = Y(d, M), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function ef() {
    var r, l, d, g, w, x, M;
    if (r = o, l = xa(), l !== e) {
      if (d = o, g = [], w = X(), w !== e)
        for (; w !== e; )
          g.push(w), w = X();
      else
        g = e;
      if (g !== e ? (w = Te(), w !== e ? (g = [g, w], d = g) : (o = d, d = e)) : (o = d, d = e), d === e && (d = null), d !== e) {
        for (g = [], w = X(); w !== e; )
          g.push(w), w = X();
        if (g !== e)
          if (i.charCodeAt(o) === 58 ? (w = B, o++) : (w = e, k === 0 && R(A)), w !== e) {
            for (x = [], M = X(); M !== e; )
              x.push(M), M = X();
            x !== e ? (M = da(), M !== e ? (U = r, l = Y(d, M), r = l) : (o = r, r = e)) : (o = r, r = e);
          } else
            o = r, r = e;
        else
          o = r, r = e;
      } else
        o = r, r = e;
    } else
      o = r, r = e;
    return r;
  }
  function da() {
    var r, l, d, g, w, x, M, D;
    if (r = o, l = Ra(), l !== e) {
      if (d = [], g = X(), g !== e)
        for (; g !== e; )
          d.push(g), g = X();
      else
        d = e;
      if (d !== e)
        if (g = Na(), g !== e) {
          if (w = [], x = X(), x !== e)
            for (; x !== e; )
              w.push(x), x = X();
          else
            w = e;
          if (w !== e)
            if (x = Ra(), x !== e) {
              for (M = [], D = X(); D !== e; )
                M.push(D), D = X();
              M !== e ? (D = rf(), D === e && (D = null), D !== e ? (U = r, l = ee(l, g, x, D), r = l) : (o = r, r = e)) : (o = r, r = e);
            } else
              o = r, r = e;
          else
            o = r, r = e;
        } else
          o = r, r = e;
      else
        o = r, r = e;
    } else
      o = r, r = e;
    return r;
  }
  function ga() {
    var r, l;
    return r = o, l = ir(), l === e && (l = tf()), l !== e && (U = r, l = K(l)), r = l, r;
  }
  function ir() {
    var r, l;
    return r = o, l = Te(), l !== e && (U = r, l = re(l)), r = l, r;
  }
  function tf() {
    var r, l, d, g, w, x, M, D, j, Z;
    if (r = o, i.charCodeAt(o) === 40 ? (l = le, o++) : (l = e, k === 0 && R(V)), l !== e) {
      for (d = [], g = X(); g !== e; )
        d.push(g), g = X();
      if (d !== e)
        if (g = ir(), g !== e) {
          for (w = [], x = o, M = [], D = X(); D !== e; )
            M.push(D), D = X();
          if (M !== e)
            if (D = Je(), D !== e) {
              for (j = [], Z = X(); Z !== e; )
                j.push(Z), Z = X();
              j !== e ? (Z = ir(), Z !== e ? (M = [M, D, j, Z], x = M) : (o = x, x = e)) : (o = x, x = e);
            } else
              o = x, x = e;
          else
            o = x, x = e;
          for (; x !== e; ) {
            for (w.push(x), x = o, M = [], D = X(); D !== e; )
              M.push(D), D = X();
            if (M !== e)
              if (D = Je(), D !== e) {
                for (j = [], Z = X(); Z !== e; )
                  j.push(Z), Z = X();
                j !== e ? (Z = ir(), Z !== e ? (M = [M, D, j, Z], x = M) : (o = x, x = e)) : (o = x, x = e);
              } else
                o = x, x = e;
            else
              o = x, x = e;
          }
          if (w !== e) {
            for (x = [], M = X(); M !== e; )
              x.push(M), M = X();
            x !== e ? (i.charCodeAt(o) === 41 ? (M = Q, o++) : (M = e, k === 0 && R(z)), M !== e ? (U = r, l = se(g, w), r = l) : (o = r, r = e)) : (o = r, r = e);
          } else
            o = r, r = e;
        } else
          o = r, r = e;
      else
        o = r, r = e;
    } else
      o = r, r = e;
    return r;
  }
  function rf() {
    var r, l, d, g, w, x, M;
    if (r = o, i.charCodeAt(o) === 91 ? (l = q, o++) : (l = e, k === 0 && R(ne)), l !== e)
      if (d = Tn(), d !== e) {
        for (g = [], w = o, x = Je(), x !== e ? (M = Tn(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e); w !== e; )
          g.push(w), w = o, x = Je(), x !== e ? (M = Tn(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e);
        g !== e ? (i.charCodeAt(o) === 93 ? (w = he, o++) : (w = e, k === 0 && R(ke)), w !== e ? (U = r, l = Se(d, g), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function Tn() {
    var r, l, d, g;
    return r = o, l = W(), l !== e ? (d = nf(), d !== e ? (g = W(), g !== e ? (U = r, l = N(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = sf(), d !== e ? (g = W(), g !== e ? (U = r, l = H(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function nf() {
    var r, l, d, g;
    return r = o, i.substr(o, 7).toLowerCase() === ie ? (l = i.substr(o, 7), o += 7) : (l = e, k === 0 && R(be)), l !== e ? (d = W(), d !== e ? (g = ka(), g === e && (g = Pa(), g === e && (g = Ta(), g === e && (g = Aa(), g === e && (g = Oa())))), g !== e ? (U = r, l = me(g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function sf() {
    var r, l, d, g;
    return r = o, i.substr(o, 7).toLowerCase() === $e ? (l = i.substr(o, 7), o += 7) : (l = e, k === 0 && R(Ge)), l !== e ? (d = W(), d !== e ? (g = ka(), g === e && (g = Pa(), g === e && (g = Ta(), g === e && (g = Aa(), g === e && (g = Oa())))), g !== e ? (U = r, l = me(g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function pa() {
    var r, l, d, g, w, x, M, D, j, Z, ye, ii;
    if (r = o, l = kf(), l !== e) {
      if (d = [], g = X(), g !== e)
        for (; g !== e; )
          d.push(g), g = X();
      else
        d = e;
      if (d !== e)
        if (g = ei(), g === e && (g = null), g !== e)
          if (w = Te(), w !== e)
            if (x = wf(), x === e && (x = null), x !== e) {
              for (M = [], D = X(); D !== e; )
                M.push(D), D = X();
              M !== e ? (D = cf(), D === e && (D = null), D !== e ? (j = W(), j !== e ? (i.charCodeAt(o) === 123 ? (Z = v, o++) : (Z = e, k === 0 && R(_)), Z !== e ? (ye = af(), ye !== e ? (i.charCodeAt(o) === 125 ? (ii = m, o++) : (ii = e, k === 0 && R(y)), ii !== e ? (U = r, l = He(g, w, x, D, ye), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e);
            } else
              o = r, r = e;
          else
            o = r, r = e;
        else
          o = r, r = e;
      else
        o = r, r = e;
    } else
      o = r, r = e;
    return r;
  }
  function af() {
    var r, l, d, g, w, x;
    if (r = o, l = W(), l !== e) {
      if (d = [], g = _a(), g !== e)
        for (; g !== e; )
          d.push(g), g = _a();
      else
        d = e;
      if (d !== e)
        if (g = W(), g !== e) {
          for (w = [], x = ma(); x !== e; )
            w.push(x), x = ma();
          w !== e ? (x = W(), x !== e ? (U = r, l = _e(d, w), r = l) : (o = r, r = e)) : (o = r, r = e);
        } else
          o = r, r = e;
      else
        o = r, r = e;
    } else
      o = r, r = e;
    return r;
  }
  function ma() {
    var r, l, d, g;
    return r = o, l = W(), l !== e ? (d = uf(), d !== e ? (g = W(), g !== e ? (U = r, l = qe(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = Sa(), d !== e ? (g = W(), g !== e ? (U = r, l = P(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function _a() {
    var r, l, d, g, w, x, M, D, j, Z, ye;
    if (r = o, l = W(), l !== e)
      if (d = Te(), d !== e) {
        if (g = [], w = X(), w !== e)
          for (; w !== e; )
            g.push(w), w = X();
        else
          g = e;
        if (g !== e)
          if (w = ei(), w === e && (w = null), w !== e)
            if (x = Gf(), x !== e) {
              if (M = [], D = o, j = [], Z = X(), Z !== e)
                for (; Z !== e; )
                  j.push(Z), Z = X();
              else
                j = e;
              for (j !== e ? (Z = Ea(), Z !== e ? (j = [j, Z], D = j) : (o = D, D = e)) : (o = D, D = e); D !== e; ) {
                if (M.push(D), D = o, j = [], Z = X(), Z !== e)
                  for (; Z !== e; )
                    j.push(Z), Z = X();
                else
                  j = e;
                j !== e ? (Z = Ea(), Z !== e ? (j = [j, Z], D = j) : (o = D, D = e)) : (o = D, D = e);
              }
              if (M !== e) {
                if (D = o, j = [], Z = X(), Z !== e)
                  for (; Z !== e; )
                    j.push(Z), Z = X();
                else
                  j = e;
                if (j !== e ? (Z = hf(), Z !== e ? (j = [j, Z], D = j) : (o = D, D = e)) : (o = D, D = e), D === e && (D = null), D !== e) {
                  for (j = [], Z = X(); Z !== e; )
                    j.push(Z), Z = X();
                  j !== e ? (Z = ti(), Z === e && (Z = null), Z !== e ? (ye = sr(), ye !== e ? (U = r, l = Ye(d, w, x, M, D), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e);
                } else
                  o = r, r = e;
              } else
                o = r, r = e;
            } else
              o = r, r = e;
          else
            o = r, r = e;
        else
          o = r, r = e;
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function va() {
    var r, l, d, g, w, x, M, D, j;
    if (r = o, l = Nf(), l !== e) {
      if (d = [], g = X(), g !== e)
        for (; g !== e; )
          d.push(g), g = X();
      else
        d = e;
      d !== e ? (g = ei(), g === e && (g = null), g !== e ? (w = Te(), w !== e ? (x = W(), x !== e ? (i.charCodeAt(o) === 123 ? (M = v, o++) : (M = e, k === 0 && R(_)), M !== e ? (D = of(), D !== e ? (i.charCodeAt(o) === 125 ? (j = m, o++) : (j = e, k === 0 && R(y)), j !== e ? (U = r, l = it(g, w, D), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function of() {
    var r, l, d, g;
    if (r = o, l = W(), l !== e) {
      if (d = [], g = ba(), g !== e)
        for (; g !== e; )
          d.push(g), g = ba();
      else
        d = e;
      d !== e ? (g = W(), g !== e ? (U = r, l = wn(d), r = l) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function ba() {
    var r, l, d, g, w, x, M, D;
    if (r = o, l = W(), l !== e)
      if (d = Te(), d !== e) {
        for (g = [], w = X(); w !== e; )
          g.push(w), w = X();
        if (g !== e)
          if (w = lf(), w === e && (w = null), w !== e) {
            for (x = [], M = X(); M !== e; )
              x.push(M), M = X();
            x !== e ? (M = ti(), M === e && (M = null), M !== e ? (D = sr(), D !== e ? (U = r, l = Cn(d, w), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e);
          } else
            o = r, r = e;
        else
          o = r, r = e;
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function lf() {
    var r, l, d, g, w, x;
    return r = o, i.charCodeAt(o) === 91 ? (l = q, o++) : (l = e, k === 0 && R(ne)), l !== e ? (d = W(), d !== e ? (g = Ei(), g !== e ? (w = W(), w !== e ? (i.charCodeAt(o) === 93 ? (x = he, o++) : (x = e, k === 0 && R(ke)), x !== e ? (U = r, l = mi(g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function hf() {
    var r, l, d, g, w, x, M;
    if (r = o, i.charCodeAt(o) === 91 ? (l = q, o++) : (l = e, k === 0 && R(ne)), l !== e)
      if (d = On(), d !== e) {
        for (g = [], w = o, x = Je(), x !== e ? (M = On(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e); w !== e; )
          g.push(w), w = o, x = Je(), x !== e ? (M = On(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e);
        g !== e ? (i.charCodeAt(o) === 93 ? (w = he, o++) : (w = e, k === 0 && R(ke)), w !== e ? (U = r, l = Lt(d, g), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function cf() {
    var r, l, d, g, w, x, M;
    if (r = o, i.charCodeAt(o) === 91 ? (l = q, o++) : (l = e, k === 0 && R(ne)), l !== e)
      if (d = An(), d !== e) {
        for (g = [], w = o, x = Je(), x !== e ? (M = An(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e); w !== e; )
          g.push(w), w = o, x = Je(), x !== e ? (M = An(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e);
        g !== e ? (i.charCodeAt(o) === 93 ? (w = he, o++) : (w = e, k === 0 && R(ke)), w !== e ? (U = r, l = Hi(d, g), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function An() {
    var r, l, d, g;
    return r = o, l = W(), l !== e ? (d = Ei(), d !== e ? (g = W(), g !== e ? (U = r, l = _i(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = Cf(), d !== e ? (g = W(), g !== e ? (U = r, l = vi(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function On() {
    var r, l, d, g;
    return r = o, l = W(), l !== e ? (i.substr(o, 8).toLowerCase() === bi ? (d = i.substr(o, 8), o += 8) : (d = e, k === 0 && R(Wi)), d !== e ? (g = W(), g !== e ? (U = r, l = ut(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (i.substr(o, 4).toLowerCase() === zi ? (d = i.substr(o, 4), o += 4) : (d = e, k === 0 && R(J)), d !== e ? (g = W(), g !== e ? (U = r, l = ut(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (i.substr(o, 11).toLowerCase() === ae ? (d = i.substr(o, 11), o += 11) : (d = e, k === 0 && R(de)), d !== e ? (g = W(), g !== e ? (U = r, l = ut(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (i.substr(o, 2).toLowerCase() === Ee ? (d = i.substr(o, 2), o += 2) : (d = e, k === 0 && R(Re)), d !== e ? (g = W(), g !== e ? (U = r, l = ut(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (i.substr(o, 6).toLowerCase() === We ? (d = i.substr(o, 6), o += 6) : (d = e, k === 0 && R(Ue)), d !== e ? (g = W(), g !== e ? (U = r, l = ut(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (i.substr(o, 9) === ft ? (d = ft, o += 9) : (d = e, k === 0 && R(je)), d !== e ? (g = W(), g !== e ? (U = r, l = ut(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = Ei(), d !== e ? (g = W(), g !== e ? (U = r, l = _i(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = vf(), d !== e ? (g = W(), g !== e ? (U = r, l = Xt(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = bf(), d !== e ? (g = W(), g !== e ? (U = r, l = vh(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e))))))))), r;
  }
  function uf() {
    var r, l, d, g, w, x, M;
    return r = o, l = W(), l !== e ? (d = Tf(), d !== e ? (g = W(), g !== e ? (i.charCodeAt(o) === 123 ? (w = v, o++) : (w = e, k === 0 && R(_)), w !== e ? (x = ff(), x !== e ? (i.charCodeAt(o) === 125 ? (M = m, o++) : (M = e, k === 0 && R(y)), M !== e ? (U = r, l = bh(x), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function ff() {
    var r, l, d, g;
    if (r = o, l = W(), l !== e) {
      if (d = [], g = ya(), g !== e)
        for (; g !== e; )
          d.push(g), g = ya();
      else
        d = e;
      d !== e ? (g = W(), g !== e ? (U = r, l = yh(d), r = l) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function ya() {
    var r, l, d, g;
    return r = o, l = W(), l !== e ? (d = df(), d === e && (d = gf()), d !== e ? (g = W(), g !== e ? (U = r, l = wh(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function df() {
    var r, l, d, g, w;
    if (r = o, l = W(), l !== e)
      if (d = rr(), d !== e) {
        for (g = [], w = X(); w !== e; )
          g.push(w), w = X();
        g !== e ? (w = Ca(), w === e && (w = null), w !== e ? (U = r, l = Ch(d, w), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function gf() {
    var r, l, d, g, w;
    if (r = o, l = W(), l !== e)
      if (d = pf(), d !== e) {
        for (g = [], w = X(); w !== e; )
          g.push(w), w = X();
        g !== e ? (w = Ca(), w === e && (w = null), w !== e ? (U = r, l = Sh(d, w), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function rr() {
    var r, l, d, g;
    if (r = o, l = Te(), l !== e) {
      for (d = [], g = X(); g !== e; )
        d.push(g), g = X();
      d !== e ? (U = r, l = Eh(l), r = l) : (o = r, r = e);
    } else
      o = r, r = e;
    return r === e && (r = wa()), r;
  }
  function wa() {
    var r, l, d, g;
    if (r = o, i.charCodeAt(o) === 96 ? (l = Ms, o++) : (l = e, k === 0 && R(Gs)), l !== e) {
      for (d = [], Is.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Ds)); g !== e; )
        d.push(g), Is.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Ds));
      d !== e ? (i.charCodeAt(o) === 96 ? (g = Ms, o++) : (g = e, k === 0 && R(Gs)), g !== e ? (U = r, l = xh(d), r = l) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function pf() {
    var r, l, d, g, w, x, M, D, j;
    if (r = o, i.charCodeAt(o) === 40 ? (l = le, o++) : (l = e, k === 0 && R(V)), l !== e) {
      for (d = [], g = X(); g !== e; )
        d.push(g), g = X();
      if (d !== e)
        if (g = rr(), g !== e) {
          if (w = [], x = o, M = Je(), M !== e) {
            for (D = [], j = X(); j !== e; )
              D.push(j), j = X();
            D !== e ? (j = rr(), j !== e ? (M = [M, D, j], x = M) : (o = x, x = e)) : (o = x, x = e);
          } else
            o = x, x = e;
          for (; x !== e; )
            if (w.push(x), x = o, M = Je(), M !== e) {
              for (D = [], j = X(); j !== e; )
                D.push(j), j = X();
              D !== e ? (j = rr(), j !== e ? (M = [M, D, j], x = M) : (o = x, x = e)) : (o = x, x = e);
            } else
              o = x, x = e;
          w !== e ? (i.charCodeAt(o) === 41 ? (x = Q, o++) : (x = e, k === 0 && R(z)), x !== e ? (U = r, l = $h(g, w), r = l) : (o = r, r = e)) : (o = r, r = e);
        } else
          o = r, r = e;
      else
        o = r, r = e;
    } else
      o = r, r = e;
    return r;
  }
  function Ca() {
    var r, l, d, g, w, x, M;
    if (r = o, i.charCodeAt(o) === 91 ? (l = q, o++) : (l = e, k === 0 && R(ne)), l !== e)
      if (d = Nn(), d !== e) {
        for (g = [], w = o, x = Je(), x !== e ? (M = Nn(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e); w !== e; )
          g.push(w), w = o, x = Je(), x !== e ? (M = Nn(), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e);
        g !== e ? (i.charCodeAt(o) === 93 ? (w = he, o++) : (w = e, k === 0 && R(ke)), w !== e ? (U = r, l = kh(d, g), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function Nn() {
    var r, l, d, g;
    return r = o, l = W(), l !== e ? (i.substr(o, 6).toLowerCase() === We ? (d = i.substr(o, 6), o += 6) : (d = e, k === 0 && R(Ue)), d !== e ? (g = W(), g !== e ? (U = r, l = ut(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = mf(), d !== e ? (g = W(), g !== e ? (U = r, l = Ph(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = _f(), d !== e ? (g = W(), g !== e ? (U = r, l = Th(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = Ei(), d !== e ? (g = W(), g !== e ? (U = r, l = _i(d), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = W(), l !== e ? (d = $a(), d !== e ? (g = W(), g !== e ? (U = r, l = Ah(), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e))))), r;
  }
  function mf() {
    var r, l, d, g;
    return r = o, i.substr(o, 5).toLowerCase() === Oh ? (l = i.substr(o, 5), o += 5) : (l = e, k === 0 && R(Nh)), l !== e ? (d = W(), d !== e ? (g = ki(), g !== e ? (U = r, l = Rh(g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function Sa() {
    var r, l, d, g, w, x, M, D;
    return r = o, l = Ei(), l !== e && (U = r, l = Fh(l)), r = l, r === e && (r = o, i.substr(o, 4).toLowerCase() === Lh ? (l = i.substr(o, 4), o += 4) : (l = e, k === 0 && R(Mh)), l !== e ? (d = W(), d !== e ? (i.charCodeAt(o) === 123 ? (g = v, o++) : (g = e, k === 0 && R(_)), g !== e ? (w = W(), w !== e ? (x = ki(), x !== e ? (M = W(), M !== e ? (i.charCodeAt(o) === 125 ? (D = m, o++) : (D = e, k === 0 && R(y)), D !== e ? (U = r, l = Us(x), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function Ei() {
    var r, l, d, g;
    return r = o, i.substr(o, 5).toLowerCase() === Gh ? (l = i.substr(o, 5), o += 5) : (l = e, k === 0 && R(Ih)), l !== e ? (d = W(), d !== e ? (g = ki(), g !== e ? (U = r, l = Us(g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function _f() {
    var r, l, d, g;
    return r = o, i.substr(o, 5).toLowerCase() === Dh ? (l = i.substr(o, 5), o += 5) : (l = e, k === 0 && R(Uh)), l !== e ? (d = W(), d !== e ? (g = Af(), g === e && (g = Of()), g !== e ? (U = r, l = me(g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function vf() {
    var r, l, d, g, w, x;
    if (r = o, i.substr(o, 4) === Bs ? (l = Bs, o += 4) : (l = e, k === 0 && R(Bh)), l !== e) {
      for (d = [], g = X(); g !== e; )
        d.push(g), g = X();
      if (d !== e)
        if (g = Na(), g !== e) {
          if (w = [], x = X(), x !== e)
            for (; x !== e; )
              w.push(x), x = X();
          else
            w = e;
          w !== e ? (x = Lf(), x !== e ? (U = r, l = jh(g, x), r = l) : (o = r, r = e)) : (o = r, r = e);
        } else
          o = r, r = e;
      else
        o = r, r = e;
    } else
      o = r, r = e;
    return r;
  }
  function bf() {
    var r, l, d, g;
    return r = o, i.substr(o, 8).toLowerCase() === Vh ? (l = i.substr(o, 8), o += 8) : (l = e, k === 0 && R(Hh)), l !== e ? (d = W(), d !== e ? (g = yf(), g !== e ? (U = r, l = Wh(g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function yf() {
    var r;
    return r = ki(), r === e && (r = wa(), r === e && (r = Vf(), r === e && (r = Hf()))), r;
  }
  function wf() {
    var r, l, d, g, w;
    if (r = o, l = [], d = X(), d !== e)
      for (; d !== e; )
        l.push(d), d = X();
    else
      l = e;
    if (l !== e)
      if (i.substr(o, 2) === js ? (d = js, o += 2) : (d = e, k === 0 && R(zh)), d !== e) {
        if (g = [], w = X(), w !== e)
          for (; w !== e; )
            g.push(w), w = X();
        else
          g = e;
        g !== e ? (w = Te(), w !== e ? (U = r, l = Yh(w), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function Cf() {
    var r, l, d, g, w, x, M, D;
    return r = o, l = W(), l !== e ? (d = Rf(), d !== e ? (i.charCodeAt(o) === 58 ? (g = B, o++) : (g = e, k === 0 && R(A)), g !== e ? (w = W(), w !== e ? (x = jf(), x !== e ? (M = Sf(), M !== e ? (D = W(), D !== e ? (U = r, l = Kh(x, M), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function Sf() {
    var r;
    return r = xf(), r === e && (r = Ef()), r;
  }
  function Ef() {
    var r, l, d, g;
    return r = o, l = dt(), l !== e ? (d = dt(), d !== e ? (g = dt(), g !== e ? (l = [l, d, g], r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function xf() {
    var r, l, d, g, w, x, M;
    return r = o, l = dt(), l !== e ? (d = dt(), d !== e ? (g = dt(), g !== e ? (w = dt(), w !== e ? (x = dt(), x !== e ? (M = dt(), M !== e ? (l = [l, d, g, w, x, M], r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function Ea() {
    var r;
    return r = Pf(), r === e && (r = $a()), r;
  }
  function $f() {
    var r;
    return k++, i.substr(o, 7).toLowerCase() === qh ? (r = i.substr(o, 7), o += 7) : (r = e, k === 0 && R(Qh)), k--, r === e && k === 0 && R(Xh), r;
  }
  function kf() {
    var r;
    return k++, i.substr(o, 5).toLowerCase() === Zh ? (r = i.substr(o, 5), o += 5) : (r = e, k === 0 && R(ec)), k--, r === e && k === 0 && R(Jh), r;
  }
  function xa() {
    var r;
    return k++, i.substr(o, 3).toLowerCase() === ic ? (r = i.substr(o, 3), o += 3) : (r = e, k === 0 && R(rc)), k--, r === e && k === 0 && R(tc), r;
  }
  function Pf() {
    var r, l;
    return k++, r = o, i.substr(o, 6).toLowerCase() === We ? (l = i.substr(o, 6), o += 6) : (l = e, k === 0 && R(Ue)), l !== e && (U = r, l = sc()), r = l, k--, r === e && (l = e, k === 0 && R(nc)), r;
  }
  function $a() {
    var r, l;
    return k++, r = o, i.substr(o, 2).toLowerCase() === Ee ? (l = i.substr(o, 2), o += 2) : (l = e, k === 0 && R(Re)), l !== e && (U = r, l = oc()), r = l, k--, r === e && (l = e, k === 0 && R(ac)), r;
  }
  function Tf() {
    var r;
    return k++, i.substr(o, 7).toLowerCase() === hc ? (r = i.substr(o, 7), o += 7) : (r = e, k === 0 && R(cc)), k--, r === e && k === 0 && R(lc), r;
  }
  function Af() {
    var r;
    return k++, i.substr(o, 5).toLowerCase() === fc ? (r = i.substr(o, 5), o += 5) : (r = e, k === 0 && R(dc)), k--, r === e && k === 0 && R(uc), r;
  }
  function Of() {
    var r;
    return k++, i.substr(o, 4).toLowerCase() === pc ? (r = i.substr(o, 4), o += 4) : (r = e, k === 0 && R(mc)), k--, r === e && k === 0 && R(gc), r;
  }
  function Nf() {
    var r;
    return k++, i.substr(o, 4).toLowerCase() === vc ? (r = i.substr(o, 4), o += 4) : (r = e, k === 0 && R(bc)), k--, r === e && k === 0 && R(_c), r;
  }
  function Rf() {
    var r;
    return i.substr(o, 11).toLowerCase() === yc ? (r = i.substr(o, 11), o += 11) : (r = e, k === 0 && R(wc)), r;
  }
  function Ff() {
    var r;
    return k++, i.substr(o, 10).toLowerCase() === Sc ? (r = i.substr(o, 10), o += 10) : (r = e, k === 0 && R(Ec)), k--, r === e && k === 0 && R(Cc), r;
  }
  function ka() {
    var r;
    return k++, i.substr(o, 9).toLowerCase() === $c ? (r = i.substr(o, 9), o += 9) : (r = e, k === 0 && R(kc)), k--, r === e && k === 0 && R(xc), r;
  }
  function Pa() {
    var r;
    return k++, i.substr(o, 8).toLowerCase() === Tc ? (r = i.substr(o, 8), o += 8) : (r = e, k === 0 && R(Ac)), k--, r === e && k === 0 && R(Pc), r;
  }
  function Ta() {
    var r;
    return k++, i.substr(o, 7).toLowerCase() === Nc ? (r = i.substr(o, 7), o += 7) : (r = e, k === 0 && R(Rc)), k--, r === e && k === 0 && R(Oc), r;
  }
  function Aa() {
    var r;
    return k++, i.substr(o, 8).toLowerCase() === Lc ? (r = i.substr(o, 8), o += 8) : (r = e, k === 0 && R(Mc)), k--, r === e && k === 0 && R(Fc), r;
  }
  function Oa() {
    var r;
    return k++, i.substr(o, 11).toLowerCase() === Ic ? (r = i.substr(o, 11), o += 11) : (r = e, k === 0 && R(Dc)), k--, r === e && k === 0 && R(Gc), r;
  }
  function Na() {
    var r;
    return k++, i.substr(o, 2) === Vs ? (r = Vs, o += 2) : (r = e, k === 0 && R(Bc)), r === e && (i.charCodeAt(o) === 62 ? (r = jc, o++) : (r = e, k === 0 && R(Vc)), r === e && (i.charCodeAt(o) === 60 ? (r = Hc, o++) : (r = e, k === 0 && R(Wc)), r === e && (i.charCodeAt(o) === 45 ? (r = Hs, o++) : (r = e, k === 0 && R(Ws))))), k--, r === e && k === 0 && R(Uc), r;
  }
  function Te() {
    var r, l, d, g;
    if (k++, r = o, l = [], d = xi(), d !== e)
      for (; d !== e; )
        l.push(d), d = xi();
    else
      l = e;
    if (l !== e && (U = r, l = Yi(l)), r = l, r === e)
      if (r = o, l = nr(), l !== e) {
        if (d = [], Ki.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Xi)), g !== e)
          for (; g !== e; )
            d.push(g), Ki.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Xi));
        else
          d = e;
        d !== e ? (g = nr(), g !== e ? (U = r, l = Yi(d), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    return k--, r === e && (l = e, k === 0 && R(zs)), r;
  }
  function ei() {
    var r, l, d;
    return k++, r = o, l = Te(), l !== e ? (i.charCodeAt(o) === 46 ? (d = Ct, o++) : (d = e, k === 0 && R(St)), d !== e ? (U = r, l = Yc(l), r = l) : (o = r, r = e)) : (o = r, r = e), k--, r === e && (l = e, k === 0 && R(zc)), r;
  }
  function Ra() {
    var r, l, d, g, w, x;
    return r = o, l = Te(), l !== e ? (i.charCodeAt(o) === 46 ? (d = Ct, o++) : (d = e, k === 0 && R(St)), d !== e ? (g = Te(), g !== e ? (i.charCodeAt(o) === 46 ? (w = Ct, o++) : (w = e, k === 0 && R(St)), w !== e ? (x = ga(), x !== e ? (U = r, l = Kc(l, g, x), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = Te(), l !== e ? (i.charCodeAt(o) === 46 ? (d = Ct, o++) : (d = e, k === 0 && R(St)), d !== e ? (g = ga(), g !== e ? (U = r, l = Xc(l, g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function Lf() {
    var r, l, d, g, w, x;
    return r = o, l = Te(), l !== e ? (i.charCodeAt(o) === 46 ? (d = Ct, o++) : (d = e, k === 0 && R(St)), d !== e ? (g = Te(), g !== e ? (i.charCodeAt(o) === 46 ? (w = Ct, o++) : (w = e, k === 0 && R(St)), w !== e ? (x = Te(), x !== e ? (U = r, l = qc(l, g, x), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = Te(), l !== e ? (i.charCodeAt(o) === 46 ? (d = Ct, o++) : (d = e, k === 0 && R(St)), d !== e ? (g = Te(), g !== e ? (U = r, l = Qc(l, g), r = l) : (o = r, r = e)) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function Mf() {
    var r, l, d, g;
    if (k++, r = o, l = [], d = Ga(), d !== e)
      for (; d !== e; )
        l.push(d), d = Ga();
    else
      l = e;
    if (l !== e && (U = r, l = Yi(l)), r = l, r === e)
      if (r = o, l = nr(), l !== e) {
        if (d = [], Ki.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Xi)), g !== e)
          for (; g !== e; )
            d.push(g), Ki.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Xi));
        else
          d = e;
        d !== e ? (g = nr(), g !== e ? (U = r, l = Yi(d), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
    return k--, r === e && (l = e, k === 0 && R(zs)), r;
  }
  function Gf() {
    var r, l, d, g, w, x, M, D, j;
    if (k++, r = o, l = Mf(), l !== e) {
      for (d = o, g = [], w = X(); w !== e; )
        g.push(w), w = X();
      if (g !== e)
        if (i.charCodeAt(o) === 40 ? (w = le, o++) : (w = e, k === 0 && R(V)), w !== e) {
          for (x = [], M = X(); M !== e; )
            x.push(M), M = X();
          if (x !== e)
            if (M = Rn(), M !== e) {
              for (D = [], j = X(); j !== e; )
                D.push(j), j = X();
              D !== e ? (i.charCodeAt(o) === 41 ? (j = Q, o++) : (j = e, k === 0 && R(z)), j !== e ? (g = [g, w, x, M, D, j], d = g) : (o = d, d = e)) : (o = d, d = e);
            } else
              o = d, d = e;
          else
            o = d, d = e;
        } else
          o = d, d = e;
      else
        o = d, d = e;
      d === e && (d = null), d !== e ? (U = r, l = Zc(l, d), r = l) : (o = r, r = e);
    } else
      o = r, r = e;
    return k--, r === e && (l = e, k === 0 && R(Jc)), r;
  }
  function Rn() {
    var r, l, d;
    for (k++, r = o, l = [], d = Fa(); d !== e; )
      l.push(d), d = Fa();
    return l !== e && (U = r, l = tu(l)), r = l, k--, r === e && (l = e, k === 0 && R(eu)), r;
  }
  function Fa() {
    var r, l, d, g, w, x, M;
    if (r = o, l = o, d = [], g = xi(), g !== e)
      for (; g !== e; )
        d.push(g), g = xi();
    else
      d = e;
    if (d !== e) {
      for (g = [], w = X(); w !== e; )
        g.push(w), w = X();
      g !== e ? (i.charCodeAt(o) === 40 ? (w = le, o++) : (w = e, k === 0 && R(V)), w !== e ? (x = Rn(), x !== e ? (i.charCodeAt(o) === 41 ? (M = Q, o++) : (M = e, k === 0 && R(z)), M !== e ? (d = [d, g, w, x, M], l = d) : (o = l, l = e)) : (o = l, l = e)) : (o = l, l = e)) : (o = l, l = e);
    } else
      o = l, l = e;
    if (l === e && (l = o, i.charCodeAt(o) === 40 ? (d = le, o++) : (d = e, k === 0 && R(V)), d !== e ? (g = Rn(), g !== e ? (i.charCodeAt(o) === 41 ? (w = Q, o++) : (w = e, k === 0 && R(z)), w !== e ? (d = [d, g, w], l = d) : (o = l, l = e)) : (o = l, l = e)) : (o = l, l = e), l === e)) {
      if (l = o, d = [], g = Ma(), g !== e)
        for (; g !== e; )
          d.push(g), g = Ma();
      else
        d = e;
      if (d !== e) {
        for (g = o, k++, w = [], x = X(); x !== e; )
          w.push(x), x = X();
        w === e && (i.charCodeAt(o) === 44 ? (w = Ys, o++) : (w = e, k === 0 && R(Ks)), w === e && (i.substr(o, 2) === qi ? (w = qi, o += 2) : (w = e, k === 0 && R(Xs)), w === e && (w = o, x = If(), x !== e ? (i.substr(o, 2) === qi ? (M = qi, o += 2) : (M = e, k === 0 && R(Xs)), M !== e ? (x = [x, M], w = x) : (o = w, w = e)) : (o = w, w = e)))), k--, w !== e ? (o = g, g = void 0) : g = e, g !== e ? (d = [d, g], l = d) : (o = l, l = e);
      } else
        o = l, l = e;
      if (l === e) {
        if (l = o, d = [], g = La(), g !== e)
          for (; g !== e; )
            d.push(g), g = La();
        else
          d = e;
        d !== e ? (g = o, k++, i.length > o ? (w = i.charAt(o), o++) : (w = e, k === 0 && R(Qi)), k--, w !== e ? (o = g, g = void 0) : g = e, g !== e ? (d = [d, g], l = d) : (o = l, l = e)) : (o = l, l = e);
      }
    }
    return l !== e && (U = r, l = iu(l)), r = l, r;
  }
  function La() {
    var r;
    return ru.test(i.charAt(o)) ? (r = i.charAt(o), o++) : (r = e, k === 0 && R(nu)), r === e && (r = X(), r === e && (r = sr(), r === e && (r = Df()))), r;
  }
  function Ma() {
    var r;
    return su.test(i.charAt(o)) ? (r = i.charAt(o), o++) : (r = e, k === 0 && R(au)), r;
  }
  function Ga() {
    var r;
    return r = xi(), r === e && (ou.test(i.charAt(o)) ? (r = i.charAt(o), o++) : (r = e, k === 0 && R(lu))), r;
  }
  function xi() {
    var r;
    return k++, cu.test(i.charAt(o)) ? (r = i.charAt(o), o++) : (r = e, k === 0 && R(uu)), k--, r === e && k === 0 && R(hu), r;
  }
  function dt() {
    var r, l;
    return r = o, fu.test(i.charAt(o)) ? (l = i.charAt(o), o++) : (l = e, k === 0 && R(du)), l !== e && (U = r, l = gu(l)), r = l, r;
  }
  function nr() {
    var r;
    return i.charCodeAt(o) === 34 ? (r = yi, o++) : (r = e, k === 0 && R(wi)), r;
  }
  function W() {
    var r, l;
    for (r = [], l = ti(), l === e && (l = ar()); l !== e; )
      r.push(l), l = ti(), l === e && (l = ar());
    return r;
  }
  function $i() {
    var r, l;
    if (r = [], l = ti(), l === e && (l = ar()), l !== e)
      for (; l !== e; )
        r.push(l), l = ti(), l === e && (l = ar());
    else
      r = e;
    return r;
  }
  function If() {
    var r, l, d;
    for (k++, r = o, l = [], d = X(); d !== e; )
      l.push(d), d = X();
    return l !== e ? (d = sr(), d !== e ? (l = [l, d], r = l) : (o = r, r = e)) : (o = r, r = e), k--, r === e && (l = e, k === 0 && R(pu)), r;
  }
  function Df() {
    var r;
    return i.charCodeAt(o) === 9 ? (r = mu, o++) : (r = e, k === 0 && R(_u)), r;
  }
  function Uf() {
    var r, l, d, g;
    if (r = o, i.substr(o, 2) === qs ? (l = qs, o += 2) : (l = e, k === 0 && R(vu)), l !== e) {
      for (d = [], Qs.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Js)); g !== e; )
        d.push(g), Qs.test(i.charAt(o)) ? (g = i.charAt(o), o++) : (g = e, k === 0 && R(Js));
      d !== e ? (l = [l, d], r = l) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function Bf() {
    var r, l, d, g, w, x;
    if (r = o, i.substr(o, 2) === Zs ? (l = Zs, o += 2) : (l = e, k === 0 && R(bu)), l !== e) {
      for (d = [], g = o, w = o, k++, i.substr(o, 2) === qt ? (x = qt, o += 2) : (x = e, k === 0 && R(Sn)), k--, x === e ? w = void 0 : (o = w, w = e), w !== e ? (i.length > o ? (x = i.charAt(o), o++) : (x = e, k === 0 && R(Qi)), x !== e ? (w = [w, x], g = w) : (o = g, g = e)) : (o = g, g = e); g !== e; )
        d.push(g), g = o, w = o, k++, i.substr(o, 2) === qt ? (x = qt, o += 2) : (x = e, k === 0 && R(Sn)), k--, x === e ? w = void 0 : (o = w, w = e), w !== e ? (i.length > o ? (x = i.charAt(o), o++) : (x = e, k === 0 && R(Qi)), x !== e ? (w = [w, x], g = w) : (o = g, g = e)) : (o = g, g = e);
      d !== e ? (i.substr(o, 2) === qt ? (g = qt, o += 2) : (g = e, k === 0 && R(Sn)), g !== e ? (l = [l, d, g], r = l) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    return r;
  }
  function ti() {
    var r;
    return k++, r = Uf(), r === e && (r = Bf()), k--, r === e && k === 0 && R(yu), r;
  }
  function sr() {
    var r;
    return k++, i.substr(o, 2) === ea ? (r = ea, o += 2) : (r = e, k === 0 && R(Cu)), r === e && (i.charCodeAt(o) === 10 ? (r = ta, o++) : (r = e, k === 0 && R(ia))), k--, r === e && k === 0 && R(wu), r;
  }
  function ar() {
    var r;
    return k++, Eu.test(i.charAt(o)) ? (r = i.charAt(o), o++) : (r = e, k === 0 && R(xu)), k--, r === e && k === 0 && R(Su), r;
  }
  function X() {
    var r;
    return i.charCodeAt(o) === 32 ? (r = $u, o++) : (r = e, k === 0 && R(ku)), r;
  }
  function Je() {
    var r;
    return i.charCodeAt(o) === 44 ? (r = Ys, o++) : (r = e, k === 0 && R(Ks)), r;
  }
  function jf() {
    var r, l;
    return r = o, i.charCodeAt(o) === 35 ? (l = Pu, o++) : (l = e, k === 0 && R(Tu)), l !== e && (U = r, l = Au()), r = l, r;
  }
  function ki() {
    var r, l, d, g;
    if (k++, r = o, i.charCodeAt(o) === 34 ? (l = yi, o++) : (l = e, k === 0 && R(wi)), l !== e) {
      for (d = [], g = Ia(); g !== e; )
        d.push(g), g = Ia();
      d !== e ? (i.charCodeAt(o) === 34 ? (g = yi, o++) : (g = e, k === 0 && R(wi)), g !== e ? (U = r, l = ra(d), r = l) : (o = r, r = e)) : (o = r, r = e);
    } else
      o = r, r = e;
    if (r === e) {
      if (r = o, i.substr(o, 3) === Qt ? (l = Qt, o += 3) : (l = e, k === 0 && R(En)), l !== e) {
        for (d = [], g = Ua(); g !== e; )
          d.push(g), g = Ua();
        d !== e ? (i.substr(o, 3) === Qt ? (g = Qt, o += 3) : (g = e, k === 0 && R(En)), g !== e ? (U = r, l = Nu(d), r = l) : (o = r, r = e)) : (o = r, r = e);
      } else
        o = r, r = e;
      if (r === e)
        if (r = o, i.charCodeAt(o) === 39 ? (l = xn, o++) : (l = e, k === 0 && R($n)), l !== e) {
          for (d = [], g = Da(); g !== e; )
            d.push(g), g = Da();
          d !== e ? (i.charCodeAt(o) === 39 ? (g = xn, o++) : (g = e, k === 0 && R($n)), g !== e ? (U = r, l = ra(d), r = l) : (o = r, r = e)) : (o = r, r = e);
        } else
          o = r, r = e;
    }
    return k--, r === e && (l = e, k === 0 && R(Ou)), r;
  }
  function Ia() {
    var r, l, d;
    return r = o, i.charCodeAt(o) === 92 ? (l = Ci, o++) : (l = e, k === 0 && R(Si)), l !== e ? (i.charCodeAt(o) === 34 ? (d = yi, o++) : (d = e, k === 0 && R(wi)), d !== e ? (U = r, l = Ru(), r = l) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = o, k++, i.charCodeAt(o) === 34 ? (d = yi, o++) : (d = e, k === 0 && R(wi)), k--, d === e ? l = void 0 : (o = l, l = e), l !== e ? (d = Fn(), d !== e ? (U = r, l = kn(), r = l) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function Da() {
    var r, l, d;
    return r = o, i.substr(o, 2) === Ji ? (l = Ji, o += 2) : (l = e, k === 0 && R(na)), l !== e && (U = r, l = sa()), r = l, r === e && (r = o, l = o, k++, i.charCodeAt(o) === 39 ? (d = xn, o++) : (d = e, k === 0 && R($n)), k--, d === e ? l = void 0 : (o = l, l = e), l !== e ? (d = Fn(), d !== e ? (U = r, l = kn(), r = l) : (o = r, r = e)) : (o = r, r = e)), r;
  }
  function Ua() {
    var r, l, d, g;
    if (r = o, i.substr(o, 2) === Ji ? (l = Ji, o += 2) : (l = e, k === 0 && R(na)), l !== e && (U = r, l = sa()), r = l, r === e) {
      if (r = o, i.charCodeAt(o) === 92 ? (l = Ci, o++) : (l = e, k === 0 && R(Si)), l !== e) {
        if (d = [], i.charCodeAt(o) === 92 ? (g = Ci, o++) : (g = e, k === 0 && R(Si)), g !== e)
          for (; g !== e; )
            d.push(g), i.charCodeAt(o) === 92 ? (g = Ci, o++) : (g = e, k === 0 && R(Si));
        else
          d = e;
        d !== e ? (U = r, l = Fu(d), r = l) : (o = r, r = e);
      } else
        o = r, r = e;
      r === e && (r = o, i.charCodeAt(o) === 92 ? (l = Ci, o++) : (l = e, k === 0 && R(Si)), l !== e ? (i.charCodeAt(o) === 10 ? (d = ta, o++) : (d = e, k === 0 && R(ia)), d === e && (d = null), d !== e ? (U = r, l = Lu(), r = l) : (o = r, r = e)) : (o = r, r = e), r === e && (r = o, l = o, k++, i.substr(o, 3) === Qt ? (d = Qt, o += 3) : (d = e, k === 0 && R(En)), k--, d === e ? l = void 0 : (o = l, l = e), l !== e ? (d = Fn(), d !== e ? (U = r, l = kn(), r = l) : (o = r, r = e)) : (o = r, r = e)));
    }
    return r;
  }
  function Fn() {
    var r;
    return i.length > o ? (r = i.charAt(o), o++) : (r = e, k === 0 && R(Qi)), r;
  }
  function Vf() {
    var r, l;
    return r = o, i.substr(o, 4).toLowerCase() === Mu ? (l = i.substr(o, 4), o += 4) : (l = e, k === 0 && R(Gu)), l === e && (i.substr(o, 5).toLowerCase() === Iu ? (l = i.substr(o, 5), o += 5) : (l = e, k === 0 && R(Du)), l === e && (i.substr(o, 4).toLowerCase() === zi ? (l = i.substr(o, 4), o += 4) : (l = e, k === 0 && R(J)))), l !== e && (U = r, l = Uu(l)), r = l, r;
  }
  function Hf() {
    var r, l, d;
    return r = o, i.charCodeAt(o) === 45 ? (l = Hs, o++) : (l = e, k === 0 && R(Ws)), l === e && (l = null), l !== e ? (d = Wf(), d === e && (d = zf()), d !== e ? (U = r, l = Bu(l, d), r = l) : (o = r, r = e)) : (o = r, r = e), r;
  }
  function Wf() {
    var r, l, d, g, w;
    if (r = o, l = [], Jt.test(i.charAt(o)) ? (d = i.charAt(o), o++) : (d = e, k === 0 && R(Zt)), d !== e)
      for (; d !== e; )
        l.push(d), Jt.test(i.charAt(o)) ? (d = i.charAt(o), o++) : (d = e, k === 0 && R(Zt));
    else
      l = e;
    if (l !== e)
      if (i.charCodeAt(o) === 46 ? (d = Ct, o++) : (d = e, k === 0 && R(St)), d !== e) {
        if (g = [], Jt.test(i.charAt(o)) ? (w = i.charAt(o), o++) : (w = e, k === 0 && R(Zt)), w !== e)
          for (; w !== e; )
            g.push(w), Jt.test(i.charAt(o)) ? (w = i.charAt(o), o++) : (w = e, k === 0 && R(Zt));
        else
          g = e;
        g !== e ? (U = r, l = ju(l, g), r = l) : (o = r, r = e);
      } else
        o = r, r = e;
    else
      o = r, r = e;
    return r;
  }
  function zf() {
    var r, l, d;
    if (r = o, l = [], Jt.test(i.charAt(o)) ? (d = i.charAt(o), o++) : (d = e, k === 0 && R(Zt)), d !== e)
      for (; d !== e; )
        l.push(d), Jt.test(i.charAt(o)) ? (d = i.charAt(o), o++) : (d = e, k === 0 && R(Zt));
    else
      l = e;
    return l !== e && (U = r, l = Vu(l)), r = l, r;
  }
  var Be = {
    schemas: [],
    tables: [],
    refs: [],
    enums: [],
    tableGroups: [],
    aliases: [],
    project: {}
  }, Ba = 0;
  function ja(r) {
    if (r === "<>") return ["*", "*"];
    if (r === ">") return ["*", "1"];
    if (r === "<") return ["1", "*"];
    if (r === "-") return ["1", "1"];
  }
  if (er = s(), er !== e && o === i.length)
    return er;
  throw er !== e && o < i.length && R(zu()), Ku(Pn, ot < i.length ? i.charAt(ot) : null, ot < i.length ? tr(ot, ot + 1) : tr(ot, ot));
}
var B6 = {
  SyntaxError: Dt,
  parse: p6
};
export {
  M6 as E,
  $6 as G,
  G6 as K,
  P6 as L,
  A6 as P,
  k6 as R,
  O6 as S,
  T6 as T,
  F0 as a,
  I6 as b,
  D6 as c,
  L6 as d,
  U6 as e,
  x6 as f,
  B6 as g,
  t2 as r
};
