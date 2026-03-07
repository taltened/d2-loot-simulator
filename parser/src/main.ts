#!/usr/bin/env node

import { parseD2Data } from './organisms/parseD2Data.js';

parseD2Data(process.argv[2])().then(console.log);
