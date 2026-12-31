import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {seed} from '../app/seed';
import {parseRuns,citation,template} from '../app/research';
import {describe} from '../app/files';
import {snapshot,planRestore} from '../app/backup';
import {empty} from '../app/model';
const file={name:"runs.csv",hash:"0".repeat(64),size:30};
test("CSV template handles zero, quoted names, missing values and multiple runs",()=>{
  const values=parseRuns(template+'"One, INT8",0,30,2,0.5,1,100,45,95,84,100,84,-0.25,0123456,2026-12-31,rtl/mac.v\nTwo,9,,,,,,,,,,,,,,',file);
  assert.equal(values[0].title,'One, INT8');assert.equal(values[0].fields.luts,'0');
  assert.equal(values[0].fields.slack,'-0.25');assert.equal(values[1].fields.dsps,undefined);
  assert.equal(values[1].status,"Imported");
});
test("JSON, labelled results and Vivado report extraction",()=>{
  const [a]=parseRuns('{"runs":[{"design":"A","metrics":{"power_mW":450,"accuracy_fraction":0.92}}]}',{...file,name:'a.json'});
  assert.equal(a.fields.power,'0.45');assert.equal(a.fields.accuracy,'92');
  const [r]=parseRuns('| Design : test |\n| Slice LUTs* | 1,089 | 0 | 4560 | 24.2 |\n| DSPs | 2 | 0 | 100 | 2 |\n| Total On-Chip Power (W) | 1.87 |\nWNS(ns) TNS(ns)\n------ -------\n-0.019 -0.13\nAccuracy: 98%',{...file,name:'a.rpt'});
  assert.equal(r.title,'test');assert.equal(r.fields.luts,'1089');assert.equal(r.fields.power,'1.87');assert.equal(r.fields.slack,'-0.019');
  assert.equal(r.fields.accuracy,'98');assert.equal(r.fields.dsps,'2');assert.equal(r.fields.tolerance,undefined);
});
test("Invalid and ambiguous measurements fail closed",()=>{
  for(const input of ["foo,bar\nA,2","luts,dsps\n1","luts,dsps\n-1,1","accuracy\n102","injected,masked\n3,5","luts,lut\n3,4","power_w\n2 mV"])
    assert.throws(()=>parseRuns(input,file));
});
test("Citations use supplied metadata and DOI",()=>{
  const paper={...seed[0],fields:{...seed[0].fields,doi:"10.1000/123"}};
  assert.ok(citation(paper).includes(paper.title));assert.ok(citation(paper).endsWith('https://doi.org/10.1000/123'));
});
test("Backup deduplicates files, detects changed entries, rejects damage and unsafe links",async()=>{
  const pdf=new File(["%PDF-1.7\nsample"],"test.pdf");
  const attachment=await describe(pdf,"paper");
  const entry={...empty("paper"),id:"one",title:"Paper 1",attachment,version:1,archived:true};
  const copy={...entry,id:"two"};
  let reads=0;
  const packed=await snapshot([...seed,entry,copy],async()=>{reads++;return pdf});
  assert.equal(reads,1);
  const plan=await planRestore(packed,[...seed,{...entry,title:"Newer",version:4}]);
  assert.equal(plan.changed[0].version,4);assert.equal(plan.fresh[0].id,"two");assert.equal(plan.files.size,1);
  await assert.rejects(()=>planRestore(packed.slice(0,-1),[]));
  await assert.rejects(async()=>planRestore(await snapshot([{...entry,fields:{url:"javascript:alert(1)"}}],async()=>pdf),[]));
  await assert.rejects(()=>describe(new File(["oops"],"test.pdf"),"paper"));
});
