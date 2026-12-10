declare const messages: Readonly<{
    INVALID_ARGUMENT: "Check the argument type and permitted values.";
    INVALID_POLICY: "Check the policy keys and values.";
    INVALID_ROOT: "Supply a live root in the domain document.";
    INVALID_HARDENER: "Supply an identity-preserving recursive hardener.";
    ROOT_ALREADY_CLAIMED: "Dispose the existing mount before mounting this root.";
    DOCUMENT_DISPOSED: "The document or domain has been disposed.";
    NODE_DISPOSED: "The node has been disposed.";
    CROSS_OWNER_NODE: "Supply a node created by this domain.";
    EXTERNAL_NODE: "The node has left this domain's owned tree.";
    UNSUPPORTED_EVENT: "Choose an event from PUBLIC_EVENT_CATALOG.";
    URL_DENIED: "The URL or CSS resource is denied.";
    POLICY_DENIED: "The host has disabled this capability.";
    DOM_OPERATION_FAILED: "The owner realm could not complete the DOM operation.";
}>;
type SafeDOMErrorCode = keyof typeof messages;
interface SafeDOMError {
    readonly code: SafeDOMErrorCode;
    readonly message: string;
    readonly operation: string;
}
declare function isSafeDOMError(value: unknown): value is SafeDOMError;

declare const sinks: readonly ["anchor.href", "image.src", "video.src", "video.poster", "audio.src", "source.src", "track.src"];
type URLSink = (typeof sinks)[number];
type URLProtocol = "https:" | "http:";
interface URLSinkPolicy {
    readonly allowedOrigins?: readonly string[] | undefined;
    readonly allowedScopes?: readonly string[] | undefined;
    readonly allowedProtocols?: readonly URLProtocol[] | undefined;
    readonly allowCredentials?: boolean | undefined;
    readonly allowQuery?: boolean | undefined;
    readonly allowFragment?: boolean | undefined;
    readonly maxLength?: number | undefined;
}
interface SafeURLPolicy {
    readonly baseURL?: string | undefined;
    readonly sinks: Readonly<Partial<Record<URLSink, URLSinkPolicy | undefined>>>;
}
type SafeURLDecision = Readonly<{
    allowed: true;
    url: string;
}> | Readonly<{
    allowed: false;
    error: SafeDOMError;
}>;
type SafeStylePolicy = {
    readonly allowedProperties: readonly string[];
    readonly denyAll?: undefined;
} | {
    readonly denyAll: true;
    readonly allowedProperties?: undefined;
};
type URLConstructor = new (url: string, base?: string) => URL;
declare function createURLPolicy(policy?: SafeURLPolicy, URLImpl?: URLConstructor): Readonly<{
    decide(sink: URLSink, input: unknown): SafeURLDecision;
}>;
declare function createStylePolicy(policy?: SafeStylePolicy): Readonly<{
    allows(value: unknown): boolean;
}>;

export { type SafeDOMError as S, type URLProtocol as U, type SafeDOMErrorCode as a, type SafeStylePolicy as b, type SafeURLDecision as c, type SafeURLPolicy as d, type URLSink as e, type URLSinkPolicy as f, createStylePolicy as g, createURLPolicy as h, isSafeDOMError as i };
