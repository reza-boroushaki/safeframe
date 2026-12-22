/*! Copyright Mobkoi 2026 (v5.5.1) */
const G = {
  container: "SwipeContainer",
  content: "SwipeContent",
  scene: "Animation",
  sections: 3,
  instructionGroup: "Instructions-group",
  instructionScene: "Instructions",
  dragSensitivity: 1,
  easingDuration: 600,
  directionThreshold: 10,
  momentumMultiplier: 300,
  instructionThreshold: 0,
  engagementThreshold: 50,
  edgeTolerance: 5,
  directionTolerance: 50,
  viewTimeSeconds: [5, 10, 15, 20]
};
class K {
  constructor(t) {
    this.log = t.enter("SafeFrameUtil");
  }
  check() {
    const t = {}, e = typeof window < "u" && window.location && typeof window.location.href == "string" ? window.location.href : "", i = typeof creative < "u" && creative?.adapter && creative.adapter.safeFrameDetected || !1, s = /googlesyndication/i.test(e) || /safeframe/i.test(e);
    if (t.detected = !!(i || s), typeof window < "u")
      try {
        t.apiObject = typeof window.$sf < "u" ? window.$sf : window.parent.$sf;
      } catch (n) {
        this.log.debug("SafeFrameUtil", "cannot access window.parent.$sf", n), t.apiObject = typeof window.$sf < "u" ? window.$sf : void 0;
      }
    else
      t.apiObject = void 0;
    return t.usable = t.apiObject && t.apiObject.ext && (typeof t.apiObject.ext.inViewPercentage == "function" || typeof t.apiObject.ext.geom == "function"), t.passed = t.detected && t.apiObject && t.usable, t;
  }
  /**
   * Returns the SafeFrame API object if available, otherwise null
   * @returns {Object|null} SafeFrame API object if available, otherwise null
   */
  get() {
    return this.check().apiObject || null;
  }
  apiExists() {
    try {
      return !!window.$sf || typeof window.parent.$sf == "object";
    } catch (t) {
      return this.log.debug("SafeFrameUtil", "no apiExists", t), !1;
    }
  }
  configExists() {
    try {
      const t = window.sf_ || window.parent.sf_;
      return typeof t == "object" && t.cfg && typeof t.cfg.reportCreativeGeometry < "u" ? "true-geom:" + t.cfg.reportCreativeGeometry : typeof t == "object";
    } catch (t) {
      return this.log.debug("SafeFrameUtil", "no configExists", t), !1;
    }
  }
}
class T extends Error {
  constructor(t, e = void 0) {
    super(t), this.name = new.target.name, this.cause = typeof e == "string" ? new T(e, void 0) : e;
  }
  toString() {
    return super.toString() + (this.cause ? `
	because of:
` + this.cause.toString() : "");
  }
}
class b {
  constructor(t) {
    this.name = t;
  }
  get prefix() {
    const t = this.name ? `[${this.name}]` : "";
    return this.parent ? this.parent.prefix + t : t;
  }
  log(...t) {
    console.debug(this.prefix, ...t);
  }
  debug(...t) {
    return this.log(...t);
  }
  warn(...t) {
    console.warn(this.prefix, ...t);
  }
  error(...t) {
    console.error(this.prefix, ...t);
  }
  enter(t) {
    return this.add(new b(t));
  }
  add(t) {
    return t.parent = this, t;
  }
}
const F = new b("MOBKOI");
class q {
  constructor(t, e) {
    this.currentWindow = t, this.log = e;
  }
  /** Sends with `navigator.sendBeacon`, or an image request when the beacon is unavailable, refused or throws. */
  sendBeacon(t) {
    try {
      if (this.currentWindow.navigator?.sendBeacon?.(t))
        return !0;
    } catch (e) {
      this.log.debug("sendBeacon failed, falling back to an image", e);
    }
    return this.sendBeaconImage(t);
  }
  sendBeaconImage(t) {
    try {
      const e = this.currentWindow.Image;
      return e ? (new e().src = t, !0) : !1;
    } catch (e) {
      return this.log.debug("Image request failed", e), !1;
    }
  }
}
const H = new q(globalThis, F.enter("HttpUtil")), m = class m extends b {
  constructor(t, e) {
    super(t), this.options = e;
  }
  get endpoint() {
    return this.options.errorEndpoint ?? m.defaultEndpoint;
  }
  /** Completes where errors are reported. Undefined values keep the current ones. */
  configure(t) {
    this.options.errorEndpoint = t.errorEndpoint ?? this.options.errorEndpoint, this.options.impressionId = t.impressionId ?? this.options.impressionId;
  }
  error(...t) {
    super.error(...t), this.report(t);
  }
  enter(t) {
    return this.add(new m(t, this.options));
  }
  report(t) {
    try {
      const e = t.find((s) => s instanceof Error), i = new URLSearchParams({
        level: "error",
        impression_id: this.options.impressionId ?? "",
        domain: globalThis.location?.hostname ?? "",
        url: globalThis.location?.href ?? "",
        message: [this.prefix, ...t.filter((s) => s !== e).map(String)].join(" "),
        error: e?.toString() ?? "",
        detail: e?.stack ?? "",
        env: globalThis.navigator?.userAgent ?? ""
      });
      H.sendBeacon(`${this.endpoint}/log?${i}`);
    } catch (e) {
      this.debug("Could not report the error", e);
    }
  }
};
m.defaultEndpoint = "https://client-err.mobkoi.com";
let P = m;
const B = new P("Celtra", { errorEndpoint: void 0, impressionId: void 0 });
F.add(B);
const S = B;
class p extends T {
}
const l = class l {
  constructor(t) {
    this.options = t;
  }
  get endpoint() {
    return this.options.endpoint ?? this.runtimeParam(l.endpointParam) ?? l.defaults.endpoint;
  }
  get errorEndpoint() {
    return this.options.errorEndpoint ?? this.runtimeParam(l.errorEndpointParam);
  }
  // leftover for video package
  get impressionId() {
    return this.options.impressionId ?? this.runtimeParam(l.impressionIdParam) ?? (typeof creative < "u" ? creative?.sessionId : void 0);
  }
  get pixelFallback() {
    return this.options.pixelFallback ?? l.defaults.pixelFallback;
  }
  get log() {
    return this.options.log ?? l.defaults.log();
  }
  /** Completes the configuration in place. Later values win, undefined ones leave the current one. */
  update(t) {
    const e = Object.keys(t).reduce((i, s) => {
      const n = t[s];
      return n !== void 0 && (i[s] = n), i;
    }, {});
    this.options = { ...this.options, ...e };
  }
  runtimeParam(t) {
    const i = (typeof creative < "u" ? creative : void 0)?.runtimeParams?.[t];
    return typeof i == "string" && i ? i : void 0;
  }
};
l.endpointParam = "externalSignalTrackerURI", l.impressionIdParam = "externalSessionId", l.errorEndpointParam = "externalClientErrorURI", l.defaults = {
  endpoint: "https://events.mobkoi.com/engagement",
  pixelFallback: !0,
  log: () => new b("mbk")
};
let f = l;
class X {
  constructor(t) {
    this.options = t, this.creative = this.resolveCreative(t.creative), this.screen = this.resolveScreen(t.screen), this.unit = this.resolveUnit(t.unit), this.ctx = this.resolveCtx(t.ctx);
  }
  get impressionId() {
    return this.options.impressionId ?? this.runtimeParam(f.impressionIdParam) ?? this.creative.sessionId;
  }
  get endpoint() {
    return this.options.mbkTracking?.endpoint ?? this.trackingSetting("endpoint") ?? this.runtimeParam(f.endpointParam);
  }
  get errorEndpoint() {
    return this.options.mbkTracking?.errorEndpoint ?? this.trackingSetting("errorEndpoint") ?? this.runtimeParam(f.errorEndpointParam);
  }
  resolveCreative(t) {
    const e = t ?? this.readGlobal("creative");
    if (!e)
      throw new p('Celtra context: "creative" not found');
    return e;
  }
  resolveScreen(t) {
    if (this.isCeltraScreen(t))
      return t;
    if (typeof this.creative.getScreen == "function") {
      const i = this.creative.getScreen();
      if (this.isCeltraScreen(i))
        return i;
    }
    const e = this.readGlobal("screen");
    if (this.isCeltraScreen(e))
      return e;
    throw new p('Celtra context: "screen" not found');
  }
  resolveUnit(t) {
    const e = t ?? this.creative.getUnit?.() ?? this.screen.getUnit?.() ?? this.readGlobal("unit");
    if (!e)
      throw new p('Celtra context: "unit" not found');
    return e;
  }
  resolveCtx(t) {
    const e = t ?? this.readGlobal("ctx") ?? this.readGlobal("mbkCtx");
    return e || !this.screen || typeof ActionContext > "u" ? e : new ActionContext(this.screen, {
      certainlyNotCausedByUserBehavior: !1,
      consideredUserInitiatedByBrowser: !1
    });
  }
  runtimeParam(t) {
    const e = this.creative.runtimeParams?.[t];
    return typeof e == "string" && e ? e : void 0;
  }
  trackingSetting(t) {
    const e = this.creative.runtimeParams?.mbkTracking;
    if (this.isTrackingSettings(e)) {
      const i = e[t];
      return typeof i == "string" && i ? i : void 0;
    }
  }
  isTrackingSettings(t) {
    return !!(t && typeof t == "object");
  }
  isCeltraScreen(t) {
    return !!(t && typeof t.find == "function");
  }
  readGlobal(t) {
    return globalThis[t];
  }
}
const d = class d {
  static deepMerge(t, e) {
    const i = { ...t };
    for (const s of Object.keys(e)) {
      const n = e[s], o = t[s];
      n !== void 0 && (d.isPlainObject(o) && d.isPlainObject(n) ? i[s] = d.deepMerge(
        o,
        n
      ) : i[s] = n);
    }
    return i;
  }
  /**
   * Split a dot path into own-property segments.
   * Returns null when the path is empty, too long, or could reach the prototype chain.
   */
  static parsePath(t) {
    if (typeof t != "string" || t.length === 0 || t.length > 200)
      return null;
    const e = t.split(".");
    for (const i of e)
      if (i.length === 0 || d.forbiddenPathSegment(i) || !/^[A-Za-z0-9_$-]+$/.test(i))
        return null;
    return e;
  }
  /** Read an own property chain. Returns {@link ObjectUtil.missing} when any segment is absent. */
  static readPath(t, e) {
    let i = t;
    for (const s of e) {
      if (d.forbiddenPathSegment(s) || i === null || typeof i != "object" && typeof i != "function" || !Object.prototype.hasOwnProperty.call(i, s))
        return d.missing;
      i = i[s];
    }
    return i;
  }
  static isPlainObject(t) {
    return typeof t == "object" && t !== null && !Array.isArray(t) && Object.getPrototypeOf(t) === Object.prototype;
  }
  /** True when `key` is an own property of `object` (not inherited). */
  static hasOwn(t, e) {
    return Object.prototype.hasOwnProperty.call(t, e);
  }
  /**
   * Own-property boolean read. Missing key → `null`.
   * String `"true"` / `"false"` (Celtra params) are coerced; other strings are false.
   */
  static hasBool(t, e) {
    if (!d.hasOwn(t, e))
      return null;
    const i = t[e];
    return typeof i == "string" ? i === "true" : i;
  }
  static forbiddenPathSegment(t) {
    return t === "__proto__" || t === "prototype" || t === "constructor";
  }
};
d.missing = /* @__PURE__ */ Symbol("missing");
let k = d;
const v = class v {
  init(t) {
    const e = S.enter(this.name);
    try {
      const i = new X(t);
      S.configure({ errorEndpoint: i.errorEndpoint, impressionId: i.impressionId });
      const s = this.registryKey(i), n = v.registry.get(s);
      if (n)
        return e.debug("already initialized"), n;
      const o = k.deepMerge(this.defaultConfig, t), u = this.create(i, o);
      return v.registry.set(s, u), u.start(), u;
    } catch (i) {
      e.error(i);
    }
  }
  /** Override to choose the singleton key (default: one instance per unit). */
  registryKey(t) {
    return t.unit ?? t.screen;
  }
};
v.registry = /* @__PURE__ */ new WeakMap();
let $ = v;
class Y extends p {
  constructor(t) {
    super(`"${t}" DOM node not found`), this.viewName = t;
  }
}
class Q extends p {
  constructor(t) {
    super(`"${t}" not found`), this.viewName = t;
  }
}
class Z {
  constructor(t) {
    this.screen = t;
  }
  /** @throws ViewNotFoundError when the creative has no view of that name. */
  view(t) {
    const e = this.screen.find(t);
    if (!e)
      throw new Q(t);
    return e;
  }
  /** @throws ViewNotFoundError when there is no such view, ViewNodeNotFoundError when it has no DOM node. */
  node(t) {
    const e = this.view(t).node;
    if (!e)
      throw new Y(t);
    return e;
  }
}
const j = (r) => {
  const t = r.style.transform || getComputedStyle(r).transform || "", e = t.match(/translate3d\(\s*(-?\d+(?:\.\d+)?)px,\s*(-?\d+(?:\.\d+)?)px/i);
  if (e)
    return { x: parseFloat(e[1] ?? "0"), y: parseFloat(e[2] ?? "0") };
  const i = t.match(/translate\(\s*(-?\d+(?:\.\d+)?)px,\s*(-?\d+(?:\.\d+)?)px/i);
  if (i)
    return { x: parseFloat(i[1] ?? "0"), y: parseFloat(i[2] ?? "0") };
  const s = t.match(/matrix\(([^)]+)\)/i);
  if (s) {
    const n = (s[1] ?? "").split(",").map((o) => parseFloat(o.trim()));
    return { x: n[4] ?? 0, y: n[5] ?? 0 };
  }
  return { x: 0, y: 0 };
}, L = {
  name: "horizontal",
  defaultTouchAction: "pan-y",
  // let vertical page-scroll pass through natively
  getPrimary: (r) => r,
  getCross: (r, t) => t,
  getTranslate: (r) => j(r).x,
  setTranslate: (r, t) => {
    r.style.transform = `translate3d(${t}px, 0, 0)`;
  },
  measureViewport: (r) => r.offsetWidth || r.parentElement?.offsetWidth || 320,
  measureContent: (r) => r.getBoundingClientRect().width
}, J = {
  name: "vertical",
  defaultTouchAction: "pan-x",
  // let horizontal scroll pass through natively
  getPrimary: (r, t) => t,
  getCross: (r) => r,
  getTranslate: (r) => j(r).y,
  setTranslate: (r, t) => {
    r.style.transform = `translate3d(0, ${t}px, 0)`;
  },
  measureViewport: (r) => r.offsetHeight || r.parentElement?.offsetHeight || 320,
  measureContent: (r) => r.getBoundingClientRect().height
};
class _ {
  constructor() {
    this.listeners = {};
  }
  on(t, e) {
    const i = this.listeners[t] ?? /* @__PURE__ */ new Set();
    return i.add(e), this.listeners[t] = i, () => this.off(t, e);
  }
  off(t, e) {
    this.listeners[t]?.delete(e);
  }
  emit(t, e) {
    this.listeners[t]?.forEach((i) => i(e));
  }
  removeAllListeners() {
    this.listeners = {};
  }
}
const tt = (r) => Math.pow(r - 1, 3) + 1, x = (r, t, e) => Math.min(Math.max(r, t), e);
class C extends _ {
  constructor(t, e, i = {}) {
    super(), this.active = !1, this.startPrimary = 0, this.startCross = 0, this.startOffset = 0, this.currentOffset = 0, this.lockedTo = null, this.axisLockFired = !1, this.minScroll = 0, this.maxScroll = 0, this.viewportSize = 0, this.samples = [], this.rafId = 0, this.activePointerId = null, this.container = t, this.content = e, this.axis = i.axis ?? L, this.dragSensitivity = i.dragSensitivity ?? 1, this.easingDuration = i.easingDuration ?? 600, this.axisLockThreshold = i.axisLockThreshold ?? 10, this.getBoundsOverride = i.getBounds, this.getViewportSize = i.getViewportSize, this.container.style.touchAction = i.touchAction ?? this.axis.defaultTouchAction, this.content.style.willChange = "transform", this.onPointerDown = this.onPointerDown.bind(this), this.onPointerMove = this.onPointerMove.bind(this), this.onPointerUp = this.onPointerUp.bind(this), this.recalculateBounds(), this.enable();
  }
  /** Convenience factory: `SwipeDetector.horizontal(container, content, options)`. */
  static horizontal(t, e, i = {}) {
    return new C(t, e, { ...i, axis: L });
  }
  /** Convenience factory: `SwipeDetector.vertical(container, content, options)`. */
  static vertical(t, e, i = {}) {
    return new C(t, e, { ...i, axis: J });
  }
  /** (Re)attaches the pointerdown listener. Called automatically by the constructor. */
  enable() {
    this.container.addEventListener("pointerdown", this.onPointerDown);
  }
  /** Detaches all listeners and stops any running animation, without discarding subscribers. */
  disable() {
    this.container.removeEventListener("pointerdown", this.onPointerDown), this.detachMoveListeners(), this.stopAnimation();
  }
  /** Fully tears down the detector: disables it and clears all event subscribers. */
  destroy() {
    this.disable(), this.removeAllListeners();
  }
  /** Re-measure container/content size along the drag axis, e.g. after a resize. */
  recalculateBounds() {
    const t = this.getBoundsOverride?.();
    if (this.viewportSize = this.getViewportSize?.() ?? this.axis.measureViewport(this.container), t) {
      this.minScroll = t.min, this.maxScroll = t.max;
      return;
    }
    const e = this.axis.measureContent(this.content);
    this.maxScroll = 0, this.minScroll = Math.min(0, -(e - this.viewportSize));
  }
  /** Animates to a given 0-based index, assuming `sectionCount` equal-size sections. */
  scrollToIndex(t, e) {
    if (e <= 0)
      return;
    const i = x(t, 0, e - 1), s = Math.max(e - 1, 1), n = this.minScroll * (i / s);
    this.animateTo(n);
  }
  /** Current progress snapshot, useful for reading state without waiting for an event. */
  get progress() {
    return this.buildProgress();
  }
  buildProgress() {
    const t = Math.abs(this.currentOffset), e = Math.abs(this.minScroll);
    return {
      offset: t,
      max: e,
      viewport: this.viewportSize,
      rawOffset: this.currentOffset,
      percent: e > 0 ? x(t / e, 0, 1) : 0
    };
  }
  onPointerDown(t) {
    t.pointerType === "mouse" && t.button !== 0 || (this.stopAnimation(), this.recalculateBounds(), this.active = !0, this.lockedTo = null, this.axisLockFired = !1, this.activePointerId = t.pointerId, this.startPrimary = this.axis.getPrimary(t.clientX, t.clientY), this.startCross = this.axis.getCross(t.clientX, t.clientY), this.currentOffset = this.axis.getTranslate(this.content), this.startOffset = this.currentOffset, this.samples = [], this.pushSample(performance.now(), this.currentOffset), this.emit("dragstart", { offset: this.currentOffset }), window.addEventListener("pointermove", this.onPointerMove), window.addEventListener("pointerup", this.onPointerUp), window.addEventListener("pointercancel", this.onPointerUp));
  }
  onPointerMove(t) {
    if (!this.active || t.pointerId !== this.activePointerId)
      return;
    const e = this.axis.getPrimary(t.clientX, t.clientY) - this.startPrimary, i = this.axis.getCross(t.clientX, t.clientY) - this.startCross;
    if (this.lockedTo || (Math.abs(i) > Math.abs(e) && Math.abs(i) > this.axisLockThreshold ? this.lockedTo = "cross" : Math.abs(e) > this.axisLockThreshold && (this.lockedTo = "primary"), this.lockedTo && !this.axisLockFired && (this.axisLockFired = !0, this.emit("axislock", { axis: this.lockedTo }))), this.lockedTo !== "primary")
      return;
    t.cancelable && t.preventDefault();
    const s = this.startOffset + e * this.dragSensitivity, n = x(s, this.minScroll, this.maxScroll);
    this.currentOffset = n, this.axis.setTranslate(this.content, n), this.pushSample(performance.now(), n), this.emit("dragmove", this.buildProgress());
  }
  onPointerUp(t) {
    if (!this.active || t.pointerId !== this.activePointerId || (this.active = !1, this.detachMoveListeners(), this.lockedTo === "cross"))
      return;
    const e = this.computeVelocity(), i = Math.abs(e) > 0.1 ? this.currentOffset + e * 300 : this.currentOffset;
    this.emit("dragend", { ...this.buildProgress(), velocity: e }), this.animateTo(i);
  }
  detachMoveListeners() {
    window.removeEventListener("pointermove", this.onPointerMove), window.removeEventListener("pointerup", this.onPointerUp), window.removeEventListener("pointercancel", this.onPointerUp);
  }
  pushSample(t, e) {
    this.samples.push({ t, offset: e }), this.samples.length > 5 && this.samples.shift();
  }
  computeVelocity() {
    if (this.samples.length < 2)
      return 0;
    const t = this.samples[0], e = this.samples[this.samples.length - 1], i = e.t - t.t;
    return i <= 0 ? 0 : (e.offset - t.offset) / i;
  }
  animateTo(t) {
    const e = x(t, this.minScroll, this.maxScroll), i = this.currentOffset, s = e - i, n = performance.now();
    this.stopAnimation();
    const o = (u) => {
      const y = u - n, g = Math.min(y / this.easingDuration, 1), W = tt(g);
      this.currentOffset = i + s * W, this.axis.setTranslate(this.content, this.currentOffset), this.emit("settle", this.buildProgress()), g < 1 ? this.rafId = requestAnimationFrame(o) : (this.rafId = 0, this.emit("settled", this.buildProgress()));
    };
    this.rafId = requestAnimationFrame(o);
  }
  stopAnimation() {
    this.rafId && cancelAnimationFrame(this.rafId), this.rafId = 0;
  }
}
class D {
  static lerp(t, e, i) {
    return t + (e - t) * i;
  }
  static map(t, e, i, s, n) {
    return i + (s - i) * ((n - t) / (e - t));
  }
  static clamp(t, e, i) {
    return Math.min(Math.max(i, t), e);
  }
}
class R {
  constructor(t) {
    this.scope = t.scope, this.userInitiated = t.userInitiated;
  }
}
class V extends R {
  constructor(t, e) {
    super(t), this.actionContext = e, this.fireLegacyEvent = t.fireLegacyEvent;
  }
}
class M {
  constructor(t) {
    this.name = "celtra", this.log = t.enter("MbkCeltraChannel");
  }
  static actionContextOf(t) {
    return t instanceof V ? t.actionContext : void 0;
  }
  emit(t, e) {
    if (!t.legacyEvent)
      return !1;
    if (e instanceof V && !e.fireLegacyEvent)
      return this.log.debug("Celtra reports", t.legacyEvent, "itself, not fired"), !1;
    const i = typeof Creative < "u" ? Creative : void 0;
    if (typeof i?.trackCustomEventAction != "function")
      return this.log.debug("Creative API unavailable, no Celtra event for", t.legacyEvent), !1;
    const s = M.actionContextOf(e);
    if (!s)
      return this.log.warn("No ActionContext on the cause of", t.legacyEvent), !1;
    const n = t.legacyEvent;
    return i.trackCustomEventAction(s, { name: n }, () => this.log.debug("Celtra event accepted:", n)), !0;
  }
}
class et {
  constructor(t, e, i) {
    this.key = t, this.initiator = i, this.log = e.enter(`MbkCeltraContexts(${t})`);
  }
  /** Completes what the contexts are built from, when the script registers again. */
  useInitiator(t) {
    t && (this.initiator = t);
  }
  /**
   * The context for a cause of that nature: a fresh one when the cause is a user gesture, the
   * memoised passive one otherwise. See the class documentation for why they differ.
   */
  forCause(t) {
    if (t)
      return this.create(!0);
    const e = this.passive;
    if (e)
      return e;
    const i = this.create(!1);
    return i && (this.passive = i), i;
  }
  create(t) {
    const e = globalThis, i = this.initiator ?? e.screen ?? e.unit;
    if (typeof e.ActionContext == "function" && i)
      try {
        return new e.ActionContext(i, {
          certainlyNotCausedByUserBehavior: !t,
          consideredUserInitiatedByBrowser: t
        });
      } catch (s) {
        this.log.warn("Could not create an ActionContext, falling back to the ambient one", s);
      }
    return e.mbkCtx ?? e.ctx;
  }
}
const A = {
  fps: 10,
  threshold: { standard: 0.5, large: 0.3 }
};
class it {
  constructor(t, e, i) {
    this.mode = null, this.threshold = null, this.state = null, this.previousState = !1, this.active = !1, this.config = A, this.hasInit = !1;
    const s = i === void 0, n = s ? {} : t, o = s ? t : e, u = s ? e : i;
    this.log = u.enter("MbkIsViewable"), this.safeFrameUtil = new K(this.log), this.config = k.deepMerge(A, n), this.callbacks = Array.isArray(o) ? o : [o], this.calculateThreshold = this.calculateThreshold.bind(this), this.init = this.init.bind(this), this.read = this.read.bind(this), this.threshold = this.calculateThreshold();
    const y = this.resolveUnit(), g = y?.currentVariant ?? y;
    g?.on && g.on("resize", () => {
      this.threshold = this.calculateThreshold();
    });
  }
  /**
   * Resolves the CreativeUnit for viewability detection.
   * Prefers config.unit (passed from Cpx.setup) over globalThis.unit
   */
  resolveUnit() {
    return this.config.unit ?? globalThis.unit;
  }
  setupWebInView(t) {
    if (!t?.inView?.active)
      return !1;
    this.mode = "webInView";
    const e = this.calcState.bind(this);
    return this.start = () => {
      this.active || t.inView.on("areaInViewRatioChanged", e), this.calcState(t.inView.areaInViewRatio), this.active = !0;
    }, this.stop = () => {
      t.inView.off("areaInViewRatioChanged", e), this.active = !1;
    }, !0;
  }
  setupMraid(t) {
    if (!t || typeof t != "object" || typeof t.getVersion != "function")
      return !1;
    const e = Number.parseInt(t.getVersion(), 10);
    this.mode = e >= 3 ? "mraidExposureChange" : "mraidIsViewable";
    const i = this.calcState.bind(this);
    return this.start = () => {
      !this.active && (this.mode === "mraidExposureChange" || this.mode === "mraidIsViewable") && (this.mode === "mraidExposureChange" ? t.addEventListener("exposureChange", i) : t.addEventListener("viewableChange", i)), this.active || (this.intervalCount = 0, this.interval = setInterval(() => {
        this.calcState(t.isViewable()), ++this.intervalCount >= 60 && clearInterval(this.interval);
      }, 500)), this.calcState(t.isViewable()), this.active = !0;
    }, this.stop = () => {
      this.mode === "mraidExposureChange" ? t.removeEventListener("exposureChange", i) : t.removeEventListener("viewableChange", i), this.interval && clearInterval(this.interval), this.active = !1;
    }, !0;
  }
  setupSafeFrame() {
    return this.safeFrameUtil.check().passed ? (this.mode = "safeFrame", this.start = () => {
      const e = this.safeFrameUtil.check().apiObject;
      if (!this.active) {
        if (typeof e.ext.inViewPercentage == "function")
          this.interval = setInterval(
            () => this.calcState(e.ext.inViewPercentage()),
            1e3 / this.config.fps
          ), this.calcState(e.ext.inViewPercentage());
        else if (typeof e.ext.geom == "function") {
          const i = () => {
            const s = e.ext.geom().self;
            return s.iv || s.h * s.yiv * (s.w * s.xiv) / (s.h * s.w);
          };
          this.interval = setInterval(() => this.calcState(i()), 1e3 / this.config.fps), this.calcState(i());
        }
        this.active = !0;
      }
    }, this.stop = () => {
      clearInterval(this.interval), this.active = !1;
    }, !0) : !1;
  }
  setupDetectionFailed() {
    if (this.log.warn("No valid viewability detector found, the ad is assumed viewable"), this.config.onLegacyEvent)
      try {
        this.config.onLegacyEvent("cpx-detectionFailed");
      } catch (t) {
        this.log.debug("Failed to track detection failure event", t);
      }
    this.mode = "detectionFailed", this.start = () => {
      this.active || (this.state = !0, this.previousState = !1, this.callbacks.forEach((t) => {
        t && typeof t == "function" && t(!0);
      }), this.active = !0);
    }, this.stop = () => {
      this.active = !1;
    }, this.config.onFailure && typeof this.config.onFailure == "function" && this.config.onFailure();
  }
  /**
   * Initializes the viewability detector.
   *
   * Auto-detects the best available API and configures start/stop methods
   * accordingly. Detection priority:
   * 1. Celtra webInView
   * 2. MRAID (mobile app)
   * 3. SafeFrame (publisher)
   * 4. None available → detectionFailed
   *
   * Only runs once - subsequent calls are ignored.
   *
   * @returns this (for method chaining)
   *
   * @example
   * detector.init().start() // Chain initialization and start
   */
  init() {
    if (this.hasInit)
      return this;
    const t = this.resolveUnit(), e = globalThis.mraid;
    return this.setupWebInView(t) || this.setupMraid(e) || this.setupSafeFrame() || this.setupDetectionFailed(), this.hasInit = !0, this;
  }
  /**
   * Reads the current state of the viewability detector.
   *
   * @returns Object containing all detector state:
   *   - active: Whether detector is currently running
   *   - config: Current configuration
   *   - hasInit: Whether init() has been called
   *   - mode: Detection mode being used
   *   - state: Current viewability state (true/false)
   *   - previousState: Previous viewability state
   *   - threshold: Currently applied threshold value
   */
  read() {
    return {
      active: this.active,
      config: this.config,
      hasInit: this.hasInit,
      mode: this.mode,
      state: this.state,
      previousState: this.previousState,
      threshold: this.threshold
    };
  }
  /**
   * Starts viewability monitoring.
   *
   * This method is replaced during init() with mode-specific implementation.
   * Do not call before init().
   */
  start() {
  }
  /**
   * Stops viewability monitoring.
   *
   * This method is replaced during init() with mode-specific implementation.
   * Clears any active intervals/listeners.
   */
  stop() {
  }
  /**
   * Updates the viewability state and fires callbacks if changed.
   *
   * @param val - New viewability state (true/false/undefined)
   * @returns null if val is undefined
   * @private
   */
  updateState(t) {
    if (t === void 0)
      return null;
    this.previousState = this.state || !1, this.state = t, this.previousState !== this.state && this.callbacks.forEach((e) => {
      e && typeof e == "function" && e(this.state);
    });
  }
  /**
   * Calculates the appropriate viewability threshold based on ad size.
   *
   * IAB standards use different thresholds for large vs. standard ads:
   * - Standard ads (≤242,500px²): 50% visible required
   * - Large ads (>242,500px²): 30% visible required
   *
   * @returns The threshold value (0.3 for large, 0.5 for standard)
   * @private
   *
   * @example
   * // 300x250 = 75,000px² → standard threshold (0.5)
   * // 970x250 = 242,500px² → standard threshold (0.5)
   * // 300x600 = 180,000px² → standard threshold (0.5)
   * // 970x250 = 242,500px² → standard threshold (0.5)
   * // But 971x250 = 242,750px² → large threshold (0.3)
   */
  calculateThreshold() {
    const t = this.resolveUnit(), e = t?.size?.width, i = t?.size?.height;
    return typeof e == "number" && typeof i == "number" ? e * i > 242500 ? this.config.threshold.large : this.config.threshold.standard : this.config.threshold.standard;
  }
  /**
   * Calculates viewability state from a raw value.
   *
   * Handles different value formats based on detection mode:
   * - webInView/safeFrame/mraidExposureChange: Numeric ratio (0-1 or 0-100)
   * - mraidIsViewable: Boolean value
   *
   * Normalizes values to 0-1 range and compares against threshold.
   *
   * @param val - Raw viewability value from API
   * @private
   */
  calcState(t) {
    switch (this.mode) {
      case "webInView":
      case "safeFrame":
      case "mraidExposureChange": {
        const e = t > 1 ? t / 100 : t;
        this.updateState(D.clamp(0, 1, e) >= (this.threshold || 0));
        break;
      }
      case "mraidIsViewable":
        this.updateState(!!t);
        break;
      default:
        this.updateState(!1);
    }
  }
}
class st {
  constructor(t, e) {
    this.unit = t, this.detector = null, this.log = e.enter("MbkCeltraViewability");
  }
  watch(t) {
    if (this.unit === null || this.unit.hasAppearedAtLeastOnce || typeof this.unit.once != "function") {
      this.start(t);
      return;
    }
    this.unit.once("appeared", () => this.start(t));
  }
  stop() {
    this.detector?.stop(), this.detector = null;
  }
  start(t) {
    this.log.debug("Watching the viewability");
    const e = this.unit === null ? {} : { unit: this.unit };
    this.detector = new it(e, t, this.log), this.detector.init().start();
    const { state: i } = this.detector.read();
    i !== !0 && t(i === null);
  }
}
class c {
  /** Dictionary key of a kind, by value: `"view:panel"`. */
  static of(t) {
    return `${t.verb}:${t.role}`;
  }
  /**
   * Deduplication key of one occurrence: everything that identifies it, minus what the library
   * derives, which is the timestamp.
   *
   * A `legacyEvent` counts when the call site supplied one, because it is then part of what the
   * signal says — for a `legacy` signal it is the only thing distinguishing two of them. It is
   * computed before resolution, so a resolved name never reaches here.
   *
   * The emitting script is deliberately not part of it, because deduplication is global to the
   * creative rather than per script.
   */
  static signature(t) {
    return [
      c.of(t),
      c.instance(t),
      c.path(t.scope),
      t.percent,
      t.from,
      t.to,
      t.completed,
      t.mode,
      t.legacyEvent
    ].map((i) => i === void 0 ? "" : String(i)).join("|");
  }
  /**
   * What the signal is about: the role, which instance, and where. Everything but what happened to
   * it, which is the verb and the values.
   *
   * This is what a state is keyed on: two players hold two independent states, and a `play` followed
   * by a `pause` is one subject changing rather than two things happening.
   */
  static subject(t) {
    return [t.role, c.instance(t), c.path(t.scope)].join("|");
  }
  /** `"2"`, `"vidPlayer1"`, or `""` for a singleton such as the unit. */
  static instance(t) {
    return t.index !== void 0 ? String(t.index) : t.name ?? "";
  }
  /** Containment as one string, outermost first: `"panel:2>section:3"`. */
  static path(t) {
    const e = [];
    for (let i = t; i; i = i.scope) {
      const s = c.instance(i);
      e.unshift(s ? `${i.role}:${s}` : i.role);
    }
    return e.join(">");
  }
}
class a {
  /** Query parameters for one signal. Undefined values are omitted rather than sent empty. */
  static of(t, e, i) {
    const s = { k: t.verb, vs1: t.role };
    return a.set(s, "vs2", t.legacyEvent), a.set(s, "vs3", t.name), a.set(s, "vs4", c.path(t.scope) || void 0), a.set(s, "vs5", t.mode), a.set(s, "vi1", t.index), a.set(s, "vi2", t.ms), a.set(s, "vi3", t.from), a.set(s, "vi4", t.to), a.set(s, "vi5", t.completed === void 0 ? void 0 : Number(t.completed)), a.set(s, "vi6", Number(e.userInitiated)), a.set(s, "vf1", t.percent), a.set(s, "vf2", t.modeMs), a.set(s, "iid", i), s;
  }
  static toQueryString(t) {
    return Object.keys(t).map((e) => `${encodeURIComponent(e)}=${encodeURIComponent(String(t[e]))}`).join("&");
  }
  /**
   * The URL both the beacon and the pixel send to.
   *
   * A `{{event}}` placeholder is substituted with the resolved Celtra event name, on the model of
   * the existing `externalVideoTrackerURI`, so an endpoint already shaped that way keeps working.
   */
  static url(t, e, i, s) {
    const n = t.includes("{{event}}") ? t.replace("{{event}}", encodeURIComponent(e.legacyEvent ?? e.verb)) : t, o = n.includes("?") ? "&" : "?";
    return `${n}${o}${a.toQueryString(a.of(e, i, s))}`;
  }
  static set(t, e, i) {
    i != null && i !== "" && (t[e] = i);
  }
}
class nt {
  constructor(t, e) {
    this.config = t, this.name = "beacon", this.log = e.enter("MbkBeaconChannel");
  }
  emit(t, e) {
    const i = this.config.endpoint;
    if (!i)
      return this.log.debug(`No ${f.endpointParam}, raw signal not sent`), !1;
    const s = globalThis.navigator?.sendBeacon;
    if (typeof s != "function")
      return this.log.debug("sendBeacon unavailable"), !1;
    const n = a.url(i, t, e, this.config.impressionId), o = s.call(globalThis.navigator, n);
    return this.log.debug(o ? "queued" : "refused", n), o;
  }
}
const U = class U {
};
U.mapping = [
  { kind: { verb: "click", role: "cta" }, legacyEvent: () => "clickSite" },
  { kind: { verb: "click", role: "unit" }, legacyEvent: () => "clickSite" }
];
let O = U;
class z {
  constructor(t, e, i) {
    this.key = e, this.resolvers = /* @__PURE__ */ new Map(), this.log = t.enter(`MbkLegacyEvents(${e})`), this.declare(i);
  }
  /** Adds or replaces resolvers. Later declaration wins for the same kind. */
  declare(t) {
    for (const e of t) {
      if (!e?.kind || typeof e.legacyEvent != "function") {
        this.log.warn("Ignoring malformed legacy mapping", e);
        continue;
      }
      this.resolvers.set(c.of(e.kind), e.legacyEvent);
    }
    return this;
  }
  has(t) {
    return this.resolvers.has(c.of(t));
  }
  /**
   * @returns the Celtra event name for this signal, or `undefined` when no resolver is registered
   *   for its kind or when the registered one threw.
   */
  resolve(t) {
    const e = this.resolvers.get(c.of(t));
    if (e)
      try {
        const { legacyEvent: i, ...s } = t, n = e(s);
        if (typeof n != "string" || !n) {
          this.log.warn(`Resolver for ${c.of(t)} produced no name`, n);
          return;
        }
        return n;
      } catch (i) {
        this.log.warn(`Resolver for ${c.of(t)} failed, no Celtra event emitted`, i);
        return;
      }
  }
}
class rt {
  constructor(t, e) {
    this.config = t, this.name = "pixel", this.pending = /* @__PURE__ */ new Set(), this.log = e.enter("MbkPixelChannel");
  }
  emit(t, e) {
    const i = this.config.endpoint;
    if (!i)
      return !1;
    if (typeof Image != "function")
      return this.log.debug("Image unavailable"), !1;
    const s = a.url(i, t, e, this.config.impressionId), n = new Image();
    this.pending.add(n);
    const o = () => this.pending.delete(n);
    return n.onload = o, n.onerror = o, n.src = s, this.log.debug("sent", s), !0;
  }
}
class ot {
  constructor(t, e) {
    this.config = t, this.log = e.enter("MbkTrackErrorReporter");
  }
  report(t, e, i) {
    this.log.warn(`Channel "${t}" failed for ${c.of(e)}`, i);
    const s = this.config.errorEndpoint;
    if (s)
      try {
        const n = [
          `error=${encodeURIComponent(`mbkTrack:${t}`)}`,
          `reason=${encodeURIComponent(String(i?.message ?? i))}`,
          `k=${encodeURIComponent(e.verb)}`
        ], o = this.config.impressionId;
        o && n.push(`iid=${encodeURIComponent(o)}`);
        const u = `${s}${s.includes("?") ? "&" : "?"}${n.join("&")}`;
        globalThis.navigator?.sendBeacon?.(u);
      } catch (n) {
        this.log.debug("Could not report the channel failure", n);
      }
  }
}
class N extends T {
}
class at {
  constructor(t, e, i) {
    this.impression = t, this.document = e, this.flushables = /* @__PURE__ */ new Set(), this.flushed = /* @__PURE__ */ new Set(), this.hidden = !1, this.viewable = !0, this.started = !1, this.onVisibilityChange = () => {
      this.document.visibilityState === "hidden" ? this.hide("visibilitychange") : this.show("visibilitychange");
    }, this.onPageHide = () => {
      this.hide("pagehide");
    }, this.onPageShow = (s) => {
      s.persisted && this.document.visibilityState === "visible" && this.show("pageshow");
    }, this.log = i.enter("MbkVisibilityLifecycle");
  }
  /**
   * Flushes that segment on every transition to hidden from now on, and resumes it on every return.
   *
   * Starts listening on the first registration, so a creative with no open segment pays for nothing.
   * A segment registered while the page is already hidden is flushed at once, so that it does not
   * count hidden time until the next return to visible. Registering the same segment again does
   * nothing.
   */
  register(t) {
    if (this.start(), this.flushables.has(t)) {
      this.log.debug("Segment already registered");
      return;
    }
    this.flushables.add(t), this.observed() || this.flush(t, this.impression.elapsedMs(), "register");
  }
  /**
   * The viewability of the ad changed: scrolled away closes the open segments like a hidden page does, and
   * the return reopens them once the page is visible too. Reporting the state already known does nothing.
   */
  setViewable(t) {
    this.viewable !== t && (this.viewable = t, t ? this.show("viewability") : this.flushAll("viewability"));
  }
  /** Stops flushing and resuming that segment. Its current state is the script's to close. */
  unregister(t) {
    this.flushables.delete(t), this.flushed.delete(t);
  }
  /** Listens to the page lifecycle. Does nothing when already listening. */
  start() {
    this.started || (this.started = !0, this.hidden = this.document.visibilityState === "hidden", this.document.addEventListener("visibilitychange", this.onVisibilityChange), this.document.defaultView?.addEventListener("pagehide", this.onPageHide), this.document.defaultView?.addEventListener("pageshow", this.onPageShow), this.log.debug("Listening to the page lifecycle", this.hidden ? "hidden" : "visible"));
  }
  /** Stops listening. The segments stay registered, and a later {@link start} picks them up again. */
  stop() {
    this.started && (this.document.removeEventListener("visibilitychange", this.onVisibilityChange), this.document.defaultView?.removeEventListener("pagehide", this.onPageHide), this.document.defaultView?.removeEventListener("pageshow", this.onPageShow), this.started = !1, this.log.debug("Stopped listening to the page lifecycle"));
  }
  observed() {
    return !this.hidden && this.viewable;
  }
  /** The first transition to hidden flushes every open segment, all at one instant. */
  hide(t) {
    this.hidden = !0, this.flushAll(t);
  }
  flushAll(t) {
    const e = this.impression.elapsedMs();
    for (const i of [...this.flushables])
      this.flush(i, e, t);
  }
  /** The return to observed resumes every segment a flush closed, all at one instant. */
  show(t) {
    if (t !== "viewability" && (this.hidden = !1), !this.observed())
      return;
    const e = this.impression.elapsedMs();
    for (const i of [...this.flushed])
      this.flushed.delete(i), this.log.debug(`${t}: resuming a segment at ${e}ms`), this.invoke(i, "resume", e);
  }
  flush(t, e, i) {
    if (this.flushed.has(t)) {
      this.log.debug(`${i}: segment already flushed, skipping`);
      return;
    }
    this.flushed.add(t), this.log.debug(`${i}: flushing a segment at ${e}ms`), this.invoke(t, "flush", e);
  }
  /** One script's hook, isolated: it can fail without keeping the others from closing theirs. */
  invoke(t, e, i) {
    try {
      t[e](i);
    } catch (s) {
      this.log.error(new N(`Segment ${e} hook failed at ${i}ms`, s));
    }
  }
}
const h = class h {
  constructor(t) {
    this.viewability = null, this.tracks = /* @__PURE__ */ new Map(), this.emitted = /* @__PURE__ */ new Set(), this.states = /* @__PURE__ */ new Map(), this.config = new f(t), this.log = this.config.log.enter("MbkImpression"), this.startedAt = h.now(), this.beacon = new nt(this.config, this.log), this.pixel = new rt(this.config, this.log), this.reporter = new ot(this.config, this.log), this.coreLegacyEvents = new z(this.log, "core", O.mapping), this.visibility = new at(this, globalThis.document, this.log);
  }
  /** The one impression of this creative, created on first use. */
  static shared(t) {
    const e = h.storage(), i = e[h.storageKey];
    if (i)
      return i.configure(t), i;
    const s = new h(t);
    return e[h.storageKey] = s, s;
  }
  /** Releases and drops it. For tests, and for a creative that reloads its scripts. */
  static reset() {
    const t = h.storage();
    t[h.storageKey]?.release(), delete t[h.storageKey];
  }
  /**
   * Stash on `unit` when available, else on the window, following the precedent set by
   * `CreativeScript` / `setup()` is the precedent for a per-creative singleton.
   */
  static storage() {
    const t = globalThis;
    return t.unit ? t.unit : (t[h.windowStorageKey] || (t[h.windowStorageKey] = {}), t[h.windowStorageKey]);
  }
  static now() {
    const t = globalThis.performance;
    return typeof t?.now == "function" ? t.now() : Date.now();
  }
  /** Completes the configuration. Later values win. */
  configure(t) {
    this.config.update(t);
  }
  /** Flushes that open segment whenever the creative stops being observed, and resumes it after. */
  register(t) {
    this.visibility.register(t);
  }
  /** Stops flushing and resuming that segment. */
  unregister(t) {
    this.visibility.unregister(t);
  }
  /**
   * Has the segments closed while the ad is scrolled away, like they are while the page is hidden.
   *
   * One source serves the whole impression, so the first call creates it and the following ones keep
   * it: every script can ask without knowing whether another already did.
   */
  watchViewability(t) {
    this.viewability === null && (this.viewability = t(), this.visibility.setViewable(!1), this.viewability.watch((e) => this.visibility.setViewable(e)));
  }
  /** Stops listening to the page lifecycle and the viewability, so a dropped impression leaves nothing behind. */
  release() {
    this.visibility.stop(), this.viewability?.stop(), this.viewability = null;
  }
  /**
   * The track of one script, created on first use.
   *
   * Scripts are identified by their key, so two instances of one template script get the same track,
   * hence the same dictionary and the same contexts.
   *
   * @throws when the same key was already taken by a track of another kind, which would mean two
   *   instances of one script disagreeing on which specialisation they run under.
   */
  track(t, e, i) {
    const s = this.tracks.get(t);
    if (s) {
      if (!(s instanceof i))
        throw new N(
          `"${t}" is already tracked as a ${s.constructor.name}, not a ${i.name}. Every instance of one script must pick the same specialisation.`
        );
      return s;
    }
    const n = e();
    return this.tracks.set(t, n), n;
  }
  /**
   * Marks the start of the impression, which every timestamp is relative to.
   *
   * Called implicitly at construction. Call it explicitly from the first `appeared` the creative
   * sees if that is a better origin; it is ignored once signals have been emitted, so the clock
   * cannot move under data already sent.
   */
  markStart() {
    return this.emitted.size > 0 || this.states.size > 0 ? (this.log.debug("Impression start not moved: signals were already emitted"), !1) : (this.startedAt = h.now(), !0);
  }
  /** Milliseconds since the start of the impression. */
  elapsedMs() {
    return Math.round(h.now() - this.startedAt);
  }
  /**
   * Clears deduplication for one media player so a new DOM instance can re-emit quartiles and
   * play/pause states after Celtra swaps the <video> on in-creative page navigation.
   */
  forgetMedia(t) {
    const e = `:media|${t}|`, i = `media|${t}`;
    for (const s of [...this.emitted])
      s.includes(e) && this.emitted.delete(s);
    for (const s of [...this.states.keys()])
      s.startsWith(i) && this.states.delete(s);
  }
  /**
   * Whether this signal goes out under that emission, recording what it needs to for the next one.
   *
   * Everything is recorded **synchronously**, before any channel: this is the CustomWipeable defect,
   * where the flag was pushed inside the asynchronous tracking callback so two calls could both pass.
   */
  admits(t, e) {
    const i = c.signature(t);
    switch (e) {
      case "repeated":
        return !0;
      case "once":
        return this.emitted.has(i) ? (this.log.debug("Already emitted, skipping", i), !1) : (this.emitted.add(i), !0);
      case "state": {
        const s = c.subject(t);
        return this.states.get(s) === i ? (this.log.debug("Unchanged, skipping", i), !1) : (this.states.set(s, i), !0);
      }
    }
  }
  /** The raw channels: the beacon, then the image pixel when the beacon did not take it. */
  emitRaw(t, e) {
    !this.send(this.beacon, t, e) && this.config.pixelFallback && this.send(this.pixel, t, e);
  }
  /** One channel, isolated: it can fail without touching the others. */
  send(t, e, i) {
    try {
      return t.emit(e, i);
    } catch (s) {
      return this.reporter.report(t.name, e, s), !1;
    }
  }
};
h.storageKey = "mbkImpression", h.windowStorageKey = "__mbkTrackStorage";
let E = h;
class I {
  constructor(t, e) {
    this.impression = t, this.key = e, this.log = t.log.enter(`${this.constructor.name}(${e})`), this.legacyEvents = new z(this.log, e, []);
  }
  /**
   * The track of that script, created on first use, completed with its dictionary.
   *
   * The instance is read and dropped: nothing here keeps a reference to a partially constructed
   * object.
   */
  static shared(t, e) {
    const i = E.shared(e);
    return i.track(t.trackingKey, () => new I(i, t.trackingKey), I).declare(t.legacyEventsMapping);
  }
  /** Adds this script's Celtra event names. A later declaration wins for the same kind. */
  declare(t) {
    return this.legacyEvents.declare(t), this;
  }
  /**
   * Closes that open segment whenever the creative stops being observed, and reopens it after.
   *
   * This is the whole of what a script does about the tab being hidden, the app backgrounded or the
   * page left: the impression holds the one listener, and calls every registered segment at the same
   * instant of its clock. The segment emits its own closing, through this track, from
   * {@link MbkFlushable.flush}.
   */
  register(t) {
    this.impression.register(t);
  }
  /** Stops closing and reopening that segment, when the script ends it for good. */
  unregister(t) {
    this.impression.unregister(t);
  }
  /** A context of the kind this specialisation builds: what caused the signals, and where. */
  context(t) {
    return new R(t);
  }
  /** An occurrence: at most one per distinct value, for the whole impression. */
  once(t, e) {
    this.emit(t, e, "once");
  }
  /** An occurrence where every one counts. */
  repeated(t, e) {
    this.emit(t, e, "repeated");
  }
  /**
   * Reports the subject's state, which goes out only when it differs from the last one reported.
   *
   * The call site reports what is true now, every time, and does not have to know whether that is
   * news: a video already playing that reports playing again has not started twice, and a panel
   * already at 50% that reports 50% again has not crossed anything. `A, B, A` goes out three times,
   * because the subject genuinely changed three times.
   */
  state(t, e) {
    this.emit(t, e, "state");
  }
  /** Resolves the signal, stamps it, and hands it to the channels if the emission admits it. */
  emit(t, e, i) {
    const s = { ...t, ms: this.impression.elapsedMs() };
    !s.scope && e.scope && (s.scope = e.scope), this.impression.admits(s, i) && (s.legacyEvent = t.legacyEvent ?? this.resolveLegacyEvent(s), this.log.debug("emit", s), this.emitChannels(s, e));
  }
  /**
   * The raw channels of the impression.
   *
   * A specialisation adds its own by overriding this and calling `super`, which is how
   * {@link MbkCeltraTrack} fires the legacy Celtra event first.
   */
  emitChannels(t, e) {
    this.impression.emitRaw(t, e);
  }
  /**
   * This script's dictionary first, then the small core set common to every creative.
   *
   * @returns `undefined` when nothing resolves, in which case the raw signal is emitted alone. We
   *   never invent a name: a spurious legacy event would appear in reporting that nobody configured
   *   at placement level.
   */
  resolveLegacyEvent(t) {
    if (t.verb === "legacy") {
      this.log.warn("A legacy signal must carry its legacyEvent", t);
      return;
    }
    const e = this.legacyEvents.resolve(t) ?? this.impression.coreLegacyEvents.resolve(t);
    return e || this.log.debug(`No resolver for ${c.of(t)}, raw signal only`), e;
  }
}
class w extends I {
  constructor(t, e, i) {
    super(t, e), this.unit = null, this.contexts = new et(e, this.log, i), this.celtra = new M(this.log);
  }
  /**
   * @throws when the same script is already tracked as a plain {@link MbkTrack}. See
   *   {@link MbkImpression.track}.
   */
  static shared(t, e) {
    const i = E.shared({ log: S.enter("mbk"), ...e }), s = i.track(
      t.trackingKey,
      () => new w(i, t.trackingKey, e.initiator),
      w
    );
    return s.contexts.useInitiator(e.initiator), s.useUnit(e.unit), s.declare(t.legacyEventsMapping);
  }
  /**
   * Flushes that segment when the page stops being observed **and** when the ad is scrolled away, which a
   * Celtra creative learns from the viewability of its unit.
   */
  register(t) {
    this.impression.watchViewability(
      () => new st(this.unit ?? globalThis.unit ?? null, this.log)
    ), super.register(t);
  }
  /** Keeps the unit a script passed, for the viewability source built at the first registration. */
  useUnit(t) {
    t && (this.unit = t);
  }
  /**
   * A Celtra context, carrying the `ActionContext` this cause's legacy events are fired with: the
   * one the call site forwarded from its handler, else a fresh user-initiated one when the cause is
   * a gesture, else this script's common passive one.
   */
  context(t) {
    const e = t.actionContext ?? this.contexts.forCause(t.userInitiated);
    return new V(t, e);
  }
  /** The legacy event first, unchanged, then the raw channels. */
  emitChannels(t, e) {
    this.impression.send(this.celtra, t, e), super.emitChannels(t, e);
  }
}
typeof window < "u" && (window.MbkCeltraTrack = w);
class ht {
  /**
   * @param thresholdsMs Viewed durations to report, ascending.
   * @param now Impression-relative milliseconds.
   * @param onEnter Called when a visit to a section starts: at load, on a change of section, and on the return
   *   from a page that was not observed. Never twice for one visit, so a drag and the animation that settles it
   *   give one.
   * @param onThreshold Called once per section and threshold, with the nominal threshold in ms.
   * @param onVisit Called when a visit to a section ends, with that visit's duration in ms.
   */
  constructor(t, e, i, s, n) {
    this.thresholdsMs = t, this.now = e, this.onEnter = i, this.onThreshold = s, this.onVisit = n, this.viewedMs = /* @__PURE__ */ new Map(), this.reached = /* @__PURE__ */ new Map(), this.section = 1, this.since = null, this.visitSince = null, this.timerId = null, this.started = !1, this.suspended = !1;
  }
  /** Starts counting the current section, or waits for the creative to be observed. */
  start() {
    this.started = !0, this.open();
  }
  /** The section now in view. Counting continues on it, from what it had already accumulated. */
  moveTo(t) {
    if (t === this.section)
      return;
    const e = this.visitSince !== null;
    this.close(), this.section = t, e && this.open();
  }
  flush(t) {
    this.suspended = !0, this.close();
  }
  resume(t) {
    this.suspended = !1, this.open();
  }
  stop() {
    this.started = !1, this.close();
  }
  open() {
    !this.started || this.suspended || this.visitSince !== null || (this.since = this.now(), this.visitSince = this.since, this.schedule(), this.onEnter(this.section));
  }
  /** Ends the visit: what was counted is kept, and its duration is reported. */
  close() {
    if (this.commit(), this.visitSince !== null) {
      const t = Math.max(this.now() - this.visitSince, 0);
      this.visitSince = null, this.onVisit(this.section, t);
    }
  }
  /** Keeps what the open run counted, without ending the visit. */
  commit() {
    this.clearTimer(), this.since !== null && (this.viewedMs.set(this.section, this.viewed() + Math.max(this.now() - this.since, 0)), this.since = null);
  }
  viewed() {
    return this.viewedMs.get(this.section) ?? 0;
  }
  nextThreshold() {
    return this.thresholdsMs[this.reached.get(this.section) ?? 0];
  }
  schedule() {
    const t = this.nextThreshold();
    t !== void 0 && (this.timerId = setTimeout(() => this.onDeadline(t), Math.max(t - this.viewed(), 0)));
  }
  onDeadline(t) {
    this.timerId = null, this.commit(), this.viewedMs.set(this.section, Math.max(this.viewed(), t)), this.reachDueThresholds(), this.since = this.now(), this.schedule();
  }
  reachDueThresholds() {
    for (let t = this.nextThreshold(); t !== void 0 && t <= this.viewed(); t = this.nextThreshold())
      this.reached.set(this.section, (this.reached.get(this.section) ?? 0) + 1), this.onThreshold(this.section, t);
  }
  clearTimer() {
    this.timerId !== null && (clearTimeout(this.timerId), this.timerId = null);
  }
}
class ct {
  constructor(t, e) {
    this.options = t, this.context = e, this.trackingKey = "aio", this.progressPanel = { verb: "progress", role: "panel" }, this.progressUnit = { verb: "progress", role: "unit" }, this.viewPanel = { verb: "view", role: "panel" }, this.unitLegacy = { verb: "legacy", role: "unit" }, this.legacyEventsMapping = [
      { kind: this.progressPanel, legacyEvent: (i) => `user_scrolled_to_item${i.index}` },
      {
        kind: this.progressUnit,
        legacyEvent: (i) => i.percent !== void 0 ? i.percent === 0 ? "user_scrolled_to_left_edge" : "user_scrolled_to_right_edge" : (i.from ?? 0) < (i.to ?? 0) ? "user_scrolled_left" : "user_scrolled_right"
      }
    ], this.celtraCrossings = /* @__PURE__ */ new Set(), this.engagementFired = !1, this.reachedRightEdge = !1, this.track = w.shared(this, {
      impressionId: this.context.impressionId,
      endpoint: this.context.endpoint,
      errorEndpoint: this.context.errorEndpoint,
      unit: this.context.unit
    }), this.passive = this.track.context({
      scope: void 0,
      userInitiated: !1,
      actionContext: this.context.ctx,
      fireLegacyEvent: !0
    }), this.viewTime = new ht(
      this.options.viewTimeSeconds.map((i) => i * 1e3),
      () => this.track.impression.elapsedMs(),
      (i) => this.track.repeated({ ...this.viewPanel, index: i }, this.passive),
      (i, s) => this.track.once(
        { ...this.viewPanel, index: i, modeMs: s, legacyEvent: `Section${i}_viewed_${s / 1e3}seconds` },
        this.passive
      ),
      (i, s) => this.track.repeated({ ...this.viewPanel, index: i, modeMs: s }, this.passive)
    ), this.track.register(this.viewTime), this.viewTime.start();
  }
  destroy() {
    this.track.unregister(this.viewTime), this.viewTime.stop();
  }
  onDragStart() {
    this.engagementFired = !1;
  }
  trackEngagement(t) {
    this.engagementFired || t < this.options.engagementThreshold || (this.engagementFired = !0, !this.context.creative.getUserInteracted() && this.legacy("user_engaged"));
  }
  /** The finger moves the content: a drag caused by the user, with a context built for each signal it sends. */
  trackDrag(t) {
    this.trackScrollEvents(t, { mode: "drag" }, !0);
  }
  /** The eased animation after the release: it moves on its own, so it is not caused by the user. */
  trackSettle(t) {
    this.trackScrollEvents(
      t,
      { mode: "animate", modeMs: this.options.easingDuration },
      !1
    );
  }
  trackScrollEvents({ offset: t, max: e, viewport: i }, s, n) {
    t <= this.options.edgeTolerance && this.crossing("edge:0", { ...this.progressUnit, percent: 0, ...s }, n), t >= e - this.options.edgeTolerance && (this.reachedRightEdge = !0, this.crossing("edge:100", { ...this.progressUnit, percent: 100, ...s }, n)), t > this.options.directionTolerance && this.crossing("direction:0>100", { ...this.progressUnit, from: 0, to: 100, ...s }, n), t < e - this.options.directionTolerance && this.reachedRightEdge && this.crossing("direction:100>0", { ...this.progressUnit, from: 100, to: 0, ...s }, n);
    const o = D.clamp(1, this.options.sections, Math.round(t / i) + 1);
    this.crossing(`section:${o}`, { ...this.progressPanel, index: o, ...s }, n), this.viewTime.moveTo(o);
  }
  /**
   * One crossing, reported by its movement: the beacon once per mode, the Celtra event once whatever the mode.
   * The first movement to reach it carries the Celtra event, be it a drag or the animation that ends further.
   * Whether the user caused the movement is the caller's, and stays so even when Celtra already has the crossing.
   */
  crossing(t, e, i) {
    const s = this.celtraCrossings.has(t);
    this.celtraCrossings.add(t), this.track.once(e, this.cause(i, !s));
  }
  /** A user-initiated cause is never reused: it is built for each signal, inside its handler. */
  cause(t, e) {
    return this.track.context({
      scope: void 0,
      userInitiated: t,
      actionContext: this.context.ctx,
      fireLegacyEvent: e
    });
  }
  legacy(t) {
    this.track.once({ ...this.unitLegacy, legacyEvent: t }, this.cause(!0, !0));
  }
}
class lt {
  constructor(t, e, i) {
    this.context = t, this.options = e, this.scriptName = i, this.started = !1, this.trackingCtx = null, this.instructionsDismissed = !1, this.log = S.enter(this.scriptName), this.views = new Z(this.context.screen);
  }
  start() {
    if (this.started)
      return;
    this.started = !0;
    const { screen: t } = this.context;
    if (t.hasAppearedAtLeastOnce || typeof t.once != "function") {
      this.init();
      return;
    }
    t.once("appeared", () => this.init());
  }
  init() {
    this.log.debug("initializing"), this.scene = this.views.view(this.options.scene);
    const t = this.views.node(this.options.container), e = this.views.node(this.options.content), i = this.screen.node;
    this.trackingCtx = this.context.ctx ?? new ActionContext(this.screen, {
      certainlyNotCausedByUserBehavior: !1,
      consideredUserInitiatedByBrowser: !1
    }), this.tracking = new ct(this.options, this.context), this.detector = C.horizontal(t, e, {
      dragSensitivity: this.options.dragSensitivity,
      easingDuration: this.options.easingDuration,
      getViewportSize: () => i?.offsetWidth || t.parentElement?.offsetWidth || e.offsetWidth
    }), this.detector.on("dragstart", () => {
      this.instructionsDismissed = !1, this.tracking.onDragStart();
    }), this.detector.on("dragmove", (s) => this.handleProgress(s, "drag")), this.detector.on("settle", (s) => this.handleProgress(s, "animate"));
  }
  get screen() {
    return this.context.screen;
  }
  destroy() {
    this.detector?.destroy(), this.tracking?.destroy();
  }
  handleProgress(t, e) {
    this.syncScene(t.percent), this.dismissInstructions(t.offset), e === "drag" ? (this.tracking.trackEngagement(t.offset), this.tracking.trackDrag(t)) : this.tracking.trackSettle(t);
  }
  syncScene(t) {
    this.scene.renderAtProgress?.(t * 100);
  }
  dismissInstructions(t) {
    if (this.instructionsDismissed || t < this.options.instructionThreshold)
      return;
    this.instructionsDismissed = !0;
    const e = this.views.view(this.options.instructionScene);
    e.stopSceneAction?.(this.trackingCtx, {}, () => {
    }), e.resetSceneAction?.(this.trackingCtx, {}, () => {
    }), this.views.view(this.options.instructionGroup).hideAction(this.trackingCtx, {}, () => {
    });
  }
}
class dt extends $ {
  constructor() {
    super(...arguments), this.name = "AIO", this.defaultConfig = G;
  }
  create(t, e) {
    return new lt(t, e, this.name);
  }
}
const ut = (r) => new dt().init(r);
export {
  ut as setup
};
