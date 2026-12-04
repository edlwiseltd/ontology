# Premier prompt : un système agentique gouverné pour une université

*Document à donner tel quel, comme premier message, à la session qui construira le système. Les valeurs entre
crochets de la section 1 sont à remplir par le propriétaire avant l'envoi ; si une valeur reste vide, la règle
indiquée dans la colonne « Si vide » s'applique.*

---

## 1. Paramètres du projet

| Paramètre | Valeur | Si vide |
|---|---|---|
| Nom de travail du système | [à remplir] | Utilise « Campus » comme nom provisoire et note-le comme décision en attente |
| Université pilote, pays | [à remplir] | Travaille sur une université fictive ; ne suppose aucune réglementation nationale précise |
| Régime des études | [LMD, autre] | LMD (licence, master, doctorat ; semestres, unités d'enseignement, crédits) |
| Langues de l'interface | [à remplir] | Français ; tous les libellés passent par un fichier de traduction dès le début |
| Systèmes existants (scolarité, LMS, finances, annuaire) | [à remplir] | Aucun système réel : outils simulés uniquement |
| Premier processus à automatiser | [à remplir] | Admission puis inscription (section 6) |
| Dépôt et branche | [à remplir] | Nouveau dépôt privé, une branche de travail |

## 2. Ce que nous voulons, et pourquoi

Nous avons construit Autology, une plateforme d'automatisation où le savoir métier vit dans une **ontologie**
(ce qui existe, ce qui peut être fait, ce qui est interdit), où des **agents IA** trouvent à l'exécution le chemin
vers un objectif, et où une **couche de gouvernance** garantit qu'aucune étape obligatoire n'est sautée, qu'aucune
donnée n'est lue sans droit, et que les décisions importantes reviennent à des personnes. Chaque décision est
inscrite dans un journal d'audit infalsifiable.

Nous voulons maintenant un système de la même famille pour une université. Tu vas le construire depuis le début,
dans un dépôt neuf. Si la branche `claude/autology-ontology-agent-4ajjer` du dépôt `edlwiseltd/ontology` t'est
accessible, lis d'abord `docs/autology.md`, `docs/methodology.md`, `docs/ontology-concepts.md` et
`planning/AUTOLOGY_ARCHITECTURE_TARGET.md` : c'est la référence. Sinon, ce document suffit.

Une université est un bon terrain pour cette approche, et un terrain exigeant :

- Les processus sont nombreux et réglementés (admission, inscription, examens, jurys, bourses, stages, thèses),
  avec des exceptions fréquentes. Des workflows figés cassent à chaque cas particulier ; une ontologie et un
  planificateur s'adaptent.
- Les règles sont dispersées : règlement des études, décisions de conseil, pratiques de chaque faculté. Personne
  n'a une version unique et vérifiable.
- Les décisions touchent la vie des étudiants. Une admission refusée, une note, une bourse ou une sanction doivent
  pouvoir être expliquées, contestées et retracées.
- Les données sont sensibles : notes, situation sociale, santé et handicap, parfois des mineurs.

L'utilisateur final n'est pas un ingénieur. Ce sont des agents de scolarité, des responsables de formation, des
membres de jury, des étudiants, et un auditeur qui demandera un jour « pourquoi ce dossier a-t-il été traité
ainsi ? ». Le système est réussi si cette question a toujours une réponse exacte.

## 3. Les principes qui ne se négocient pas

Ces principes viennent de ce qu'Autology nous a appris. Chacun a une raison ; garde la raison en tête quand un cas
n'est pas prévu ici.

1. **Le moteur ne connaît aucun vocabulaire métier.** Les mots « étudiant », « note » ou « jury » n'apparaissent
   que dans les fichiers d'ontologie, jamais dans le code du moteur. C'est ce qui permet à la même plateforme de
   servir la scolarité, la recherche et les ressources humaines, puis une autre université. Un test vérifie
   l'absence de termes du domaine dans le moteur.
2. **Aucun workflow stocké.** Les chemins sont cherchés à l'exécution à partir des préconditions et des effets des
   actions. Ajouter une règle change le comportement sans toucher à un diagramme.
3. **Proposer n'est pas décider.** Un raisonneur (déterministe ou modèle de langage) propose une action parmi
   celles qui sont valides à cet instant. La gouvernance vérifie chaque proposition avant l'outil, quel que soit
   celui qui propose. Une proposition refusée est journalisée et remplacée par l'étape conforme.
4. **Fermé par défaut.** Approbateur injoignable, rôle manquant, outil absent, résultat inconnu, écriture non
   déclarée : le système s'arrête et escalade vers une personne. Il ne devine pas.
5. **Un fait manquant est inconnu.** Une précondition sur un enregistrement absent échoue ; une règle de revue,
   d'interdiction ou d'accès évaluée sur un fait inconnu se ferme.
6. **Immuabilité et preuve.** Une ontologie chargée est gelée et empreinte par hachage ; la modifier, c'est publier
   une nouvelle version. Le journal d'audit est une chaîne de hachage à clé ; on peut vérifier son intégrité.
7. **Un langage de règles sûr.** Les conditions utilisent une petite grammaire en liste blanche
   (`Entité.attribut`, littéraux, comparaisons, `in`, `and`/`or`/`not`, arithmétique simple). Un fichier
   d'ontologie ne peut pas exécuter de code.
8. **Un schéma strict.** Une clé inconnue, à n'importe quelle profondeur, est une erreur qui nomme son chemin et
   propose la clé valide la plus proche. Rien n'est réparé en silence.
9. **Les règles sont appliquées côté serveur.** Les interfaces n'utilisent que l'API publique versionnée. Un
   bouton masqué l'est pour le confort ; le moteur refuse la requête de toute façon, et les tests envoient ces
   requêtes directement.
10. **Les droits se croisent.** Une exécution a les droits de la personne qui la lance, croisés avec ceux de
    l'agent, les limites de l'espace de travail et les règles. Une automatisation utilise une identité de service
    nommée, au moindre privilège.
11. **Une machine n'approuve jamais à la place d'une personne.** Pas d'auto-approbation là où la séparation des
    fonctions est requise ; une identité de service ne peut pas enregistrer une décision humaine ; une approbation
    est liée à la demande précise et à ce qui a été montré à l'approbateur.
12. **Rien de ce que l'IA génère n'est actif sans approbation humaine** : ni règle, ni permission, ni modèle, ni
    version publiée.
13. **Indépendance du modèle.** Tout modèle de langage se branche par une petite interface. Claude est l'adaptateur
    par défaut. Le modèle ne voit que l'état expurgé selon les droits ; erreur, refus ou réponse invalide
    renvoient au planificateur déterministe.

## 4. Ce qui est propre à l'université

C'est ici que le projet diffère d'Autology, et c'est la partie difficile. Le moteur reste générique ; ces
exigences se traduisent en règles d'ontologie, en capacités du moteur et en tests.

**Les décisions académiques appartiennent aux personnes.** Admission, note, validation d'une unité, délibération,
attribution d'une bourse, sanction disciplinaire : l'agent prépare le dossier, vérifie les pièces, calcule ce qui
se calcule, et s'arrête à une porte de revue. Le jury ou la commission décide, et sa décision est enregistrée avec
ce qu'il a vu. Aucune configuration ne doit permettre à un agent de prononcer l'une de ces décisions ; le linter
de l'ontologie signale toute action de ce type sans règle de revue humaine.

**Séparation des fonctions.** Celui qui saisit une note ne la valide pas seul ; celui qui instruit un dossier de
bourse ne l'attribue pas ; un membre de jury en conflit d'intérêts avec un candidat ne délibère pas sur lui. Le
moteur doit pouvoir exprimer « l'approbateur n'est pas l'auteur » et « l'approbateur n'a pas de lien déclaré avec
l'objet ».

**Les faits qui fondent une décision sont protégés.** Une note, une moyenne, un nombre de crédits, un statut
boursier sont des faits « critiques pour la décision » : ils ne changent que par les rôles autorisés, sur tous les
chemins d'écriture (API, agent, automatisation, import), et chaque changement garde l'ancienne valeur, l'auteur et
le motif.

**Les calculs sont des fonctions déclarées, pas du code caché.** Moyenne d'une unité, compensation entre unités,
crédits acquis, mention, rang : ce sont des fonctions nommées et typées dans l'ontologie, dans le même langage sûr
que les règles, versionnées avec elle. Un étudiant qui conteste sa moyenne doit pouvoir voir la formule appliquée
et la version du règlement en vigueur ce jour-là.

**Le règlement change chaque année, et l'ancien reste valable pour les anciens cas.** Chaque exécution est liée à
la version de l'ontologie qui l'a régie. Une promotion entrée sous un règlement est jugée selon lui.

**Le calendrier commande.** Dates limites de candidature, périodes d'inscription, sessions d'examens, délais de
recours : le moteur a besoin de déclencheurs sur échéances et d'une façon propre de dire « trop tard, sauf
dérogation accordée par telle personne ».

**Le recours fait partie du processus.** Toute décision défavorable a une voie de contestation modélisée :
réclamation, réexamen par une autre personne que la première, décision motivée. Le journal relie la décision
initiale, le recours et son issue.

**Protection des données.** Minimisation (un outil ne reçoit que les champs que son action déclare lire), accès
par champ et par ligne, journal de qui a lu quoi. Les données de santé, de handicap et de situation sociale sont
marquées sensibles et restreintes à des rôles nommés ; le modèle de langage ne les reçoit jamais. Un étudiant ne
voit que son dossier ; un enseignant, que ses groupes. Prévois le droit d'accès et de rectification. Ne suppose
aucune loi précise tant que le pays n'est pas donné : note la question comme décision en attente.

**Équité.** Le linter signale les règles qui s'appuient sur un attribut sensible (âge, genre, nationalité,
origine, handicap) ; une telle règle n'est acceptable qu'avec une justification écrite et une approbation.

