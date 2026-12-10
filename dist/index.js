import {
  Owner,
  controlInterfaces,
  descendants,
  mouseNumbers,
  owners,
  pointerNumbers,
  touchNumbers
} from "./chunk-I2FZQVKX.js";
import {
  createStylePolicy,
  createURLPolicy
} from "./chunk-IHHUEBFA.js";
import {
  FACTORY_TAGS,
  FORM_CONTROL_TAGS,
  PUBLIC_EVENT_CATALOG,
  VOID_TAGS,
  canonicalizeStyleProperty,
  error,
  hasOwn,
  isAttrKeySafe,
  isButtonTypeAllowed,
  isInputTypeAllowed,
  isSafeDOMError,
  isValidMimeType,
  requireBoolean,
  requireFiniteNumber,
  requireIntegerInRange,
  requireString,
  scanCSSNetworkRisk,
  validStyle,
  validateFactory
} from "./chunk-TD7BUNHJ.js";

// src/text.ts
function treeOperations(owner, check) {
  function mutate(op, ...wrappers) {
    const parent = check();
    const nodes = wrappers.map((w) => owner.requireNode(w));
    owner.platform.node(op, parent, ...nodes);
  }
  return {
    appendChild(child) {
      mutate("appendChild", child);
    },
    insertBefore(child, ref) {
      mutate("insertBefore", child, ref);
    },
    removeChild(child) {
      mutate("removeChild", child);
    },
    replaceChild(child, ref) {
      mutate("replaceChild", child, ref);
    }
  };
}
function lifecycle(owner, e) {
  return {
    detach() {
      owner.detach(owner.authorized(e));
    },
    dispose() {
      owner.disposeNode(e);
    }
  };
}
function textMethods(owner, e) {
  const p = owner.platform;
  return {
    setText(value) {
      const real = owner.authorized(e);
      requireString(value);
      if (p.node("nodeType", real) === 3) {
        p.node("textContent=", real, value);
        return;
      }
      if (owner.hasForeignDescendant(real)) throw error("EXTERNAL_NODE", "setText");
      let child;
      while (child = p.node("firstChild", real)) {
        const entry = owner.byReal.get(child);
        if (entry?.state !== "active" && !owner.internalText.has(child)) throw error("EXTERNAL_NODE", "setText");
        p.node("removeChild", real, child);
        owner.assertActive();
        if (entry) owner.revokeSubtree(child);
        owner.authorized(e);
      }
      if (value) {
        const text = p.call("Document", "createTextNode", owner.document, value);
        owner.internalText.add(text);
        p.node("appendChild", real, text);
      }
    },
    getText() {
      const real = owner.authorized(e);
      if (p.node("nodeType", real) === 3) return p.node("textContent", real);
      const pieces = [];
      for (const child of descendants(p, real, (node) => owner.ownsChild(node))) {
        if (owner.ownsChild(child) && p.node("nodeType", child) === 3)
          pieces.push(p.node("textContent", child));
      }
      return pieces.join("");
    }
  };
}
function createTextNode(owner, value) {
  const real = owner.platform.call("Document", "createTextNode", owner.document, requireString(value, "createTextNode"));
  const wrapper = {};
  const e = owner.register(real, wrapper);
  return owner.completeNode(e, Object.assign(wrapper, lifecycle(owner, e), textMethods(owner, e)));
}

