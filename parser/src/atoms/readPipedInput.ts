import { Task } from 'fp-ts/lib/Task.js';

export const readPipedInput: Task<string> = async () => {
	let data = '';
	process.stdin.setEncoding('utf8');
	for await (const chunk of process.stdin) {
		data += chunk;
	}
	return data.trim();
}
