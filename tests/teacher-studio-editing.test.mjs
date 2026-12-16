import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const studio=await readFile(new URL('../src/components/AcademyWorkspace.tsx',import.meta.url),'utf8');
const student=await readFile(new URL('../src/components/AcademyStudentLearning.tsx',import.meta.url),'utf8');
test('teacher studio edits lessons while retaining existing media unless replaced',()=>{
 assert.match(studio,/editingLessonId/);
 assert.match(studio,/function editLesson/);
 assert.match(studio,/supabase\.from\('lessons'\)\.update\(payload\)/);
 assert.match(studio,/editing\?\.media_path\|\|null/);
 assert.match(studio,/setLessonDuration/);
});
test('teacher can delete and publish or unpublish lessons',()=>{
 assert.match(studio,/function deleteLesson/);
 assert.match(studio,/supabase\.from\('lessons'\)\.delete\(\)\.eq\('id',l\.id\)/);
 assert.match(studio,/function publishLesson/);
 assert.match(studio,/إلغاء النشر/);
});
test('student learning room shows real lesson progress and teacher summaries',()=>{
 assert.match(student,/academy_lesson_progress/);
 assert.match(student,/eq\('student_id',studentId\)/);
 assert.match(student,/student-course-progress/);
 assert.match(student,/student-learning-summary/);
 assert.match(student,/completed_at/);
});
