import type {Attachment,Entry} from "./model";
export const chunkSize=660000;
const max=12*1024*1024;
export function checkAttachment(e:Entry) {
  const a=e.attachment;
  if(!a || !Number.isInteger(a.size)||a.size<=0||a.size>max||
    typeof a.hash!=="string"||!/^[a-f0-9]{64}$/.test(a.hash)||
    typeof a.name!=="string"||a.name.length>255||/[\/\\\x00-\x1f\u202a-\u202e]/.test(a.name)||
    !(e.kind==="paper"?/\.pdf$/i.test(a.name):e.kind==="experiment"&&/\.(csv|json|txt|rpt|log|tsv)$/i.test(a.name)))
    throw Error("Invalid attachment. Use a PDF or a supported results file up to 12 MB.");
}
async function hashFile(blob:Blob) {
  const hash=await crypto.subtle.digest("SHA-256",await blob.arrayBuffer());
  return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("");
}
export async function verifyFile(meta:Attachment,blob:Blob) {
  if(!blob || blob.size!==meta.size || await hashFile(blob)!==meta.hash)
    throw Error("File missing or damaged. Try a backup.");
  if(/\.pdf$/i.test(meta.name) && await blob.slice(0,5).text()!=="%PDF-") throw Error("Invalid PDF header.");
  return blob;
}
export async function describe(file:File,kind:Entry["kind"]) {
  if(file.size>max || !file.size) throw Error("Choose a non-empty file up to 12 MB.");
  const meta={hash:await hashFile(file),name:file.name,size:file.size};
  checkAttachment({kind,attachment:meta} as Entry);
  await verifyFile(meta,file);
  return meta;
}
async function storeFile(meta:Attachment,value?:Blob):Promise<Blob> {
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open("btp-lab-files",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("files");
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      const tx=db.transaction("files",value?"readwrite":"readonly");
      const store=tx.objectStore("files");
      const request=value?store.put(value,meta.hash):store.get(meta.hash);
      tx.oncomplete=()=>{db.close();resolve(value||request.result)};
      tx.onabort=()=>{db.close();reject(Error("File storage full or unavailable."))};
    };
  });
}
export const localFiles={
  getFile:async(meta:Attachment)=>verifyFile(meta,await storeFile(meta)),
  putFile:async(meta:Attachment,value:Blob)=>{await storeFile(meta,value)}
};
export function downloadBlob(blob:Blob,name:string){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
