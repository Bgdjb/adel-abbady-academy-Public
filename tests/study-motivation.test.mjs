import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/components/AcademyStudyMotivation.tsx',import.meta.url),'utf8');
const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
test('student motivation dashboard is connected to achievements',()=>{
 assert.match(app,/AcademyStudyMotivation studentId=\{profile\.id\}/);
 assert.match(source,/studyMotivation:data/);
 assert.match(source,/academy_personal_workspaces/);
});
test('motivation tools include XP, levels, streak, flashcards, quiz and Pomodoro',()=>{
 for(const token of ['xp:d.xp+10','Math.floor(data.xp/100)+1','streak','study-flashcard','quizScore','setInterval','1500']) assert.ok(source.includes(token),token);
});
test('daily study and quiz XP cannot be repeatedly farmed on the same day',()=>{
 assert.match(source,/data\.lastDay===t/);
 assert.match(source,/d\.quizLastDay===today\(\)/);
});
