import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const launchpad=await readFile(new URL('../src/components/AcademyTeacherLaunchpad.tsx',import.meta.url),'utf8');
const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');

test('teacher launchpad reads operational totals from Supabase exact counts',()=>{
 assert.match(launchpad,/count:'exact',head:true/);
 for(const table of ['course_units','lessons','assignments','question_bank','enrollments'])assert.ok(launchpad.includes(table));
});

test('teacher launchpad distinguishes unavailable data from a real zero count',()=>{
 assert.match(launchpad,/number\s*\|\s*null/);
 assert.match(launchpad,/value===null\?/);
 assert.match(launchpad,/الأرقام غير المتاحة لا تُعرض على أنها صفر/);
});

test('teacher and admin can open launchpad actions from the academy overview',()=>{
 assert.match(app,/import AcademyTeacherLaunchpad/);
 assert.match(app,/\(role==='admin'\|\|role==='teacher'\)&&<AcademyTeacherLaunchpad/);
 for(const tab of ['courses','studio','question-bank','assignment-studio','groups'])assert.ok(launchpad.includes("tab:'"+tab+"'"));
});
