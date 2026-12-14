#!/usr/bin/env node
// Writes a 30-second 44.1 kHz beat pattern at 128 bpm for the desktop smoke tests: node scripts/make-test-wav.mjs out.wav
import { writeFileSync } from 'node:fs';
import { encodePcmWav } from '../src/core/wav.js';
import { beatTrack } from '../tests/helpers.mjs';
const out = process.argv[2] || 'smoke-in.wav';
writeFileSync(out, Buffer.from(encodePcmWav(beatTrack(128, 44100, 30), 44100, 16)));
console.log(`wrote ${out}`);
