import { d as SafeURLPolicy, b as SafeStylePolicy } from './policies-iBH_tSTz.js';
import { PUBLIC_EVENT_CATALOG, FORMATTING_TAGS, LIST_TYPES, ALLOWED_INPUT_TYPES } from './validators.js';

interface SafeDomainOptions {
    harden?: Hardener | undefined;
    allowStylesheet?: boolean | undefined;
    allowFocus?: boolean | undefined;
    allowFormControls?: boolean | undefined;
    stylePolicy?: SafeStylePolicy | undefined;
    urlPolicy?: SafeURLPolicy | undefined;
}
type SafeDocumentOptions = SafeDomainOptions;
interface SafeDomain {
    setURLPolicy(policy?: SafeURLPolicy): void;
    mount(root: Element | ShadowRoot): SafeDocument;
    dispose(): void;
}
interface DeclarativeListenerOptions {
    preventDefault?: boolean | undefined;
    stopPropagation?: boolean | undefined;
    stopImmediatePropagation?: boolean | undefined;
}
type Catalog = typeof PUBLIC_EVENT_CATALOG;
type PublicEventType = Catalog[keyof Catalog]["type"];
type EventMethods = {
    readonly [M in keyof Catalog]: (handler: EventHandler<Extract<SafeEvent, {
        kind: Catalog[M]["kind"];
    }>>, options?: DeclarativeListenerOptions) => EventCleanup;
};
type SafeEventKind = "generic" | "keyboard" | "mouse" | "pointer" | "touch" | "focus" | "input";
interface SafeEventTargetSnapshot {
    /** Native ID for an active owned target; empty for foreign/terminal targets. */
    readonly id: string;
    /** Present only for an active owned branded standard form control. */
    readonly value?: string;
    /** Present only for an active owned branded HTMLInputElement. */
    readonly checked?: boolean;
}
interface SafeEventBase<Kind extends SafeEventKind> extends SafeModifierSnapshot {
    readonly kind: Kind;
    readonly type: string;
    readonly bubbles: boolean;
    readonly cancelable: boolean;
    readonly composed: boolean;
    readonly defaultPrevented: boolean;
    readonly eventPhase: number;
    readonly timeStamp: number;
    readonly target: SafeEventTargetSnapshot;
    readonly currentTarget: SafeEventTargetSnapshot;
    /** Returns false once the synchronous handler invocation has ended. */
    readonly preventDefault: () => boolean;
    /** Returns false once the synchronous handler invocation has ended. */
    readonly stopPropagation: () => boolean;
    /** Returns false once the synchronous handler invocation has ended. */
    readonly stopImmediatePropagation: () => boolean;
}
interface SafeModifierSnapshot {
    readonly ctrlKey: boolean;
    readonly altKey: boolean;
    readonly shiftKey: boolean;
    readonly metaKey: boolean;
}
interface SafeGenericEvent extends SafeEventBase<"generic"> {
}
interface SafeKeyboardEvent extends SafeEventBase<"keyboard"> {
    readonly key: string;
    readonly code: string;
    readonly location: number;
    readonly repeat: boolean;
    readonly isComposing: boolean;
}
interface MouseFields {
    readonly screenX: number;
    readonly screenY: number;
    readonly clientX: number;
    readonly clientY: number;
    readonly pageX: number;
    readonly pageY: number;
    readonly offsetX: number;
    readonly offsetY: number;
    readonly movementX: number;
    readonly movementY: number;
    readonly button: number;
    readonly buttons: number;
    readonly relatedTarget: SafeEventTargetSnapshot | null;
}
interface SafeMouseEvent extends SafeEventBase<"mouse">, MouseFields {
}
interface SafePointerEvent extends SafeEventBase<"pointer">, MouseFields {
    readonly pointerId: number;
    readonly width: number;
    readonly height: number;
    readonly pressure: number;
    readonly tangentialPressure: number;
    readonly tiltX: number;
    readonly tiltY: number;
    readonly twist: number;
    readonly pointerType: string;
    readonly isPrimary: boolean;
}
interface SafeTouchSnapshot {
    readonly identifier: number;
    readonly screenX: number;
    readonly screenY: number;
    readonly clientX: number;
    readonly clientY: number;
    readonly pageX: number;
    readonly pageY: number;
    readonly radiusX: number;
    readonly radiusY: number;
    readonly rotationAngle: number;
    readonly force: number;
    readonly target: SafeEventTargetSnapshot;
}
interface SafeTouchEvent extends SafeEventBase<"touch"> {
    readonly touches: readonly SafeTouchSnapshot[];
    readonly targetTouches: readonly SafeTouchSnapshot[];
    readonly changedTouches: readonly SafeTouchSnapshot[];
}
interface SafeFocusEvent extends SafeEventBase<"focus"> {
    readonly relatedTarget: SafeEventTargetSnapshot | null;
}
interface SafeInputEvent extends SafeEventBase<"input"> {
    readonly data: string | null;
    readonly inputType: string;
    readonly isComposing: boolean;
}
type SafeEvent = SafeGenericEvent | SafeKeyboardEvent | SafeMouseEvent | SafePointerEvent | SafeTouchEvent | SafeFocusEvent | SafeInputEvent;
interface SafeStyle {
    /** Reads the canonical serialized value, or undefined when denied/invalid. */
    readonly get: (property: string) => string | undefined;
    /** Sets one policy-approved property. No coercion or URL-bearing CSS occurs. */
    readonly set: (property: string, value: string) => boolean;
    /** Removes one policy-approved property. */
    readonly remove: (property: string) => boolean;
}
type EventHandler<Event extends SafeEvent = SafeEvent> = (event: Event) => void;
type EventCleanup = () => void;
/** Host-supplied SES-compatible recursive object graph finalizer. */
type Hardener = <Value>(value: Value) => Value;
interface SafeTextNode {
    setText(value: string): void;
    getText(): string;
    detach(): void;
    dispose(): void;
}
interface SafeStyleSheet {
    setCSS(value: string): void;
    getCSS(): string;
    dispose(): void;
}
interface SafeElement extends EventMethods {
    detach(): void;
    dispose(): void;
    focus(): void;
    blur(): void;
    addEventListener(type: PublicEventType, handler: EventHandler, options?: DeclarativeListenerOptions): EventCleanup;
    setClass(value: string): void;
    getClass(): string;
    setId(value: string): void;
    getId(): string;
    setTitle(value: string): void;
    setRole(value: string): void;
    setTabIndex(value: number): void;
    setHidden(value: boolean): void;
    setLang(value: string): void;
    setDir(value: string): void;
    setSpellcheck(value: boolean): void;
    setData(key: string, value: string): void;
    getData(key: string): string | undefined;
    setAria(key: string, value: string): void;
    getAria(key: string): string | undefined;
    readonly style: SafeStyle;
}
interface TreeOperations {
    appendChild(child: SafeElement | SafeTextNode): void;
    insertBefore(newChild: SafeElement | SafeTextNode, reference: SafeElement | SafeTextNode): void;
    removeChild(child: SafeElement | SafeTextNode): void;
    replaceChild(newChild: SafeElement | SafeTextNode, oldChild: SafeElement | SafeTextNode): void;
}
interface SafeContainerElement extends SafeElement, TreeOperations {
    setText(value: string): void;
    getText(): string;
}
interface SafeVoidElement extends SafeElement {
}
interface SafeInputElement extends SafeVoidElement {
    setType(type: (typeof ALLOWED_INPUT_TYPES)[number]): void;
    setValue(value: string): void;
    getValue(): string;
    setPlaceholder(value: string): void;
    setDisabled(value: boolean): void;
    setReadonly(value: boolean): void;
    setRequired(value: boolean): void;
    setChecked(value: boolean): void;
    getChecked(): boolean;
    setMin(value: string): void;
    setMax(value: string): void;
    setStep(value: string): void;
    setMinLength(value: number): void;
    setMaxLength(value: number): void;
    setMultiple(value: boolean): void;
    setPattern(value: string): void;
    setAutocomplete(value: "off"): void;
    setAutofocus(value: false): void;
    setName(value: string): void;
    setInputMode(value: string): void;
    setEnterKeyHint(value: string): void;
}
interface SafeTextareaElement extends SafeContainerElement {
    setValue(value: string): void;
    getValue(): string;
    setPlaceholder(value: string): void;
    setDisabled(value: boolean): void;
    setReadonly(value: boolean): void;
    setRequired(value: boolean): void;
    setMinLength(value: number): void;
    setMaxLength(value: number): void;
    setRows(value: number): void;
    setCols(value: number): void;
    setWrap(value: string): void;
    setName(value: string): void;
    setAutocomplete(value: "off"): void;
}
interface SafeSelectElement extends SafeContainerElement {
    setAutocomplete(value: "off"): void;
    setValue(value: string): void;
    getValue(): string;
    setDisabled(value: boolean): void;
    setRequired(value: boolean): void;
    setMultiple(value: boolean): void;
    setName(value: string): void;
}
interface SafeOptionElement extends SafeContainerElement {
    getValue(): string;
    setValue(value: string): void;
    setSelected(value: boolean): void;
    setDisabled(value: boolean): void;
    setLabel(value: string): void;
}
interface SafeButtonElement extends SafeContainerElement {
    getValue(): string;
    setType(type: "button"): void;
    setDisabled(value: boolean): void;
    setName(value: string): void;
    setValue(value: string): void;
}
interface SafeLabelElement extends SafeContainerElement {
    setFor(value: string): void;
}
interface SafeFieldsetElement extends SafeContainerElement {
    setDisabled(value: boolean): void;
}
interface SafeImageElement extends SafeVoidElement {
    setSrc(url: string): void;
    setAlt(value: string): void;
    setWidth(value: number): void;
    setHeight(value: number): void;
    setLoading(value: string): void;
}
interface SafeAnchorElement extends SafeContainerElement {
    setHref(url: string): void;
}
interface SafeVideoElement extends SafeContainerElement {
    setSrc(url: string): void;
    setWidth(value: number): void;
    setHeight(value: number): void;
    setControls(value: boolean): void;
    setAutoplay(value: boolean): void;
    setLoop(value: boolean): void;
    setMuted(value: boolean): void;
    setPoster(url: string): void;
}
interface SafeAudioElement extends SafeContainerElement {
    setSrc(url: string): void;
    setControls(value: boolean): void;
    setAutoplay(value: boolean): void;
    setLoop(value: boolean): void;
    setMuted(value: boolean): void;
}
interface SafeSourceElement extends SafeVoidElement {
    setSrc(url: string): void;
    setType(value: string): void;
}
interface SafeCanvasElement extends SafeContainerElement {
    setWidth(value: number): void;
    setHeight(value: number): void;
}
interface SafeTableCellElement extends SafeContainerElement {
    setColspan(value: number): void;
    setRowspan(value: number): void;
    setHeaders(value: string): void;
}
interface SafeTableHeaderCellElement extends SafeTableCellElement {
    setScope(value: string): void;
}
interface SafeDetailsElement extends SafeContainerElement {
    setOpen(value: boolean): void;
}
interface SafeDialogElement extends SafeContainerElement {
    setOpen(value: boolean): void;
}
interface SafeProgressElement extends SafeContainerElement {
    setValue(value: number): void;
    setMax(value: number): void;
}
interface SafeMeterElement extends SafeContainerElement {
    setLow(value: number): void;
    setHigh(value: number): void;
    setOptimum(value: number): void;
    setValue(value: number): void;
    setMin(value: number): void;
    setMax(value: number): void;
}
type ListType = (typeof LIST_TYPES)[number];
interface SafeTrackElement extends SafeVoidElement {
    setSrc(value: string): void;
    setKind(value: string): void;
    setSrclang(value: string): void;
    setLabel(value: string): void;
    setDefault(value: boolean): void;
}
interface SafeOptgroupElement extends SafeContainerElement {
    setLabel(value: string): void;
    setDisabled(value: boolean): void;
}
interface SafeOutputElement extends SafeContainerElement {
    setValue(value: string): void;
    getValue(): string;
    setFor(value: string): void;
    setName(value: string): void;
}
interface SafeListElement extends SafeContainerElement {
    createItem(): SafeContainerElement;
}
interface SafeDescriptionListElement extends SafeContainerElement {
    createTerm(): SafeContainerElement;
    createDescription(): SafeContainerElement;
}
type FormattingTag = (typeof FORMATTING_TAGS)[number];
type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
interface SafeDocument extends TreeOperations {
    dispose(): void;
    createBdi(): SafeContainerElement;
    createDiv(): SafeContainerElement;
    createSpan(): SafeContainerElement;
    createSection(): SafeContainerElement;
    createArticle(): SafeContainerElement;
    createNav(): SafeContainerElement;
    createHeader(): SafeContainerElement;
    createFooter(): SafeContainerElement;
    createMain(): SafeContainerElement;
    createAside(): SafeContainerElement;
    createFigure(): SafeContainerElement;
    createFigcaption(): SafeContainerElement;
    createParagraph(): SafeContainerElement;
    createHeading(level: HeadingLevel): SafeContainerElement;
    createFormatting(format: FormattingTag): SafeContainerElement;
    createBlockquote(): SafeContainerElement;
    createPre(): SafeContainerElement;
    createList(type: "ordered" | "unordered"): SafeListElement;
    createList(type: "description"): SafeDescriptionListElement;
    createList(type: ListType): SafeListElement | SafeDescriptionListElement;
    createListItem(): SafeContainerElement;
    createTerm(): SafeContainerElement;
    createDescription(): SafeContainerElement;
    createTable(): SafeContainerElement;
    createThead(): SafeContainerElement;
    createTbody(): SafeContainerElement;
    createTfoot(): SafeContainerElement;
    createTr(): SafeContainerElement;
    createTh(): SafeTableHeaderCellElement;
    createTd(): SafeTableCellElement;
    createCaption(): SafeContainerElement;
    createColgroup(): SafeContainerElement;
    createCol(): SafeVoidElement;
    createButton(): SafeButtonElement;
    createInput(): SafeInputElement;
    createSelect(): SafeSelectElement;
    createOption(): SafeOptionElement;
    createOptgroup(): SafeOptgroupElement;
    createTextarea(): SafeTextareaElement;
    createLabel(): SafeLabelElement;
    createFieldset(): SafeFieldsetElement;
    createLegend(): SafeContainerElement;
    createImage(): SafeImageElement;
    createVideo(): SafeVideoElement;
    createAudio(): SafeAudioElement;
    createSource(): SafeSourceElement;
    createTrack(): SafeTrackElement;
    createPicture(): SafeContainerElement;
    createCanvas(): SafeCanvasElement;
    createAnchor(): SafeAnchorElement;
    createDetails(): SafeDetailsElement;
    createSummary(): SafeContainerElement;
    createDialog(): SafeDialogElement;
    createHr(): SafeVoidElement;
    createBr(): SafeVoidElement;
    createWbr(): SafeVoidElement;
    createProgress(): SafeProgressElement;
    createMeter(): SafeMeterElement;
    createOutput(): SafeOutputElement;
    createTime(): SafeContainerElement;
    createData(): SafeContainerElement;
    createRuby(): SafeContainerElement;
    createRt(): SafeContainerElement;
    createRp(): SafeContainerElement;
    createTextNode(value?: string): SafeTextNode;
    createStyle(): SafeStyleSheet;
    getElement(id: string): SafeElement | null;
}

