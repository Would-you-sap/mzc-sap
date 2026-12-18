"use strict";
/**
 * XML patch utilities for read-modify-write update pattern.
 *
 * Instead of building XML from scratch (which loses unknown fields like abapLanguageVersion),
 * these helpers modify specific values in the original XML string obtained from GET.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.patchXmlAttribute = patchXmlAttribute;
exports.patchXmlElement = patchXmlElement;
exports.patchXmlElementAttribute = patchXmlElementAttribute;
exports.patchXmlBlock = patchXmlBlock;
exports.patchIf = patchIf;
exports.extractXmlString = extractXmlString;
/**
 * Replace an XML attribute value.
 * Example: `adtcore:description="old"` → `adtcore:description="new"`
 */
function patchXmlAttribute(xml, attrName, newValue) {
    const regex = new RegExp(`${attrName}="[^"]*"`);
    return xml.replace(regex, `${attrName}="${escapeXmlAttr(newValue)}"`);
}
/**
 * Replace XML element text content.
 * Handles both `<tag>content</tag>` and self-closing `<tag/>`.
 */
function patchXmlElement(xml, tagName, newValue) {
    // Match <tag>...</tag> or <tag/> (self-closing)
    const regex = new RegExp(`<${tagName}>([^<]*)</${tagName}>|<${tagName}\\s*/>`);
    if (newValue === '' || newValue === undefined) {
        return xml.replace(regex, `<${tagName}/>`);
    }
    return xml.replace(regex, `<${tagName}>${escapeXmlText(newValue)}</${tagName}>`);
}
/**
 * Replace an XML attribute on a specific element.
 * Example: `<pak:superPackage adtcore:name="OLD"/>` → `<pak:superPackage adtcore:name="NEW"/>`
 */
function patchXmlElementAttribute(xml, elementTag, attrName, newValue) {
    const regex = new RegExp(`(<${elementTag}[^>]*?)${attrName}="[^"]*"`);
    return xml.replace(regex, `$1${attrName}="${escapeXmlAttr(newValue)}"`);
}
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
function patchXmlBlock(xml, tagName, newContent) {
    const regex = new RegExp(`<${tagName}[\\s\\S]*?</${tagName}>|<${tagName}\\s*/>`);
    if (regex.test(xml)) {
        return xml.replace(regex, newContent);
    }
    // Target block absent — insert before the root element's closing tag.
    const rootCloseMatch = xml.match(/<\/[a-zA-Z0-9:_-]+>\s*$/);
    if (!rootCloseMatch || rootCloseMatch.index === undefined) {
        return `${xml}\n${newContent}`;
    }
    const insertPos = rootCloseMatch.index;
    return `${xml.slice(0, insertPos)}${newContent}\n${xml.slice(insertPos)}`;
}
/**
 * Conditionally apply a patch only if value is defined.
 */
function patchIf(xml, value, patchFn) {
    if (value === undefined || value === null)
        return xml;
    return patchFn(xml, value);
}
/**
 * Extract raw XML string from response data.
 */
function extractXmlString(data) {
    if (typeof data === 'string')
        return data;
    return JSON.stringify(data);
}
/** Escape special characters for XML attribute values */
function escapeXmlAttr(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}
/** Escape special characters for XML text content */
function escapeXmlText(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}
