'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const site='https://pu-grading-system.netlify.app';
const routes=[['/','gpa','GPA Calculator'],['/cgpa/','cgpa','CGPA Calculator'],['/cgpa-to-percentage/','percentage','CGPA to Percentage Converter']];
const titles=new Set(), descriptions=new Set();
for(const [route,key,heading] of routes){
 const file=path.join(root,route,'index.html'),html=fs.readFileSync(file,'utf8');
 assert(html.includes('data-page="'+key+'"'));
 assert(html.includes('<h1>'+heading+'</h1>'));
 assert(html.includes('<link rel="canonical" href="'+site+route+'">'));
 assert(html.includes('property="og:url" content="'+site+route+'"'));
 assert(html.includes('property="og:image" content="'+site+'/icon-192.png"'));
 titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
 descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
 const localLinks=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]).filter(u=>!u.startsWith('https:'));
 for(const link of localLinks){
  assert(!link.startsWith('#'),'Unexpected fragment route');
  const url=new URL(link,site+route);
  const file=path.join(root,url.pathname,url.pathname.endsWith('/')?'index.html':'');
  assert(fs.existsSync(file),'Broken path: '+file);
 }
 assert.equal([...html.matchAll(/aria-current="page"/g)].length,1);
}
assert.equal(titles.size,3);
assert.equal(descriptions.size,3);
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]),routes.map(r=>site+r[0]));
assert(fs.readFileSync(path.join(root,'robots.txt'),'utf8').includes('Sitemap: '+site+'/sitemap.xml'));
const png=fs.readFileSync(path.join(root,'icon-192.png'));
assert.equal(png.readUInt32BE(16),1024);
assert.equal(png.readUInt32BE(20),1024);
console.log('Unique search previews, direct URLs, static headings, asset links, sitemap and robots file passed.');