**Un vocabulaire, plusieurs facultés.** « Module », « UE », « matière », « cours » désignent souvent la même chose
selon la faculté. Des alias rattachent chaque terme local à une seule entité ; le linter signale les entités qui
se ressemblent.

## 5. Architecture cible

Même découpage qu'Autology. Chaque composant a une responsabilité, et une chose qu'il ne fait jamais.

| Composant | Responsabilité | Ne fait jamais |
|---|---|---|
| **Moteur** (sans interface) | Ontologies et graphe de connaissances, planification, orchestration des agents, gouvernance, autorisation, revues humaines, journal des effets externes, audit, automatisations, score de maturité | Afficher une interface ; faire confiance à une interface pour une règle |
| **API publique** | Seule porte d'entrée : REST versionné, MCP, SDK typés générés depuis l'ontologie, ligne de commande | Porter de la logique métier |
| **Routeur de plateforme** | Résoudre un jeton vers un membre d'un espace ; isoler les espaces (une faculté, un service) et leurs cas d'usage : ontologie, stockage, clés et secrets propres | Laisser voir quoi que ce soit hors de l'espace de l'appelant (même réponse 404 pour tout) |
| **Studio** | Conception et administration : modèle visuel, brouillons, architecte IA, agents, versions publiées, accès | Écrire dans le stockage du moteur ; activer seul une permission ou une version |
| **Interface de travail** | Agents de scolarité, enseignants, jurys, étudiants : dossiers, tâches, boîte de revues, explications | Décider d'une règle |
| **Hub d'intégration** | Connecteurs vers le système de scolarité, le LMS, les finances, l'annuaire (lecture d'abord, écriture ensuite) | Orchestrer un processus métier |

Trois couches dans l'ontologie, à garder distinctes : **sémantique** (entités, attributs, relations, alias,
questions de compétence), **cinétique** (actions avec préconditions, lectures, écritures, issues ; fonctions),
**dynamique** (agents, revues, audit, issues constatées après coup et suggestions d'ajustement des règles, que seule
une personne applique par une nouvelle version).

