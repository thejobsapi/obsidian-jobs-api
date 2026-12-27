import {test} from 'node:test'
import assert from 'node:assert/strict'
import {normalize,markdown,load,source} from './core.js'
const job={title:'Designer [Brand]',company:'Sample',url:'https://example.org/role',locations:['Portland, OR']}
test('escapes Markdown punctuation while keeping the employer URL',()=>{
 const line=markdown(normalize(job))
 assert.ok(line.includes('\\[Brand\\]'))
 assert.ok(line.includes(job.url))
})
test('rejects invalid board IDs, unsafe links and expired jobs',()=>{
 assert.throws(()=>source('https://example.org'))
 assert.equal(normalize({...job,url:'javascript:alert()'}),undefined)
 assert.equal(normalize({...job,expires:'2001-01-01'}),undefined)
})
test('follows a sample cursor and deduplicates postings',async()=>{
 const results=await load('',async url=>({jobs:[job],next_cursor:url.includes('cursor=')?null:'2'}))
 assert.equal(results.length,1)
})
