import { empty,fields,type Entry,type Attachment } from "./model";

export const repo="https://github.com/shandi1ya/Fault-Resilient-Deep-Learning-Accelerators-on-FPGA";
export const metrics=fields.experiment.slice(0,12);
export const template="design,luts,ffs,dsps,bram,power_w,clock_mhz,latency_cycles,accuracy_pct,fault_tolerance_pct,faults_injected,faults_masked,wns_ns,commit,date,rtl\n";
const names:Record<string,string[]> = {
  title:["name","design","variant","architecture","experiment","run","runid","configuration","module","top"],
  luts:["lut","sliceluts","clbluts","usedluts","lutcount","lutsused","lutused"],
  ffs:["ff","flipflops","sliceregisters","clbregisters","registers","ffsused"],
  dsps:["dsp","dsp48","dsp48e1","dsp48e2","dsp48blocks","dspcount","dspsused"],
  bram:["blockramtile","blockramtiles","brams","bramtiles"],
  power:["powerw","totalpower","totalpowerw","totalonchippowerw","totalonchippower","powermw"],
  clock:["clockmhz","frequencymhz","freqmhz","fmaxmhz","clockfrequencymhz"],
  latency:["latencycycles","cycles"],
  accuracy:["accuracypct","accuracypercent","accuracypercentage","testaccuracy","accuracyfraction"],
  tolerance:["faulttolerance","faulttolerancepct","faulttolerancepercent","tolerancepct","faulttolerancefraction"],
  injected:["faultsinjected","totalfaults","injectedfaults","injections"],
  masked:["faultsmasked","maskedfaults"],
  slack:["wns","wnsns","slackns"],
  date:["rundate"],rtl:["verilog","rtlfile","verilogfile"],commit:["gitcommit","sha","commitsha","revision"],setup:["board","platform"],fault:["faultmodel"],notes:[]
};
const key=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,"");
function column(s:string){
  const name=key(s);
  return Object.keys(names).find(k=>k===name||names[k].includes(name));
}
export function validateMetric(k:string,v:string){
  if(!v.trim())return;
  const n=Number(v);
  if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())||!Number.isFinite(n)||
    (n<0&&k!=="slack")||(["accuracy","tolerance"].includes(k)&&n>100)||
    (["luts","ffs","dsps","latency","injected","masked"].includes(k)&&!Number.isSafeInteger(n)))
    throw Error("Check "+(metrics.find(m=>m[0]===k)?.[1]||k)+" and its units.");
}
export function checkRun(f:Entry["fields"]){
  for(const [k] of metrics)validateMetric(k,f[k]||"");
  if(f.injected&&f.masked&&Number(f.masked)>Number(f.injected))throw Error("Masked faults exceed injections.");
  if(f.rtl&&!rtlURL(f.rtl,f.commit))throw Error("Use a repository path such as rtl/mac.v");
  if(f.commit&&!/^[a-f0-9]{7,40}$/i.test(f.commit))throw Error("Use a 7–40 character Git commit SHA.");
}
export function rtlURL(path:string,sha?:string){
  const pieces=path.split("/");
  if(!/\.(sv|v|vh|svh)$/i.test(path)||pieces.some(s=>!s||s==="."||s==="..")||
    (sha&&!/^[a-f0-9]{7,40}$/i.test(sha)))return "";
  return repo+"/blob/"+(sha||"main")+"/"+pieces.map(encodeURIComponent).join("/");
}
function records(raw:string,sep:string){
  const rows:string[][]=[];let row:string[]=[],field="",quote=false;
  for(let i=0;i<=raw.length;i++){
    const c=raw[i]??"\n";
    if(c==='"'){
      if(quote&&raw[i+1]==='"'){field+='"';i++;}else quote=!quote;
    }else if(!quote&&(c===sep||c==="\n")){
      row.push(field.trim());field="";
      if(c==="\n"){
        if(row.some(Boolean))rows.push(row);
        row=[];
      }
    }else field+=c;
    if(rows.length>101||row.length>150)throw Error("Use up to 100 runs and 150 columns per upload.");
  }
  if(quote)throw Error("Unclosed CSV quote.");
  const [headers,...values]=rows;
  if(!headers||new Set(headers.map(key)).size!==headers.length)throw Error("Use unique column names.");
  return values.map((cells,i)=>{
    if(cells.length!==headers.length)throw Error("Check the column count in row "+(i+2)+".");
    return Object.fromEntries(headers.map((h,j)=>[h,cells[j]]));
  });
}
function report(raw:string){
  const data:Record<string,string>={};
  let wns=false;
  for(const line of raw.split("\n")){
    if(/^\s*WNS\(ns\)\s+TNS/i.test(line)){wns=true;continue}
    if(wns&&/^\s*-?[\d.]+\s+[-\d.]+/.test(line)){
      data.wns=line.trim().split(/\s+/)[0];wns=false;
    }
    const design=line.match(/^\s*\|?\s*Design\s*:\s*([^|]+?)\s*\|?\s*$/i);
    if(design){data.design=design[1];continue}
    const pair=line.match(/^\s*\|\s*([^|]+)\|\s*([^|]+)\|/)||line.match(/^\s*([^:=]+?)\s*[:=]\s*(.+?)\s*$/);
    if(!pair)continue;
    const label=pair[1].trim(),v=pair[2].trim(),k=column(label);
    if(!k||!v||(!metrics.some(([id])=>id===k)&&!["title","commit","date"].includes(k)))continue;
    if(k==="title"&&v.toLowerCase()==="used")continue;
    if(data[label]&&data[label]!==v)throw Error("Multiple values for "+label+". Upload one run or use CSV.");
    data[label]=v;
  }
  return [data];
}
export function parseRuns(raw:string,file:Attachment):Entry[]{
  const text=raw.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").trim();
  let rows:unknown[];
  if(/\.json$/i.test(file.name)){
    const data=JSON.parse(text);
    rows=Array.isArray(data)?data:data?.runs??data?.experiments??data?.results??[data];
  }else if(/\.(csv|tsv)$/i.test(file.name)){
    const line=text.split("\n",1)[0];
    rows=records(text,line.includes("\t")?"\t":line.includes(";")?";":",");
  }else rows=report(text);
  if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error("Choose a file with 1–100 runs.");
  return rows.map((row,i)=>{
    if(!row||typeof row!=="object"||Array.isArray(row))throw Error("Expected a result object per run.");
    const entry=empty("experiment"),f=entry.fields;
    entry.attachment=file;
    entry.status="Imported";
    f.source=file.name+(rows.length>1?" · Run "+(i+1):"");
    const obj=row as Record<string,unknown>;
    const pairs=Object.entries(obj).concat(obj.metrics&&typeof obj.metrics==="object"?Object.entries(obj.metrics):[]);
    for(const [label,value] of pairs){
      const k=column(label);
      if(!k||value==null||String(value).trim()===""||/^(?:n\/a|null|—|-)$/i.test(String(value)))continue;
      if(typeof value!=="string"&&typeof value!=="number")throw Error("Invalid "+label);
      let v=String(value).trim();
      if(v.length>18000)throw Error("Field too long.");
      if(k==="title"){entry.title=v.slice(0,360);continue;}
      if(metrics.some(([id])=>id===k)){
        const unit=({power:/\s*m?w$/i,clock:/\s*mhz$/i,latency:/\s*cycles?$/i,accuracy:/\s*%$/,tolerance:/\s*%$/,slack:/\s*ns$/i} as Record<string,RegExp>)[k];
        const mw=k==="power"&&(/mw$/i.test(v)||key(label)==="powermw");
        if(unit)v=v.replace(unit,"");
        if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v))v=v.replace(/,/g,"");
        if(!v)throw Error("Missing value for "+label);
        validateMetric(k,v);
        if(mw)v=String(Number(v)/1000);
        if(key(label).endsWith("fraction")){
          if(+v>1)throw Error("Fractions must be between 0 and 1.");
          v=String(Number((+v*100).toFixed(10)));
        }
      }
      if(f[k]&&f[k]!==v)throw Error("Conflicting values for "+label+". Use a single measurement per column.");
      f[k]=v;
    }
    if(!metrics.some(([k])=>f[k]))throw Error("No recognized measurements in run "+(i+1)+". Check the CSV template.");
    checkRun(f);
    entry.title ||= file.name.replace(/\.[^.]+$/,"")+(rows.length>1?" · "+(i+1):"");
    return entry;
  });
}
export function citation(e:Entry){
  const f=e.fields;
  const doi=f.doi?.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i,"");
  return [f.authors,"“"+e.title+"”",f.venue,f.year].filter(Boolean).join(", ")+
    "."+(doi?" https://doi.org/"+doi:f.url?" "+f.url:"");
}
