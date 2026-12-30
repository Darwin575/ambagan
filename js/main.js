/* ============================================================
SERVICE: Main Orchestrator
DOES: Connects UI to services; chooses creator vs shared-link view
INPUTS: User actions + URL hash
OUTPUTS: Working app flow
DOES NOT: Fee formulas, CRC, TLV, CSS
DEPENDENCIES: All services/UI
============================================================ */

import{toCentavos}from'./services/money.service.js';
import{calculateSplit}from'./services/split.service.js';
import{decodeQrImage,renderQr}from'./services/qr-image.service.js';
import{parseQrPh}from'./services/qrph-parse.service.js';
import{withAmount}from'./services/qrph-amount.service.js';
import{readSplitFromUrl,splitUrl}from'./services/link-codec.service.js';
import{loadReceiver,saveReceiver}from'./services/storage.service.js';
import{creatorHtml,addPersonRow,readCreatorForm}from'./ui/creator.ui.js';
import{checklistHtml}from'./ui/checklist.ui.js';
const app=document.querySelector('#app');let receiver=loadReceiver();
async function showChecklist(data,target=app){target.innerHTML=checklistHtml(data);
for(const[i,p]of data.people.entries())await renderQr(target.querySelector(`[data-qr="${i}"]`),withAmount(data.qrPayload,p.amountCentavos));
target.querySelectorAll('[data-paid]').forEach(box=>box.onchange=()=>{data.people[Number(box.dataset.paid)].paid=box.checked;
data.updatedAt=Date.now();history.replaceState(null,'','#s='+splitUrl(data).split('#s=')[1]);showChecklist(data,target);});
target.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>navigator.clipboard.writeText((Number(b.dataset.copy)/100).toFixed(2)));
target.querySelector('#copyLink').onclick=async e=>{await navigator.clipboard.writeText(splitUrl(data));e.target.textContent='Link copied!'};}
function showCreator(){app.innerHTML=creatorHtml(receiver);const box=document.querySelector('#people');
['Ana','Ben','Carla'].forEach(n=>addPersonRow(box,n));
document.querySelector('#addPerson').onclick=()=>addPersonRow(box);
document.querySelector('#qrFile').onchange=async e=>{try{const payload=await decodeQrImage(e.target.files[0]);
const parsed=parseQrPh(payload);receiver={qrPayload:payload,name:parsed.name,wallet:parsed.wallet};
saveReceiver(receiver);showCreator();}catch(err){document.querySelector('#message').textContent=err.message;}};
document.querySelector('#create').onclick=async()=>{const form=readCreatorForm(),msg=document.querySelector('#message');
if(!receiver)return msg.textContent='Upload your GCash/Maya QR first.';
if(!form.people.length||!Number(form.totalPesos))return msg.textContent='Enter total and at least one person.';
const people=calculateSplit({totalCentavos:toCentavos(form.totalPesos),people:form.people,receiverWallet:receiver.wallet,roundUp:form.roundUp});
const data={v:1,title:form.title,receiverName:receiver.name,receiverWallet:receiver.wallet,qrPayload:receiver.qrPayload,people,updatedAt:Date.now()};
history.replaceState(null,'','#s='+splitUrl(data).split('#s=')[1]);
await showChecklist(data,document.querySelector('#result'));await navigator.clipboard.writeText(splitUrl(data));
msg.textContent='Share link copied. Paste it in your group chat.';};}
const shared=readSplitFromUrl();shared?showChecklist(shared):showCreator();