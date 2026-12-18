/**
 * XML patch utilities for read-modify-write update pattern.
 *
 * Instead of building XML from scratch (which loses unknown fields like abapLanguageVersion),
 * these helpers modify specific values in the original XML string obtained from GET.
 */
/**
 * Replace an XML attribute value.
 * Example: `adtcore:description="old"` → `adtcore:description="new"`
 */
export declare function patchXmlAttribute(xml: string, attrName: string, newValue: string): string;
/**
 * Replace XML element text content.
 * Handles both `<tag>content</tag>` and self-closing `<tag/>`.
 */
export declare function patchXmlElement(xml: string, tagName: string, newValue: string): string;
/**
 * Replace an XML attribute on a specific element.
 * Example: `<pak:superPackage adtcore:name="OLD"/>` → `<pak:superPackage adtcore:name="NEW"/>`
 */
export declare function patchXmlElementAttribute(xml: string, elementTag: string, attrName: string, newValue: string): string;
/**
 * Replace an entire XML block (from opening to closing tag) with new content.
 * Handles both `<tag>...</tag>` (including nested content) and self-closing `<tag/>`.
 *
 * If the target block does not exist in the input XML (e.g. the tag was never
 * serialized by SAP in a freshly-created skeleton), the block is inserted
 * before the root element's closing tag. Without this fallback, the replace
 * would silently no-op and the caller would have no way to distinguish
 * "block present and replaced" from "block missing and silently dropped".
 */
export declare function patchXmlBlock(xml: string, tagName: string, newContent: string): string;
/**
 * Conditionally apply a patch only if value is defined.
 */
export declare function patchIf<T>(xml: string, value: T | undefined | null, patchFn: (xml: string, val: T) => string): string;
/**
 * Extract raw XML string from response data.
 */
export declare function extractXmlString(data: unknown): string;
//# sourceMappingURL=xmlPatch.d.ts.map