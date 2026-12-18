import type { HandlerContext } from '../../../lib/handlers/interfaces';
import { resolveAdtUri } from '../../../lib/resolveAdtUri';
import {
  ErrorCode,
  McpError,
  makeAdtRequestWithTimeout,
} from '../../../lib/utils';
import { writeResultToFile } from '../../../lib/writeResultToFile';

export const TOOL_DEFINITION = {
  name: 'GetRevisions',
  available_in: ['onprem', 'cloud'] as const,
  description:
    '[read-only] Retrieve the version history (revisions) of an ABAP object: version number, author, date, and version URI per revision. Resolves the versions relation link from the object metadata, so it works across object types (programs, classes, includes, ...).',
  inputSchema: {
    type: 'object',
    properties: {
      object_name: {
        type: 'string',
        description: 'ABAP object name (e.g. ZFI_REPORT, ZCL_MY_CLASS)',
      },
      object_type: {
        type: 'string',
        description:
          "Object type for URI resolution (e.g. 'PROG', 'CLAS', 'INTF', 'FUGR/FF'). Same codes as resolveAdtUri.",
      },
      object_uri: {
        type: 'string',
        description:
          'Explicit ADT object URI. Overrides object_name/object_type when given.',
      },
      parent_name: {
        type: 'string',
        description:
          'Parent name for FUGR/FF or FUGR/I objects (function group).',
      },
      include: {
        type: 'string',
        description:
          'For classes: which include to read versions for (e.g. main, definitions, implementations, testclasses). Matches against the versions-link href; defaults to the first versions link (main source).',
      },
      filePath: {
        type: 'string',
        description: 'Optional file path to write the result to',
      },
    },
    required: ['object_name'],
  },
} as const;

export interface ObjectRevision {
  version: string;
  author: string;
  date: string;
  title: string;
  uri: string;
}

const VERSIONS_REL = 'http://www.sap.com/adt/relations/versions';

/** Join an object URI with a (possibly relative) atom link href. */
export function joinAdtHref(objectUri: string, href: string): string {
  if (href.startsWith('/')) return href;
  return `${objectUri.replace(/\/$/, '')}/${href}`;
}

/** Parse the atom feed of an ADT versions resource into revisions. */
export function parseRevisionsFeed(xml: string): ObjectRevision[] {
  const revisions: ObjectRevision[] = [];
  for (const em of xml.matchAll(/<atom:entry>([\s\S]*?)<\/atom:entry>/g)) {
    const e = em[1];
    const pick = (re: RegExp) => e.match(re)?.[1] ?? '';
    revisions.push({
      version: pick(/<atom:id>([^<]*)<\/atom:id>/),
      author: pick(/<atom:name>([^<]*)<\/atom:name>/),
      date: pick(/<atom:updated>([^<]*)<\/atom:updated>/),
      title: pick(/<atom:title>([^<]*)<\/atom:title>/),
      uri: pick(/<atom:content[^>]*\ssrc="([^"]*)"/),
    });
  }
  return revisions;
}

/**
 * Handler: object version history.
 *   1. GET <objectUri>                — object metadata
 *   2. find atom:link rel=".../versions" (href is relative, e.g. source/main/versions)
 *   3. GET that href with Accept: application/atom+xml;type=feed
 */
export async function handleGetRevisions(
  context: HandlerContext,
  args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    if (!args?.object_name && !args?.object_uri) {
      throw new McpError(ErrorCode.InvalidParams, 'object_name is required');
    }
    const objectUri = resolveAdtUri({
      name: args.object_name,
      type: args.object_type,
      uri: args.object_uri,
      parentName: args.parent_name,
    });

    // 1-2. Object metadata -> versions relation link(s)
    const metaResp = await makeAdtRequestWithTimeout(
      connection,
      objectUri,
      'GET',
      'default',
      undefined,
      undefined,
      { Accept: 'application/*' },
    );
    const metaXml = String(metaResp.data ?? '');
    const versionLinks: string[] = [];
    for (const lm of metaXml.matchAll(/<atom:link\s([^>]*?)\/>/g)) {
      const tag = lm[1];
      if (tag.includes(VERSIONS_REL)) {
        const href = tag.match(/href="([^"]*)"/)?.[1];
        if (href) versionLinks.push(href);
      }
    }
    if (versionLinks.length === 0) {
      return {
        isError: false,
        content: [
          {
            type: 'json',
            json: {
              object_uri: objectUri,
              revisions: [],
              message:
                'Object metadata exposes no versions relation link — version history is not available for this object type.',
            },
          },
        ],
      };
    }
    const chosen =
      (args.include &&
        versionLinks.find((h: string) => h.includes(String(args.include)))) ||
      versionLinks[0];

    // 3. Fetch the atom feed
    const feedResp = await makeAdtRequestWithTimeout(
      connection,
      joinAdtHref(objectUri, chosen),
      'GET',
      'default',
      undefined,
      undefined,
      { Accept: 'application/atom+xml;type=feed' },
    );
    const revisions = parseRevisionsFeed(String(feedResp.data ?? ''));

    const result = {
      isError: false,
      content: [
        {
          type: 'json',
          json: {
            object_uri: objectUri,
            versions_link: chosen,
            available_version_links: versionLinks,
            count: revisions.length,
            revisions,
          },
        },
      ],
    };
    if (args?.filePath) {
      writeResultToFile(JSON.stringify(result, null, 2), args.filePath);
    }
    return result;
  } catch (error) {
    logger?.error('handleGetRevisions failed:', error);
    return {
      isError: true,
      content: [{ type: 'text', text: `ADT error: ${String(error)}` }],
    };
  }
}
