import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { crc32, deflateSync } from 'node:zlib';
import { mkdtemp, mkdir, writeFile, rm, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import {
  parseRequest, localRequest, loadImages, backup, validatePng, sealOriginals, loadOriginals, openOriginals
} from '../scripts/ops/play-screenshot-files.mjs';

import { digest, publisherTransport } from '../scripts/ops/play-stage-write.mjs';
import { verifyGate, snapshot, replace, authorize, approval } from '../scripts/ops/play-production-screenshots.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sourceSha = 'a'.repeat(40);
function uint(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(name, data) {
  const bytes = Buffer.concat([Buffer.from(name), data]);
  return Buffer.concat([uint(data.length), bytes, uint(crc32(bytes))]);
}
function png(seed, w = 1080, h = 1920) {
  const pixels = Buffer.alloc((w * 3 + 1) * h);
  pixels[1] = seed;
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([uint(w),uint(h),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))
  ]);
}
const images = [png(1),png(2),png(3)];
const files = images.map((bytes,i) => ({ name:'EN-phone-0'+(i+1)+'-test.png', sha256:hash(bytes) }));
const input = () => structuredClone({ sourceSha, galleries: { 'EN-phone': files } });
async function scratch(t) {
  const dir = await mkdtemp(join(tmpdir(),'play-images-'));
  t.after(() => rm(dir,{recursive:true,force:true}));
  return dir;
}

test('build an ordered request locally, pin the same bytes from GitHub without running source code',async t=>{
  const dir = await scratch(t);
  await mkdir(join(dir,'EN-phone'));
  for (const i of [1,0,2]) await writeFile(join(dir,'EN-phone',files[i].name),images[i]);
  assert.deepEqual(await localRequest(sourceSha,dir,['EN-phone']),input());
  const plan = parseRequest(input());
  assert.deepEqual(Object.keys(plan),['en-US/phoneScreenshots']);
  const loaded = await loadImages(sourceSha,plan,async (url,options)=>{
    const i = files.findIndex(f=>url === 'https://api.github.com/repos/krzysztofcal/arcadePlatform/contents/docs/play-store-listing/screenshots/EN-phone/'+f.name+'?ref='+sourceSha);
    assert.ok(i>=0);
    assert.equal(options.redirect,'error');
    return new Response(images[i]);
  });
  assert.deepEqual(loaded['en-US/phoneScreenshots'],images);
  await assert.rejects(loadImages(sourceSha,plan,async()=>new Response(images[2])),/hash_mismatch/);
  await assert.rejects(loadImages(sourceSha,plan,async()=>new Response(null,{status:404})),/image_download/);
});

test('reject other packages, languages, slots, unsafe files, partial or duplicate sets',()=>{
  for (const change of [
    r=>r.packageName='stage', r=>r.sourceSha='main', r=>r.galleries={},
    r=>r.galleries={'EN-icon':files}, r=>r.galleries={'PL-phone':files},
    r=>r.galleries['EN-phone'].pop(), r=>r.galleries['EN-phone'].reverse(),
    r=>r.galleries['EN-phone'][1].name='../02.png', r=>r.galleries['EN-phone'][0].sha256=files[1].sha256,
    r=>r.galleries['EN-phone'][0].url='other', r=>r.galleries['EN-phone'].push(...files,...files)
  ]) {
    const r=input();
    change(r);
    assert.throws(()=>parseRequest(r));
  }
  const tablet = [...files, {name:'EN-phone-04-test.png',sha256:'f'.repeat(64)}]
    .map(f=>({...f,name:f.name.replace('EN-phone','PL-tablet')}));
  assert.deepEqual(Object.keys(parseRequest({sourceSha,galleries:{'PL-tablet7':tablet,'PL-tablet10':tablet}})),
    ['pl-PL/sevenInchScreenshots','pl-PL/tenInchScreenshots']);
});

test('reject disguised, truncated, oversized, corrupt or wrong aspect PNGs',()=>{
  const broken=Buffer.from(images[0]);
  broken[46]^=1;
  for (const bytes of [Buffer.alloc(8000001),broken,images[1].subarray(0,-1),png(4,1080,1080),
    Buffer.concat([images[0],Buffer.from('trailing')])]) assert.throws(()=>validatePng(bytes));
});

function decryptBackup(dir,pass) {
  return execFileSync('gpg',['--homedir',dir,'--batch','--pinentry-mode','loopback',
    '--passphrase-fd','0','--decrypt',join(dir,'screenshots.tar.gpg')],{input:pass,stdio:['pipe','pipe','pipe']});
}

