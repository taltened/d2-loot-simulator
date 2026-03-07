import { Option } from 'fp-ts/lib/Option.js';

export type RawTableCell = Option<string>;
export type RawTableRow = readonly RawTableCell[];
export type RawTable = readonly RawTableRow[];
