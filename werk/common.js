const enc=new TextEncoder(),dec=new TextDecoder();
function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=16000)s+=String.fromCharCode(...bytes.subarray(i,i+16000));return btoa(s)}
async function pack(c){return b64(new Uint8Array(await new Response(new Blob([JSON.stringify(c)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
async function unpack(s){if(s.length>200000)throw Error();let bytes=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0)),reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(),str='';const decoder=new TextDecoder();for(;;){let x=await reader.read();if(x.done)break;str+=decoder.decode(x.value,{stream:true});if(str.length>300000)throw Error()}return JSON.parse(str+decoder.decode())}
function safe(s,img=false){try{if(img&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s))return s;let u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
async function startSite(run){
const c={slug:'auto-service',name:'WERK',rates:[],photos:[],id:'werk',color:'#214cfa'};
try{await run(c)}finally{document.body.style.visibility='visible'}
}