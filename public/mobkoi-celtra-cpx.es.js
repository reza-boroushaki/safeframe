/*! Copyright Mobkoi 2026 (v5.5.1) */
const N = {
  events: [
    { value: 1, label: "cpx-0s" },
    { value: 1e3, label: "cpx-1s" },
    { value: 3e3, label: "cpx-3s" },
    { value: 5e3, label: "cpx-5s" },
    { value: 1e4, label: "cpx-10s" }
  ],
  countingMode: "cumulative",
  threshold: {
    standard: 0.5,
    large: 0.3
  }
};
class C {
  static getTopAncestor() {
    try {
      const e = document.location.ancestorOrigins;
      return e && e.length > 0 ? e[e.length - 1] : "unknown";
    } catch (e) {
      return console.debug("No topAncestor", e), "unknown";
    }
  }
  static getReferrer() {
    try {
      return window.document.referrer || window.parent.document.referrer;
    } catch (e) {
      return console.debug("No document.referrer", e), "unknown";
    }
  }
  static getAncestors() {
    const e = {};
    return typeof window < "u" && window.location?.ancestorOrigins && window.location.ancestorOrigins.length > 0 && Array.prototype.slice.call(window.location.ancestorOrigins).forEach(function(t, i, s) {
      e[i] = s[i];
    }), e;
  }
}
class H {
  static contextExists() {
    if (typeof window > "u")
      return !1;
    try {
      const e = window.AMP_CONTEXT_DATA ?? window.parent?.AMP_CONTEXT_DATA;
      return typeof e == "object" && e !== null;
    } catch (e) {
      return console.debug("No AMP context", e), !1;
    }
  }
}
class F {
  constructor(e) {
    this.log = e.enter("SafeFrameUtil");
  }
  check() {
    const e = {}, t = typeof window < "u" && window.location && typeof window.location.href == "string" ? window.location.href : "", i = typeof creative < "u" && creative?.adapter && creative.adapter.safeFrameDetected || !1, s = /googlesyndication/i.test(t) || /safeframe/i.test(t);
    if (e.detected = !!(i || s), typeof window < "u")
      try {
        e.apiObject = typeof window.$sf < "u" ? window.$sf : window.parent.$sf;
      } catch (n) {
        this.log.debug("SafeFrameUtil", "cannot access window.parent.$sf", n), e.apiObject = typeof window.$sf < "u" ? window.$sf : void 0;
      }
    else
      e.apiObject = void 0;
    return e.usable = e.apiObject && e.apiObject.ext && (typeof e.apiObject.ext.inViewPercentage == "function" || typeof e.apiObject.ext.geom == "function"), e.passed = e.detected && e.apiObject && e.usable, e;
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
    } catch (e) {
      return this.log.debug("SafeFrameUtil", "no apiExists", e), !1;
    }
  }
  configExists() {
    try {
      const e = window.sf_ || window.parent.sf_;
      return typeof e == "object" && e.cfg && typeof e.cfg.reportCreativeGeometry < "u" ? "true-geom:" + e.cfg.reportCreativeGeometry : typeof e == "object";
    } catch (e) {
      return this.log.debug("SafeFrameUtil", "no configExists", e), !1;
    }
  }
}
class S extends Error {
  constructor(e, t = void 0) {
    super(e), this.name = new.target.name, this.cause = typeof t == "string" ? new S(t, void 0) : t;
  }
  toString() {
    return super.toString() + (this.cause ? `
	because of:
` + this.cause.toString() : "");
  }
}
class w {
  constructor(e) {
    this.name = e;
  }
  get prefix() {
    const e = this.name ? `[${this.name}]` : "";
    return this.parent ? this.parent.prefix + e : e;
  }
  log(...e) {
    console.debug(this.prefix, ...e);
  }
  debug(...e) {
    return this.log(...e);
  }
  warn(...e) {
    console.warn(this.prefix, ...e);
  }
  error(...e) {
    console.error(this.prefix, ...e);
  }
  enter(e) {
    return this.add(new w(e));
  }
  add(e) {
    return e.parent = this, e;
  }
}
const M = new w("MOBKOI");
class z {
  constructor(e, t) {
    this.currentWindow = e, this.log = t;
  }
  /** Sends with `navigator.sendBeacon`, or an image request when the beacon is unavailable, refused or throws. */
  sendBeacon(e) {
    try {
      if (this.currentWindow.navigator?.sendBeacon?.(e))
        return !0;
    } catch (t) {
      this.log.debug("sendBeacon failed, falling back to an image", t);
    }
    return this.sendBeaconImage(e);
  }
  sendBeaconImage(e) {
    try {
      const t = this.currentWindow.Image;
      return t ? (new t().src = e, !0) : !1;
    } catch (t) {
      return this.log.debug("Image request failed", t), !1;
    }
  }
}
const K = new z(globalThis, M.enter("HttpUtil"));
function G() {
  const r = /* @__PURE__ */ new Date();
  return `${r.getDate()}/${r.getMonth() + 1}/${r.getFullYear()}`;
}
class W {
  /**
   * Creates a new failure data collector.
   * 
   * Immediately collects all diagnostic information from the current
   * runtime environment.
   * 
   * @param parentLog - Parent logger for scoped logging
   */
  constructor(e) {
    this.logger = e.enter("FailureData"), this.safeFrameUtil = new F(this.logger);
    const t = creative.runtimeParams, i = creative.sdk;
    this.data = {
      celtraIds: {
        folderId: t.folderId,
        placementId: t.placementId
      },
      externalIds: {
        CreativeId: t.externalCreativeId,
        PlacementId: t.externalPlacementId,
        SiteId: t.externalSiteId,
        LineItemId: t.externalLineItemId,
        SiteName: t.externalSiteName,
        SupplierName: t.externalSupplierName
      },
      time: {
        timestamp: t.clientTimestamp,
        timestampOffset: t.clientTimeZoneOffsetInMinutes,
        unixStamp: Date.now(),
        unixDate: G()
      },
      env: {
        celAmpDetected: i.ampDetected,
        celSfDetected: i.safeFrameDetected,
        celAdapter: i.constructor.name,
        ampContextExists: H.contextExists(),
        sfApiExists: this.safeFrameUtil.apiExists(),
        sf_CfgExists: this.safeFrameUtil.configExists()
      },
      location: {
        topAncestor: C.getTopAncestor(),
        winHref: globalThis.window !== void 0 && globalThis.location?.href || "unknown",
        referrer: C.getReferrer(),
        ancestors: C.getAncestors()
      }
    };
  }
  /**
   * Logs the diagnostic data to console
   * 
   * Outputs all collected diagnostic information at debug level.
   * Use this when viewability detection fails to understand why.
   */
  log() {
    this.logger.debug(this.data);
  }
}
const g = class g extends w {
  constructor(e, t) {
    super(e), this.options = t;
  }
  get endpoint() {
    return this.options.errorEndpoint ?? g.defaultEndpoint;
  }
  /** Completes where errors are reported. Undefined values keep the current ones. */
  configure(e) {
    this.options.errorEndpoint = e.errorEndpoint ?? this.options.errorEndpoint, this.options.impressionId = e.impressionId ?? this.options.impressionId;
  }
  error(...e) {
    super.error(...e), this.report(e);
  }
  enter(e) {
    return this.add(new g(e, this.options));
  }
  report(e) {
    try {
      const t = e.find((s) => s instanceof Error), i = new URLSearchParams({
        level: "error",
        impression_id: this.options.impressionId ?? "",
        domain: globalThis.location?.hostname ?? "",
        url: globalThis.location?.href ?? "",
        message: [this.prefix, ...e.filter((s) => s !== t).map(String)].join(" "),
        error: t?.toString() ?? "",
        detail: t?.stack ?? "",
        env: globalThis.navigator?.userAgent ?? ""
      });
      K.sendBeacon(`${this.endpoint}/log?${i}`);
    } catch (t) {
      this.debug("Could not report the error", t);
    }
  }
};
g.defaultEndpoint = "https://client-err.mobkoi.com";
let k = g;
const j = new k("Celtra", { errorEndpoint: void 0, impressionId: void 0 });
M.add(j);
const b = j;
class L {
  constructor(e) {
    this.scope = e.scope, this.userInitiated = e.userInitiated;
  }
}
class E extends L {
  constructor(e, t) {
    super(e), this.actionContext = t, this.fireLegacyEvent = e.fireLegacyEvent;
  }
}
class P {
  constructor(e) {
    this.name = "celtra", this.log = e.enter("MbkCeltraChannel");
  }
  static actionContextOf(e) {
    return e instanceof E ? e.actionContext : void 0;
  }
  emit(e, t) {
    if (!e.legacyEvent)
      return !1;
    if (t instanceof E && !t.fireLegacyEvent)
      return this.log.debug("Celtra reports", e.legacyEvent, "itself, not fired"), !1;
    const i = typeof Creative < "u" ? Creative : void 0;
    if (typeof i?.trackCustomEventAction != "function")
      return this.log.debug("Creative API unavailable, no Celtra event for", e.legacyEvent), !1;
    const s = P.actionContextOf(t);
    if (!s)
      return this.log.warn("No ActionContext on the cause of", e.legacyEvent), !1;
    const n = e.legacyEvent;
    return i.trackCustomEventAction(s, { name: n }, () => this.log.debug("Celtra event accepted:", n)), !0;
  }
}
class q {
  constructor(e, t, i) {
    this.key = e, this.initiator = i, this.log = t.enter(`MbkCeltraContexts(${e})`);
  }
  /** Completes what the contexts are built from, when the script registers again. */
  useInitiator(e) {
    e && (this.initiator = e);
  }
  /**
   * The context for a cause of that nature: a fresh one when the cause is a user gesture, the
   * memoised passive one otherwise. See the class documentation for why they differ.
   */
  forCause(e) {
    if (e)
      return this.create(!0);
    const t = this.passive;
    if (t)
      return t;
    const i = this.create(!1);
    return i && (this.passive = i), i;
  }
  create(e) {
    const t = globalThis, i = this.initiator ?? t.screen ?? t.unit;
    if (typeof t.ActionContext == "function" && i)
      try {
        return new t.ActionContext(i, {
          certainlyNotCausedByUserBehavior: !e,
          consideredUserInitiatedByBrowser: e
        });
      } catch (s) {
        this.log.warn("Could not create an ActionContext, falling back to the ambient one", s);
      }
    return t.mbkCtx ?? t.ctx;
  }
}
const l = class l {
  static deepMerge(e, t) {
    const i = { ...e };
    for (const s of Object.keys(t)) {
      const n = t[s], o = e[s];
      n !== void 0 && (l.isPlainObject(o) && l.isPlainObject(n) ? i[s] = l.deepMerge(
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
  static parsePath(e) {
    if (typeof e != "string" || e.length === 0 || e.length > 200)
      return null;
    const t = e.split(".");
    for (const i of t)
      if (i.length === 0 || l.forbiddenPathSegment(i) || !/^[A-Za-z0-9_$-]+$/.test(i))
        return null;
    return t;
  }
  /** Read an own property chain. Returns {@link ObjectUtil.missing} when any segment is absent. */
  static readPath(e, t) {
    let i = e;
    for (const s of t) {
      if (l.forbiddenPathSegment(s) || i === null || typeof i != "object" && typeof i != "function" || !Object.prototype.hasOwnProperty.call(i, s))
        return l.missing;
      i = i[s];
    }
    return i;
  }
  static isPlainObject(e) {
    return typeof e == "object" && e !== null && !Array.isArray(e) && Object.getPrototypeOf(e) === Object.prototype;
  }
  /** True when `key` is an own property of `object` (not inherited). */
  static hasOwn(e, t) {
    return Object.prototype.hasOwnProperty.call(e, t);
  }
  /**
   * Own-property boolean read. Missing key → `null`.
   * String `"true"` / `"false"` (Celtra params) are coerced; other strings are false.
   */
  static hasBool(e, t) {
    if (!l.hasOwn(e, t))
      return null;
    const i = e[t];
    return typeof i == "string" ? i === "true" : i;
  }
  static forbiddenPathSegment(e) {
    return e === "__proto__" || e === "prototype" || e === "constructor";
  }
};
l.missing = /* @__PURE__ */ Symbol("missing");
let m = l;
class X {
  static lerp(e, t, i) {
    return e + (t - e) * i;
  }
  static map(e, t, i, s, n) {
    return i + (s - i) * ((n - e) / (t - e));
  }
  static clamp(e, t, i) {
    return Math.min(Math.max(i, e), t);
  }
}
const U = {
  fps: 10,
  threshold: { standard: 0.5, large: 0.3 }
};
class R {
  constructor(e, t, i) {
    this.mode = null, this.threshold = null, this.state = null, this.previousState = !1, this.active = !1, this.config = U, this.hasInit = !1;
    const s = i === void 0, n = s ? {} : e, o = s ? e : t, d = s ? t : i;
    this.log = d.enter("MbkIsViewable"), this.safeFrameUtil = new F(this.log), this.config = m.deepMerge(U, n), this.callbacks = Array.isArray(o) ? o : [o], this.calculateThreshold = this.calculateThreshold.bind(this), this.init = this.init.bind(this), this.read = this.read.bind(this), this.threshold = this.calculateThreshold();
    const V = this.resolveUnit(), O = V?.currentVariant ?? V;
    O?.on && O.on("resize", () => {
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
  setupWebInView(e) {
    if (!e?.inView?.active)
      return !1;
    this.mode = "webInView";
    const t = this.calcState.bind(this);
    return this.start = () => {
      this.active || e.inView.on("areaInViewRatioChanged", t), this.calcState(e.inView.areaInViewRatio), this.active = !0;
    }, this.stop = () => {
      e.inView.off("areaInViewRatioChanged", t), this.active = !1;
    }, !0;
  }
  setupMraid(e) {
    if (!e || typeof e != "object" || typeof e.getVersion != "function")
      return !1;
    const t = Number.parseInt(e.getVersion(), 10);
    this.mode = t >= 3 ? "mraidExposureChange" : "mraidIsViewable";
    const i = this.calcState.bind(this);
    return this.start = () => {
      !this.active && (this.mode === "mraidExposureChange" || this.mode === "mraidIsViewable") && (this.mode === "mraidExposureChange" ? e.addEventListener("exposureChange", i) : e.addEventListener("viewableChange", i)), this.active || (this.intervalCount = 0, this.interval = setInterval(() => {
        this.calcState(e.isViewable()), ++this.intervalCount >= 60 && clearInterval(this.interval);
      }, 500)), this.calcState(e.isViewable()), this.active = !0;
    }, this.stop = () => {
      this.mode === "mraidExposureChange" ? e.removeEventListener("exposureChange", i) : e.removeEventListener("viewableChange", i), this.interval && clearInterval(this.interval), this.active = !1;
    }, !0;
  }
  setupSafeFrame() {
    return this.safeFrameUtil.check().passed ? (this.mode = "safeFrame", this.start = () => {
      const t = this.safeFrameUtil.check().apiObject;
      if (!this.active) {
        if (typeof t.ext.inViewPercentage == "function")
          this.interval = setInterval(
            () => this.calcState(t.ext.inViewPercentage()),
            1e3 / this.config.fps
          ), this.calcState(t.ext.inViewPercentage());
        else if (typeof t.ext.geom == "function") {
          const i = () => {
            const s = t.ext.geom().self;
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
      } catch (e) {
        this.log.debug("Failed to track detection failure event", e);
      }
    this.mode = "detectionFailed", this.start = () => {
      this.active || (this.state = !0, this.previousState = !1, this.callbacks.forEach((e) => {
        e && typeof e == "function" && e(!0);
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
    const e = this.resolveUnit(), t = globalThis.mraid;
    return this.setupWebInView(e) || this.setupMraid(t) || this.setupSafeFrame() || this.setupDetectionFailed(), this.hasInit = !0, this;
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
  updateState(e) {
    if (e === void 0)
      return null;
    this.previousState = this.state || !1, this.state = e, this.previousState !== this.state && this.callbacks.forEach((t) => {
      t && typeof t == "function" && t(this.state);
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
    const e = this.resolveUnit(), t = e?.size?.width, i = e?.size?.height;
    return typeof t == "number" && typeof i == "number" ? t * i > 242500 ? this.config.threshold.large : this.config.threshold.standard : this.config.threshold.standard;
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
  calcState(e) {
    switch (this.mode) {
      case "webInView":
      case "safeFrame":
      case "mraidExposureChange": {
        const t = e > 1 ? e / 100 : e;
        this.updateState(X.clamp(0, 1, t) >= (this.threshold || 0));
        break;
      }
      case "mraidIsViewable":
        this.updateState(!!e);
        break;
      default:
        this.updateState(!1);
    }
  }
}
class Q {
  constructor(e, t) {
    this.unit = e, this.detector = null, this.log = t.enter("MbkCeltraViewability");
  }
  watch(e) {
    if (this.unit === null || this.unit.hasAppearedAtLeastOnce || typeof this.unit.once != "function") {
      this.start(e);
      return;
    }
    this.unit.once("appeared", () => this.start(e));
  }
  stop() {
    this.detector?.stop(), this.detector = null;
  }
  start(e) {
    this.log.debug("Watching the viewability");
    const t = this.unit === null ? {} : { unit: this.unit };
    this.detector = new R(t, e, this.log), this.detector.init().start();
    const { state: i } = this.detector.read();
    i !== !0 && e(i === null);
  }
}
class h {
  /** Dictionary key of a kind, by value: `"view:panel"`. */
  static of(e) {
    return `${e.verb}:${e.role}`;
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
  static signature(e) {
    return [
      h.of(e),
      h.instance(e),
      h.path(e.scope),
      e.percent,
      e.from,
      e.to,
      e.completed,
      e.mode,
      e.legacyEvent
    ].map((i) => i === void 0 ? "" : String(i)).join("|");
  }
  /**
   * What the signal is about: the role, which instance, and where. Everything but what happened to
   * it, which is the verb and the values.
   *
   * This is what a state is keyed on: two players hold two independent states, and a `play` followed
   * by a `pause` is one subject changing rather than two things happening.
   */
  static subject(e) {
    return [e.role, h.instance(e), h.path(e.scope)].join("|");
  }
  /** `"2"`, `"vidPlayer1"`, or `""` for a singleton such as the unit. */
  static instance(e) {
    return e.index !== void 0 ? String(e.index) : e.name ?? "";
  }
  /** Containment as one string, outermost first: `"panel:2>section:3"`. */
  static path(e) {
    const t = [];
    for (let i = e; i; i = i.scope) {
      const s = h.instance(i);
      t.unshift(s ? `${i.role}:${s}` : i.role);
    }
    return t.join(">");
  }
}
class a {
  /** Query parameters for one signal. Undefined values are omitted rather than sent empty. */
  static of(e, t, i) {
    const s = { k: e.verb, vs1: e.role };
    return a.set(s, "vs2", e.legacyEvent), a.set(s, "vs3", e.name), a.set(s, "vs4", h.path(e.scope) || void 0), a.set(s, "vs5", e.mode), a.set(s, "vi1", e.index), a.set(s, "vi2", e.ms), a.set(s, "vi3", e.from), a.set(s, "vi4", e.to), a.set(s, "vi5", e.completed === void 0 ? void 0 : Number(e.completed)), a.set(s, "vi6", Number(t.userInitiated)), a.set(s, "vf1", e.percent), a.set(s, "vf2", e.modeMs), a.set(s, "iid", i), s;
  }
  static toQueryString(e) {
    return Object.keys(e).map((t) => `${encodeURIComponent(t)}=${encodeURIComponent(String(e[t]))}`).join("&");
  }
  /**
   * The URL both the beacon and the pixel send to.
   *
   * A `{{event}}` placeholder is substituted with the resolved Celtra event name, on the model of
   * the existing `externalVideoTrackerURI`, so an endpoint already shaped that way keeps working.
   */
  static url(e, t, i, s) {
    const n = e.includes("{{event}}") ? e.replace("{{event}}", encodeURIComponent(t.legacyEvent ?? t.verb)) : e, o = n.includes("?") ? "&" : "?";
    return `${n}${o}${a.toQueryString(a.of(t, i, s))}`;
  }
  static set(e, t, i) {
    i != null && i !== "" && (e[t] = i);
  }
}
const u = class u {
  constructor(e) {
    this.options = e;
  }
  get endpoint() {
    return this.options.endpoint ?? this.runtimeParam(u.endpointParam) ?? u.defaults.endpoint;
  }
  get errorEndpoint() {
    return this.options.errorEndpoint ?? this.runtimeParam(u.errorEndpointParam);
  }
  // leftover for video package
  get impressionId() {
    return this.options.impressionId ?? this.runtimeParam(u.impressionIdParam) ?? (typeof creative < "u" ? creative?.sessionId : void 0);
  }
  get pixelFallback() {
    return this.options.pixelFallback ?? u.defaults.pixelFallback;
  }
  get log() {
    return this.options.log ?? u.defaults.log();
  }
  /** Completes the configuration in place. Later values win, undefined ones leave the current one. */
  update(e) {
    const t = Object.keys(e).reduce((i, s) => {
      const n = e[s];
      return n !== void 0 && (i[s] = n), i;
    }, {});
    this.options = { ...this.options, ...t };
  }
  runtimeParam(e) {
    const i = (typeof creative < "u" ? creative : void 0)?.runtimeParams?.[e];
    return typeof i == "string" && i ? i : void 0;
  }
};
u.endpointParam = "externalSignalTrackerURI", u.impressionIdParam = "externalSessionId", u.errorEndpointParam = "externalClientErrorURI", u.defaults = {
  endpoint: "https://events.mobkoi.com/engagement",
  pixelFallback: !0,
  log: () => new w("mbk")
};
let f = u;
class Z {
  constructor(e, t) {
    this.config = e, this.name = "beacon", this.log = t.enter("MbkBeaconChannel");
  }
  emit(e, t) {
    const i = this.config.endpoint;
    if (!i)
      return this.log.debug(`No ${f.endpointParam}, raw signal not sent`), !1;
    const s = globalThis.navigator?.sendBeacon;
    if (typeof s != "function")
      return this.log.debug("sendBeacon unavailable"), !1;
    const n = a.url(i, e, t, this.config.impressionId), o = s.call(globalThis.navigator, n);
    return this.log.debug(o ? "queued" : "refused", n), o;
  }
}
const $ = class $ {
};
$.mapping = [
  { kind: { verb: "click", role: "cta" }, legacyEvent: () => "clickSite" },
  { kind: { verb: "click", role: "unit" }, legacyEvent: () => "clickSite" }
];
let T = $;
class B {
  constructor(e, t, i) {
    this.key = t, this.resolvers = /* @__PURE__ */ new Map(), this.log = e.enter(`MbkLegacyEvents(${t})`), this.declare(i);
  }
  /** Adds or replaces resolvers. Later declaration wins for the same kind. */
  declare(e) {
    for (const t of e) {
      if (!t?.kind || typeof t.legacyEvent != "function") {
        this.log.warn("Ignoring malformed legacy mapping", t);
        continue;
      }
      this.resolvers.set(h.of(t.kind), t.legacyEvent);
    }
    return this;
  }
  has(e) {
    return this.resolvers.has(h.of(e));
  }
  /**
   * @returns the Celtra event name for this signal, or `undefined` when no resolver is registered
   *   for its kind or when the registered one threw.
   */
  resolve(e) {
    const t = this.resolvers.get(h.of(e));
    if (t)
      try {
        const { legacyEvent: i, ...s } = e, n = t(s);
        if (typeof n != "string" || !n) {
          this.log.warn(`Resolver for ${h.of(e)} produced no name`, n);
          return;
        }
        return n;
      } catch (i) {
        this.log.warn(`Resolver for ${h.of(e)} failed, no Celtra event emitted`, i);
        return;
      }
  }
}
class Y {
  constructor(e, t) {
    this.config = e, this.name = "pixel", this.pending = /* @__PURE__ */ new Set(), this.log = t.enter("MbkPixelChannel");
  }
  emit(e, t) {
    const i = this.config.endpoint;
    if (!i)
      return !1;
    if (typeof Image != "function")
      return this.log.debug("Image unavailable"), !1;
    const s = a.url(i, e, t, this.config.impressionId), n = new Image();
    this.pending.add(n);
    const o = () => this.pending.delete(n);
    return n.onload = o, n.onerror = o, n.src = s, this.log.debug("sent", s), !0;
  }
}
class J {
  constructor(e, t) {
    this.config = e, this.log = t.enter("MbkTrackErrorReporter");
  }
  report(e, t, i) {
    this.log.warn(`Channel "${e}" failed for ${h.of(t)}`, i);
    const s = this.config.errorEndpoint;
    if (s)
      try {
        const n = [
          `error=${encodeURIComponent(`mbkTrack:${e}`)}`,
          `reason=${encodeURIComponent(String(i?.message ?? i))}`,
          `k=${encodeURIComponent(t.verb)}`
        ], o = this.config.impressionId;
        o && n.push(`iid=${encodeURIComponent(o)}`);
        const d = `${s}${s.includes("?") ? "&" : "?"}${n.join("&")}`;
        globalThis.navigator?.sendBeacon?.(d);
      } catch (n) {
        this.log.debug("Could not report the channel failure", n);
      }
  }
}
class D extends S {
}
class _ {
  constructor(e, t, i) {
    this.impression = e, this.document = t, this.flushables = /* @__PURE__ */ new Set(), this.flushed = /* @__PURE__ */ new Set(), this.hidden = !1, this.viewable = !0, this.started = !1, this.onVisibilityChange = () => {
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
  register(e) {
    if (this.start(), this.flushables.has(e)) {
      this.log.debug("Segment already registered");
      return;
    }
    this.flushables.add(e), this.observed() || this.flush(e, this.impression.elapsedMs(), "register");
  }
  /**
   * The viewability of the ad changed: scrolled away closes the open segments like a hidden page does, and
   * the return reopens them once the page is visible too. Reporting the state already known does nothing.
   */
  setViewable(e) {
    this.viewable !== e && (this.viewable = e, e ? this.show("viewability") : this.flushAll("viewability"));
  }
  /** Stops flushing and resuming that segment. Its current state is the script's to close. */
  unregister(e) {
    this.flushables.delete(e), this.flushed.delete(e);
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
  hide(e) {
    this.hidden = !0, this.flushAll(e);
  }
  flushAll(e) {
    const t = this.impression.elapsedMs();
    for (const i of [...this.flushables])
      this.flush(i, t, e);
  }
  /** The return to observed resumes every segment a flush closed, all at one instant. */
  show(e) {
    if (e !== "viewability" && (this.hidden = !1), !this.observed())
      return;
    const t = this.impression.elapsedMs();
    for (const i of [...this.flushed])
      this.flushed.delete(i), this.log.debug(`${e}: resuming a segment at ${t}ms`), this.invoke(i, "resume", t);
  }
  flush(e, t, i) {
    if (this.flushed.has(e)) {
      this.log.debug(`${i}: segment already flushed, skipping`);
      return;
    }
    this.flushed.add(e), this.log.debug(`${i}: flushing a segment at ${t}ms`), this.invoke(e, "flush", t);
  }
  /** One script's hook, isolated: it can fail without keeping the others from closing theirs. */
  invoke(e, t, i) {
    try {
      e[t](i);
    } catch (s) {
      this.log.error(new D(`Segment ${t} hook failed at ${i}ms`, s));
    }
  }
}
const c = class c {
  constructor(e) {
    this.viewability = null, this.tracks = /* @__PURE__ */ new Map(), this.emitted = /* @__PURE__ */ new Set(), this.states = /* @__PURE__ */ new Map(), this.config = new f(e), this.log = this.config.log.enter("MbkImpression"), this.startedAt = c.now(), this.beacon = new Z(this.config, this.log), this.pixel = new Y(this.config, this.log), this.reporter = new J(this.config, this.log), this.coreLegacyEvents = new B(this.log, "core", T.mapping), this.visibility = new _(this, globalThis.document, this.log);
  }
  /** The one impression of this creative, created on first use. */
  static shared(e) {
    const t = c.storage(), i = t[c.storageKey];
    if (i)
      return i.configure(e), i;
    const s = new c(e);
    return t[c.storageKey] = s, s;
  }
  /** Releases and drops it. For tests, and for a creative that reloads its scripts. */
  static reset() {
    const e = c.storage();
    e[c.storageKey]?.release(), delete e[c.storageKey];
  }
  /**
   * Stash on `unit` when available, else on the window, following the precedent set by
   * `CreativeScript` / `setup()` is the precedent for a per-creative singleton.
   */
  static storage() {
    const e = globalThis;
    return e.unit ? e.unit : (e[c.windowStorageKey] || (e[c.windowStorageKey] = {}), e[c.windowStorageKey]);
  }
  static now() {
    const e = globalThis.performance;
    return typeof e?.now == "function" ? e.now() : Date.now();
  }
  /** Completes the configuration. Later values win. */
  configure(e) {
    this.config.update(e);
  }
  /** Flushes that open segment whenever the creative stops being observed, and resumes it after. */
  register(e) {
    this.visibility.register(e);
  }
  /** Stops flushing and resuming that segment. */
  unregister(e) {
    this.visibility.unregister(e);
  }
  /**
   * Has the segments closed while the ad is scrolled away, like they are while the page is hidden.
   *
   * One source serves the whole impression, so the first call creates it and the following ones keep
   * it: every script can ask without knowing whether another already did.
   */
  watchViewability(e) {
    this.viewability === null && (this.viewability = e(), this.visibility.setViewable(!1), this.viewability.watch((t) => this.visibility.setViewable(t)));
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
  track(e, t, i) {
    const s = this.tracks.get(e);
    if (s) {
      if (!(s instanceof i))
        throw new D(
          `"${e}" is already tracked as a ${s.constructor.name}, not a ${i.name}. Every instance of one script must pick the same specialisation.`
        );
      return s;
    }
    const n = t();
    return this.tracks.set(e, n), n;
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
  forgetMedia(e) {
    const t = `:media|${e}|`, i = `media|${e}`;
    for (const s of [...this.emitted])
      s.includes(t) && this.emitted.delete(s);
    for (const s of [...this.states.keys()])
      s.startsWith(i) && this.states.delete(s);
  }
  /**
   * Whether this signal goes out under that emission, recording what it needs to for the next one.
   *
   * Everything is recorded **synchronously**, before any channel: this is the CustomWipeable defect,
   * where the flag was pushed inside the asynchronous tracking callback so two calls could both pass.
   */
  admits(e, t) {
    const i = h.signature(e);
    switch (t) {
      case "repeated":
        return !0;
      case "once":
        return this.emitted.has(i) ? (this.log.debug("Already emitted, skipping", i), !1) : (this.emitted.add(i), !0);
      case "state": {
        const s = h.subject(e);
        return this.states.get(s) === i ? (this.log.debug("Unchanged, skipping", i), !1) : (this.states.set(s, i), !0);
      }
    }
  }
  /** The raw channels: the beacon, then the image pixel when the beacon did not take it. */
  emitRaw(e, t) {
    !this.send(this.beacon, e, t) && this.config.pixelFallback && this.send(this.pixel, e, t);
  }
  /** One channel, isolated: it can fail without touching the others. */
  send(e, t, i) {
    try {
      return e.emit(t, i);
    } catch (s) {
      return this.reporter.report(e.name, t, s), !1;
    }
  }
};
c.storageKey = "mbkImpression", c.windowStorageKey = "__mbkTrackStorage";
let y = c;
class x {
  constructor(e, t) {
    this.impression = e, this.key = t, this.log = e.log.enter(`${this.constructor.name}(${t})`), this.legacyEvents = new B(this.log, t, []);
  }
  /**
   * The track of that script, created on first use, completed with its dictionary.
   *
   * The instance is read and dropped: nothing here keeps a reference to a partially constructed
   * object.
   */
  static shared(e, t) {
    const i = y.shared(t);
    return i.track(e.trackingKey, () => new x(i, e.trackingKey), x).declare(e.legacyEventsMapping);
  }
  /** Adds this script's Celtra event names. A later declaration wins for the same kind. */
  declare(e) {
    return this.legacyEvents.declare(e), this;
  }
  /**
   * Closes that open segment whenever the creative stops being observed, and reopens it after.
   *
   * This is the whole of what a script does about the tab being hidden, the app backgrounded or the
   * page left: the impression holds the one listener, and calls every registered segment at the same
   * instant of its clock. The segment emits its own closing, through this track, from
   * {@link MbkFlushable.flush}.
   */
  register(e) {
    this.impression.register(e);
  }
  /** Stops closing and reopening that segment, when the script ends it for good. */
  unregister(e) {
    this.impression.unregister(e);
  }
  /** A context of the kind this specialisation builds: what caused the signals, and where. */
  context(e) {
    return new L(e);
  }
  /** An occurrence: at most one per distinct value, for the whole impression. */
  once(e, t) {
    this.emit(e, t, "once");
  }
  /** An occurrence where every one counts. */
  repeated(e, t) {
    this.emit(e, t, "repeated");
  }
  /**
   * Reports the subject's state, which goes out only when it differs from the last one reported.
   *
   * The call site reports what is true now, every time, and does not have to know whether that is
   * news: a video already playing that reports playing again has not started twice, and a panel
   * already at 50% that reports 50% again has not crossed anything. `A, B, A` goes out three times,
   * because the subject genuinely changed three times.
   */
  state(e, t) {
    this.emit(e, t, "state");
  }
  /** Resolves the signal, stamps it, and hands it to the channels if the emission admits it. */
  emit(e, t, i) {
    const s = { ...e, ms: this.impression.elapsedMs() };
    !s.scope && t.scope && (s.scope = t.scope), this.impression.admits(s, i) && (s.legacyEvent = e.legacyEvent ?? this.resolveLegacyEvent(s), this.log.debug("emit", s), this.emitChannels(s, t));
  }
  /**
   * The raw channels of the impression.
   *
   * A specialisation adds its own by overriding this and calling `super`, which is how
   * {@link MbkCeltraTrack} fires the legacy Celtra event first.
   */
  emitChannels(e, t) {
    this.impression.emitRaw(e, t);
  }
  /**
   * This script's dictionary first, then the small core set common to every creative.
   *
   * @returns `undefined` when nothing resolves, in which case the raw signal is emitted alone. We
   *   never invent a name: a spurious legacy event would appear in reporting that nobody configured
   *   at placement level.
   */
  resolveLegacyEvent(e) {
    if (e.verb === "legacy") {
      this.log.warn("A legacy signal must carry its legacyEvent", e);
      return;
    }
    const t = this.legacyEvents.resolve(e) ?? this.impression.coreLegacyEvents.resolve(e);
    return t || this.log.debug(`No resolver for ${h.of(e)}, raw signal only`), t;
  }
}
class v extends x {
  constructor(e, t, i) {
    super(e, t), this.unit = null, this.contexts = new q(t, this.log, i), this.celtra = new P(this.log);
  }
  /**
   * @throws when the same script is already tracked as a plain {@link MbkTrack}. See
   *   {@link MbkImpression.track}.
   */
  static shared(e, t) {
    const i = y.shared({ log: b.enter("mbk"), ...t }), s = i.track(
      e.trackingKey,
      () => new v(i, e.trackingKey, t.initiator),
      v
    );
    return s.contexts.useInitiator(t.initiator), s.useUnit(t.unit), s.declare(e.legacyEventsMapping);
  }
  /**
   * Flushes that segment when the page stops being observed **and** when the ad is scrolled away, which a
   * Celtra creative learns from the viewability of its unit.
   */
  register(e) {
    this.impression.watchViewability(
      () => new Q(this.unit ?? globalThis.unit ?? null, this.log)
    ), super.register(e);
  }
  /** Keeps the unit a script passed, for the viewability source built at the first registration. */
  useUnit(e) {
    e && (this.unit = e);
  }
  /**
   * A Celtra context, carrying the `ActionContext` this cause's legacy events are fired with: the
   * one the call site forwarded from its handler, else a fresh user-initiated one when the cause is
   * a gesture, else this script's common passive one.
   */
  context(e) {
    const t = e.actionContext ?? this.contexts.forCause(e.userInitiated);
    return new E(e, t);
  }
  /** The legacy event first, unchanged, then the raw channels. */
  emitChannels(e, t) {
    this.impression.send(this.celtra, e, t), super.emitChannels(e, t);
  }
}
typeof window < "u" && (window.MbkCeltraTrack = v);
class ee {
  constructor(e) {
    this.context = e, this.trackingKey = "cpx", this.unitLegacy = { verb: "legacy", role: "unit" }, this.unitView = { verb: "view", role: "unit" }, this.legacyEventsMapping = [], this.track = v.shared(this, {
      impressionId: this.context.impressionId,
      endpoint: this.context.endpoint,
      errorEndpoint: this.context.errorEndpoint,
      unit: this.context.unit
    }), this.exposure = this.buildExposureContext(this.context.ctx);
  }
  /**
   * Fires a viewability threshold.
   *
   * @param label Threshold event name (`cpx-1s`, `mbkBillingPoint`, …); Celtra gets this as the custom event name.
   * @param viewableMs Actual cumulated viewable time at fire (may exceed the nominal threshold).
   */
  emitThreshold(e, t) {
    this.track.once(
      { ...this.unitLegacy, legacyEvent: e, modeMs: t },
      this.exposure
    );
  }
  /**
   * Closes the viewable segment that was open when the page stopped being observed.
   *
   * The duration goes in `modeMs`, the slot thresholds already use for viewable time, so the payload
   * shape is unchanged; the field is documented for a movement, and a dedicated duration field
   * belongs to the time profile. The start is `ms - modeMs`.
   *
   * @param viewableMs Viewable time of the segment that just closed, never a running total.
   */
  emitSegment(e) {
    this.track.repeated({ ...this.unitView, modeMs: e }, this.exposure);
  }
  /** Has the open viewable segment flushed and resumed with the page lifecycle. */
  register(e) {
    this.track.register(e);
  }
  unregister(e) {
    this.track.unregister(e);
  }
  elapsedMs() {
    return this.track.impression.elapsedMs();
  }
  emitLegacy(e) {
    this.track.once({ ...this.unitLegacy, legacyEvent: e }, this.exposure);
  }
  updateActionContext(e) {
    this.exposure = this.buildExposureContext(e);
  }
  buildExposureContext(e) {
    return this.track.context({
      scope: void 0,
      userInitiated: !1,
      actionContext: e,
      fireLegacyEvent: !0
    });
  }
}
class te {
  constructor(e, t, i, s, n) {
    this.evs = t, this.exposure = s, this.segments = [], this.canRun = !0, this.hasInit = !1, this.timerId = null, this.runningSince = null, this.segmentSince = null, this.suspended = !1, this.log = i.enter("MbkTimeStateTracker"), this.config = m.deepMerge(
      { countingMode: "cumulative" },
      e
    ), this.cache = {
      currentPeriodTime: 0,
      sumOfPassedSegments: 0,
      currentSegmentIndex: 0,
      state: !1,
      lastState: !1,
      currentSegment: null
    }, this.canRun = !0, this.onComplete = n, this.update = this.update.bind(this);
  }
  /**
   * Updates the viewability state.
   *
   * Starts or pauses the deadline timer so time only accumulates while the ad
   * is viewable.
   *
   * @param s - True if currently viewable, false otherwise
   */
  update(e) {
    if (this.cache.state = e, !e) {
      this.cache.lastState = !1, this.pauseActive();
      return;
    }
    this.cache.lastState = !0, this.resumeActive();
  }
  /**
   * The page stopped being observed: closes the open viewable segment and counts nothing more until
   * {@link resume}.
   */
  flush(e) {
    this.suspended = !0, this.pauseActive();
  }
  /** The page is observed again: a new segment opens if the ad is still viewable. */
  resume(e) {
    this.suspended = !1, this.cache.state && this.resumeActive();
  }
  stop() {
    this.exposure.unregister(this), this.clearTimer(), this.runningSince = null, this.segmentSince = null, this.cache.currentSegment !== null && (this.cache.currentSegment = null), this.canRun && (this.canRun = !1);
  }
  init() {
    if (!this.hasInit) {
      const t = [...this.evs || []].sort((i, s) => i.value - s.value);
      this.segments = t.map((i, s, n) => ({
        duration: s === 0 ? i.value : i.value - n[s - 1].value,
        start: s === 0 ? 0 : n[s - 1].value,
        end: i.value,
        label: i.label
      })), this.cache.currentSegment = this.segments[0] ?? null, this.cache.currentSegment && this.exposure.register(this);
    }
    this.hasInit = !0, this.cache.state && this.resumeActive();
  }
  readCache() {
    return this.cache;
  }
  /** Impression-relative ms from the shared monotonic clock. */
  now() {
    return this.exposure.elapsedMs();
  }
  clearTimer() {
    this.timerId != null && (clearTimeout(this.timerId), this.timerId = null);
  }
  /** Ends the open viewable segment, emitting its duration. Does nothing when none is open. */
  closeSegment() {
    if (this.segmentSince != null) {
      const e = Math.max(this.now() - this.segmentSince, 0);
      this.segmentSince = null, this.log.debug("Closing viewable segment", { viewableMs: e }), this.exposure.emitSegment(e);
    }
  }
  pauseActive() {
    if (this.clearTimer(), this.closeSegment(), this.runningSince == null) {
      this.config.countingMode === "continuous" && (this.cache.currentPeriodTime = 0);
      return;
    }
    const e = this.now() - this.runningSince;
    if (this.runningSince = null, this.config.countingMode === "continuous") {
      this.cache.currentPeriodTime = 0;
      return;
    }
    this.cache.currentPeriodTime += Math.max(e, 0);
  }
  resumeActive() {
    !this.hasInit || !this.canRun || this.cache.currentSegment == null || this.suspended || this.runningSince == null && (this.runningSince = this.now(), this.segmentSince = this.runningSince, this.scheduleDeadline());
  }
  scheduleDeadline() {
    if (this.clearTimer(), !this.canRun || this.cache.currentSegment == null || !this.cache.state || this.runningSince == null)
      return;
    const e = this.cache.currentSegment.duration - this.cache.currentPeriodTime;
    if (e <= 0) {
      this.commitActiveAndAdvance();
      return;
    }
    this.timerId = setTimeout(() => this.onDeadline(), e);
  }
  onDeadline() {
    this.timerId = null, !(!this.canRun || this.cache.currentSegment == null || !this.cache.state) && this.commitActiveAndAdvance();
  }
  /**
   * Commits the active run into period time, fires any due segments, and
   * reschedules when more viewable time is still needed.
   */
  commitActiveAndAdvance() {
    this.runningSince != null && (this.cache.currentPeriodTime += Math.max(this.now() - this.runningSince, 0), this.runningSince = null), this.advanceDueSegments(), !(!this.canRun || this.cache.currentSegment == null || !this.cache.state) && (this.runningSince = this.now(), this.scheduleDeadline());
  }
  advanceDueSegments() {
    for (; this.canRun && this.cache.currentSegment != null && this.cache.currentPeriodTime >= this.cache.currentSegment.duration; ) {
      const e = this.cache.currentSegment, t = this.cache.sumOfPassedSegments + this.cache.currentPeriodTime;
      this.log.debug("Firing event", e.label, {
        currentPeriodTime: this.cache.currentPeriodTime,
        segmentDuration: e.duration,
        viewableMs: t,
        state: this.cache.state,
        lastState: this.cache.lastState
      }), this.exposure.emitThreshold(e.label, t), this.cache.currentPeriodTime = Math.max(this.cache.currentPeriodTime - e.duration, 0), this.cache.sumOfPassedSegments += e.duration, this.cache.currentSegmentIndex++, this.cache.currentSegment = this.segments[this.cache.currentSegmentIndex] ?? null;
    }
    this.cache.currentSegment == null && (this.canRun = !1, this.clearTimer(), this.runningSince = null, this.segmentSince = null, this.exposure.unregister(this), this.onComplete && typeof this.onComplete == "function" && this.onComplete());
  }
}
class ie {
  constructor(e, t, i) {
    this.context = e, this.options = t, this.scriptName = i, this.started = !1, this.log = b.enter(this.scriptName), this.creative = e.creative, this.unit = e.unit, this.screen = e.screen, this.mbkCtx = e.ctx, typeof window < "u" && this.mbkCtx && (window.mbkCtx = this.mbkCtx), this.exposureTracking = new ee(this.context), this.stateHandler = this.createStateHandler(), this.viewableObserver = new R(
      {
        onFailure: () => this.onViewableFailure(),
        onLegacyEvent: (s) => this.exposureTracking.emitLegacy(s),
        threshold: {
          standard: this.options.threshold.standard,
          large: this.options.threshold.large
        },
        unit: this.unit
      },
      [this.stateHandler.update.bind(this.stateHandler)],
      this.log
    ), typeof window < "u" && (window.mbkStateHandler = this.stateHandler);
  }
  /** Starts tracking once the unit/screen has appeared. */
  start() {
    if (this.started)
      return;
    this.started = !0;
    const { unit: e, screen: t } = this.context;
    if (e?.hasAppearedAtLeastOnce) {
      this.initialize();
      return;
    }
    if (e && typeof e.once == "function") {
      e.once("appeared", () => this.initialize());
      return;
    }
    if (t.hasAppearedAtLeastOnce || typeof t.once != "function") {
      this.initialize();
      return;
    }
    t.once("appeared", () => this.initialize());
  }
  /**
   * Initializes tracker components (time segments, viewability).
   * Called automatically from {@link start} when the unit appears.
   */
  initialize() {
    if (this.stateHandler.hasInit && this.stateHandler.readCache().currentSegment === null && this.stateHandler.segments.length > 0) {
      this.log.debug("Already completed tracking, skipping initialization");
      return;
    }
    this.stateHandler.hasInit || (this.stateHandler.init(), this.viewableObserver.init().start(), setTimeout(() => {
      if (this.mbkCtx) {
        this.exposureTracking.updateActionContext(this.mbkCtx);
        return;
      }
      if (this.screen && typeof ActionContext < "u")
        try {
          this.exposureTracking.updateActionContext(new ActionContext(this.screen, {
            certainlyNotCausedByUserBehavior: !1,
            consideredUserInitiatedByBrowser: !1
          }));
        } catch {
          this.log.warn("Failed to create ActionContext for exposure tracking. ctx should be provided.");
        }
      else
        this.log.warn("No screen or ActionContext available for exposure tracking");
    }, 0));
  }
  createStateHandler() {
    return new te(
      {
        countingMode: this.options.countingMode
      },
      this.options.events,
      this.log,
      this.exposureTracking,
      () => this.onTrackingComplete()
    );
  }
  onTrackingComplete() {
    this.viewableObserver.stop(), this.stateHandler.stop();
  }
  onViewableFailure() {
    this.log.warn("Viewability detection failed. Falling back to assumed viewability."), this.failData = new W(this.log);
  }
  readFailure() {
    return this.failData ? this.failData.data : null;
  }
}
class I extends S {
}
class se {
  constructor(e) {
    this.options = e, this.creative = this.resolveCreative(e.creative), this.screen = this.resolveScreen(e.screen), this.unit = this.resolveUnit(e.unit), this.ctx = this.resolveCtx(e.ctx);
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
  resolveCreative(e) {
    const t = e ?? this.readGlobal("creative");
    if (!t)
      throw new I('Celtra context: "creative" not found');
    return t;
  }
  resolveScreen(e) {
    if (this.isCeltraScreen(e))
      return e;
    if (typeof this.creative.getScreen == "function") {
      const i = this.creative.getScreen();
      if (this.isCeltraScreen(i))
        return i;
    }
    const t = this.readGlobal("screen");
    if (this.isCeltraScreen(t))
      return t;
    throw new I('Celtra context: "screen" not found');
  }
  resolveUnit(e) {
    const t = e ?? this.creative.getUnit?.() ?? this.screen.getUnit?.() ?? this.readGlobal("unit");
    if (!t)
      throw new I('Celtra context: "unit" not found');
    return t;
  }
  resolveCtx(e) {
    const t = e ?? this.readGlobal("ctx") ?? this.readGlobal("mbkCtx");
    return t || !this.screen || typeof ActionContext > "u" ? t : new ActionContext(this.screen, {
      certainlyNotCausedByUserBehavior: !1,
      consideredUserInitiatedByBrowser: !1
    });
  }
  runtimeParam(e) {
    const t = this.creative.runtimeParams?.[e];
    return typeof t == "string" && t ? t : void 0;
  }
  trackingSetting(e) {
    const t = this.creative.runtimeParams?.mbkTracking;
    if (this.isTrackingSettings(t)) {
      const i = t[e];
      return typeof i == "string" && i ? i : void 0;
    }
  }
  isTrackingSettings(e) {
    return !!(e && typeof e == "object");
  }
  isCeltraScreen(e) {
    return !!(e && typeof e.find == "function");
  }
  readGlobal(e) {
    return globalThis[e];
  }
}
const p = class p {
  init(e) {
    const t = b.enter(this.name);
    try {
      const i = new se(e);
      b.configure({ errorEndpoint: i.errorEndpoint, impressionId: i.impressionId });
      const s = this.registryKey(i), n = p.registry.get(s);
      if (n)
        return t.debug("already initialized"), n;
      const o = m.deepMerge(this.defaultConfig, e), d = this.create(i, o);
      return p.registry.set(s, d), d.start(), d;
    } catch (i) {
      t.error(i);
    }
  }
  /** Override to choose the singleton key (default: one instance per unit). */
  registryKey(e) {
    return e.unit ?? e.screen;
  }
};
p.registry = /* @__PURE__ */ new WeakMap();
let A = p;
class ne extends A {
  constructor() {
    super(...arguments), this.name = "CPX", this.defaultConfig = N;
  }
  create(e, t) {
    return new ie(e, t, this.name);
  }
}
const re = (r) => new ne().init(r);
export {
  re as setup
};