test('empty gallery recovery preserves the slot and skips checksum validation of zero files',async t=>{
  const dir=await scratch(t);
  const pass='e'.repeat(64);
  await backup(dir,{'en-US/sevenInchScreenshots':[]},pass);
  const archive=decryptBackup(dir,pass);
  const manifest=execFileSync('tar',['-xOf','-','SHA256SUMS'],{input:archive});
  assert.equal(manifest.length,0);
  assert.ok(execFileSync('tar',['-tf','-'],{input:archive,encoding:'utf8'}).includes('en-US/sevenInchScreenshots/'));
});

test('encrypted backup contains ordered hash-verified originals, no preview URLs or tokens',async t=>{
  const dir=await scratch(t);
  const old=images[0];
  const entry={url:'https://play-lh.googleusercontent.com/preview',sha256:hash(old)};
  const map={'en-US/phoneScreenshots':[entry]};
  const pass='e'.repeat(64);
  const fetchPreview=async(url,options)=>{
    assert.equal(options.redirect,'error');
    assert.equal(options.headers?.Authorization,undefined);
    assert.equal(url,entry.url);
    return new Response(old);
  };
  await backup(dir,map,pass,fetchPreview);
  const archive=decryptBackup(dir,pass);
  assert.equal(archive.includes('googleusercontent'),false);
  assert.deepEqual(execFileSync('tar',['-xOf','-','en-US/phoneScreenshots/01.png'],{input:archive}),old);
  assert.ok(archive.includes(hash(old)));
  await assert.rejects(backup(dir,map,pass,async()=>new Response(images[1])),/backup_hash_mismatch/);
  const invalid={'en-US/phoneScreenshots':[{...entry,url:'https://googleusercontent.com.other.example/x'}]};
  await assert.rejects(backup(dir,invalid,pass,fetchPreview),/preview_url/);
});

const owner='krzysztofcal', app='arcade-code-agent[bot]', repo=owner+'/arcadePlatform';
const environment='google-play-production-screenshots';
const main='b'.repeat(40);
const env={GITHUB_ACTOR:app,GITHUB_TRIGGERING_ACTOR:app,GITHUB_RUN_ATTEMPT:'1',
  GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_REPOSITORY:repo,
  GITHUB_RUN_ID:'123456789',GITHUB_WORKFLOW_REF:repo+'/.github/workflows/'+environment+'.yml@refs/heads/main',
  GITHUB_SHA:main,GITHUB_WORKFLOW_SHA:main};
test('bind images, run, protected main and owner confirmation before authentication',async()=>{
  const proof=approval(env,input());
  const gate={main:{sha:main},settings:{id:4,name:environment,can_admins_bypass:false,
    protection_rules:[{type:'required_reviewers',prevent_self_review:false,reviewers:[{type:'User',reviewer:{login:owner}}]}],
    deployment_branch_policy:{custom_branch_policies:true,protected_branches:false}},
    branches:{total_count:1,branch_policies:[{type:'branch',name:'main'}]},
    approvals:[{user:{login:owner},state:'approved',comment:proof.comment,environments:[{name:environment,id:4}]}]};
  const verify=(changes={},details=gate)=>verifyGate({...env,PREFLIGHT_DIGEST:proof.digest,...changes},input(),details,true);
  verify();
  for (const change of [{GITHUB_ACTOR:owner},{GITHUB_TRIGGERING_ACTOR:owner},{GITHUB_REF:'refs/heads/other'},
    {GITHUB_RUN_ATTEMPT:'2'},{GITHUB_RUN_ID:'9999'},{GITHUB_WORKFLOW_REF:'other'},{PREFLIGHT_DIGEST:main}]) {
    assert.throws(()=>verify(change));
  }
  assert.notEqual(approval(env,{...input(),sourceSha:main}).digest,proof.digest);
  for (const mutate of [g=>g.main.sha=sourceSha,g=>g.settings.can_admins_bypass=true,
    g=>g.approvals[0].user.login=app,g=>g.approvals[0].comment='',g=>g.branches.total_count=2]) {
    const changed=structuredClone(gate);
    mutate(changed);
    assert.throws(()=>verify({},changed));
  }
  await assert.rejects(authorize({type:'service_account',project_id:'arcade-hub-stage-1100',
    client_email:'play-console-stage-writer@arcade-hub-stage-1100.iam.gserviceaccount.com'}),/publisher_identity_invalid/);
});

