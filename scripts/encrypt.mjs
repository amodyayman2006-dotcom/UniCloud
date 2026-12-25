// Encrypts the student list so names and IDs are not readable in the site files.
import {readFileSync,writeFileSync} from 'fs';import {scryptSync,createCipheriv,randomBytes} from 'crypto'
const out={}
for(const {id,name,courses} of JSON.parse(readFileSync('src/roster.local.json'))){const k=scryptSync(id+':0000','unicloud',48,{N:4096,r:8,p:1}),iv=randomBytes(12),c=createCipheriv('aes-256-gcm',k.subarray(16),iv)
 out[k.subarray(0,16).toString('hex')]=Buffer.concat([iv,c.update(JSON.stringify({id,name,courses})),c.final(),c.getAuthTag()]).toString('base64')}
writeFileSync('src/roster.enc.json',JSON.stringify(out));console.log(Object.keys(out).length)
