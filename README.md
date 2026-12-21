# CANALBOX × Yano — parcours de réabonnement

Page HTML/CSS/JavaScript autonome, en français et en anglais, inspirée de l’identité de [CANALBOX Congo](https://www.canalbox.cg/).

## Ouvrir

Ouvrir `index.html` dans un navigateur, ou lancer :

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Puis visiter <http://127.0.0.1:4173>.

## Parcours

1. Saisir son numéro de box, sans ALCL / ZTEG / ZTE. Exemple : `B1234567`.
2. Choisir Fit, Start ou Premium et une durée de 1, 2 ou 3 mois dans un sélecteur personnalisé. Saisir son numéro Mobile Money, formaté automatiquement sous la forme `06 808 60 81`, avec `+242` séparé. Le préfixe 06 sélectionne MTN ; 05 ou 04 sélectionnent Airtel.
3. Consulter le récapitulatif : abonnement × nombre de mois, frais (3,5 % + le montant fixe applicable), puis total à payer.
4. Cliquer sur « Payez » pour lancer une animation et afficher un succès de démonstration avec référence. Télécharger ensuite un reçu PDF A4 en français ou en anglais, généré localement. Le retour en haut à gauche devient « Nouveau réabonnement » et remet le parcours à zéro.

La langue peut changer à chaque étape sans perdre les choix. Les menus personnalisés sont utilisables au clavier. La fenêtre « Numéro d’abonnement oublié ? » gère le focus, Échap, la fermeture extérieure et le retour au bouton d’origine. Elle propose un numéro d’exemple explicite, ainsi que l’orientation vers une agence si le téléphone n’est pas connu.

Les transitions et animations respectent la préférence système de réduction du mouvement.

## Tarifs et calcul

Offres affichées sur la page officielle au moment de la création :

| Offre | Débit | Mensualité |
| --- | --- | --- |
| Fit | 50 Mb/s | 15 000 FCFA |
| Start | 100 Mb/s | 25 000 FCFA |
| Premium | 200 Mb/s | 45 000 FCFA |

La règle de frais est demandée pour cette maquette et porte sur le sous-total de l’abonnement : **3,5 % + 50 FCFA si le sous-total est inférieur à 10 000 FCFA ; 3,5 % + 100 FCFA à partir de 10 000 FCFA inclus**. La partie proportionnelle est arrondie au franc CFA, puis les frais fixes sont ajoutés. Le libellé affiché est simplement « Frais ». Exemple : Fit × 1 mois = 15 000 + 625 = 15 625 FCFA ; Fit × 2 mois = 30 000 + 1 150 = 31 150 FCFA. Cette règle ne constitue pas une affirmation sur les frais officiels de CANALBOX ou des opérateurs.

Sources : [offres CANALBOX](https://www.canalbox.cg/les-offres-canalbox/), [logos MTN MoMo et Airtel Money sur la page officielle de réabonnement](https://www.canalbox.cg/se-reabonner/). Les fontes et logos sont enregistrés localement. Les offres reprennent les couleurs de CANALBOX Congo. Fit apparaît en jaune, Start en vert et Premium en violet. Les logos des opérateurs conservent leurs couleurs.

## Démonstration locale

Aucun compte n’est consulté, aucun numéro n’est envoyé, aucun débit ni réabonnement réel n’est réalisé. La recherche d’abonnement et le paiement sont explicitement simulés. Les informations restent en mémoire dans la page et sont effacées par un rechargement. Après le succès, le lien de retour « Nouveau réabonnement » remet les choix et les champs du parcours à zéro. Le reçu conserve la référence et la date de la simulation ; il indique explicitement qu’aucun débit ni réabonnement réel n’a eu lieu.

## Vérification

```sh
node --test tests/*.test.cjs
node --check app.js
```

Les tests couvrent les neuf combinaisons offre/durée, la limite de 10 000 FCFA, les formats de téléphone, l’identification des opérateurs et la création des reçus PDF en français et en anglais. Les PDF sont également rendus pour vérifier leur mise en page et leurs montants. Le parcours complet, les traductions, les menus au clavier, les messages d’erreur, la modale et les petits écrans sont aussi vérifiés dans le navigateur.

## Fichiers

- `index.html` : structure, étapes et modale personnalisée.
- `styles.css` : design, responsive, sélecteurs, modale et animations.
- `app.js` : traductions, interactions et transitions.
- `payment-utils.js` : offres, calculs et formats de téléphone.
- `receipt.js` : génération vectorielle du reçu PDF A4.
- `assets/vendor/pdf-lib.min.js` : [pdf-lib 1.17.1](https://pdf-lib.js.org/), conservé localement sous licence MIT avec sa licence.
- `tests/payment.test.cjs` : vérifications des calculs et numéros.
- `tests/receipt.test.cjs` : validation des PDF et des données nécessaires.
- `assets/` : logo CANALBOX, fontes, logos opérateurs et favicon.
