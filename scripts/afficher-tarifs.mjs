// Affiche le tableau complet des tarifs tel qu'il sera publié, pour le relire face à la liste de Sandrine.
// Usage : npm run tarifs   (Node 22.18+ lit directement le fichier TypeScript)
import { anneeTarifs, categories, formatPrix } from '../src/data/tarifs.ts';

const ligne = (nom, prix) => `  ${nom} ${'.'.repeat(Math.max(2, 70 - nom.length))} ${prix}`;

console.log(`\nTarifs ${anneeTarifs} — Aux P'tits Soins Coiffure\n`);
let aConfirmer = 0;
for (const c of categories) {
  console.log(`== ${c.titre}${c.sousTitre ? ` (${c.sousTitre.toLowerCase()})` : ''} ==`);
  if (c.tiers) {
    console.log(`  Longueurs : ${c.tiers.map((t) => t.titreCourt.toLowerCase()).join(' / ')}`);
  }
  for (const g of c.groupes) {
    if (g.titre) console.log(`  — ${g.titre}`);
    for (const p of g.prestations) {
      if (p.prixTiers && c.tiers) {
        const prix = c.tiers.map((t) => `${t.titreCourt.toLowerCase()} ${formatPrix(p.prixTiers[t.id])}`).join(' · ');
        console.log(ligne(p.nom, prix));
      } else {
        console.log(ligne(p.nom, typeof p.prix === 'number' ? formatPrix(p.prix) : p.mention));
      }
      if (p.aConfirmer) {
        aConfirmer++;
        console.log(`      ⚠ À confirmer : ${p.aConfirmer}`);
      }
    }
  }
  for (const t of c.tiers ?? []) console.log(`  * ${t.note}`);
  for (const n of c.notes ?? []) console.log(`  * ${n}`);
  console.log('');
}
console.log(aConfirmer ? `${aConfirmer} point(s) à faire confirmer par Sandrine.\n` : 'Aucun point en attente.\n');