const slot='en-US/phoneScreenshots';
const other='pl-PL/sevenInchScreenshots';
test('only an approved, pinned and authenticated original pack can supply backup bytes',async()=>{
  const {encrypted,key}=sealOriginals(images);
  const ref={sourceSha:main,sha256:hash(encrypted)};
  const request={...input(),originals:ref};
  assert.deepEqual(parseRequest(request),parseRequest(input()));
  assert.notEqual(approval(env,request).digest,approval(env,input()).digest);
  for (const originals of [null,{}, {...ref,sourceSha:'main'}, {...ref,sha256:'bad'}, {...ref,url:'other'}]) {
    assert.throws(()=>parseRequest({...request,originals}),/originals_ref_invalid/);
  }
  const data=await loadOriginals(ref,async (url,options)=>{
    assert.equal(url,'https://api.github.com/repos/krzysztofcal/arcadePlatform/contents/docs/play-store-listing/screenshots/originals.enc?ref='+main);
    assert.equal(options.redirect,'error');
    return new Response(encrypted);
  });
  assert.deepEqual(openOriginals(data,key).get(hash(images[0])),images[0]);
  assert.throws(()=>openOriginals(data,''),/originals_key_invalid/);
  assert.throws(()=>openOriginals(data,'0'.repeat(64)),/originals_auth_failed/);
  data[15]^=1;
  await assert.rejects(loadOriginals(ref,async()=>new Response(data)),/originals_checksum/);
  assert.throws(()=>openOriginals(data,key),/originals_auth_failed/);
  assert.throws(()=>sealOriginals([]),/originals_count/);
  assert.throws(()=>sealOriginals([Buffer.from('not an image')]),/backup_format/);
});

test('restore only live originals in Play order and stop before replacement on a missing or wrong file',async t=>{
  const dir=await scratch(t);
  const legacy=png(5,1600,2844);
  const {encrypted,key}=sealOriginals([...images,legacy]);
  const originals=openOriginals(encrypted,key);
  const tablet='en-US/tenInchScreenshots';
  const initial={[slot]:[hash(images[2]),hash(images[0])],[tablet]:[hash(legacy)]};
  const pass='e'.repeat(64);
  const save=old=>backup(dir,old,pass,()=>assert.fail('preview must not be fetched'),originals);
  for (const [missing,code] of [[undefined,/original_missing/],[images[1],/backup_hash_mismatch/]]) {
    originals.set(hash(legacy),missing);
    const client=publisher('',initial);
    await assert.rejects(snapshot(client,Object.keys(initial),save),code);
    assert.equal(client.calls.at(-1),'DELETE /edits/1');
    assert.equal(client.calls.some(c=>c.startsWith('UPLOAD') || c.includes(':commit') || c.startsWith('DELETE /edits/1/')),false);
    assert.deepEqual(await readdir(dir),[]);
  }
  originals.set(hash(legacy),legacy);
  assert.equal(await snapshot(publisher('',initial),Object.keys(initial),save),digest(initial));
  const archive=decryptBackup(dir,pass);
  const manifest=execFileSync('tar',['-xOf','-','SHA256SUMS'],{input:archive,encoding:'utf8'});
  assert.equal(manifest,hash(images[2])+'  '+slot+'/01.png\n'+hash(images[0])+'  '+slot+'/02.png\n'+
    hash(legacy)+'  '+tablet+'/01.png\n');
  assert.deepEqual(execFileSync('tar',['-xOf','-',tablet+'/01.png'],{input:archive}),legacy);
  assert.equal(archive.includes(images[1]),false);
});

