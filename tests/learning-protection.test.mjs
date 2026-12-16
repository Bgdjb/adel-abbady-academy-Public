import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
const room=await readFile(new URL('../src/components/AcademyStudentLearning.tsx',import.meta.url),'utf8');
const player=await readFile(new URL('../src/components/AcademyMediaPlayer.tsx',import.meta.url),'utf8');
const styles=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');

test('student My Lessons route opens the enrolled-course learning room',()=>{
 assert.match(app,/my-learning/);
 assert.match(app,/AcademyStudentLearning/);
 assert.match(room,/onBrowseCourses/);
});

test('student lesson queries are limited to active enrollments and published lessons',()=>{
 assert.match(room,/\.eq\('student_id',studentId\)/);
 assert.match(room,/\.eq\('status','active'\)/);
 assert.match(room,/\.eq\('published',true\)/);
 assert.match(room,/from\('lessons'\)/);
});

test('video watermark uses a short student code and never renders the full phone number',()=>{
 assert.match(player,/STU-/);
 assert.match(player,/studentId\.slice\(-6\)/);
 assert.match(player,/academy-media-watermark/);
 assert.doesNotMatch(player,/profile\.phone|studentPhone|phoneNumber/);
});

test('custom fullscreen keeps the watermark layer inside the video frame',()=>{
 assert.match(player,/setIsFullscreen/);
 assert.match(player,/academy-media-frame/);
 assert.match(player,/academy-media-watermark/);
 assert.match(styles,/academy-media-player\.is-fullscreen/);
});

test('video player explains browser capture limits instead of promising screen-recording prevention',()=>{
 assert.match(player,/لا يستطيع مشغل الويب منع كل طرق تسجيل الشاشة/);
 assert.match(player,/controlsList="nodownload/);
 assert.match(player,/visibilitychange/);
});