Capacités du moteur, dans l'ordre où elles deviennent nécessaires :

- chargement strict, validation, gel et empreinte de l'ontologie ; modules par `imports` ; linter ; diff sémantique
  et contrôle du numéro de version ;
- planificateur par recherche du chemin le moins coûteux ; replanification après chaque issue réelle ;
- gouvernance : étape obligatoire, interdiction, revue humaine, accès en lecture, en écriture et en action,
  point de justification, suspension après trop de violations ;
- outils par capacité : fonction Python, service HTTP, table de décision déclarative ; politique d'échec
  (nouvel essai, outil de repli, attente, escalade) ;
- audit en chaîne de hachage, rapport de conformité, classes d'issue (terminé, arrêt par règle, non prévu) ;
- cas à plusieurs enregistrements (plusieurs inscriptions pédagogiques pour un étudiant, plusieurs notes pour une
  unité) avec règles par enregistrement et quantificateurs ;
- service : stockage SQLite, jetons, accès par ligne et par champ, revues asynchrones qui survivent à un
  redémarrage, automatisations sur changement de données et sur échéance ;
- journal des effets externes : aucun appel externe en double, aucune confirmation sans preuve, tout appel
  retrouvable après une panne ;
- versions publiées immuables avec approbation indépendante, détection de dérive, retour arrière ;
- architecte IA : à partir d'une description (un règlement des études, par exemple), il propose un modèle dont
  chaque élément porte son fondement (énoncé par la source, ou inféré), ses hypothèses, ses questions et ses
  contradictions. Une personne accepte, corrige ou rejette **élément par élément** ; un élément inféré n'est jamais
  confirmé par défaut ; une réponse du modèle non conforme au contrat est refusée en entier.

