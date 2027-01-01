/** One dated or labelled fact shown beside a detail page's text. */
export interface DetailMetadataItem {
  /** The value, optionally led by a verb that becomes its heading: `updated 2026-07-01`. */
  label: string;
  /** Heading to use instead of the leading verb. */
  heading?: string;
  /** ISO value for the `<time datetime>` attribute; taken from the label when that is a date. */
  iso?: string;
}

/** A fact split into the parts that are rendered. */
export interface DetailMetadataRow {
  readonly heading: string;
  readonly value: string;
  readonly iso?: string | undefined;
}

const VERB =
  /^(updated|asked|observed|read|made|resolves|resolved|reviewed|started|touched)\s+(.+)$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const longDate = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });

/** Split a fact into heading and value, and write ISO dates out in full. */
export function describeMetadata(item: DetailMetadataItem): DetailMetadataRow {
  const [, verb, rest] = VERB.exec(item.label) ?? [];
  const raw = rest ?? item.label;
  const isDate = ISO_DATE.test(raw);
  const heading =
    item.heading ?? (verb ? verb.charAt(0).toUpperCase() + verb.slice(1).toLowerCase() : "Date");
  return {
    heading,
    value: isDate ? longDate.format(new Date(`${raw}T00:00:00Z`)) : raw,
    iso: item.iso ?? (isDate ? raw : undefined),
  };
}
