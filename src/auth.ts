import {scrypt} from '@noble/hashes/scrypt';import {sha256} from '@noble/hashes/sha256';import {bytesToHex} from '@noble/hashes/utils';import {gcm} from '@noble/ciphers/aes'
import roster from './roster.enc.json'
export const hash=(s:string)=>Array.from(sha256(s)).join()
export function student(id:string):{id:string;name:string;courses:string[]}|null{
 const k=scrypt(id+':0000','unicloud',{N:4096,r:8,p:1,dkLen:48}),row=(roster as Record<string,string>)[bytesToHex(k.slice(0,16))]
 if(!row)return null;const b=Uint8Array.from(atob(row),c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(gcm(k.slice(16),b.slice(0,12)).decrypt(b.slice(12))))}