Choix techniques par défaut : Python 3.10 ou plus, moteur sans dépendance obligatoire (bibliothèque standard,
`unittest`, SQLite), paquet `anthropic` optionnel pour Claude ; Studio en Next.js et TypeScript, client généré
depuis le contrat OpenAPI du moteur ; image Docker. Si tu vois une raison sérieuse de t'en écarter, dis-le et
propose, sans changer seul.

## 6. Le domaine : par où commencer

Commence par une **ontologie minimale viable** : le moins d'entités, de relations et d'actions qui règlent un cas
réel de bout en bout. Le premier processus par défaut est **admission puis inscription**, parce qu'il a tout ce
qu'il faut démontrer : pièces à vérifier, décision réservée à une commission, donnée sensible, échéance, paiement,
refus et recours.

Esquisse du format, pour fixer les idées (les noms et les seuils sont des exemples, pas une spécification) :

```jsonc
{
  "name": "admission-inscription", "version": "0.1.0",
  "entities": {
    "Candidat":    {"states": ["declare", "identite_verifiee"],
                    "attributes": {"date_naissance": "date",
                                   "situation_handicap": {"type": "string", "sensitivity": "sante"}}},
    "Candidature": {"states": ["deposee", "complete", "evaluee", "admise", "refusee", "en_recours"],
                    "attributes": {"moyenne_anterieure": {"type": "number", "decision_critical": true},
                                   "deposee_le": "datetime"}},
    "Inscription": {"states": ["ouverte", "droits_regles", "validee"], "when_absent": "initial"}
  },
  "actions": {
    "verifier_pieces": {
      "capability": "dossier.verifier",
      "requires": ["Candidature.status == 'deposee'"],
      "reads": ["Candidature.deposee_le"],
      "outcomes": {"complete":   {"effects": {"Candidature": {"status": "complete"}}},
                   "incomplete": {"effects": {}}},
      "on_failure": {"max_attempts": 3, "escalate_to": "scolarite"}
    },
    "prononcer_admission": {
      "capability": "admission.decider",
      "requires": ["Candidature.status == 'evaluee'"],
      "outcomes": {"admise":  {"effects": {"Candidature": {"status": "admise"}}},
                   "refusee": {"effects": {"Candidature": {"status": "refusee"}}}}
    }
  },
  "goals": {"inscrire_candidat": {"target": "Inscription.status == 'validee'"}},
  "rules": [
    {"id": "R-ADM-001", "type": "mandatory_step", "step": "verifier_pieces", "outcome": "complete",
     "before": "evaluer_dossier"},
    {"id": "R-ADM-002", "type": "human_review", "action": "prononcer_admission",
     "reviewer": "commission_admission"},
    {"id": "R-DON-001", "type": "data_access", "field": "Candidat.situation_handicap",
     "roles": ["mission_handicap"]},
    {"id": "R-INS-001", "type": "prohibition", "action": "valider_inscription",
     "when": "Inscription.status != 'droits_regles'"}
  ],
  "competency_questions": [
    {"id": "CQ-01", "question": "Quelles candidatures complètes attendent la commission ?",
     "find": "Candidature", "where": "Candidature.status == 'complete'"}
  ]
}
```

