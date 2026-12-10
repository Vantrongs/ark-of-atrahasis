import {
  checkKeys,
  createStylePolicy,
  createURLPolicy,
  readOwnDataProperty
} from "./chunk-IHHUEBFA.js";
import {
  __publicField,
  error
} from "./chunk-TD7BUNHJ.js";

// src/platform.ts
var controlInterfaces = Object.freeze({
  input: "HTMLInputElement",
  textarea: "HTMLTextAreaElement",
  select: "HTMLSelectElement",
  option: "HTMLOptionElement",
  button: "HTMLButtonElement",
  output: "HTMLOutputElement"
});
var modifiers = "ctrlKey altKey shiftKey metaKey";
var mouseNumbers = "screenX screenY clientX clientY pageX pageY offsetX offsetY movementX movementY button buttons";
var pointerNumbers = "pointerId width height pressure tangentialPressure tiltX tiltY twist";
var touchNumbers = "identifier screenX screenY clientX clientY pageX pageY radiusX radiusY rotationAngle force";
var members = {
  Node: "nodeType ownerDocument parentNode getRootNode firstChild nextSibling isConnected appendChild insertBefore removeChild replaceChild",
  Document: "createElement createTextNode head documentElement",
  CharacterData: "textContent",
  Element: "tagName textContent id getAttribute setAttribute removeAttribute querySelector",
  DocumentFragment: "querySelector",
  ShadowRoot: "host",
  HTMLElement: "style focus blur",
  CSSStyleDeclaration: "getPropertyValue setProperty removeProperty",
  EventTarget: "addEventListener removeEventListener",
  HTMLInputElement: "type value checked disabled readOnly required multiple",
  HTMLTextAreaElement: "value disabled readOnly required",
  HTMLSelectElement: "value selectedIndex options disabled multiple required",
  HTMLOptionsCollection: "length item",
  HTMLOptionElement: "value selected disabled",
  HTMLButtonElement: "type value disabled",
  HTMLOutputElement: "value",
  HTMLCanvasElement: "width height",
  HTMLMediaElement: "muted",
  HTMLDetailsElement: "open",
  HTMLDialogElement: "open",
  HTMLProgressElement: "value max",
  HTMLMeterElement: "value min max low high optimum",
  Event: "type target currentTarget bubbles cancelable composed defaultPrevented eventPhase timeStamp preventDefault stopPropagation stopImmediatePropagation",
  FocusEvent: "relatedTarget",
  KeyboardEvent: modifiers + " key code location repeat isComposing",
  MouseEvent: modifiers + " " + mouseNumbers + " relatedTarget",
  PointerEvent: pointerNumbers + " pointerType isPrimary",
  TouchEvent: modifiers + " touches changedTouches targetTouches",
  InputEvent: "data inputType isComposing",
  Touch: touchNumbers + " target",
  TouchList: "length item"
};
function capturePlatform(doc) {
  const calls = /* @__PURE__ */ new Map();
  let URLImpl;
  try {
    const view = doc?.defaultView;
    if (!view || view.document !== doc) throw 0;
    URLImpl = view.URL;
    new URLImpl("https://example.invalid");
    for (const [name, fields] of Object.entries(members)) {
      const proto = Reflect.get(view, name)?.prototype;
      for (const field of fields.split(" ")) {
        let descriptor;
        for (let obj = proto; obj && !descriptor; obj = Object.getPrototypeOf(obj))
          descriptor = Object.getOwnPropertyDescriptor(obj, field);
        if (!descriptor) continue;
        for (const [suffix, fn] of [
          ["", descriptor.get ?? descriptor.value],
          ["=", descriptor.set]
        ]) {
          if (typeof fn !== "function") continue;
          const key = name + "." + field + suffix;
          calls.set(key, (receiver, ...args) => Reflect.apply(fn, receiver, args));
        }
      }
    }
  } catch {
    throw error("INVALID_ROOT", "createSafeDomain");
  }
  function call(iface, member, receiver, ...args) {
    const op = calls.get(iface + "." + member);
    if (!op) throw error("DOM_OPERATION_FAILED", iface + "." + member);
    try {
      return op(receiver, ...args);
    } catch {
      throw error("DOM_OPERATION_FAILED", iface + "." + member);
    }
  }
  function read(iface, field, receiver, own = false) {
    const op = calls.get(iface + "." + field);
    try {
      return op ? op(receiver) : own ? Object.getOwnPropertyDescriptor(receiver, field)?.value : void 0;
    } catch {
      return void 0;
    }
  }
  const isElement = (node) => typeof read("Element", "tagName", node) === "string";
  return {
    call,
    URL: URLImpl,
    clear() {
      calls.clear();
      doc = null;
      this.URL = null;
    },
    hasTouchListItem: calls.has("TouchList.item"),
    read,
    isElement,
    isShadowRoot: (node) => !!read("ShadowRoot", "host", node),
    node: (field, node, ...args) => {
      const iface = field.startsWith("textContent") ? isElement(node) ? "Element" : "CharacterData" : "Node";
      return call(iface, field, node, ...args);
    },
    create: (tag) => call("Document", "createElement", doc, tag),
    event: (iface, field, receiver) => read(iface, field, receiver, true)
  };
}
function* descendants(p, root, descend = () => true) {
  const siblings = [];
  let node = p.node("firstChild", root);
  while (node) {
    yield node;
    const next = p.node("nextSibling", node);
    const first = descend(node) && p.node("firstChild", node);
    if (first && next) siblings.push(next);
    node = first || next || siblings.pop();
  }
}

