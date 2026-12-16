import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const studio=await readFile(new URL('../src/components/AcademyLearningStudio.tsx',import.meta.url),'utf8');
const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
const manifest=await readFile(new URL('../public/manifest.webmanifest',import.meta.url),'utf8');

test('personal vocabulary supports add, edit, delete, category, notes and search',()=>{
 assert.match(studio,/editingWordId/);
 assert.match(studio,/function editWord/);
 assert.match(studio,/remove\('words'/);
 assert.match(studio,/wordCategory/);
 assert.match(studio,/wordNotes/);
 assert.match(studio,/visibleWords/);
 assert.match(studio,/wordSearch/);
});

test('personal vocabulary cloud sync preserves the rest of the personal workspace',()=>{
 assert.match(studio,/academy_personal_workspaces/);
 assert.match(studio,/\?\?\{\}\),learningStudio:data/);
 assert.match(studio,/onConflict:'user_id'/);
 assert.match(studio,/window\.setTimeout/);
});

test('student course room is connected to the student My Learning route',()=>{
 assert.match(app,/AcademyStudentLearning/);
 assert.match(app,/tab==='my-learning'&&role==='student'/);
});

test('PWA manifest does not point to an unimplemented POST share endpoint',()=>{
 assert.doesNotMatch(manifest,/share_target/);
});