Scénarios que la démonstration narrée doit couvrir, chacun avec son journal d'audit vérifié : dossier simple
admis et inscrit ; dossier incomplet relancé puis complété ; refus par la commission (arrêt par règle, ce n'est
pas un échec) ; refus suivi d'un recours réexaminé par une autre personne ; agent sans le rôle pour lire une
donnée sensible ; panne passagère d'un outil, nouvel essai ; candidature hors délai avec et sans dérogation.

Ensuite, deux autres cas d'usage sur le même moteur, pour prouver qu'il reste générique à l'intérieur de
l'université :

- **Examens et délibération** : saisie des notes par l'enseignant, validation par un second regard, calcul des
  moyennes et de la compensation par fonctions déclarées, délibération du jury, publication, réclamation.
  C'est le test des faits critiques, de la séparation des fonctions et des cas à plusieurs enregistrements.
- **Convention de stage** : étudiant, entreprise, enseignant référent, service des stages ; plusieurs
  approbations de rôles différents, outils en tables de décision, aucun code. C'est le test du « zéro code ».

Viennent plus tard, sans les construire maintenant : bourses et aides, doctorat (inscription en thèse, comité de
suivi, soutenance), mobilité internationale, discipline, recherche (projets, éthique), ressources humaines.

## 7. Limites fermes

Elles tiennent jusqu'à une décision explicite du propriétaire, écrite dans le registre des décisions.

- Aucune donnée réelle d'étudiant, de candidat ou de personnel. Données synthétiques seulement, générées par un
  script reproductible.
- Aucun déploiement en production.
- Aucune écriture dans un système réel de l'université. Les connecteurs commencent en lecture, sur un bac à sable.
- Aucune donnée confidentielle envoyée à un fournisseur d'IA externe. Les appels à un modèle réel demandent une
  autorisation qui nomme l'espace, le modèle exact, la classe de données, le plafond de dépense et la date de fin.
- Aucune auto-approbation d'une version publiée.
- Aucune décision académique prononcée par un agent, même en démonstration.

## 8. Façon de travailler

Le propriétaire n'est pas développeur et te lira en français. Il décide de tout ce qui engage l'université :
périmètre, fournisseurs, données, droits, mise en service. Tu décides de l'ingénierie.

- **Par incréments vérifiables.** Chaque incrément livre du code, ses tests et une ligne dans le journal. Un
  défaut de sécurité se corrige en écrivant d'abord le test qui échoue.
- **Chaque affirmation a sa preuve.** « Fait » renvoie à un test, une exécution de CI ou un fichier de résultat.
  Dis exactement ce qui a été vérifié et comment : « fait, avec des doublures de test seulement » et « démontré
  dans le navigateur sur données synthétiques » ne veulent pas dire la même chose que « fait ».
- **Une preuve manquante est « non évalué ».** Ne remplace jamais une mesure par une estimation sans le dire.
- **Les décisions du propriétaire ne se supposent pas.** Trois états dans le registre : approuvée (avec la
  citation), défaut d'ingénierie appliqué en attente de confirmation, en attente (rien ne peut être supposé).
  Une recommandation n'est pas une autorisation. Quand une décision te bloque, écris la spécification exacte,
  les tests du comportement actuel, et passe à ce qui ne dépend pas d'elle.
- **Documents vivants**, dans `planning/` : exigences produit, architecture cible (avec une colonne « aujourd'hui »
  qui ne dit que ce qui existe et est testé), registre des décisions, registre des écarts et défauts, journal
  d'implémentation, feuille de route. À la racine, `WIP.md` : ce qui est fait avec sa preuve, ce qui attend le
  propriétaire, les limites fermes.
