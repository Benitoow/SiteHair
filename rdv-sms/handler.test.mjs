import test from 'node:test';
import assert from 'node:assert/strict';
import { handler, reserveDaily } from './handler.mjs';
const origin = 'https://auxptitsoinscoiffure.fr';
const body = { nom:'Élise', telephone:'06 00 00 00 00', periode:'matin', consentement:true, token:'test',
  id:'00000000-0000-4000-8000-000000000000' };
function req(p=body, o=origin) {
  return new Request(origin + '/api/rdv', { method:'POST',
    headers:{ Origin:o, 'Content-Type':'application/json', 'CF-Connecting-IP':'192.0.2.1' },
    body:JSON.stringify(p) });
}
function make(overrides={}) {
  const sent=[];
  const run = handler({ origin, throttle:async()=>true, verify:async()=>true, reserve:async()=>'reserved',
    send:async p=>{sent.push(p)}, ...overrides });
  return {run,sent};
}
test('demande valable : seul le texte minimal part vers la passerelle', async () => {
  const {run,sent}=make();
  assert.equal((await run(req())).status,202);
  assert.deepEqual(sent,[{id:body.id,message:'RDV salon : Elise, +33600000000, matin.'}]);
});
for (const [label,p,o,overrides,status] of [
  ['origine différente',body,'https://example.net',{},403],
  ['pas de consentement',{...body,consentement:false},origin,{},422],
  ['champ médical ou destinataire ajouté',{...body,message:'test'},origin,{},422],
  ['numéro invalide',{...body,telephone:'123'},origin,{},422],
  ['taille excessive',{...body,nom:'x'.repeat(5000)},origin,{},413],
  ['anti-spam refusé',body,origin,{verify:async()=>false},403],
  ['limite IP',body,origin,{throttle:async()=>false},429],
  ['limite quotidienne',body,origin,{reserve:async()=>'quota'},429],
  ['demande déjà traitée',body,origin,{reserve:async()=>'duplicate'},409],
]) test(label, async () => {
  const {run,sent}=make(overrides);
  assert.equal((await run(req(p,o))).status,status);
  assert.equal(sent.length,0);
});
test('panne de la passerelle : pas de faux succès ni de deuxième envoi', async () => {
  let calls=0;
  const {run}=make({send:async()=>{calls++; throw Error();}});
  assert.equal((await run(req())).status,503);
  assert.equal(calls,1);
});
test('quota journalier : le doublon ne consomme rien et le lendemain remet le compteur à zéro', async () => {
  let value;
  const storage={transaction:fn=>fn({get:async()=>value, put:async(k,v)=>{value=v;}})};
  assert.equal(await reserveDaily(storage,'a','jour1',1),'reserved');
  assert.equal(await reserveDaily(storage,'a','jour1',1),'duplicate');
  assert.equal(await reserveDaily(storage,'b','jour1',1),'quota');
  assert.equal(await reserveDaily(storage,'b','jour2',1),'reserved');
});
