var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/errors.ts
function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}
var messages = Object.freeze({
  INVALID_ARGUMENT: "Check the argument type and permitted values.",
  INVALID_POLICY: "Check the policy keys and values.",
  INVALID_ROOT: "Supply a live root in the domain document.",
  INVALID_HARDENER: "Supply an identity-preserving recursive hardener.",
  ROOT_ALREADY_CLAIMED: "Dispose the existing mount before mounting this root.",
  DOCUMENT_DISPOSED: "The document or domain has been disposed.",
  NODE_DISPOSED: "The node has been disposed.",
  CROSS_OWNER_NODE: "Supply a node created by this domain.",
  EXTERNAL_NODE: "The node has left this domain's owned tree.",
  UNSUPPORTED_EVENT: "Choose an event from PUBLIC_EVENT_CATALOG.",
  URL_DENIED: "The URL or CSS resource is denied.",
  POLICY_DENIED: "The host has disabled this capability.",
  DOM_OPERATION_FAILED: "The owner realm could not complete the DOM operation."
});
function error(code, operation) {
  return Object.freeze({
    code,
    message: messages[code],
    operation: typeof operation === "string" ? operation : "validation"
  });
}
function isSafeDOMError(value) {
  try {
    if (!value || Object.getPrototypeOf(value) !== Object.prototype || !Object.isFrozen(value) || Reflect.ownKeys(value).length !== 3)
      return false;
    const data = Object.getOwnPropertyDescriptors(value);
    return ["code", "operation", "message"].every(
      (key) => data[key]?.enumerable && typeof data[key].value === "string"
    ) && hasOwn(messages, data.code.value) && data.message.value === messages[data.code.value];
  } catch {
    return false;
  }
}