// src/owner.ts
var claimedRoots = /* @__PURE__ */ new WeakSet();
var ownedNodes = /* @__PURE__ */ new WeakSet();
function deepFreeze(value) {
  const seen = /* @__PURE__ */ new WeakSet();
  function visit(obj) {
    if (!obj || typeof obj !== "object" && typeof obj !== "function" || seen.has(obj)) return;
    seen.add(obj);
    Object.freeze(obj);
    for (const d of Object.values(Object.getOwnPropertyDescriptors(obj))) visit(d.value);
  }
  visit(value);
  return value;
}
function once(remove) {
  return () => {
    if (remove) remove();
    remove = null;
  };
}
function liveEntries() {
  if (typeof WeakRef !== "function" || typeof FinalizationRegistry !== "function") {
    return /* @__PURE__ */ new Set();
  }
  const refs = /* @__PURE__ */ new Set();
  const keys = /* @__PURE__ */ new WeakMap();
  const registry = new FinalizationRegistry((ref) => refs.delete(ref));
  return {
    add(entry) {
      const ref = new WeakRef(entry);
      refs.add(ref);
      keys.set(entry, ref);
      registry.register(entry, ref, ref);
    },
    delete(entry) {
      const ref = keys.get(entry);
      if (!ref) return;
      keys.delete(entry);
      refs.delete(ref);
      registry.unregister(ref);
    },
    forEach(fn) {
      for (const ref of refs) {
        const entry = ref.deref();
        if (entry) fn(entry);
      }
    },
    clear: () => refs.clear()
  };
}
var Owner = class {
  constructor(document, options = {}) {
    __publicField(this, "platform");
    __publicField(this, "urls");
    __publicField(this, "styles");
    __publicField(this, "allowFocus");
    __publicField(this, "allowStylesheet");
    __publicField(this, "allowFormControls");
    __publicField(this, "harden");
    __publicField(this, "byReal", /* @__PURE__ */ new WeakMap());
    __publicField(this, "byWrapper", /* @__PURE__ */ new WeakMap());
    __publicField(this, "mounts", /* @__PURE__ */ new Map());
    __publicField(this, "unfinished", /* @__PURE__ */ new WeakSet());
    __publicField(this, "active", true);
    __publicField(this, "platformUsers", 0);
    __publicField(this, "entries", liveEntries());
    __publicField(this, "internalText", /* @__PURE__ */ new WeakSet());
    __publicField(this, "scratchStyle", null);
    __publicField(this, "document");
    this.document = document;
    this.platform = capturePlatform(document);
    checkKeys(
      options,
      ["harden", "urlPolicy", "stylePolicy", "allowStylesheet", "allowFormControls", "allowFocus"],
      "createSafeDomain"
    );
    const option = (name) => readOwnDataProperty(options, name, "createSafeDomain");
    const ambient = Reflect.get(globalThis, "harden");
    const configured = option("harden");
    const harden = configured !== void 0 ? configured : typeof ambient === "function" ? ambient : deepFreeze;
    try {
      const probe = { nested: {} };
      if (typeof harden !== "function" || harden(probe) !== probe || !Object.isFrozen(probe) || !Object.isFrozen(probe.nested))
        throw 0;
    } catch {
      throw error("INVALID_HARDENER", "createSafeDomain");
    }
    this.harden = harden;
    const flag = (name, fallback) => {
      const value = option(name);
      if (value === void 0) return fallback;
      if (typeof value !== "boolean") throw error("INVALID_POLICY", name);
      return value;
    };
    this.allowFocus = flag("allowFocus", false);
    this.allowFormControls = flag("allowFormControls", true);
    this.allowStylesheet = flag("allowStylesheet", false);
    this.urls = createURLPolicy(option("urlPolicy"), this.platform.URL);
    this.styles = createStylePolicy(option("stylePolicy"));
  }
  complete(value) {
    const harden = this.harden;
    if (!harden) throw error("DOCUMENT_DISPOSED", "domain");
    try {
      return harden(value);
    } catch {
      throw error("INVALID_HARDENER", "harden");
    }
  }
  setURLPolicy(policy) {
    this.assertActive();
    const urls = createURLPolicy(policy, this.platform.URL);
    this.assertActive();
    this.urls = urls;
  }
  createInternalElement(tag) {
    const element = this.platform.create(tag);
    ownedNodes.add(element);
    return element;
  }
  scratch() {
    return this.scratchStyle ?? (this.scratchStyle = this.platform.call("HTMLElement", "style", this.createInternalElement("div")));
  }
  // Native teardown and synchronous event actions may finish after a reentrant dispose().
  withPlatform(operation) {
    this.platformUsers++;
    try {
      return operation();
    } finally {
      if (--this.platformUsers === 0 && this.urls === null) this.clearPlatform();
    }
  }
  assertActive() {
    if (!this.active) throw error("DOCUMENT_DISPOSED", "domain");
  }
  isLiveRoot(root) {
    const p = this.platform;
    return p.node("ownerDocument", root) === this.document && p.node("isConnected", root);
  }
  claim(root) {
    this.assertActive();
    const p = this.platform;
    if (!p.isElement(root) && !p.isShadowRoot(root) || !this.isLiveRoot(root))
      throw error("INVALID_ROOT", "mount");
    if (claimedRoots.has(root) || ownedNodes.has(root)) throw error("ROOT_ALREADY_CLAIMED", "mount");
    claimedRoots.add(root);
    const mount = {
      active: false,
      releasing: false,
      root,
      sheets: /* @__PURE__ */ new Set()
    };
    this.mounts.set(root, mount);
    return {
      addSheet: (dispose) => mount.sheets.add(dispose),
      removeSheet: (dispose) => {
        if (mount.sheets.delete(dispose) && !mount.active && !mount.sheets.size && mount.root)
          this.release(mount.root);
      },
      activate: () => {
        this.assertActive();
        if (!mount.root || this.mounts.get(mount.root) !== mount) throw error("DOCUMENT_DISPOSED", "mount");
        if (!this.isLiveRoot(mount.root)) throw error("INVALID_ROOT", "mount");
        mount.active = true;
      },
      check: () => {
        this.assertActive();
        if (!mount.active || !mount.root) throw error("DOCUMENT_DISPOSED", "mount");
        if (!this.isLiveRoot(mount.root)) throw error("INVALID_ROOT", "mount");
        return mount.root;
      },
      dispose: () => {
        if (mount.root && this.mounts.get(mount.root) === mount) this.release(mount.root);
      }
    };
  }
  register(real, wrapper, targetKind = null) {
    const entry = {
      real,
      wrapper,
      targetKind,
      state: "pending",
      listeners: null
    };
    this.entries.add(entry);
    ownedNodes.add(real);
    this.byReal.set(real, entry);
    this.byWrapper.set(wrapper, entry);
    return entry;
  }
  authorized(entry) {
    this.assertActive();
    if (entry.state !== "active") throw error("NODE_DISPOSED", "node");
    if (!this.placed(entry)) throw error("EXTERNAL_NODE", "placement");
    return entry.real;
  }
  isLive(entry) {
    return this.active && entry.state === "active" && this.validPlacement(entry);
  }
  validPlacement(entry) {
    if (this.platform.node("ownerDocument", entry.real) === this.document) {
      let parent = this.platform.node("parentNode", entry.real);
      while (parent && !this.mounts.has(parent)) {
        if (this.byReal.get(parent)?.state !== "active") break;
        parent = this.platform.node("parentNode", parent);
      }
      if (!parent || this.mounts.get(parent)?.active && this.isLiveRoot(parent)) return true;
    }
    return false;
  }
  placed(entry) {
    if (this.validPlacement(entry)) return true;
    this.unfinished.delete(entry);
    this.revoke(entry);
    return false;
  }
  requireNode(wrapper) {
    const e = this.byWrapper.get(wrapper);
    if (!e) throw error("CROSS_OWNER_NODE", "child");
    return this.authorized(e);
  }
  ownsChild(node) {
    return this.internalText.has(node) || this.byReal.get(node)?.state === "active";
  }
  hasForeignDescendant(root) {
    for (const node of descendants(this.platform, root)) if (!this.ownsChild(node)) return true;
    return false;
  }
  canReadValue(kind, node) {
    return kind === "input" || kind === "button" || !this.hasForeignDescendant(node);
  }
  eventValue(kind, node) {
    const p = this.platform;
    if (kind !== "select") {
      if (this.canReadValue(kind, node)) return p.read(controlInterfaces[kind], "value", node);
      return;
    }
    const index = p.read("HTMLSelectElement", "selectedIndex", node);
    const multiple = p.read("HTMLSelectElement", "multiple", node);
    if (typeof index !== "number" || index < 0 && !multiple) return "";
    const options = p.read("HTMLSelectElement", "options", node);
    if (!options) return "";
    let selected = index >= 0 ? p.call("HTMLOptionsCollection", "item", options, index) : null;
    if (multiple && (!selected || !p.read("HTMLOptionElement", "selected", selected))) {
      selected = null;
      const length = p.call("HTMLOptionsCollection", "length", options);
      for (let i = 0; i < length; i++) {
        const option = p.call("HTMLOptionsCollection", "item", options, i);
        if (p.call("HTMLOptionElement", "selected", option)) {
          selected = option;
          break;
        }
      }
    }
    if (!selected) return "";
    const entry = this.byReal.get(selected);
    if (!entry || !this.isLive(entry)) return;
    const attr = p.call("Element", "getAttribute", selected, "value");
    if (typeof attr === "string") return attr;
    if (this.hasForeignDescendant(selected)) return;
    return p.read("HTMLOptionElement", "value", selected);
  }
  resolveEventTarget(raw) {
    try {
      if (!raw) return null;
      const e = this.byReal.get(raw);
      if (!e || !this.canDispatch(e) || !this.platform.isElement(raw)) return null;
      const id = this.platform.read("Element", "id", raw);
      const snapshot = {
        id: typeof id === "string" ? id : ""
      };
      if (e.targetKind) {
        const value = this.eventValue(e.targetKind, raw);
        if (typeof value === "string") snapshot.value = value;
        if (e.targetKind === "input") {
          const checked = this.platform.read("HTMLInputElement", "checked", raw);
          if (typeof checked === "boolean") snapshot.checked = checked;
        }
      }
      return snapshot;
    } catch {
      return null;
    }
  }
  canDispatch(e) {
    return this.active && e.state === "active" && this.placed(e);
  }
  track(e, remove) {
    e.listeners ?? (e.listeners = /* @__PURE__ */ new Set());
    const cleanup = once(() => {
      if (!e.listeners?.has(cleanup)) return;
      remove();
      e.listeners.delete(cleanup);
      if (!e.listeners.size) e.listeners = null;
    });
    e.listeners.add(cleanup);
    try {
      return this.complete(cleanup);
    } catch (err) {
      cleanup();
      throw err;
    }
  }
  revoke(e) {
    e.state = "disposed";
    e.listeners?.forEach((cleanup) => cleanup());
    if (!this.unfinished.has(e)) {
      this.entries.delete(e);
      e.real = null;
      e.wrapper = null;
    }
  }
  completeNode(entry, wrapper) {
    try {
      const completed = this.complete(wrapper);
      this.assertActive();
      if (entry.state !== "pending") throw error("NODE_DISPOSED", "node");
      entry.state = "active";
      return completed;
    } catch (err) {
      this.revoke(entry);
      throw err;
    }
  }
  ownedChildren(parent) {
    const children = [];
    this.eachOwnedChild(parent, (child) => children.push(child));
    return children;
  }
  revokeSubtree(root) {
    this.disposeTree(root, null);
  }
  detach(real) {
    const parent = this.platform.node("parentNode", real);
    if (parent) this.platform.node("removeChild", parent, real);
  }
  disposeNode(entry) {
    if (entry.state === "pending") {
      this.revoke(entry);
      return;
    }
    if (entry.state === "active") this.authorized(entry);
    else {
      if (!this.unfinished.has(entry)) return;
      this.assertActive();
      if (!this.placed(entry)) throw error("EXTERNAL_NODE", "dispose");
    }
    this.withPlatform(() => this.disposeTree(entry.real, this.platform.node("parentNode", entry.real)));
  }
  disposeTree(root, parent) {
    const entry = this.byReal.get(root);
    this.unfinished.add(entry);
    const pending = [root];
    while (pending.length) {
      const real = pending.pop();
      const child = this.byReal.get(real);
      if (real !== root) this.unfinished.delete(child);
      this.revoke(child);
      this.eachOwnedChild(real, (child2) => pending.push(child2));
    }
    if (parent) this.platform.node("removeChild", parent, root);
    this.unfinished.delete(entry);
    this.entries.delete(entry);
    entry.real = null;
    entry.wrapper = null;
  }
  eachOwnedChild(parent, action) {
    let child = this.platform.node("firstChild", parent);
    while (child) {
      const next = this.platform.node("nextSibling", child);
      if (this.byReal.has(child)) action(child);
      child = next;
    }
  }
  release(root) {
    const mount = this.mounts.get(root);
    if (mount.releasing) return;
    mount.releasing = true;
    mount.active = false;
    try {
      mount.sheets.forEach((cleanup) => cleanup());
      const p = this.platform;
      const isLocal = () => {
        const doc = Object.getOwnPropertyDescriptor(root, "ownerDocument");
        return p.node("ownerDocument", root) === this.document && (!doc || !("value" in doc) || doc.value === this.document);
      };
      for (; ; ) {
        if (!isLocal()) {
          this.eachOwnedChild(root, (child) => this.revokeSubtree(child));
          break;
        }
        const owned = this.ownedChildren(root);
        if (!owned.length) break;
        for (const child of owned) {
          if (!isLocal()) break;
          if (p.node("parentNode", child) === root) this.disposeTree(child, root);
        }
      }
      if (!mount.sheets.size && this.mounts.get(root) === mount) {
        this.mounts.delete(root);
        claimedRoots.delete(root);
        mount.root = null;
        if (!this.active && !this.mounts.size) this.finishDisposal();
      }
    } finally {
      mount.releasing = false;
    }
  }
  dispose() {
    this.active = false;
    if (this.mounts.size) this.mounts.forEach((_, root) => this.release(root));
    else if (this.urls !== null) this.finishDisposal();
  }
  finishDisposal() {
    this.entries.forEach((entry) => {
      this.unfinished.delete(entry);
      this.revoke(entry);
    });
    this.entries.clear();
    this.harden = null;
    this.scratchStyle = null;
    this.urls = null;
    if (!this.platformUsers) this.clearPlatform();
  }
  clearPlatform() {
    this.document = null;
    this.platform.clear();
  }
};
var owners = /* @__PURE__ */ new WeakMap();

export {
  controlInterfaces,
  mouseNumbers,
  pointerNumbers,
  touchNumbers,
  descendants,
  Owner,
  owners
};
