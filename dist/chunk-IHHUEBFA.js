import {
  canonicalizeStyleProperty,
  error,
  hasOwn
} from "./chunk-TD7BUNHJ.js";

// src/policy-record.ts
function invalid(op) {
  throw error("INVALID_POLICY", op);
}
function checkKeys(record, allowed, op) {
  try {
    if (!record || typeof record !== "object" || Array.isArray(record) || Reflect.ownKeys(record).some((k) => typeof k !== "string" || !allowed.includes(k)))
      invalid(op);
  } catch {
    invalid(op);
  }
}
function readOwnDataProperty(record, key, op) {
  try {
    const descriptor = Object.getOwnPropertyDescriptor(record, key);
    if (!descriptor) return void 0;
    if (!hasOwn(descriptor, "value")) invalid(op);
    return descriptor.value;
  } catch {
    invalid(op);
  }
}

// src/policies.ts
var sinks = [
  "anchor.href",
  "image.src",
  "video.src",
  "video.poster",
  "audio.src",
  "source.src",
  "track.src"
];
function* items(input, op) {
  if (!Array.isArray(input)) invalid(op);
  const length = readOwnDataProperty(input, "length", op);
  if (typeof length !== "number" || !Number.isSafeInteger(length) || length < 0) invalid(op);
  for (let i = 0; i < length; i++) yield readOwnDataProperty(input, i, op);
}
function httpURL(value, URLImpl, op) {
  if (typeof value !== "string") invalid(op);
  const url = new URLImpl(value);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) invalid(op);
  return url;
}
function compileSink(rule, URLImpl, op) {
  checkKeys(
    rule,
    ["allowedOrigins", "allowedScopes", "allowedProtocols", "allowCredentials", "allowQuery", "allowFragment", "maxLength"],
    op
  );
  const field = (key) => readOwnDataProperty(rule, key, op);
  const flag = (key) => {
    const value = field(key);
    if (value === void 0) return false;
    if (typeof value !== "boolean") invalid(op);
    return value;
  };
  const protocols = /* @__PURE__ */ new Set();
  const configured = field("allowedProtocols");
  for (const protocol of items(configured === void 0 ? ["https:"] : configured, op)) {
    if (protocol !== "https:" && protocol !== "http:") invalid(op);
    protocols.add(protocol);
  }
  const origins = /* @__PURE__ */ new Set();
  const scopes = /* @__PURE__ */ new Map();
  for (const key of ["allowedOrigins", "allowedScopes"]) {
    const values = field(key);
    if (values === void 0) continue;
    for (const value of items(values, op)) {
      const url = httpURL(value, URLImpl, op);
      if (!protocols.has(url.protocol) || /[?#]/.test(url.href)) invalid(op);
      if (key === "allowedOrigins") {
        if (url.pathname !== "/") invalid(op);
        origins.add(url.origin);
      } else {
        const paths = scopes.get(url.origin);
        if (paths) paths.push(url.pathname);
        else scopes.set(url.origin, [url.pathname]);
      }
    }
  }
  if (!origins.size && !scopes.size) invalid(op);
  const length = field("maxLength");
  const maxLength = length === void 0 ? 2048 : length;
  if (typeof maxLength !== "number" || !Number.isInteger(maxLength) || maxLength < 1 || maxLength > 65536)
    invalid(op);
  return {
    origins,
    scopes,
    protocols,
    maxLength,
    credentials: flag("allowCredentials"),
    query: flag("allowQuery"),
    fragment: flag("allowFragment")
  };
}
function createURLPolicy(policy, URLImpl = URL) {
  const rules = /* @__PURE__ */ new Map();
  let base;
  if (policy !== void 0) {
    const op = "urlPolicy";
    try {
      checkKeys(policy, ["baseURL", "sinks"], op);
      const configuredBase = readOwnDataProperty(policy, "baseURL", op);
      if (configuredBase !== void 0) base = httpURL(configuredBase, URLImpl, op).href;
      const configured = readOwnDataProperty(policy, "sinks", op);
      checkKeys(configured, sinks, op);
      for (const sink of sinks) {
        const rule = readOwnDataProperty(configured, sink, op);
        if (rule !== void 0) rules.set(sink, compileSink(rule, URLImpl, sink));
      }
    } catch {
      invalid(op);
    }
  }
  return Object.freeze({
    decide(sink, input) {
      const rule = rules.get(sink);
      const deny = () => Object.freeze({
        allowed: false,
        error: error("URL_DENIED", rule ? sink : "urlPolicy")
      });
      if (!rule || typeof input !== "string") return deny();
      let url;
      try {
        url = new URLImpl(input, base);
      } catch {
        return deny();
      }
      if (url.href.length > rule.maxLength || !rule.protocols.has(url.protocol) || !(rule.origins.has(url.origin) || rule.scopes.get(url.origin)?.some(
        (path) => url.pathname === path || url.pathname.startsWith(path.endsWith("/") ? path : path + "/")
      )) || !rule.credentials && (url.username || url.password) || !rule.fragment && url.href.includes("#") || !rule.query && url.href.split("#", 1)[0].includes("?"))
        return deny();
      return Object.freeze({ allowed: true, url: url.href });
    }
  });
}
function createStylePolicy(policy) {
  let allowed;
  if (policy !== void 0) {
    const op = "stylePolicy";
    try {
      checkKeys(policy, ["allowedProperties", "denyAll"], op);
      allowed = /* @__PURE__ */ new Set();
      const denyAll = readOwnDataProperty(policy, "denyAll", op);
      const properties = readOwnDataProperty(policy, "allowedProperties", op);
      if (denyAll !== void 0) {
        if (denyAll !== true || properties !== void 0) invalid(op);
      } else {
        for (const value of items(properties, op)) {
          const prop = canonicalizeStyleProperty(value);
          if (!prop) invalid(op);
          allowed.add(prop);
        }
      }
    } catch {
      invalid(op);
    }
  }
  return Object.freeze({
    allows(value) {
      const prop = canonicalizeStyleProperty(value);
      return !!prop && (!allowed || allowed.has(prop));
    }
  });
}

export {
  checkKeys,
  readOwnDataProperty,
  createURLPolicy,
  createStylePolicy
};
