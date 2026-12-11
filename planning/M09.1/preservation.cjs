'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const baseline=require('./baseline.json'),root=path.resolve(__dirname,'../..');
const changed=baseline.files.filter(({file,sha256})=>!fs.existsSync(path.join(root,file))||crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')!==sha256).map(r=>r.file);
const report={baselineAt:baseline.capturedAt,checkedAt:new Date().toISOString(),filesChecked:baseline.files.length,changed,pass:changed.length===0};fs.writeFileSync(path.join(__dirname,'preservation.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));if(changed.length)process.exitCode=1;
