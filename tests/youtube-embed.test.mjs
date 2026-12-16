import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const player=await readFile(new URL('../src/components/AcademyMediaPlayer.tsx',import.meta.url),'utf8');
const styles=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
test('lesson player embeds supported YouTube URL formats safely',()=>{
 assert.match(player,/function youtubeVideoId/);
 for(const token of ["host==='youtu.be'","url.searchParams.get('v')","parts[0]==='shorts'","parts[0]==='embed'","youtube-nocookie.com/embed/"])assert.ok(player.includes(token),token);
 assert.match(player,/youtube-nocookie\.com\/embed/);
 assert.match(player,/allowFullScreen/);
 assert.match(player,/referrerPolicy="strict-origin-when-cross-origin"/);
});
test('YouTube embeds remain responsive inside the academy lesson player',()=>{
 assert.match(styles,/\.academy-youtube-embed/);
 assert.match(styles,/aspect-ratio:16\/9/);
});
test('YouTube is not treated as a direct downloadable video source',()=>{
 assert.match(player,/if\(youtubeId\)/);
 assert.match(player,/if\(!src&&!youtubeId\)return null/);
});
