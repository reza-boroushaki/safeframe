/*! Copyright Mobkoi 2026 (v5.5.1) */
const K = {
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
class k extends Error {
  constructor(t, e = void 0) {
    super(t), this.name = new.target.name, this.cause = typeof e == "string" ? new k(e, void 0) : e;
  }
  toString() {
    return super.toString() + (this.cause ? `
	because of:
` + this.cause.toString() : "");
  }
}
class w {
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
    return this.add(new w(t));
  }
  add(t) {
    return t.parent = this, t;
  }
}
const B = new w("MOBKOI");
class N {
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
const W = new N(globalThis, B.enter("HttpUtil")), p = class p extends w {
  constructor(t, e) {
    super(t), this.options = e;
  }
  get endpoint() {
    return this.options.errorEndpoint ?? p.defaultEndpoint;
  }
  /** Completes where errors are reported. Undefined values keep the current ones. */
  configure(t) {
    this.options.errorEndpoint = t.errorEndpoint ?? this.options.errorEndpoint, this.options.impressionId = t.impressionId ?? this.options.impressionId;
  }
  error(...t) {
    super.error(...t), this.report(t);
  }
  enter(t) {
    return this.add(new p(t, this.options));
  }
  report(t) {
    try {
      const e = t.find((i) => i instanceof Error), s = new URLSearchParams({
        level: "error",
        impression_id: this.options.impressionId ?? "",
        domain: globalThis.location?.hostname ?? "",
        url: globalThis.location?.href ?? "",
        message: [this.prefix, ...t.filter((i) => i !== e).map(String)].join(" "),
        error: e?.toString() ?? "",
        detail: e?.stack ?? "",
        env: globalThis.navigator?.userAgent ?? ""
      });
      W.sendBeacon(`${this.endpoint}/log?${s}`);
    } catch (e) {
      this.debug("Could not report the error", e);
    }
  }
};
p.defaultEndpoint = "https://client-err.mobkoi.com";
let S = p;
const U = new S("Celtra", { errorEndpoint: void 0, impressionId: void 0 });
B.add(U);
const x = U;
class f extends k {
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
    const e = Object.keys(t).reduce((s, i) => {
      const n = t[i];
      return n !== void 0 && (s[i] = n), s;
    }, {});
    this.options = { ...this.options, ...e };
  }
  runtimeParam(t) {
    const s = (typeof creative < "u" ? creative : void 0)?.runtimeParams?.[t];
    return typeof s == "string" && s ? s : void 0;
  }
};
l.endpointParam = "externalSignalTrackerURI", l.impressionIdParam = "externalSessionId", l.errorEndpointParam = "externalClientErrorURI", l.defaults = {
  endpoint: "https://events.mobkoi.com/engagement",
  pixelFallback: !0,
  log: () => new w("mbk")
};
let g = l;
class G {
  constructor(t) {
    this.options = t, this.creative = this.resolveCreative(t.creative), this.screen = this.resolveScreen(t.screen), this.unit = this.resolveUnit(t.unit), this.ctx = this.resolveCtx(t.ctx);
  }
  get impressionId() {
    return this.options.impressionId ?? this.runtimeParam(g.impressionIdParam) ?? this.creative.sessionId;
  }
  get endpoint() {
    return this.options.mbkTracking?.endpoint ?? this.trackingSetting("endpoint") ?? this.runtimeParam(g.endpointParam);
  }
  get errorEndpoint() {
    return this.options.mbkTracking?.errorEndpoint ?? this.trackingSetting("errorEndpoint") ?? this.runtimeParam(g.errorEndpointParam);
  }
  resolveCreative(t) {
    const e = t ?? this.readGlobal("creative");
    if (!e)
      throw new f('Celtra context: "creative" not found');
    return e;
  }
  resolveScreen(t) {
    if (this.isCeltraScreen(t))
      return t;
    if (typeof this.creative.getScreen == "function") {
      const s = this.creative.getScreen();
      if (this.isCeltraScreen(s))
        return s;
    }
    const e = this.readGlobal("screen");
    if (this.isCeltraScreen(e))
      return e;
    throw new f('Celtra context: "screen" not found');
  }
  resolveUnit(t) {
    const e = t ?? this.creative.getUnit?.() ?? this.screen.getUnit?.() ?? this.readGlobal("unit");
    if (!e)
      throw new f('Celtra context: "unit" not found');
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
      const s = e[t];
      return typeof s == "string" && s ? s : void 0;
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
    const s = { ...t };
    for (const i of Object.keys(e)) {
      const n = e[i], o = t[i];
      n !== void 0 && (d.isPlainObject(o) && d.isPlainObject(n) ? s[i] = d.deepMerge(
        o,
        n
      ) : s[i] = n);
    }
    return s;
  }
  /**
   * Split a dot path into own-property segments.
   * Returns null when the path is empty, too long, or could reach the prototype chain.
   */
  static parsePath(t) {
    if (typeof t != "string" || t.length === 0 || t.length > 200)
      return null;
    const e = t.split(".");
    for (const s of e)
      if (s.length === 0 || d.forbiddenPathSegment(s) || !/^[A-Za-z0-9_$-]+$/.test(s))
        return null;
    return e;
  }
  /** Read an own property chain. Returns {@link ObjectUtil.missing} when any segment is absent. */
  static readPath(t, e) {
    let s = t;
    for (const i of e) {
      if (d.forbiddenPathSegment(i) || s === null || typeof s != "object" && typeof s != "function" || !Object.prototype.hasOwnProperty.call(s, i))
        return d.missing;
      s = s[i];
    }
    return s;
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
    const s = t[e];
    return typeof s == "string" ? s === "true" : s;
  }
  static forbiddenPathSegment(t) {
    return t === "__proto__" || t === "prototype" || t === "constructor";
  }
};
d.missing = /* @__PURE__ */ Symbol("missing");
let T = d;
const m = class m {
  init(t) {
    const e = x.enter(this.name);
    try {
      const s = new G(t);
      x.configure({ errorEndpoint: s.errorEndpoint, impressionId: s.impressionId });
      const i = this.registryKey(s), n = m.registry.get(i);
      if (n)
        return e.debug("already initialized"), n;
      const o = T.deepMerge(this.defaultConfig, t), u = this.create(s, o);
      return m.registry.set(i, u), u.start(), u;
    } catch (s) {
      e.error(s);
    }
  }
  /** Override to choose the singleton key (default: one instance per unit). */
  registryKey(t) {
    return t.unit ?? t.screen;
  }
};
m.registry = /* @__PURE__ */ new WeakMap();
let I = m;
class q extends f {
  constructor(t) {
    super(`"${t}" DOM node not found`), this.viewName = t;
  }
}
class H extends f {
  constructor(t) {
    super(`"${t}" not found`), this.viewName = t;
  }
}
class X {
  constructor(t) {
    this.screen = t;
  }
  /** @throws ViewNotFoundError when the creative has no view of that name. */
  view(t) {
    const e = this.screen.find(t);
    if (!e)
      throw new H(t);
    return e;
  }
  /** @throws ViewNotFoundError when there is no such view, ViewNodeNotFoundError when it has no DOM node. */
  node(t) {
    const e = this.view(t).node;
    if (!e)
      throw new q(t);
    return e;
  }
}
const D = (r) => {
  const t = r.style.transform || getComputedStyle(r).transform || "", e = t.match(/translate3d\(\s*(-?\d+(?:\.\d+)?)px,\s*(-?\d+(?:\.\d+)?)px/i);
  if (e)
    return { x: parseFloat(e[1] ?? "0"), y: parseFloat(e[2] ?? "0") };
  const s = t.match(/translate\(\s*(-?\d+(?:\.\d+)?)px,\s*(-?\d+(?:\.\d+)?)px/i);
  if (s)
    return { x: parseFloat(s[1] ?? "0"), y: parseFloat(s[2] ?? "0") };
  const i = t.match(/matrix\(([^)]+)\)/i);
  if (i) {
    const n = (i[1] ?? "").split(",").map((o) => parseFloat(o.trim()));
    return { x: n[4] ?? 0, y: n[5] ?? 0 };
  }
  return { x: 0, y: 0 };
}, M = {
  name: "horizontal",
  defaultTouchAction: "pan-y",
  // let vertical page-scroll pass through natively
  getPrimary: (r) => r,
  getCross: (r, t) => t,
  getTranslate: (r) => D(r).x,
  setTranslate: (r, t) => {
    r.style.transform = `translate3d(${t}px, 0, 0)`;
  },
  measureViewport: (r) => r.offsetWidth || r.parentElement?.offsetWidth || 320,
  measureContent: (r) => r.getBoundingClientRect().width
}, Y = {
  name: "vertical",
  defaultTouchAction: "pan-x",
  // let horizontal scroll pass through natively
  getPrimary: (r, t) => t,
  getCross: (r) => r,
  getTranslate: (r) => D(r).y,
  setTranslate: (r, t) => {
    r.style.transform = `translate3d(0, ${t}px, 0)`;
  },
  measureViewport: (r) => r.offsetHeight || r.parentElement?.offsetHeight || 320,
  measureContent: (r) => r.getBoundingClientRect().height
};
class Q {
  constructor() {
    this.listeners = {};
  }
  on(t, e) {
    const s = this.listeners[t] ?? /* @__PURE__ */ new Set();
    return s.add(e), this.listeners[t] = s, () => this.off(t, e);
  }
  off(t, e) {
    this.listeners[t]?.delete(e);
  }
  emit(t, e) {
    this.listeners[t]?.forEach((s) => s(e));
  }
  removeAllListeners() {
    this.listeners = {};
  }
}
const Z = (r) => Math.pow(r - 1, 3) + 1, y = (r, t, e) => Math.min(Math.max(r, t), e);
class b extends Q {
  constructor(t, e, s = {}) {
    super(), this.active = !1, this.startPrimary = 0, this.startCross = 0, this.startOffset = 0, this.currentOffset = 0, this.lockedTo = null, this.axisLockFired = !1, this.minScroll = 0, this.maxScroll = 0, this.viewportSize = 0, this.samples = [], this.rafId = 0, this.activePointerId = null, this.container = t, this.content = e, this.axis = s.axis ?? M, this.dragSensitivity = s.dragSensitivity ?? 1, this.easingDuration = s.easingDuration ?? 600, this.axisLockThreshold = s.axisLockThreshold ?? 10, this.getBoundsOverride = s.getBounds, this.getViewportSize = s.getViewportSize, this.container.style.touchAction = s.touchAction ?? this.axis.defaultTouchAction, this.content.style.willChange = "transform", this.onPointerDown = this.onPointerDown.bind(this), this.onPointerMove = this.onPointerMove.bind(this), this.onPointerUp = this.onPointerUp.bind(this), this.recalculateBounds(), this.enable();
  }
  /** Convenience factory: `SwipeDetector.horizontal(container, content, options)`. */
  static horizontal(t, e, s = {}) {
    return new b(t, e, { ...s, axis: M });
  }
  /** Convenience factory: `SwipeDetector.vertical(container, content, options)`. */
  static vertical(t, e, s = {}) {
    return new b(t, e, { ...s, axis: Y });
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
    const s = y(t, 0, e - 1), i = Math.max(e - 1, 1), n = this.minScroll * (s / i);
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
      percent: e > 0 ? y(t / e, 0, 1) : 0
    };
  }
  onPointerDown(t) {
    t.pointerType === "mouse" && t.button !== 0 || (this.stopAnimation(), this.recalculateBounds(), this.active = !0, this.lockedTo = null, this.axisLockFired = !1, this.activePointerId = t.pointerId, this.startPrimary = this.axis.getPrimary(t.clientX, t.clientY), this.startCross = this.axis.getCross(t.clientX, t.clientY), this.currentOffset = this.axis.getTranslate(this.content), this.startOffset = this.currentOffset, this.samples = [], this.pushSample(performance.now(), this.currentOffset), this.emit("dragstart", { offset: this.currentOffset }), window.addEventListener("pointermove", this.onPointerMove), window.addEventListener("pointerup", this.onPointerUp), window.addEventListener("pointercancel", this.onPointerUp));
  }
  onPointerMove(t) {
    if (!this.active || t.pointerId !== this.activePointerId)
      return;
    const e = this.axis.getPrimary(t.clientX, t.clientY) - this.startPrimary, s = this.axis.getCross(t.clientX, t.clientY) - this.startCross;
    if (this.lockedTo || (Math.abs(s) > Math.abs(e) && Math.abs(s) > this.axisLockThreshold ? this.lockedTo = "cross" : Math.abs(e) > this.axisLockThreshold && (this.lockedTo = "primary"), this.lockedTo && !this.axisLockFired && (this.axisLockFired = !0, this.emit("axislock", { axis: this.lockedTo }))), this.lockedTo !== "primary")
      return;
    t.cancelable && t.preventDefault();
    const i = this.startOffset + e * this.dragSensitivity, n = y(i, this.minScroll, this.maxScroll);
    this.currentOffset = n, this.axis.setTranslate(this.content, n), this.pushSample(performance.now(), n), this.emit("dragmove", this.buildProgress());
  }
  onPointerUp(t) {
    if (!this.active || t.pointerId !== this.activePointerId || (this.active = !1, this.detachMoveListeners(), this.lockedTo === "cross"))
      return;
    const e = this.computeVelocity(), s = Math.abs(e) > 0.1 ? this.currentOffset + e * 300 : this.currentOffset;
    this.emit("dragend", { ...this.buildProgress(), velocity: e }), this.animateTo(s);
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
    const t = this.samples[0], e = this.samples[this.samples.length - 1], s = e.t - t.t;
    return s <= 0 ? 0 : (e.offset - t.offset) / s;
  }
  animateTo(t) {
    const e = y(t, this.minScroll, this.maxScroll), s = this.currentOffset, i = e - s, n = performance.now();
    this.stopAnimation();
    const o = (u) => {
      const j = u - n, L = Math.min(j / this.easingDuration, 1), z = Z(L);
      this.currentOffset = s + i * z, this.axis.setTranslate(this.content, this.currentOffset), this.emit("settle", this.buildProgress()), L < 1 ? this.rafId = requestAnimationFrame(o) : (this.rafId = 0, this.emit("settled", this.buildProgress()));
    };
    this.rafId = requestAnimationFrame(o);
  }
  stopAnimation() {
    this.rafId && cancelAnimationFrame(this.rafId), this.rafId = 0;
  }
}
class J {
  static lerp(t, e, s) {
    return t + (e - t) * s;
  }
  static map(t, e, s, i, n) {
    return s + (i - s) * ((n - t) / (e - t));
  }
  static clamp(t, e, s) {
    return Math.min(Math.max(s, t), e);
  }
}
class V {
  constructor(t) {
    this.scope = t.scope, this.userInitiated = t.userInitiated;
  }
}
class P extends V {
  constructor(t, e) {
    super(t), this.actionContext = e, this.fireLegacyEvent = t.fireLegacyEvent;
  }
}
class A {
  constructor(t) {
    this.name = "celtra", this.log = t.enter("MbkCeltraChannel");
  }
  static actionContextOf(t) {
    return t instanceof P ? t.actionContext : void 0;
  }
  emit(t, e) {
    if (!t.legacyEvent)
      return !1;
    if (e instanceof P && !e.fireLegacyEvent)
      return this.log.debug("Celtra reports", t.legacyEvent, "itself, not fired"), !1;
    const s = typeof Creative < "u" ? Creative : void 0;
    if (typeof s?.trackCustomEventAction != "function")
      return this.log.debug("Creative API unavailable, no Celtra event for", t.legacyEvent), !1;
    const i = A.actionContextOf(e);
    if (!i)
      return this.log.warn("No ActionContext on the cause of", t.legacyEvent), !1;
    const n = t.legacyEvent;
    return s.trackCustomEventAction(i, { name: n }, () => this.log.debug("Celtra event accepted:", n)), !0;
  }
}
class _ {
  constructor(t, e, s) {
    this.key = t, this.initiator = s, this.log = e.enter(`MbkCeltraContexts(${t})`);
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
    const s = this.create(!1);
    return s && (this.passive = s), s;
  }
  create(t) {
    const e = globalThis, s = this.initiator ?? e.screen ?? e.unit;
    if (typeof e.ActionContext == "function" && s)
      try {
        return new e.ActionContext(s, {
          certainlyNotCausedByUserBehavior: !t,
          consideredUserInitiatedByBrowser: t
        });
      } catch (i) {
        this.log.warn("Could not create an ActionContext, falling back to the ambient one", i);
      }
    return e.mbkCtx ?? e.ctx;
  }
}
class h {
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
      h.of(t),
      h.instance(t),
      h.path(t.scope),
      t.percent,
      t.from,
      t.to,
      t.completed,
      t.mode,
      t.legacyEvent
    ].map((s) => s === void 0 ? "" : String(s)).join("|");
  }
  /**
   * What the signal is about: the role, which instance, and where. Everything but what happened to
   * it, which is the verb and the values.
   *
   * This is what a state is keyed on: two players hold two independent states, and a `play` followed
   * by a `pause` is one subject changing rather than two things happening.
   */
  static subject(t) {
    return [t.role, h.instance(t), h.path(t.scope)].join("|");
  }
  /** `"2"`, `"vidPlayer1"`, or `""` for a singleton such as the unit. */
  static instance(t) {
    return t.index !== void 0 ? String(t.index) : t.name ?? "";
  }
  /** Containment as one string, outermost first: `"panel:2>section:3"`. */
  static path(t) {
    const e = [];
    for (let s = t; s; s = s.scope) {
      const i = h.instance(s);
      e.unshift(i ? `${s.role}:${i}` : s.role);
    }
    return e.join(">");
  }
}
class a {
  /** Query parameters for one signal. Undefined values are omitted rather than sent empty. */
  static of(t, e, s) {
    const i = { k: t.verb, vs1: t.role };
    return a.set(i, "vs2", t.legacyEvent), a.set(i, "vs3", t.name), a.set(i, "vs4", h.path(t.scope) || void 0), a.set(i, "vs5", t.mode), a.set(i, "vi1", t.index), a.set(i, "vi2", t.ms), a.set(i, "vi3", t.from), a.set(i, "vi4", t.to), a.set(i, "vi5", t.completed === void 0 ? void 0 : Number(t.completed)), a.set(i, "vi6", Number(e.userInitiated)), a.set(i, "vf1", t.percent), a.set(i, "vf2", t.modeMs), a.set(i, "iid", s), i;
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
  static url(t, e, s, i) {
    const n = t.includes("{{event}}") ? t.replace("{{event}}", encodeURIComponent(e.legacyEvent ?? e.verb)) : t, o = n.includes("?") ? "&" : "?";
    return `${n}${o}${a.toQueryString(a.of(e, s, i))}`;
  }
  static set(t, e, s) {
    s != null && s !== "" && (t[e] = s);
  }
}
class tt {
  constructor(t, e) {
    this.config = t, this.name = "beacon", this.log = e.enter("MbkBeaconChannel");
  }
  emit(t, e) {
    const s = this.config.endpoint;
    if (!s)
      return this.log.debug(`No ${g.endpointParam}, raw signal not sent`), !1;
    const i = globalThis.navigator?.sendBeacon;
    if (typeof i != "function")
      return this.log.debug("sendBeacon unavailable"), !1;
    const n = a.url(s, t, e, this.config.impressionId), o = i.call(globalThis.navigator, n);
    return this.log.debug(o ? "queued" : "refused", n), o;
  }
}
const O = class O {
};
O.mapping = [
  { kind: { verb: "click", role: "cta" }, legacyEvent: () => "clickSite" },
  { kind: { verb: "click", role: "unit" }, legacyEvent: () => "clickSite" }
];
let $ = O;
class F {
  constructor(t, e, s) {
    this.key = e, this.resolvers = /* @__PURE__ */ new Map(), this.log = t.enter(`MbkLegacyEvents(${e})`), this.declare(s);
  }
  /** Adds or replaces resolvers. Later declaration wins for the same kind. */
  declare(t) {
    for (const e of t) {
      if (!e?.kind || typeof e.legacyEvent != "function") {
        this.log.warn("Ignoring malformed legacy mapping", e);
        continue;
      }
      this.resolvers.set(h.of(e.kind), e.legacyEvent);
    }
    return this;
  }
  has(t) {
    return this.resolvers.has(h.of(t));
  }
  /**
   * @returns the Celtra event name for this signal, or `undefined` when no resolver is registered
   *   for its kind or when the registered one threw.
   */
  resolve(t) {
    const e = this.resolvers.get(h.of(t));
    if (e)
      try {
        const { legacyEvent: s, ...i } = t, n = e(i);
        if (typeof n != "string" || !n) {
          this.log.warn(`Resolver for ${h.of(t)} produced no name`, n);
          return;
        }
        return n;
      } catch (s) {
        this.log.warn(`Resolver for ${h.of(t)} failed, no Celtra event emitted`, s);
        return;
      }
  }
}
class et {
  constructor(t, e) {
    this.config = t, this.name = "pixel", this.pending = /* @__PURE__ */ new Set(), this.log = e.enter("MbkPixelChannel");
  }
  emit(t, e) {
    const s = this.config.endpoint;
    if (!s)
      return !1;
    if (typeof Image != "function")
      return this.log.debug("Image unavailable"), !1;
    const i = a.url(s, t, e, this.config.impressionId), n = new Image();
    this.pending.add(n);
    const o = () => this.pending.delete(n);
    return n.onload = o, n.onerror = o, n.src = i, this.log.debug("sent", i), !0;
  }
}
class st {
  constructor(t, e) {
    this.config = t, this.log = e.enter("MbkTrackErrorReporter");
  }
  report(t, e, s) {
    this.log.warn(`Channel "${t}" failed for ${h.of(e)}`, s);
    const i = this.config.errorEndpoint;
    if (i)
      try {
        const n = [
          `error=${encodeURIComponent(`mbkTrack:${t}`)}`,
          `reason=${encodeURIComponent(String(s?.message ?? s))}`,
          `k=${encodeURIComponent(e.verb)}`
        ], o = this.config.impressionId;
        o && n.push(`iid=${encodeURIComponent(o)}`);
        const u = `${i}${i.includes("?") ? "&" : "?"}${n.join("&")}`;
        globalThis.navigator?.sendBeacon?.(u);
      } catch (n) {
        this.log.debug("Could not report the channel failure", n);
      }
  }
}
class R extends k {
}
class it {
  constructor(t, e, s) {
    this.impression = t, this.document = e, this.flushables = /* @__PURE__ */ new Set(), this.flushed = /* @__PURE__ */ new Set(), this.hidden = !1, this.started = !1, this.onVisibilityChange = () => {
      this.document.visibilityState === "hidden" ? this.hide("visibilitychange") : this.show("visibilitychange");
    }, this.onPageHide = () => {
      this.hide("pagehide");
    }, this.onPageShow = (i) => {
      i.persisted && this.document.visibilityState === "visible" && this.show("pageshow");
    }, this.log = s.enter("MbkVisibilityLifecycle");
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
    this.flushables.add(t), this.hidden && this.flush(t, this.impression.elapsedMs(), "register");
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
  /** The first transition to hidden flushes every open segment, all at one instant. */
  hide(t) {
    this.hidden = !0;
    const e = this.impression.elapsedMs();
    for (const s of [...this.flushables])
      this.flush(s, e, t);
  }
  /** The return to visible resumes every segment a flush closed, all at one instant. */
  show(t) {
    this.hidden = !1;
    const e = this.impression.elapsedMs();
    for (const s of [...this.flushed])
      this.flushed.delete(s), this.log.debug(`${t}: resuming a segment at ${e}ms`), this.invoke(s, "resume", e);
  }
  flush(t, e, s) {
    if (this.flushed.has(t)) {
      this.log.debug(`${s}: segment already flushed, skipping`);
      return;
    }
    this.flushed.add(t), this.log.debug(`${s}: flushing a segment at ${e}ms`), this.invoke(t, "flush", e);
  }
  /** One script's hook, isolated: it can fail without keeping the others from closing theirs. */
  invoke(t, e, s) {
    try {
      t[e](s);
    } catch (i) {
      this.log.error(new R(`Segment ${e} hook failed at ${s}ms`, i));
    }
  }
}
const c = class c {
  constructor(t) {
    this.tracks = /* @__PURE__ */ new Map(), this.emitted = /* @__PURE__ */ new Set(), this.states = /* @__PURE__ */ new Map(), this.config = new g(t), this.log = this.config.log.enter("MbkImpression"), this.startedAt = c.now(), this.beacon = new tt(this.config, this.log), this.pixel = new et(this.config, this.log), this.reporter = new st(this.config, this.log), this.coreLegacyEvents = new F(this.log, "core", $.mapping), this.visibility = new it(this, globalThis.document, this.log);
  }
  /** The one impression of this creative, created on first use. */
  static shared(t) {
    const e = c.storage(), s = e[c.storageKey];
    if (s)
      return s.configure(t), s;
    const i = new c(t);
    return e[c.storageKey] = i, i;
  }
  /** Releases and drops it. For tests, and for a creative that reloads its scripts. */
  static reset() {
    const t = c.storage();
    t[c.storageKey]?.release(), delete t[c.storageKey];
  }
  /**
   * Stash on `unit` when available, else on the window, following the precedent set by
   * `CreativeScript` / `setup()` is the precedent for a per-creative singleton.
   */
  static storage() {
    const t = globalThis;
    return t.unit ? t.unit : (t[c.windowStorageKey] || (t[c.windowStorageKey] = {}), t[c.windowStorageKey]);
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
  /** Stops listening to the page lifecycle, so a dropped impression leaves nothing behind. */
  release() {
    this.visibility.stop();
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
  track(t, e, s) {
    const i = this.tracks.get(t);
    if (i) {
      if (!(i instanceof s))
        throw new R(
          `"${t}" is already tracked as a ${i.constructor.name}, not a ${s.name}. Every instance of one script must pick the same specialisation.`
        );
      return i;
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
    return this.emitted.size > 0 || this.states.size > 0 ? (this.log.debug("Impression start not moved: signals were already emitted"), !1) : (this.startedAt = c.now(), !0);
  }
  /** Milliseconds since the start of the impression. */
  elapsedMs() {
    return Math.round(c.now() - this.startedAt);
  }
  /**
   * Clears deduplication for one media player so a new DOM instance can re-emit quartiles and
   * play/pause states after Celtra swaps the <video> on in-creative page navigation.
   */
  forgetMedia(t) {
    const e = `:media|${t}|`, s = `media|${t}`;
    for (const i of [...this.emitted])
      i.includes(e) && this.emitted.delete(i);
    for (const i of [...this.states.keys()])
      i.startsWith(s) && this.states.delete(i);
  }
  /**
   * Whether this signal goes out under that emission, recording what it needs to for the next one.
   *
   * Everything is recorded **synchronously**, before any channel: this is the CustomWipeable defect,
   * where the flag was pushed inside the asynchronous tracking callback so two calls could both pass.
   */
  admits(t, e) {
    const s = h.signature(t);
    switch (e) {
      case "repeated":
        return !0;
      case "once":
        return this.emitted.has(s) ? (this.log.debug("Already emitted, skipping", s), !1) : (this.emitted.add(s), !0);
      case "state": {
        const i = h.subject(t);
        return this.states.get(i) === s ? (this.log.debug("Unchanged, skipping", s), !1) : (this.states.set(i, s), !0);
      }
    }
  }
  /** The raw channels: the beacon, then the image pixel when the beacon did not take it. */
  emitRaw(t, e) {
    !this.send(this.beacon, t, e) && this.config.pixelFallback && this.send(this.pixel, t, e);
  }
  /** One channel, isolated: it can fail without touching the others. */
  send(t, e, s) {
    try {
      return t.emit(e, s);
    } catch (i) {
      return this.reporter.report(t.name, e, i), !1;
    }
  }
};
c.storageKey = "mbkImpression", c.windowStorageKey = "__mbkTrackStorage";
let C = c;
class E {
  constructor(t, e) {
    this.impression = t, this.key = e, this.log = t.log.enter(`${this.constructor.name}(${e})`), this.legacyEvents = new F(this.log, e, []);
  }
  /**
   * The track of that script, created on first use, completed with its dictionary.
   *
   * The instance is read and dropped: nothing here keeps a reference to a partially constructed
   * object.
   */
  static shared(t, e) {
    const s = C.shared(e);
    return s.track(t.trackingKey, () => new E(s, t.trackingKey), E).declare(t.legacyEventsMapping);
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
    return new V(t);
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
  emit(t, e, s) {
    const i = { ...t, ms: this.impression.elapsedMs() };
    !i.scope && e.scope && (i.scope = e.scope), this.impression.admits(i, s) && (i.legacyEvent = t.legacyEvent ?? this.resolveLegacyEvent(i), this.log.debug("emit", i), this.emitChannels(i, e));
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
    return e || this.log.debug(`No resolver for ${h.of(t)}, raw signal only`), e;
  }
}
class v extends E {
  /**
   * @throws when the same script is already tracked as a plain {@link MbkTrack}. See
   *   {@link MbkImpression.track}.
   */
  static shared(t, e) {
    const s = C.shared({ log: x.enter("mbk"), ...e }), i = s.track(
      t.trackingKey,
      () => new v(s, t.trackingKey, e.initiator),
      v
    );
    return i.contexts.useInitiator(e.initiator), i.declare(t.legacyEventsMapping);
  }
  constructor(t, e, s) {
    super(t, e), this.contexts = new _(e, this.log, s), this.celtra = new A(this.log);
  }
  /**
   * A Celtra context, carrying the `ActionContext` this cause's legacy events are fired with: the
   * one the call site forwarded from its handler, else a fresh user-initiated one when the cause is
   * a gesture, else this script's common passive one.
   */
  context(t) {
    const e = t.actionContext ?? this.contexts.forCause(t.userInitiated);
    return new P(t, e);
  }
  /** The legacy event first, unchanged, then the raw channels. */
  emitChannels(t, e) {
    this.impression.send(this.celtra, t, e), super.emitChannels(t, e);
  }
}
typeof window < "u" && (window.MbkCeltraTrack = v);
class nt {
  /**
   * @param thresholdsMs Viewed durations to report, ascending.
   * @param now Impression-relative milliseconds.
   * @param onEnter Called when a visit to a section starts: at load, on a change of section, and on the return
   *   from a page that was not observed. Never twice for one visit, so a drag and the animation that settles it
   *   give one.
   * @param onThreshold Called once per section and threshold, with the nominal threshold in ms.
   * @param onVisit Called when a visit to a section ends, with that visit's duration in ms.
   */
  constructor(t, e, s, i, n) {
    this.thresholdsMs = t, this.now = e, this.onEnter = s, this.onThreshold = i, this.onVisit = n, this.viewedMs = /* @__PURE__ */ new Map(), this.reached = /* @__PURE__ */ new Map(), this.section = 1, this.since = null, this.visitSince = null, this.timerId = null;
  }
  /** Starts counting the current section. */
  start() {
    this.open();
  }
  /** The section now in view. Counting continues on it, from what it had already accumulated. */
  moveTo(t) {
    if (t === this.section)
      return;
    const e = this.visitSince !== null;
    this.close(), this.section = t, e && this.open();
  }
  flush(t) {
    this.close();
  }
  resume(t) {
    this.open();
  }
  stop() {
    this.close();
  }
  open() {
    this.visitSince === null && (this.since = this.now(), this.visitSince = this.since, this.schedule(), this.onEnter(this.section));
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
class rt {
  constructor(t, e) {
    this.options = t, this.context = e, this.trackingKey = "aio", this.progressPanel = { verb: "progress", role: "panel" }, this.progressUnit = { verb: "progress", role: "unit" }, this.viewPanel = { verb: "view", role: "panel" }, this.unitLegacy = { verb: "legacy", role: "unit" }, this.legacyEventsMapping = [
      { kind: this.progressPanel, legacyEvent: (s) => `user_scrolled_to_item${s.index}` },
      {
        kind: this.progressUnit,
        legacyEvent: (s) => s.percent !== void 0 ? s.percent === 0 ? "user_scrolled_to_left_edge" : "user_scrolled_to_right_edge" : (s.from ?? 0) < (s.to ?? 0) ? "user_scrolled_left" : "user_scrolled_right"
      }
    ], this.celtraCrossings = /* @__PURE__ */ new Set(), this.engagementFired = !1, this.reachedRightEdge = !1, this.track = v.shared(this, {
      impressionId: this.context.impressionId,
      endpoint: this.context.endpoint,
      errorEndpoint: this.context.errorEndpoint
    }), this.passive = this.track.context({
      scope: void 0,
      userInitiated: !1,
      actionContext: this.context.ctx,
      fireLegacyEvent: !0
    }), this.viewTime = new nt(
      this.options.viewTimeSeconds.map((s) => s * 1e3),
      () => this.track.impression.elapsedMs(),
      (s) => this.track.repeated({ ...this.viewPanel, index: s }, this.passive),
      (s, i) => this.track.once(
        { ...this.viewPanel, index: s, modeMs: i, legacyEvent: `Section${s}_viewed_${i / 1e3}seconds` },
        this.passive
      ),
      (s, i) => this.track.repeated({ ...this.viewPanel, index: s, modeMs: i }, this.passive)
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
  trackScrollEvents({ offset: t, max: e, viewport: s }, i, n) {
    t <= this.options.edgeTolerance && this.crossing("edge:0", { ...this.progressUnit, percent: 0, ...i }, n), t >= e - this.options.edgeTolerance && (this.reachedRightEdge = !0, this.crossing("edge:100", { ...this.progressUnit, percent: 100, ...i }, n)), t > this.options.directionTolerance && this.crossing("direction:0>100", { ...this.progressUnit, from: 0, to: 100, ...i }, n), t < e - this.options.directionTolerance && this.reachedRightEdge && this.crossing("direction:100>0", { ...this.progressUnit, from: 100, to: 0, ...i }, n);
    const o = J.clamp(1, this.options.sections, Math.round(t / s) + 1);
    this.crossing(`section:${o}`, { ...this.progressPanel, index: o, ...i }, n), this.viewTime.moveTo(o);
  }
  /**
   * One crossing, reported by its movement: the beacon once per mode, the Celtra event once whatever the mode.
   * The first movement to reach it carries the Celtra event, be it a drag or the animation that ends further.
   * Whether the user caused the movement is the caller's, and stays so even when Celtra already has the crossing.
   */
  crossing(t, e, s) {
    const i = this.celtraCrossings.has(t);
    this.celtraCrossings.add(t), this.track.once(e, this.cause(s, !i));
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
class ot {
  constructor(t, e, s) {
    this.context = t, this.options = e, this.scriptName = s, this.started = !1, this.trackingCtx = null, this.instructionsDismissed = !1, this.log = x.enter(this.scriptName), this.views = new X(this.context.screen);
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
    const t = this.views.node(this.options.container), e = this.views.node(this.options.content), s = this.screen.node;
    this.trackingCtx = this.context.ctx ?? new ActionContext(this.screen, {
      certainlyNotCausedByUserBehavior: !1,
      consideredUserInitiatedByBrowser: !1
    }), this.tracking = new rt(this.options, this.context), this.detector = b.horizontal(t, e, {
      dragSensitivity: this.options.dragSensitivity,
      easingDuration: this.options.easingDuration,
      getViewportSize: () => s?.offsetWidth || t.parentElement?.offsetWidth || e.offsetWidth
    }), this.detector.on("dragstart", () => {
      this.instructionsDismissed = !1, this.tracking.onDragStart();
    }), this.detector.on("dragmove", (i) => this.handleProgress(i, "drag")), this.detector.on("settle", (i) => this.handleProgress(i, "animate"));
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
class at extends I {
  constructor() {
    super(...arguments), this.name = "AIO", this.defaultConfig = K;
  }
  create(t, e) {
    return new ot(t, e, this.name);
  }
}
const ct = (r) => new at().init(r);
export {
  ct as setup
};
