import { map } from 'fp-ts/lib/Option.js';

export const parseNumberCell = map(parseInt);
