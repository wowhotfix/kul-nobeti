// gltfpack ile sıkıştırılmış GLB okur
import fs from 'fs';import {MeshoptDecoder as D} from 'meshoptimizer';await D.ready
export function glb(GLB){const b=fs.readFileSync(GLB),jn=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+jn)),bin=b.subarray(28+jn),pr=g.meshes[0].primitives[0]
const NT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}
function acc(i){let a=g.accessors[i],v=g.bufferViews[a.bufferView],e=v.extensions?.EXT_meshopt_compression,buf,st
if(e){buf=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(buf,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter||'NONE');st=e.byteStride}else{buf=new Uint8Array(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));st=v.byteStride||0}
let A=NT[a.componentType],n=NC[a.type],s=st||n*A.BYTES_PER_ELEMENT,o=new Float32Array(a.count*n),max={5120:127,5121:255,5122:32767,5123:65535}[a.componentType];if(a.type=='SCALAR')o=new Uint32Array(a.count)
for(let k=0;k<a.count;k++){let t=new A(buf.slice(k*s+(a.byteOffset||0),k*s+(a.byteOffset||0)+n*A.BYTES_PER_ELEMENT).buffer);for(let j=0;j<n;j++)o[k*n+j]=a.normalized?t[j]/max:t[j]}return o}

const image=i=>{let v=g.bufferViews[g.images[g.textures[i].source??0].bufferView];return bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)}
return{g,pr,acc,image}}