// src/event.ts
var catalog = new Map(
  Object.values(PUBLIC_EVENT_CATALOG).map((e) => [e.type, e])
);
var modifiers = "ctrlKey altKey shiftKey metaKey";
var fields = {
  generic: [],
  keyboard: [
    ["KeyboardEvent", modifiers, false],
    ["KeyboardEvent", "key code", ""],
    ["KeyboardEvent", "location", 0],
    ["KeyboardEvent", "repeat isComposing", false]
  ],
  mouse: [
    ["MouseEvent", modifiers, false],
    ["MouseEvent", mouseNumbers, 0]
  ],
  pointer: [
    ["PointerEvent", pointerNumbers, 0],
    ["PointerEvent", "pointerType", ""],
    ["PointerEvent", "isPrimary", false]
  ],
  touch: [["TouchEvent", modifiers, false]],
  focus: [],
  input: [
    ["InputEvent", "data", null],
    ["InputEvent", "inputType", ""],
    ["InputEvent", "isComposing", false]
  ]
};
var base = [
  ["Event", "eventPhase timeStamp", 0],
  ["Event", "bubbles cancelable composed defaultPrevented", false]
];
function scalars(p, raw, spec, out) {
  for (const [iface, names, fallback] of spec)
    for (const name of names.split(" ")) {
      const value = p.event(iface, name, raw);
      out[name] = typeof value === (fallback === null ? "string" : typeof fallback) ? value : fallback;
    }
}
function* touchEntries(p, list) {
  if (Array.isArray(list)) {
    for (let i = 0; i < list.length; i++) yield list[i];
  } else if (p.hasTouchListItem) {
    const length = p.event("TouchList", "length", list);
    for (let i = 0; i < length; i++) yield p.call("TouchList", "item", list, i);
  } else {
    const length = Object.getOwnPropertyDescriptor(list, "length")?.value;
    const item = Object.getOwnPropertyDescriptor(list, "item")?.value;
    if (length !== void 0 && !Number.isSafeInteger(length)) return;
    for (let i = 0; length === void 0 || i < length; i++) {
      let entry = Object.getOwnPropertyDescriptor(list, i)?.value;
      if (!entry && length !== void 0 && typeof item === "function") {
        entry = Reflect.apply(item, list, [i]);
      }
      if (!entry) break;
      yield entry;
    }
  }
}
function snapshotTouchList(owner, list) {
  if (!list) return [];
  const p = owner.platform;
  const touches = [];
  for (const raw of touchEntries(p, list)) {
    const touch = {
      target: owner.resolveEventTarget(p.event("Touch", "target", raw)) ?? {
        id: ""
      }
    };
    scalars(p, raw, [["Touch", touchNumbers, 0]], touch);
    touches.push(touch);
  }
  return touches;
}
function nativeEventCell(p, raw) {
  function invoke(op) {
    if (!p || !raw) return false;
    p.call("Event", op, raw);
    return true;
  }
  return {
    actions: {
      preventDefault: () => invoke("preventDefault"),
      stopPropagation: () => invoke("stopPropagation"),
      stopImmediatePropagation: () => invoke("stopImmediatePropagation")
    },
    close() {
      raw = void 0;
      p = void 0;
    }
  };
}
function dispatch(owner, listener, raw, type, kind, handler, isActive) {
  const p = owner.platform;
  const cell = nativeEventCell(p, raw);
  try {
    const rawTarget = p.event("Event", "target", raw);
    const target = owner.resolveEventTarget(rawTarget);
    const current = p.event("Event", "currentTarget", raw);
    const snapshot = {
      type,
      kind,
      ctrlKey: false,
      altKey: false,
      shiftKey: false,
      metaKey: false,
      ...cell.actions,
      target: target ?? { id: "" },
      currentTarget: (current === rawTarget ? target : owner.resolveEventTarget(current)) ?? { id: "" }
    };
    scalars(p, raw, base, snapshot);
    if (kind === "pointer") scalars(p, raw, fields.mouse, snapshot);
    scalars(p, raw, fields[kind], snapshot);
    if (!target && kind === "keyboard") Object.assign(snapshot, { key: "", code: "" });
    if (!target && kind === "input") Object.assign(snapshot, { data: null, inputType: "" });
    if (kind === "mouse" || kind === "pointer" || kind === "focus") {
      const target2 = p.event(kind === "focus" ? "FocusEvent" : "MouseEvent", "relatedTarget", raw);
      snapshot.relatedTarget = target2 ? owner.resolveEventTarget(target2) ?? { id: "" } : null;
    }
    if (kind === "touch")
      for (const key of ["touches", "targetTouches", "changedTouches"])
        snapshot[key] = snapshotTouchList(owner, p.event("TouchEvent", key, raw));
    const event = owner.complete(snapshot);
    if (!isActive() || !owner.canDispatch(listener)) return;
    if (target && rawTarget !== current && !owner.canDispatch(owner.byReal.get(rawTarget))) return;
    handler(event);
  } finally {
    cell.close();
  }
}
function readActions(options) {
  if (options === void 0) return [];
  try {
    if (!options || typeof options !== "object") throw 0;
    const actions = [];
    for (const k of Reflect.ownKeys(options)) {
      if (k !== "preventDefault" && k !== "stopPropagation" && k !== "stopImmediatePropagation") throw 0;
      const d = Object.getOwnPropertyDescriptor(options, k);
      if (d && "value" in d && d.value === void 0) continue;
      if (typeof d?.value !== "boolean") throw 0;
      if (d.value) actions.push(k);
    }
    return actions;
  } catch {
    throw error("INVALID_ARGUMENT", "listener options");
  }
}
function eventMethods(owner, e) {
  function listen(type, handler, options) {
    owner.authorized(e);
    const event = catalog.get(type);
    if (!event) throw error("UNSUPPORTED_EVENT", "addEventListener");
    if (typeof handler !== "function") throw error("INVALID_ARGUMENT", "handler");
    const actions = readActions(options);
    if (options !== void 0) owner.authorized(e);
    let active = false;
    const isActive = () => active;
    const listener = (raw) => {
      if (!active || !owner.canDispatch(e)) return;
      for (const action of actions) owner.platform.call("Event", action, raw);
      owner.withPlatform(() => dispatch(owner, e, raw, type, event.kind, handler, isActive));
    };
    const native = (op) => owner.platform.call("EventTarget", op, e.real, type, listener);
    native("addEventListener");
    const cleanup = owner.track(e, () => {
      active = false;
      native("removeEventListener");
    });
    active = e.listeners?.has(cleanup) === true;
    return cleanup;
  }
  return {
    addEventListener: listen,
    ...Object.fromEntries(
      Object.entries(PUBLIC_EVENT_CATALOG).map(([method, { type }]) => [
        method,
        (handler, options) => listen(type, handler, options)
      ])
    )
  };
}

