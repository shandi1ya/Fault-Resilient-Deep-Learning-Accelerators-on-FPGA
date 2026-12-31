import {useState} from "react";
import {Download,Upload,FileText,Copy,Check,FlaskConical} from "lucide-react";
import {type Attachment,type Entry} from "./model";
import {metrics,parseRuns,template,citation} from "./research";
import {describe,downloadBlob} from "./files";
import {snapshot,planRestore,type Plan} from "./backup";

type Read=(a:Attachment)=>Promise<Blob>;
type Apply=(items:Entry[],files:Map<string,Blob>)=>Promise<void>;
function message(err:unknown){return err instanceof Error?err.message:"Unable to complete this action."}

export function PaperCitation({entry}:{entry:Entry}){
  const [copied,set]=useState(false);
  const value=citation(entry);
  return <details><summary>Citation</summary>
    <p>{value}</p>
    <button className="link" onClick={async()=>{
      try{await navigator.clipboard.writeText(value);set(true)}
      catch{const t=document.querySelector("dialog details[open] p");if(t)window.getSelection()?.selectAllChildren(t)}
    }}>{copied?<Check/>:<Copy/>}{copied?"Copied":"Copy citation"}</button>
    {(!entry.fields.authors||!entry.fields.year||!entry.fields.venue)&&<p className="muted">Add authors, year and venue in Edit for a complete citation.</p>}
  </details>;
}
export function AttachmentButton({meta,read}:{meta:Attachment;read:Read}){
  const [busy,set]=useState(false),[error,fail]=useState("");
  return <div><button className="link fileLink" disabled={busy} onClick={async()=>{
    set(true);fail("");
    try{downloadBlob(await read(meta),meta.name)}catch(err){fail(message(err))}finally{set(false)}
  }}><Download/>{busy?"Downloading…":meta.name}</button>{error&&<p role="alert">{error}</p>}</div>
}
export function RunTable({runs,open}:{runs:Entry[];open?:(e:Entry)=>void}){
  const cols=metrics.filter(([k])=>runs.some(e=>e.fields[k]));
  return <div className="runGrid" tabIndex={0} role="region" aria-label="Experiment results">
    <table><thead><tr><th>Design / run</th>{cols.map(([k,l])=><th key={k}>{l}</th>)}</tr></thead>
    <tbody>{runs.map((e,i)=><tr key={e.id||i}>
      <td>{open?<button className="link" onClick={()=>open(e)}>{e.title}</button>:e.title}
        <small>{e.fields.date||e.fields.source||e.status}</small></td>
      {cols.map(([k])=><td key={k}>{e.fields[k]||"—"}</td>)}
    </tr>)}</tbody></table>
  </div>
}
export function Results({entries,open,upload,manual}:{entries:Entry[];open:(e:Entry)=>void;upload:()=>void;manual:()=>void}){
  const runs=entries.filter(e=>metrics.some(([k])=>e.fields[k])||e.fields.results);
  const rest=entries.filter(e=>!runs.includes(e));
  return <section className="card experiments">
    <div className="inline collectionBar"><span>{runs.length} recorded {runs.length===1?"run":"runs"}</span>
      <button className="link" onClick={manual}>Add manually</button></div>
    {runs.length?<RunTable runs={runs} open={open}/>:<div className="empty"><FlaskConical size={28}/>
      <h3>Compare your first runs</h3>
      <p>Upload a results file to build a table of FPGA measurements.</p>
      <button className="link" onClick={upload}>See supported formats</button>
    </div>}
    <div className="listpad">{rest.map(e=><button key={e.id} className="ref" onClick={()=>open(e)}>{e.title}<small>{e.status}</small></button>)}</div>
  </section>
}
export function ImportPanel({entries,apply,saving,manual}:{entries:Entry[];apply:Apply;saving:boolean;manual:()=>void}){
  const [error,fail]=useState(""),[busy,set]=useState(false);
  const [batch,show]=useState<{runs:Entry[],files:Map<string,Blob>,skipped:number}>();
  async function pick(files:File[]){
    set(true);fail("");show(undefined);
    try{
      const runs:Entry[]=[],blobs=new Map<string,Blob>();let skipped=0;
      for(const file of files){
        const a=await describe(file,"experiment");
        if(blobs.has(a.hash)){skipped++;continue}
        const parsed=parseRuns(await file.text(),a);
        for(const e of parsed){
          if(entries.some(x=>x.attachment?.hash===a.hash&&x.fields.source===e.fields.source)){skipped++;continue}
          runs.push(e);
        }
        if(runs.length>100)throw Error("Import up to 100 runs at once.");
        blobs.set(a.hash,file);
      }
      show({runs,files:blobs,skipped});
    }catch(err){fail(message(err))}finally{set(false)}
  }
  return <div className="pad detail">
    <p>Choose CSV, TSV, JSON, Vivado RPT or a labelled TXT / LOG file. Each row becomes a run with the original file attached.</p>
    <label className="filePick"><Upload/> {busy?"Reading…":"Choose results"}<input disabled={busy||saving} type="file" multiple accept=".csv,.tsv,.json,.rpt,.txt,.log" onChange={e=>{
      const files=Array.from(e.target.files||[]);e.target.value="";if(files.length)void pick(files);
    }}/></label>
    <div className="inline"><button className="link" disabled={saving} onClick={()=>downloadBlob(new Blob([template],{type:"text/csv"}),"BTP-results.csv")}><Download/> CSV template</button>
    <button disabled={saving} className="link" onClick={manual}>Enter manually</button></div>
    <p className="muted">12 MB per file · 100 runs per import. Use 0–100 for percentages. Missing values stay blank. Check units before saving.</p>
    {error&&<p role="alert">{error}</p>}
    {batch&&<>
      {batch.skipped>0&&<p>Skipped {batch.skipped} duplicate {batch.skipped===1?"item":"items"}. Check the archive for previous imports.</p>}
      {batch.runs.length>0&&<>
        <RunTable runs={batch.runs}/>
        <button className="btn bluebtn" disabled={saving} onClick={async()=>{
          fail("");try{await apply(batch.runs,batch.files)}catch(err){fail(message(err));show(undefined)}
        }}>{saving?"Saving…":"Save "+batch.runs.length+(batch.runs.length===1?" run":" runs")}</button>
      </>}
    </>}
  </div>
}
export function Backup({entries,read,apply,saving}:{entries:Entry[];read:Read;apply:Apply;saving:boolean}){
  const [busy,set]=useState(false),[error,fail]=useState("");
  const [plan,show]=useState<Plan>(),[overwrite,include]=useState(false);
  const count=plan?plan.fresh.length+(overwrite?plan.changed.length:0):0;
  async function doWork(work:()=>Promise<void>){
    fail("");set(true);
    try{await work()}catch(err){fail(message(err))}finally{set(false)}
  }
  return <>
    <button className="export" disabled={busy||saving} onClick={()=>doWork(async()=>{
      const file=await snapshot(entries,read);
      downloadBlob(file,"BTP-"+new Date().toISOString().slice(0,10)+".btp");
    })}><FileText/><span>Download backup<small>Includes attachments. Store privately, this file is unencrypted.</small></span><Download/></button>
    <label className="filePick"><Upload/>Restore backup<input type="file" accept=".btp,.json" disabled={busy||saving} onChange={e=>{
      const file=e.target.files?.[0];e.target.value="";
      if(file)void doWork(async()=>{show(undefined);include(false);show(await planRestore(file,entries))});
    }}/></label>
    {busy&&<p role="status">Checking entries and attachments…</p>}
    {error&&<p role="alert">{error}</p>}
    {plan&&<div className="restoreBox">
      <p>{plan.fresh.length} new or starter updates · {plan.changed.length} different from saved entries</p>
      {plan.changed.length>0&&<>
        <details><summary>Review differences</summary>{plan.changed.map(e=><p key={e.id}>{e.title} {e.archived?"(archived)":""}</p>)}</details>
        <label><input type="checkbox" checked={overwrite} onChange={e=>include(e.target.checked)}/> Restore differing entries as new revisions</label>
      </>}
      <p className="muted">Other entries stay untouched. Team members see restored entries.</p>
      <button className="btn bluebtn" disabled={!count||saving||busy} onClick={()=>doWork(async()=>{
        try{await apply([...plan.fresh,...(overwrite?plan.changed:[])],plan.files)}finally{show(undefined)}
      })}>{saving?"Saving…":"Restore "+count}</button>
    </div>}
  </>
}