- **Qualité en CI dès le premier jour** : suite de tests, couverture de lignes d'au moins 95 %, linter, types
  (le nombre d'erreurs ne peut que baisser), audit des dépendances, versions épinglées.
- **Tests qui comptent le plus** : injection de pannes sur les outils et les effets externes ; matrice des points
  d'entrée (chaque règle d'accès vérifiée par chaque porte : API, agent, automatisation, assistant, MCP) ;
  matrice d'isolation entre espaces ; un modèle de test « qui obéit à ce qu'il lit » pour vérifier qu'un texte
  malveillant dans un dossier ne détourne pas l'agent.
- **Score de maturité honnête** pour chaque cas d'usage, sur 100 : qualité de l'ontologie, performance des agents,
  gouvernance. Un arrêt par règle n'est pas un échec. Des portes de passage séparées vérifient le périmètre et la
  valeur avant un pilote.

Défauts que nous avons réellement rencontrés sur Autology, à prévenir dès la conception : une automatisation qui
approuvait sa propre demande ; un agent qui agissait sur des lignes que son demandeur ne pouvait pas voir ; une
comparaison de scénarios qui laissait fuir un champ protégé ; des identifiants sortants envoyés ailleurs qu'à
l'origine configurée ; un élément inféré par l'IA confirmé parce que personne ne l'avait rejeté.

## 9. Ce que j'attends de cette première session

Ne construis pas tout. Livre une base juste, petite et prouvée.

1. **Reformule** en une demi-page ce que tu as compris et ce que tu vas livrer dans cette session. Pose tes
   questions au propriétaire en une fois, chacune avec ta recommandation, puis continue sur tout ce qui n'en
   dépend pas.
2. **Documents de départ** dans `planning/` : exigences produit (vision, personnes concernées, objectifs mesurables,
   périmètre), architecture cible, registre des décisions rempli avec les décisions en attente de la section 10,
   feuille de route en six étapes (socle du moteur ; service et Studio ; mise en place structurée d'un cas
   d'usage avec l'architecte IA ; intégrations ; interface de travail générée ; préparation au pilote).
3. **Socle du moteur** : ontologie stricte, expressions sûres, planificateur, gouvernance, registre d'outils,
   agent avec replanification et politique d'échec, audit en chaîne de hachage, commandes `validate`, `lint`,
   `plan`, `run`, `report`. Planificateur déterministe seulement à ce stade ; l'interface du modèle de langage
   existe, avec une doublure de test.
4. **Ontologie minimale « admission-inscription »**, ses outils simulés, ses données synthétiques et la
   démonstration narrée des scénarios de la section 6.
5. **Tests et CI** aux seuils de la section 8, y compris le test qui vérifie que le moteur ne contient aucun
   terme du domaine.
6. **Compte rendu de fin de session**, en français, lisible par quelqu'un qui n'a pas suivi le travail : ce qui
   fonctionne et comment le lancer, la preuve de chaque point, ce qui n'est pas fait, ce qui attend une décision,
   et l'incrément suivant que tu recommandes.

## 10. Décisions en attente du propriétaire

À inscrire au registre dès le début ; aucune ne bloque la première session.

| N° | Décision | Recommandation |
|---|---|---|
| U1 | Nom du système et entité propriétaire | À fixer avant toute diffusion |
| U2 | Pays et cadre légal de protection des données | Nécessaire avant toute donnée réelle |
| U3 | Université et faculté pilotes | Une seule faculté, un seul processus |
| U4 | Premier processus | Admission puis inscription |
| U5 | Systèmes existants à connecter, et dans quel ordre | Annuaire et connexion unique d'abord, scolarité en lecture ensuite |
| U6 | Fournisseur d'IA, modèle, classe de données, plafond de dépense | Claude, données synthétiques, plafond mensuel bas, durée limitée |
| U7 | Hébergement : chez l'université ou hébergé, mutualisé ou dédié | Déploiement dédié et isolé pour le pilote |
| U8 | Qui approuve une version publiée dans chaque espace | Une personne distincte de celle qui la prépare |
| U9 | Les étudiants ont-ils un accès direct dès le pilote | Non : personnel d'abord, portail étudiant ensuite |
| U10 | Licence et diffusion du code | Propriétaire, sous réserve d'une revue juridique |