// src/style.ts
function style(owner, entry) {
  const p = owner.platform;
  const declaration = () => p.call("HTMLElement", "style", owner.authorized(entry));
  const css = (op, obj, ...args) => p.call("CSSStyleDeclaration", op, obj, ...args);
  function property(key) {
    const name = canonicalizeStyleProperty(key);
    return owner.styles.allows(name) ? name : void 0;
  }
  return {
    get(key) {
      const real = declaration();
      const name = property(key);
      return name ? css("getPropertyValue", real, name) : void 0;
    },
    set(key, value) {
      const real = declaration();
      const name = property(key);
      if (!name || !validStyle(name, value)) return false;
      const scratch = owner.scratch();
      css("setProperty", scratch, name, value);
      let expected;
      try {
        expected = css("getPropertyValue", scratch, name);
      } finally {
        css("removeProperty", scratch, name);
      }
      if (!expected) return false;
      css("setProperty", real, name, expected);
      return css("getPropertyValue", real, name) === expected;
    },
    remove(key) {
      const real = declaration();
      const name = property(key);
      if (!name) return false;
      css("removeProperty", real, name);
      return true;
    }
  };
}

// src/element.ts
var voidTags = new Set(VOID_TAGS);
var formTags = new Set(FORM_CONTROL_TAGS);
var interfaces = {
  ...controlInterfaces,
  video: "HTMLMediaElement",
  audio: "HTMLMediaElement",
  canvas: "HTMLCanvasElement",
  details: "HTMLDetailsElement",
  dialog: "HTMLDialogElement",
  progress: "HTMLProgressElement",
  meter: "HTMLMeterElement"
};
var nonnegative = (v) => requireIntegerInRange(v, 0, 2147483647);
var positive = (v) => requireIntegerInRange(v, 1, 2147483647);
var suffix = (s) => s[0].toUpperCase() + s.slice(1);
function createElement(owner, tag) {
  if (!owner.allowFormControls && formTags.has(tag)) throw error("POLICY_DENIED", "create " + tag);
  const p = owner.platform;
  const real = p.create(tag);
  const wrapper = {};
  const e = owner.register(real, wrapper, hasOwn(controlInterfaces, tag) ? tag : null);
  const check = () => owner.authorized(e);
  const set = (node, key, value) => p.call("Element", "setAttribute", node, key, value);
  const get = (node, key) => p.call("Element", "getAttribute", node, key);
  const del = (node, key) => p.call("Element", "removeAttribute", node, key);
  const iface = interfaces[tag];
  const prop = (node, key, ...args) => p.call(iface, key, node, ...args);
  try {
    if (tag === "input" || tag === "textarea" || tag === "select") set(real, "autocomplete", "off");
    if (tag === "button") prop(real, "type=", "button");
  } catch (err) {
    owner.revoke(e);
    throw err;
  }
  function attributes(names, validate = requireString) {
    for (const key of names.split(" "))
      wrapper["set" + suffix(key)] = (v) => {
        const node = check();
        const value = validate(v);
        if (typeof value === "boolean") {
          if (value) set(node, key, "");
          else del(node, key);
        } else set(node, key.toLowerCase(), String(value));
      };
  }
  function properties(names, validate) {
    for (const key of names.split(" "))
      wrapper["set" + suffix(key === "readOnly" ? "readonly" : key)] = (v) => {
        prop(check(), key + "=", validate(v));
      };
  }
  function url(sink) {
    const key = sink.split(".")[1];
    wrapper["set" + suffix(key)] = (v) => {
      const node = check();
      const result = owner.urls.decide(sink, requireString(v));
      if (!result.allowed) throw result.error;
      set(node, key, result.url);
    };
  }
  function prefixedKey(prefix, key) {
    if (!isAttrKeySafe(key)) throw error("INVALID_ARGUMENT", prefix);
    return prefix + "-" + key;
  }
  attributes("class id title role lang dir");
  attributes("hidden", requireBoolean);
  attributes("tabIndex", (v) => requireIntegerInRange(v, -2147483648, 2147483647));
  Object.assign(wrapper, lifecycle(owner, e), eventMethods(owner, e), {
    style: style(owner, e),
    getClass() {
      return get(check(), "class") ?? "";
    },
    getId() {
      return get(check(), "id") ?? "";
    },
    setSpellcheck(v) {
      set(check(), "spellcheck", String(requireBoolean(v)));
    },
    focus() {
      const node = check();
      if (!owner.allowFocus) throw error("POLICY_DENIED", "focus");
      p.call("HTMLElement", "focus", node);
    },
    blur() {
      const node = check();
      p.call("HTMLElement", "blur", node);
    }
  });
  for (const prefix of ["aria", "data"]) {
    wrapper["set" + suffix(prefix)] = (key, v) => {
      set(check(), prefixedKey(prefix, key), requireString(v));
    };
    wrapper["get" + suffix(prefix)] = (key) => {
      return get(check(), prefixedKey(prefix, key)) ?? void 0;
    };
  }
  if (!voidTags.has(tag)) Object.assign(wrapper, textMethods(owner, e), treeOperations(owner, check));
  if (e.targetKind) {
    let valueNode2 = function() {
      const node = check();
      if (!owner.canReadValue(kind, node)) throw error("EXTERNAL_NODE", "value");
      return node;
    };
    var valueNode = valueNode2;
    const kind = e.targetKind;
    wrapper.getValue = () => prop(valueNode2(), "value");
    wrapper.setValue = (v) => {
      const node = valueNode2();
      requireString(v);
      const owned = kind === "output" ? owner.ownedChildren(node) : null;
      try {
        prop(node, "value=", v);
      } finally {
        if (owned) {
          owner.assertActive();
          const text = p.node("firstChild", node);
          if (text && p.node("nodeType", text) === 3 && !owner.byReal.has(text)) owner.internalText.add(text);
          for (const child of owned) {
            if (!p.node("parentNode", child)) owner.revokeSubtree(child);
          }
        }
      }
    };
    if (tag !== "option") attributes("name");
  }
  if (tag === "input" || tag === "textarea" || tag === "select") {
    properties("disabled required", requireBoolean);
    wrapper.setAutocomplete = (v) => {
      const node = check();
      if (v !== "off") throw error("INVALID_ARGUMENT", "autocomplete");
      set(node, "autocomplete", "off");
    };
    if (tag !== "textarea") properties("multiple", requireBoolean);
  }
  if (tag === "input" || tag === "textarea") {
    attributes("placeholder");
    attributes("minLength maxLength", nonnegative);
    properties("readOnly", requireBoolean);
  }
  switch (tag) {
    case "input":
      attributes("min max step pattern inputMode enterKeyHint");
      properties("checked", requireBoolean);
      wrapper.getChecked = () => {
        return prop(check(), "checked");
      };
      wrapper.setAutofocus = (v) => {
        const node = check();
        if (v !== false) throw error("INVALID_ARGUMENT", "autofocus");
        del(node, "autofocus");
      };
      wrapper.setType = (v) => {
        const node = check();
        if (!isInputTypeAllowed(v)) throw error("INVALID_ARGUMENT", "input.type");
        const old = [get(node, "type"), get(node, "autocomplete")];
        try {
          prop(node, "type=", v);
          set(node, "autocomplete", "off");
        } catch (err) {
          ["type", "autocomplete"].forEach(
            (key, i) => old[i] == null ? del(node, key) : set(node, key, old[i])
          );
          throw err;
        }
      };
      break;
    case "textarea":
      attributes("rows cols", positive);
      attributes("wrap");
      break;
    case "option":
      properties("selected disabled", requireBoolean);
      attributes("label");
      break;
    case "optgroup":
      attributes("disabled", requireBoolean);
      attributes("label");
      break;
    case "button":
      properties("disabled", requireBoolean);
      wrapper.setType = (v) => {
        const node = check();
        if (!isButtonTypeAllowed(v)) throw error("INVALID_ARGUMENT", "button.type");
        prop(node, "type=", v);
      };
      break;
    case "output":
    case "label":
      attributes("for");
      break;
    case "fieldset":
      attributes("disabled", requireBoolean);
      break;
    case "a":
      url("anchor.href");
      break;
    case "img":
      url("image.src");
      attributes("alt loading");
      attributes("width height", nonnegative);
      break;
    case "audio":
    case "video":
      url(tag === "audio" ? "audio.src" : "video.src");
      if (tag === "video") {
        url("video.poster");
        attributes("width height", nonnegative);
      }
      attributes("controls autoplay loop", requireBoolean);
      properties("muted", requireBoolean);
      break;
    case "source":
      url("source.src");
      attributes("type", (v) => {
        if (!isValidMimeType(v)) throw error("INVALID_ARGUMENT", "source.type");
        return requireString(v);
      });
      break;
    case "track":
      url("track.src");
      attributes("kind srclang label");
      attributes("default", requireBoolean);
      break;
    case "th":
    case "td":
      attributes("colspan", (v) => requireIntegerInRange(v, 1, 1e3));
      attributes("rowspan", (v) => requireIntegerInRange(v, 0, 65534));
      attributes("headers");
      if (tag === "th") attributes("scope");
      break;
    case "canvas":
      properties("width height", nonnegative);
      break;
    case "details":
    case "dialog":
      properties("open", requireBoolean);
      break;
    case "meter":
    case "progress":
      properties(tag === "meter" ? "value min max low high optimum" : "value max", requireFiniteNumber);
      break;
    case "dl":
    case "ul":
    case "ol":
      for (const [method, child] of tag === "dl" ? [
        ["createTerm", "dt"],
        ["createDescription", "dd"]
      ] : [["createItem", "li"]])
        wrapper[method] = () => {
          check();
          return createElement(owner, child);
        };
      break;
  }
  return owner.completeNode(e, wrapper);
}

