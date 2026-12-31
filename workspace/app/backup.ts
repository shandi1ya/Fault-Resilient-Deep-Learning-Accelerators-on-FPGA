import {project,type Entry,type Attachment} from "./model";
import {validate} from "./team";
import {verifyFile} from "./files";
import {seed} from "./seed";

export async function snapshot(entries:Entry[],read:(a:Attachment)=>Promise<Blob>){
  const files=new Map<string,Blob>();
  for(const e of entries){
    const a=e.attachment;
    if(a&&!files.has(a.hash))files.set(a.hash,await read(a));
  }
  const head=new TextEncoder().encode(JSON.stringify({project,entries,format:"BTP1"}));
  const prefix=new Uint8Array(8);
  prefix.set([66,84,80,49]);new DataView(prefix.buffer).setUint32(4,head.length);
  return new Blob([prefix,head,...files.values()],{type:"application/octet-stream"});
}
export type Plan={fresh:Entry[];changed:Entry[];files:Map<string,Blob>};
export async function planRestore(file:Blob,current:Entry[]):Promise<Plan>{
  const invalid=()=>Error("This backup is invalid or incomplete. Nothing was restored.");
  const prefix=new DataView(await file.slice(0,8).arrayBuffer());
  const packed=prefix.byteLength===8&&prefix.getUint32(0)===0x42545031;
  const end=packed?prefix.getUint32(4)+8:file.size;
  if(end>file.size||end>64*1024*1024)throw invalid();
  let data;
  try{data=JSON.parse(await file.slice(packed?8:0,end).text())}catch{throw invalid()}
  if(data?.project!==project||!Array.isArray(data.entries)||(packed&&data.format!=="BTP1"))throw invalid();
  const result:Plan={fresh:[],changed:[],files:new Map()};
  let offset=end;
  const seen=new Set<string>();
  for(const e of data.entries as Entry[]){
    if(!e||typeof e.id!=="string"||seen.has(e.id)||JSON.stringify(e).length>250000)throw invalid();
    seen.add(e.id);
    validate(e,e);
    const old=current.find(x=>x.id===e.id);
    if((old&&old.kind!==e.kind)||(!e.version&&!seed.find(x=>x.id===e.id)))throw invalid();
    if(e.attachment){
      const a=e.attachment;
      if(!result.files.has(a.hash)){
        if(!packed)throw Error("This JSON references files. Choose a .btp backup containing the attachments.");
        const blob=file.slice(offset,offset+a.size);
        result.files.set(a.hash,await verifyFile(a,blob));offset+=a.size;
      }else if(result.files.get(a.hash)!.size!==a.size)throw invalid();
    }
    if(!e.version)continue;
    const body=({id,title,status,archived,fields,kind,attachment}:Entry)=>({id,title,status,archived,fields,kind,attachment});
    if(old&&JSON.stringify(body(old))===JSON.stringify(body(e)))continue;
    const target=old?.version?result.changed:result.fresh;
    target.push({...body(e),version:old?.version||0,updated:""});
  }
  if(offset!==file.size)throw invalid();
  return result;
}
