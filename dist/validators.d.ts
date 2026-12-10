declare function requireString(v: unknown, op?: string): string;
declare function requireBoolean(v: unknown, op?: string): boolean;
declare function requireFiniteNumber(v: unknown, op?: string): number;
declare function requireIntegerInRange(v: unknown, min: number, max: number, op?: string): number;
declare const VOID_TAGS: readonly ["input", "img", "br", "hr", "wbr", "col", "source", "track"];
declare const FORM_CONTROL_TAGS: readonly ["input", "textarea", "select", "option", "optgroup", "button", "fieldset", "legend", "label", "output"];
declare const ALLOWED_INPUT_TYPES: readonly ["text", "number", "email", "tel", "url", "search", "date", "time", "datetime-local", "month", "week", "range", "color", "checkbox", "radio"];
declare const ALLOWED_BUTTON_TYPES: readonly ["button"];
declare const FORMATTING_TAGS: readonly ["strong", "em", "small", "b", "i", "u", "code", "kbd", "samp", "var", "sub", "sup", "mark", "abbr", "cite"];
declare const LIST_TYPES: readonly ["ordered", "unordered", "description"];
declare const isInputTypeAllowed: (v: unknown) => v is (typeof ALLOWED_INPUT_TYPES)[number];
declare const isButtonTypeAllowed: (v: unknown) => v is "button";
declare const isAttrKeySafe: (v: unknown) => boolean;
declare function isUrlSafe(v: unknown): boolean;
declare function isValidMimeType(value: unknown): boolean;
declare const FACTORY_TAGS: Readonly<{
    readonly createBdi: "bdi";
    readonly createDiv: "div";
    readonly createSpan: "span";
    readonly createSection: "section";
    readonly createArticle: "article";
    readonly createNav: "nav";
    readonly createHeader: "header";
    readonly createFooter: "footer";
    readonly createMain: "main";
    readonly createAside: "aside";
    readonly createFigure: "figure";
    readonly createFigcaption: "figcaption";
    readonly createParagraph: "p";
    readonly createBlockquote: "blockquote";
    readonly createPre: "pre";
    readonly createListItem: "li";
    readonly createTerm: "dt";
    readonly createDescription: "dd";
    readonly createTable: "table";
    readonly createThead: "thead";
    readonly createTbody: "tbody";
    readonly createTfoot: "tfoot";
    readonly createTr: "tr";
    readonly createTh: "th";
    readonly createTd: "td";
    readonly createCaption: "caption";
    readonly createColgroup: "colgroup";
    readonly createCol: "col";
    readonly createButton: "button";
    readonly createInput: "input";
    readonly createSelect: "select";
    readonly createOption: "option";
    readonly createOptgroup: "optgroup";
    readonly createTextarea: "textarea";
    readonly createLabel: "label";
    readonly createFieldset: "fieldset";
    readonly createLegend: "legend";
    readonly createImage: "img";
    readonly createVideo: "video";
    readonly createAudio: "audio";
    readonly createSource: "source";
    readonly createTrack: "track";
    readonly createPicture: "picture";
    readonly createCanvas: "canvas";
    readonly createAnchor: "a";
    readonly createDetails: "details";
    readonly createSummary: "summary";
    readonly createDialog: "dialog";
    readonly createHr: "hr";
    readonly createBr: "br";
    readonly createWbr: "wbr";
    readonly createProgress: "progress";
    readonly createMeter: "meter";
    readonly createOutput: "output";
    readonly createTime: "time";
    readonly createData: "data";
    readonly createRuby: "ruby";
    readonly createRt: "rt";
    readonly createRp: "rp";
}>;
declare function validateFactory(name: string, value?: unknown): void;
declare function scanCSSNetworkRisk(value: unknown): boolean;
declare const hasCssUrl: typeof scanCSSNetworkRisk;
declare const SAFE_STYLE_PROPERTIES: readonly string[];
declare function canonicalizeStyleProperty(v: unknown): string | undefined;
declare function validStyle(prop: unknown, value: unknown): boolean;
declare const PUBLIC_EVENT_CATALOG: Readonly<{
    onClick: Readonly<{
        type: "click";
        kind: "mouse";
    }>;
    onDblClick: Readonly<{
        type: "dblclick";
        kind: "mouse";
    }>;
    onMouseDown: Readonly<{
        type: "mousedown";
        kind: "mouse";
    }>;
    onMouseUp: Readonly<{
        type: "mouseup";
        kind: "mouse";
    }>;
    onMouseEnter: Readonly<{
        type: "mouseenter";
        kind: "mouse";
    }>;
    onMouseLeave: Readonly<{
        type: "mouseleave";
        kind: "mouse";
    }>;
    onMouseMove: Readonly<{
        type: "mousemove";
        kind: "mouse";
    }>;
    onPointerDown: Readonly<{
        type: "pointerdown";
        kind: "pointer";
    }>;
    onPointerUp: Readonly<{
        type: "pointerup";
        kind: "pointer";
    }>;
    onPointerMove: Readonly<{
        type: "pointermove";
        kind: "pointer";
    }>;
    onContextMenu: Readonly<{
        type: "contextmenu";
        kind: "mouse";
    }>;
    onKeyDown: Readonly<{
        type: "keydown";
        kind: "keyboard";
    }>;
    onKeyUp: Readonly<{
        type: "keyup";
        kind: "keyboard";
    }>;
    onFocus: Readonly<{
        type: "focus";
        kind: "focus";
    }>;
    onBlur: Readonly<{
        type: "blur";
        kind: "focus";
    }>;
    onTouchStart: Readonly<{
        type: "touchstart";
        kind: "touch";
    }>;
    onTouchEnd: Readonly<{
        type: "touchend";
        kind: "touch";
    }>;
    onTouchMove: Readonly<{
        type: "touchmove";
        kind: "touch";
    }>;
    onScroll: Readonly<{
        type: "scroll";
        kind: "generic";
    }>;
    onChange: Readonly<{
        type: "change";
        kind: "input";
    }>;
    onInput: Readonly<{
        type: "input";
        kind: "input";
    }>;
}>;

export { ALLOWED_BUTTON_TYPES, ALLOWED_INPUT_TYPES, FACTORY_TAGS, FORMATTING_TAGS, FORM_CONTROL_TAGS, LIST_TYPES, PUBLIC_EVENT_CATALOG, SAFE_STYLE_PROPERTIES, VOID_TAGS, canonicalizeStyleProperty, hasCssUrl, isAttrKeySafe, isButtonTypeAllowed, isInputTypeAllowed, isUrlSafe, isValidMimeType, requireBoolean, requireFiniteNumber, requireIntegerInRange, requireString, scanCSSNetworkRisk, validStyle, validateFactory };
