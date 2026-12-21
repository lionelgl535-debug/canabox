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

Utiliser uniquement des informations fictives. Aucun fichier client CANALBOX n’est consulté. Aucun paiement, réabonnement, e-mail ni SMS réel n’est effectué. L’inscription et la connexion se testent avec une adresse e-mail, notamment Gmail, ou un téléphone. Le code affiché pendant cinq minutes sert à la démonstration. Il ne vérifie pas l’identité et ne fait pas appel à Google.

**Parcours de test** — sélectionner « S’inscrire », puis « Utiliser un profil fictif ». Cocher les rappels, saisir le code de test et continuer. Le numéro de box est facultatif à la création. La dernière box utilisée est mémorisée après un achat. Seuls les numéros Mobile Money compatibles avec le paiement congolais sont préremplis, indépendamment du pays du compte.

Les profils, les préférences, les douze dernières opérations, le cumul des achats et la date de fin simulée sont stockés dans IndexedDB, pour le navigateur et l’origine du site. La session est limitée à l’onglet. Les profils de démonstration sont accessibles aux autres utilisateurs de ce navigateur. La déconnexion conserve le profil. « Supprimer ce profil local » l’efface. Le fichier local et le site publié ne partagent pas leurs comptes.

Chaque réabonnement d’un membre compte pour un achat quelle que soit sa durée. Le 6e achat de chaque cycle bénéficie de 15 % de réduction sur le sous-total avant le calcul des frais. Le récapitulatif et le reçu nominatif utilisent le même calcul. Le paiement invité reste disponible sans cumul.

L’échéance est calculée en mois calendaires à Brazzaville, à partir de la plus tardive des deux dates entre aujourd’hui et l’échéance précédente. Si les rappels sont activés, « Mon compte » affiche les messages simulés à J−7 par SMS et e-mail, puis tous les sept jours par e-mail dès J+7. Chaque renouvellement remplace l’ancien calendrier. L’aperçu permet de voir les messages futurs immédiatement. Le navigateur recalcule les rappels à la réouverture. Aucun service ne tourne en arrière-plan sur un serveur.

Les [données géographiques GeoNames](https://www.geonames.org/) sont attribuées dans [les sources](assets/geonames-SOURCE.txt). La liste propose la recherche et la saisie libre pour les localités absentes. Le fichier [de licence de libphonenumber-js](assets/phone-LICENSE.txt) accompagne les indicatifs.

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
