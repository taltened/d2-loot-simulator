import { pipe } from 'fp-ts/lib/function.js';
import { readPipedInput } from '../atoms/readPipedInput.js';
import { map, Task } from 'fp-ts/lib/Task.js';

export const readPipedJsonInput = <Schema>(): Task<Schema> => pipe(
	readPipedInput,
	map(JSON.parse),
);