const previous=[hash(png(7))];
const hashes=images.map(hash);
const noop=async()=>{};
function publisher(fail='',initial={[slot]:previous}) {
  const calls=[];
  let current=initial, edit, id=0;
  const rows=list=>list.map(sha256=>({sha256,url:'https://play-lh.googleusercontent.com/'+sha256}));
  return {calls,
    async api(method,path) {
      calls.push(method+' '+path);
      if (path==='/edits' && method==='POST') {edit=structuredClone(current);return {id:String(++id)};}
      const sub=path.replace('/edits/'+id,'');
      if (sub==='' && method==='DELETE') return;
      if (sub==='/listings') return {listings:fail==='locale'?[]:[{language:'en-US'},{language:'pl-PL'}]};
      if (sub.startsWith('/listings/')) {
        const name=sub.slice('/listings/'.length);
        const old=rows(edit[name]);
        if (method==='DELETE') {edit[name]=[];return {deleted:fail==='delete'?[]:old};}
        if (method==='GET') return fail==='malformed'?{images:null}:{images:fail==='order'?old.reverse():old};
      }
      if (sub===':validate' && method==='POST') return {id:fail==='validate'?'x':String(id)};
      if (sub===':commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW' && method==='POST') {
        if (fail==='timeout') throw new Error('timeout');
        if (fail!=='stale') current=edit;
        return {id:String(id)};
      }
      assert.fail('Unexpected endpoint '+path);
    },
    async uploadScreenshot(editId,name,bytes) {
      assert.equal(editId,String(id));
      calls.push('UPLOAD '+name);
      if (fail==='second' && name===other) throw new Error('upload_failed');
      edit[name].push(hash(bytes));
      return {image:{sha256:fail==='upload'?'f'.repeat(64):hash(bytes)}};
    }};
}
const manifest={[slot]:hashes}, bytes={[slot]:images}, before=digest({[slot]:previous});
test('back up and discard, replace selected slots once, validate and read a fresh edit',async()=>{
  const api=publisher();
  const saved=await snapshot(api,[slot],async map=>assert.equal(map[slot][0].sha256,previous[0]));
  assert.equal(saved,before);
  assert.equal(api.calls.at(-1),'DELETE /edits/1');
  let gates=0;
  assert.equal(await replace(api,manifest,bytes,saved,async()=>gates++),'committed_readback_ok');
  assert.equal(gates,1);
  assert.deepEqual(api.calls.filter(c=>/UPLOAD|:commit|:validate|DELETE/.test(c)),[
    'DELETE /edits/1','DELETE /edits/2/listings/'+slot,...images.map(()=>'UPLOAD '+slot),
    'POST /edits/2:validate','POST /edits/2:commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW','DELETE /edits/3']);
  assert.equal(await replace(api,manifest,bytes,digest(manifest),noop),'unchanged');
  assert.equal(api.calls.filter(c=>c.includes(':commit')).length,1);
});
test('no commit after snapshot drift, loss of approval, failed verification or partial upload',async()=>{
  for (const failure of ['locale','malformed','drift','delete','upload','order','validate','approval','second']) {
    const many=failure==='second';
    const original=many?{[slot]:previous,[other]:[]}: {[slot]:previous};
    const api=publisher(failure,original);
    const expected=many?{...manifest,[other]:hashes}:manifest;
    const source=many?{...bytes,[other]:images}:bytes;
    await assert.rejects(replace(api,expected,source,failure==='drift'?'wrong':digest(original),async()=>{
      if (failure==='approval') throw new Error('no approval');
    }));
    assert.equal(api.calls.at(-1),'DELETE /edits/1',failure);
    assert.equal(api.calls.some(c=>c.includes(':commit')),false);
    if (failure==='drift') assert.equal(api.calls.some(c=>c.includes('phoneScreenshots') && c.startsWith('DELETE')),false);
  }
  const api=publisher();
  await assert.rejects(snapshot(api,[slot],async()=>{throw new Error('no backup');}),/no backup/);
  assert.equal(api.calls.at(-1),'DELETE /edits/1');
});
test('uncertain commit or stale readback never retries a write or reports success',async()=>{
  for (const failure of ['timeout','stale']) {
    const api=publisher(failure);
    await assert.rejects(replace(api,manifest,bytes,before,noop),failure==='timeout'?/commit_unknown/:/readback_unconfirmed/);
    assert.equal(api.calls.filter(c=>c.includes(':commit')).length,1);
    assert.equal(api.calls.includes('DELETE /edits/1'),false);
  }
});

test('only the screenshot writer can send PNGs to the fixed app, no arbitrary Publisher endpoints', async t=>{
  const {privateKey} = generateKeyPairSync('rsa',{modulusLength:2048});
  const credentials={type:'service_account',project_id:'arcade-hub-stage-1100',private_key:privateKey,
    client_email:'play-console-prod-screenshots@arcade-hub-stage-1100.iam.gserviceaccount.com'};
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(options.redirect,'error');
    if (url==='https://oauth2.googleapis.com/token') {
      return Response.json({access_token:'test',token_type:'Bearer'});
    }
    calls.push(url);
    if (options.method==='DELETE') return new Response(null,{status:204});
    assert.equal(options.headers['Content-Type'],'image/png');
    assert.equal(options.headers.Authorization,'Bearer test');
    assert.equal(options.body,images[0]);
    return Response.json({image:{sha256:hashes[0]}});
  });
  const api=await authorize(credentials);
  for (const [method,path] of [['GET','/tracks/production'],['DELETE','/edits/5/listings/en-US/icon'],
    ['POST','/edits/5:commit'],['PUT','/edits/5/listings/en-US']]) {
    await assert.rejects(api.api(method,path),/image_endpoint_invalid/);
  }
  await assert.rejects(api.uploadScreenshot('5','en-US/icon',images[0]),/image_endpoint_invalid/);
  const stage=await publisherTransport(credentials,credentials.client_email,'pl.kcswh.arcadepoker.stage');
  await assert.rejects(stage.uploadScreenshot('5',slot,images[0]),/image_endpoint_invalid/);
  await api.uploadScreenshot('5',slot,images[0]);
  await api.api('DELETE','/edits/5');
  const root='https://androidpublisher.googleapis.com';
  const base='/androidpublisher/v3/applications/pl.kcswh.arcadepoker/edits/5';
  assert.deepEqual(calls,[root+'/upload'+base+'/listings/'+slot+'?uploadType=media',root+base]);
});