// src/stylesheet.ts
function createSafeStyleSheet(owner, mount2) {
  const root = mount2.check();
  if (!owner.allowStylesheet) throw error("POLICY_DENIED", "createStyle");
  const p = owner.platform;
  let real = null;
  const initialParent = resolveParent(owner, root);
  let parent = null;
  let state = "pending";
  let disposing = false;
  function check() {
    const root2 = mount2.check();
    if (state !== "active") throw error("NODE_DISPOSED", "stylesheet");
    if (!real || !parent || resolveParent(owner, root2) !== parent || !p.node("isConnected", parent) || p.node("ownerDocument", real) !== owner.document || p.node("parentNode", real) !== parent)
      throw error("EXTERNAL_NODE", "stylesheet");
    return real;
  }
  function isDisposed() {
    return state === "disposed";
  }
  function dispose() {
    if (disposing || state === "disposed" && !real) return;
    owner.withPlatform(remove);
  }
  function remove() {
    disposing = true;
    try {
      state = "disposed";
      if (real && parent && p.node("ownerDocument", real) === owner.document && p.node("parentNode", real) === parent) {
        p.node("textContent=", real, "");
        if (p.node("ownerDocument", real) === owner.document && p.node("parentNode", real) === parent)
          p.node("removeChild", parent, real);
      }
      real = parent = null;
      mount2.removeSheet(dispose);
    } finally {
      disposing = false;
    }
  }
  const sheet = owner.complete({
    getCSS() {
      return p.node("textContent", check());
    },
    setCSS(css) {
      const real2 = check();
      requireString(css);
      if (scanCSSNetworkRisk(css)) throw error("URL_DENIED", "setCSS");
      p.node("textContent=", real2, css);
    },
    dispose
  });
  if (isDisposed()) throw error("NODE_DISPOSED", "stylesheet");
  mount2.check();
  const currentParent = resolveParent(owner, root);
  if (!currentParent || currentParent !== initialParent || !p.node("isConnected", currentParent))
    throw error("INVALID_ROOT", "stylesheet");
  parent = currentParent;
  real = owner.createInternalElement("style");
  mount2.addSheet(dispose);
  try {
    p.node("appendChild", parent, real);
  } catch (err) {
    dispose();
    throw err;
  }
  if (isDisposed()) throw error("DOCUMENT_DISPOSED", "createStyle");
  state = "active";
  return sheet;
}
function resolveParent(owner, root) {
  const p = owner.platform;
  const tree = p.node("getRootNode", root);
  return p.isShadowRoot(tree) ? tree : p.call("Document", "head", owner.document) ?? p.call("Document", "documentElement", owner.document);
}