// src/validators.ts
function requireString(v, op = "string") {
  if (typeof v !== "string") throw error("INVALID_ARGUMENT", op);
  return v;
}
function requireBoolean(v, op = "boolean") {
  if (typeof v !== "boolean") throw error("INVALID_ARGUMENT", op);
  return v;
}
function requireFiniteNumber(v, op = "number") {
  if (typeof v !== "number" || !Number.isFinite(v)) throw error("INVALID_ARGUMENT", op);
  return v;
}
function requireIntegerInRange(v, min, max, op = "integer") {
  const n = requireFiniteNumber(v, op);
  if (!Number.isInteger(n) || !Number.isInteger(min) || !Number.isInteger(max) || n < min || n > max)
    throw error("INVALID_ARGUMENT", op);
  return n;
}
var words = (s) => Object.freeze(s.split(/\s+/));
var VOID_TAGS = Object.freeze(["input", "img", "br", "hr", "wbr", "col", "source", "track"]);
var FORM_CONTROL_TAGS = Object.freeze([
  "input",
  "textarea",
  "select",
  "option",
  "optgroup",
  "button",
  "fieldset",
  "legend",
  "label",
  "output"
]);
var ALLOWED_INPUT_TYPES = Object.freeze([
  "text",
  "number",
  "email",
  "tel",
  "url",
  "search",
  "date",
  "time",
  "datetime-local",
  "month",
  "week",
  "range",
  "color",
  "checkbox",
  "radio"
]);
var ALLOWED_BUTTON_TYPES = Object.freeze(["button"]);
var FORMATTING_TAGS = Object.freeze([
  "strong",
  "em",
  "small",
  "b",
  "i",
  "u",
  "code",
  "kbd",
  "samp",
  "var",
  "sub",
  "sup",
  "mark",
  "abbr",
  "cite"
]);
var LIST_TYPES = Object.freeze(["ordered", "unordered", "description"]);
var inputTypes = new Set(ALLOWED_INPUT_TYPES);
var isInputTypeAllowed = (v) => typeof v === "string" && inputTypes.has(v);
var isButtonTypeAllowed = (v) => v === "button";
var isAttrKeySafe = (v) => typeof v === "string" && /^[a-z][a-z0-9-]*$/.test(v);
function isUrlSafe(v) {
  if (typeof v !== "string") return false;
  try {
    return ["https:", "http:"].includes(new URL(v).protocol);
  } catch {
    return false;
  }
}
var mimeToken = "[a-zA-Z0-9!#$%&'*+.^_`|~-]+";
var quotedParameter = String.raw`"(?:[\t \x21\x23-\x5b\x5d-\x7e\x80-\xff]|\\[\t \x20-\x7e\x80-\xff])*"`;
var mimePattern = new RegExp(
  "^" + mimeToken + "/" + mimeToken + "(?:[ \\t]*;[ \\t]*" + mimeToken + "=(?:" + mimeToken + "|" + quotedParameter + "))*$"
);
function isValidMimeType(value) {
  return typeof value === "string" && !/[\x00-\x08\x0a-\x1f\x7f]/.test(value) && mimePattern.test(value);
}
var FACTORY_TAGS = Object.freeze({
  createBdi: "bdi",
  createDiv: "div",
  createSpan: "span",
  createSection: "section",
  createArticle: "article",
  createNav: "nav",
  createHeader: "header",
  createFooter: "footer",
  createMain: "main",
  createAside: "aside",
  createFigure: "figure",
  createFigcaption: "figcaption",
  createParagraph: "p",
  createBlockquote: "blockquote",
  createPre: "pre",
  createListItem: "li",
  createTerm: "dt",
  createDescription: "dd",
  createTable: "table",
  createThead: "thead",
  createTbody: "tbody",
  createTfoot: "tfoot",
  createTr: "tr",
  createTh: "th",
  createTd: "td",
  createCaption: "caption",
  createColgroup: "colgroup",
  createCol: "col",
  createButton: "button",
  createInput: "input",
  createSelect: "select",
  createOption: "option",
  createOptgroup: "optgroup",
  createTextarea: "textarea",
  createLabel: "label",
  createFieldset: "fieldset",
  createLegend: "legend",
  createImage: "img",
  createVideo: "video",
  createAudio: "audio",
  createSource: "source",
  createTrack: "track",
  createPicture: "picture",
  createCanvas: "canvas",
  createAnchor: "a",
  createDetails: "details",
  createSummary: "summary",
  createDialog: "dialog",
  createHr: "hr",
  createBr: "br",
  createWbr: "wbr",
  createProgress: "progress",
  createMeter: "meter",
  createOutput: "output",
  createTime: "time",
  createData: "data",
  createRuby: "ruby",
  createRt: "rt",
  createRp: "rp"
});
function validateFactory(name, value) {
  switch (name) {
    case "createTextNode":
      if (value !== void 0) requireString(value, name);
      return;
    case "createHeading":
      requireIntegerInRange(value, 1, 6, name);
      return;
    case "createFormatting":
      if (!FORMATTING_TAGS.includes(requireString(value, name))) throw error("INVALID_ARGUMENT", name);
      return;
    case "createList":
      if (!LIST_TYPES.includes(requireString(value, name))) throw error("INVALID_ARGUMENT", name);
      return;
    case "createStyle":
      return;
    default:
      if (typeof name !== "string" || !hasOwn(FACTORY_TAGS, name)) throw error("INVALID_ARGUMENT", "factory");
  }
}
var networkSyntax = /@import(?![a-z0-9_\x80-\uffff-])|(?:^|<!--|[^a-z0-9_\x80-\uffff-])(?:url|(?:-webkit-)?image-set|image|src)[ \t\n\r\f]*\(/i;
var deferredSyntax = /(?:^|<!--|[^a-z0-9_\x80-\uffff-])(?:var|env|attr)[ \t\n\r\f]*\(/i;
function unsafeCSS(value, blockDeferred) {
  const unsafe = (stream2) => networkSyntax.test(stream2) || blockDeferred && deferredSyntax.test(stream2);
  if (typeof value !== "string") return true;
  if (!/["'\\]|\/\*/.test(value)) return unsafe(value);
  const escape = /\\(?:(\r\n|[\n\r\f])|([\da-f]{1,6})(?:\r\n|[ \t\n\r\f])?|([\s\S])|$)/iy;
  const segments = [];
  let stream = "", quote = "";
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c === "\\") {
      escape.lastIndex = i;
      const [, continuation, hex, literal] = escape.exec(value);
      i = escape.lastIndex - 1;
      if (quote) continue;
      if (continuation) {
        segments.push(stream);
        stream = "";
        continue;
      }
      let decoded = literal ?? "\uFFFD";
      if (hex) {
        const code = parseInt(hex, 16);
        decoded = String.fromCodePoint(!code || code > 1114111 || code >= 55296 && code <= 57343 ? 65533 : code);
      }
      stream += /[a-z0-9_\x80-\uffff-]/i.test(decoded) ? decoded : "_";
    } else if (quote) {
      if (c === quote || c === "\n" || c === "\r" || c === "\f") quote = "";
    } else if (c === "'" || c === '"') {
      quote = c;
      stream += '""';
    } else if (c === "/" && value[i + 1] === "*") {
      const end = value.indexOf("*/", i + 2);
      if (end === -1) return true;
      segments.push(stream);
      stream = "";
      i = end + 1;
    } else stream += c;
  }
  if (!segments.length) return unsafe(stream);
  segments.push(stream);
  return unsafe(segments.join(" ")) || unsafe(segments.join(""));
}
function scanCSSNetworkRisk(value) {
  return unsafeCSS(value, false);
}
var hasCssUrl = scanCSSNetworkRisk;
var SAFE_STYLE_PROPERTIES = words(`accent-color align-items align-self animation-delay animation-direction animation-duration
animation-fill-mode animation-iteration-count animation-name animation-timing-function appearance
aspect-ratio background-color block-size border-bottom-color border-bottom-left-radius
border-bottom-right-radius border-bottom-style border-bottom-width border-block-end-color
border-block-end-style border-block-end-width border-block-start-color border-block-start-style
border-block-start-width border-color border-end-end-radius border-end-start-radius
border-inline-end-color border-inline-end-style border-inline-end-width border-inline-start-color
border-inline-start-style border-inline-start-width border-left-color border-left-style border-left-width
border-radius border-right-color border-right-style border-right-width border-style
border-start-end-radius border-start-start-radius border-top-color border-top-left-radius
border-top-right-radius border-top-style border-top-width border-width bottom box-shadow caret-color
clip-path column-count column-gap color contain container-type cursor display flex-basis flex-direction
flex-grow flex-shrink flex-wrap font-family font-size font-style font-variant font-weight gap grid-column
grid-row grid-template-columns grid-template-rows height hyphens inline-size inset-block-end
inset-block-start inset-inline-end inset-inline-start isolation justify-content justify-self left
letter-spacing line-height margin-bottom margin-block-end margin-block-start margin-inline-end
margin-inline-start margin-left margin-right margin-top max-height max-block-size max-inline-size
max-width min-height min-block-size min-inline-size min-width mix-blend-mode object-fit object-position
opacity order outline-color outline-offset outline-style outline-width overflow overflow-wrap overflow-x
overflow-y padding-bottom padding-block-end padding-block-start padding-inline-end padding-inline-start
padding-left padding-right padding-top pointer-events position resize right row-gap scroll-behavior
scroll-margin-bottom scroll-margin-top scroll-padding-bottom scroll-padding-top text-align text-decoration
text-indent text-overflow text-transform top touch-action transform transition user-select vertical-align
visibility white-space width will-change word-break word-spacing z-index`);
var propertySet = new Set(SAFE_STYLE_PROPERTIES);
function canonicalizeStyleProperty(v) {
  if (typeof v !== "string" || !/^[a-z][a-zA-Z0-9-]*$/.test(v)) return void 0;
  const name = v.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  return propertySet.has(name) ? name : void 0;
}
function validStyle(prop, value) {
  const name = canonicalizeStyleProperty(prop);
  return !!name && typeof value === "string" && !!value.trim() && !unsafeCSS(value, name === "cursor" || name === "clip-path");
}
function eventMetadata(type, kind) {
  return Object.freeze({ type, kind });
}
var PUBLIC_EVENT_CATALOG = Object.freeze({
  onClick: eventMetadata("click", "mouse"),
  onDblClick: eventMetadata("dblclick", "mouse"),
  onMouseDown: eventMetadata("mousedown", "mouse"),
  onMouseUp: eventMetadata("mouseup", "mouse"),
  onMouseEnter: eventMetadata("mouseenter", "mouse"),
  onMouseLeave: eventMetadata("mouseleave", "mouse"),
  onMouseMove: eventMetadata("mousemove", "mouse"),
  onPointerDown: eventMetadata("pointerdown", "pointer"),
  onPointerUp: eventMetadata("pointerup", "pointer"),
  onPointerMove: eventMetadata("pointermove", "pointer"),
  onContextMenu: eventMetadata("contextmenu", "mouse"),
  onKeyDown: eventMetadata("keydown", "keyboard"),
  onKeyUp: eventMetadata("keyup", "keyboard"),
  onFocus: eventMetadata("focus", "focus"),
  onBlur: eventMetadata("blur", "focus"),
  onTouchStart: eventMetadata("touchstart", "touch"),
  onTouchEnd: eventMetadata("touchend", "touch"),
  onTouchMove: eventMetadata("touchmove", "touch"),
  onScroll: eventMetadata("scroll", "generic"),
  onChange: eventMetadata("change", "input"),
  onInput: eventMetadata("input", "input")
});

export {
  __publicField,
  hasOwn,
  error,
  isSafeDOMError,
  requireString,
  requireBoolean,
  requireFiniteNumber,
  requireIntegerInRange,
  VOID_TAGS,
  FORM_CONTROL_TAGS,
  ALLOWED_INPUT_TYPES,
  ALLOWED_BUTTON_TYPES,
  FORMATTING_TAGS,
  LIST_TYPES,
  isInputTypeAllowed,
  isButtonTypeAllowed,
  isAttrKeySafe,
  isUrlSafe,
  isValidMimeType,
  FACTORY_TAGS,
  validateFactory,
  scanCSSNetworkRisk,
  hasCssUrl,
  SAFE_STYLE_PROPERTIES,
  canonicalizeStyleProperty,
  validStyle,
  PUBLIC_EVENT_CATALOG
};
