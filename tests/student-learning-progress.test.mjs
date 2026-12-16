import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const css=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
test('learning progress UI is responsive',()=>{
 assert.match(css,/student-course-progress/);
 assert.match(css,/student-course-progress-track/);
 assert.match(css,/student-lesson-summary/);
 assert.match(css,/@media\(max-width:680px\)/);
});