export type { SafeVideoElement as $, SafeListElement as A, SafeMeterElement as B, SafeModifierSnapshot as C, DeclarativeListenerOptions as D, EventCleanup as E, FormattingTag as F, SafeMouseEvent as G, Hardener as H, SafeOptgroupElement as I, SafeOptionElement as J, SafeOutputElement as K, ListType as L, SafePointerEvent as M, SafeProgressElement as N, SafeSelectElement as O, PublicEventType as P, SafeSourceElement as Q, SafeStyle as R, SafeDomain as S, SafeStyleSheet as T, SafeTableCellElement as U, SafeTableHeaderCellElement as V, SafeTextNode as W, SafeTextareaElement as X, SafeTouchEvent as Y, SafeTouchSnapshot as Z, SafeTrackElement as _, SafeDomainOptions as a, SafeVoidElement as a0, TreeOperations as a1, SafeDocument as b, EventHandler as c, HeadingLevel as d, SafeAnchorElement as e, SafeAudioElement as f, SafeButtonElement as g, SafeCanvasElement as h, SafeContainerElement as i, SafeDescriptionListElement as j, SafeDetailsElement as k, SafeDialogElement as l, SafeDocumentOptions as m, SafeElement as n, SafeEvent as o, SafeEventBase as p, SafeEventKind as q, SafeEventTargetSnapshot as r, SafeFieldsetElement as s, SafeFocusEvent as t, SafeGenericEvent as u, SafeImageElement as v, SafeInputElement as w, SafeInputEvent as x, SafeKeyboardEvent as y, SafeLabelElement as z };
