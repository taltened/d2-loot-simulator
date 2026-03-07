import { Task } from 'fp-ts/lib/Task.js';
import { readFile } from 'fs/promises';

export const loadFile = (fileName: string): Task<string> =>
	() => readFile(fileName, { encoding: 'ascii' });