// src/index.ts
function mount(owner, root, single = false) {
  const mount2 = owner.claim(root);
  const active = mount2.check;
  const create = (tag) => {
    active();
    return createElement(owner, tag);
  };
  const doc = {
    ...Object.fromEntries(Object.entries(FACTORY_TAGS).map(([name, tag]) => [name, () => create(tag)])),
    ...treeOperations(owner, active),
    createHeading(level) {
      active();
      validateFactory("createHeading", level);
      return create("h" + level);
    },
    createFormatting(tag) {
      active();
      validateFactory("createFormatting", tag);
      return create(tag);
    },
    createList(type) {
      active();
      validateFactory("createList", type);
      return create({ ordered: "ol", unordered: "ul", description: "dl" }[type]);
    },
    createTextNode(value = "") {
      active();
      validateFactory("createTextNode", value);
      return createTextNode(owner, value);
    },
    createStyle() {
      return createSafeStyleSheet(owner, mount2);
    },
    getElement(id) {
      const root2 = active();
      requireString(id);
      if (!id) return null;
      const p = owner.platform;
      const iface = p.isShadowRoot(root2) ? "DocumentFragment" : "Element";
      const simple = /^[A-Za-z_][A-Za-z0-9_-]*$/.test(id);
      let el = simple ? p.call(iface, "querySelector", root2, "#" + id) : null;
      if (!simple || el && p.call("Element", "id", el) !== id) {
        el = null;
        for (const candidate of descendants(p, root2)) {
          if (p.isElement(candidate) && p.call("Element", "id", candidate) === id) {
            el = candidate;
            break;
          }
        }
      }
      const entry = el && owner.byReal.get(el);
      if (entry?.state !== "active") return null;
      owner.authorized(entry);
      return entry.wrapper;
    },
    dispose() {
      if (single) owner.dispose();
      else mount2.dispose();
    }
  };
  try {
    const completed = owner.complete(doc);
    mount2.activate();
    return completed;
  } catch (err) {
    if (single) owner.dispose();
    else mount2.dispose();
    throw err;
  }
}
function createSafeDomain(document, options) {
  const owner = new Owner(document, options);
  const domain = {
    mount: (root) => mount(owner, root),
    dispose: () => owner.dispose(),
    setURLPolicy: (policy) => owner.setURLPolicy(policy)
  };
  try {
    owner.complete(domain);
  } catch (err) {
    owner.dispose();
    throw err;
  }
  owners.set(domain, owner);
  return domain;
}
function createSafeDocument(root, options) {
  let document;
  try {
    document = root.ownerDocument;
    if (!document || typeof root !== "object") throw 0;
  } catch {
    throw error("INVALID_ROOT", "createSafeDocument");
  }
  return mount(new Owner(document, options), root, true);
}
export {
  createSafeDocument,
  createSafeDomain,
  createStylePolicy,
  createURLPolicy,
  isSafeDOMError
};
