# Premier prompt : un système multi-agents gouverné pour une université

*Document à donner tel quel, comme premier message, à la session qui construira le système. Les valeurs entre
crochets de la section 1 peuvent être remplies avant l'envoi. Celles qui restent vides seront demandées au
propriétaire pendant l'entretien du début (section 10) ; la colonne « Si vide » s'applique s'il préfère ne
pas répondre ou s'il n'est pas là pour répondre.*

---

## 1. Paramètres du projet

| Paramètre | Valeur | Si vide |
|---|---|---|
| Nom de travail du système | [à remplir] | Utilise « Campus » comme nom provisoire et inscris-le comme défaut à confirmer (U1) |
| Université pilote, pays | [à remplir] | Travaille sur une université fictive ; ne suppose aucune réglementation nationale précise |
| Régime des études | [LMD, autre] | LMD (licence, master, doctorat ; semestres, unités d'enseignement, crédits) |
| Langues de l'interface | [à remplir] | Français ; tous les libellés passent par un fichier de traduction dès le début |
| Systèmes existants (scolarité, LMS, finances, annuaire) | [à remplir] | Aucun système réel : outils simulés uniquement |
| Premier processus à automatiser | [à remplir] | Admission puis inscription (section 7) |
| Dépôt et branche | [à remplir] | Nouveau dépôt privé, une branche de travail |

## 2. Ce que nous voulons, et pourquoi

Nous avons construit Autology, une plateforme d'automatisation où le savoir métier vit dans une **ontologie**
(ce qui existe, ce qui peut être fait, ce qui est interdit), où des **agents IA** trouvent à l'exécution le chemin
vers un objectif, et où une **couche de gouvernance** garantit qu'aucune étape obligatoire n'est sautée, qu'aucune
donnée n'est lue sans droit, et que les décisions importantes reviennent à des personnes. Chaque décision est
inscrite dans un journal d'audit en chaîne, où une modification après coup se détecte à la vérification.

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
   servir la scolarité, la recherche et les ressources humaines, puis une autre université. Un test le vérifie : la liste des
   termes interdits est tirée des identifiants et libellés des ontologies d'exemple, avec une courte liste
   d'exceptions justifiées pour les mots qui sont aussi techniques (« module », « session »).
2. **Aucun workflow stocké.** Les chemins sont cherchés à l'exécution à partir des préconditions et des effets des
   actions. Ajouter une règle change le comportement sans toucher à un diagramme.
3. **Proposer n'est pas décider.** Un raisonneur (déterministe ou modèle de langage) propose une action parmi
   celles qui sont valides à cet instant. La gouvernance vérifie chaque proposition avant l'outil, quel que soit
   celui qui propose. Une proposition refusée est journalisée et remplacée par l'étape conforme.
4. **Fermé par défaut.** Approbateur injoignable, rôle manquant, outil absent, résultat inconnu, écriture non
   déclarée : le système s'arrête et escalade vers une personne. Il ne devine pas.
5. **Un fait manquant ou illisible est inconnu.** Deux cas à ne pas confondre : un champ qu'une action ne déclare
   pas lire n'est jamais transmis, et l'étape avance sans lui ; un champ qu'elle déclare lire mais que son agent
   n'a pas le droit de lire est inconnu, et le moteur escalade. Une précondition sur un enregistrement absent échoue ; une règle de revue,
   d'interdiction ou d'accès évaluée sur un fait inconnu se ferme.
6. **Immuabilité et preuve.** Une ontologie chargée est gelée et empreinte par hachage ; la modifier, c'est publier
   une nouvelle version. Le journal d'audit est une chaîne de hachage à clé ; on peut vérifier son intégrité.
   La clé est hors de portée des outils et des agents, et la tête de chaîne devra être consignée régulièrement hors du
   système, pour qu'une réécriture ou une troncature se voie (pas en première session : écart à inscrire). Le journal porte des références et des empreintes
   plutôt que les valeurs sensibles elles-mêmes.
7. **Un langage de règles sûr.** Les conditions utilisent une petite grammaire en liste blanche
   (`Entité.attribut`, littéraux, comparaisons, listes de littéraux, `in`, `and`/`or`/`not`, arithmétique simple, et une liste fermée de fonctions pures :
   `min`, `max`, `abs`, `round`). Les nombres sont décimaux, pas flottants, et `round` arrondit à la demie
   supérieure, pour qu'une égalité ne dépende pas de la machine. Une fonction déclarée se référence comme un
   attribut, `Entité.nom`, sans argument ; un nom déjà pris par un attribut ou une dépendance circulaire est une
   erreur de validation. Un fichier
   d'ontologie ne peut pas exécuter de code.
8. **Un schéma strict.** Une clé inconnue, à n'importe quelle profondeur, est une erreur qui nomme son chemin et
   propose la clé valide la plus proche. Rien n'est réparé en silence.
9. **Les règles sont appliquées côté serveur.** Les interfaces n'utilisent que l'API publique versionnée. Un
   bouton masqué l'est pour le confort ; le moteur refuse la requête de toute façon, et les tests envoient ces
   requêtes directement.
10. **Les droits se croisent, chacun sur son objet.** Le demandeur borne le périmètre : quels dossiers, quelles
    lignes l'exécution peut toucher. Le rôle de l'agent propriétaire de l'étape borne l'action : ce qu'il peut
    lire, écrire et faire. L'espace de travail et les règles bornent le tout. Le demandeur n'a donc pas besoin des
    rôles des agents, et un agent ne sort jamais du périmètre du demandeur. Chaque type de déclenchement a un
    demandeur nommé : une identité de service au moindre privilège pour un dépôt de candidature ou une échéance,
    la personne elle-même quand un agent de scolarité lance un traitement. Une personne qui décide ou écrit dans une
    exécution est bornée par son propre rôle et par le périmètre de l'exécution. Ces droits sont réévalués à
    chaque étape : une exécution peut durer des semaines.
11. **Une machine n'approuve jamais à la place d'une personne.** Chaque identité a un type (personne, service
    ou agent) que le moteur connaît dès le socle. Identifiant, type et rôles viennent d'un registre d'identités ;
    l'appelant ne fournit qu'un identifiant, et le type n'est jamais lu dans la requête. Pas d'auto-approbation là où la séparation des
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
se calcule, et s'arrête. La garantie doit tenir par construction, pas par un avertissement :

- Une action peut être déclarée **réservée à une personne** par un marqueur générique de l'ontologie (le moteur
  ne connaît pas le mot « admission », il connaît le marqueur). Une telle action n'a pas d'outil. Son issue et
  son motif sont saisis par la personne habilitée ; ce n'est pas une approbation suivie d'un outil qui choisit.
- Déclarer un outil ou un agent propriétaire sur une action réservée est une erreur de validation. À l'exécution,
  le moteur refuse toute identité qui n'est pas de type personne. Un test le prouve.
- Un refus est une **issue** de la décision (le dossier passe à l'état refusé, avec son motif), classée « décision
  défavorable prise par une personne ». Ce n'est ni un échec ni une interruption.
- Toute issue qui clôt un dossier en défaveur de la personne concernée est marquée comme telle dans l'ontologie
  et référence deux choses : l'action qui la notifie avec son motif, et le processus de recours. La validation
  refuse une issue défavorable à laquelle il manque l'une ou l'autre. Si l'issue n'est pas réservée à une
  personne (hors délai, dossier resté incomplet), elle découle d'une règle que la notification cite.
  En première session, ni notification ni recours n'existent encore : la seule issue défavorable admise est le
  refus prononcé par une personne, enregistré avec son motif. Tant que notification et recours n'existent pas,
  la validation rend un avertissement nommé (pas une erreur) pour une issue défavorable d'une action réservée à
  une personne à laquelle ces deux références manquent, et une erreur pour toute autre issue défavorable. Le
  passage de l'avertissement à l'erreur est inscrit au registre des écarts.
- **Décisions collégiales.** Un jury délibère avec un quorum, un président, un procès-verbal et des membres qui
  se récusent. Par défaut, la délibération a lieu hors du système ; une personne habilitée (le président ou son
  délégué) enregistre le résultat et joint le procès-verbal. Le vote dans le système, avec quorum et récusations,
  est une décision en attente (U13) : ne le construis pas sans elle, et ne laisse pas un membre isolé « décider »
  au nom de la commission.

**Séparation des fonctions.** Celui qui saisit une note ne la valide pas seul ; celui qui instruit un dossier de
bourse ne l'attribue pas ; un membre de jury en conflit d'intérêts avec un candidat ne délibère pas sur lui. Le
moteur doit pouvoir exprimer « l'approbateur n'est pas l'auteur » et « l'approbateur n'a pas de lien déclaré avec
l'objet ». Pour le conflit d'intérêts, le fait requis est une déclaration du membre pour la session de jury
(« aucun lien », ou la liste de ses liens) ; sans déclaration, il ne délibère pas.

**Les faits qui fondent une décision sont protégés.** Une note, une moyenne, un nombre de crédits, un statut
boursier sont des faits « critiques pour la décision » : ils ne changent que par les rôles autorisés, sur tous les
chemins d'écriture (API, agent, automatisation, import), et chaque changement garde l'ancienne valeur, l'auteur et
le motif.

**Les calculs sont des fonctions déclarées, pas du code caché.** Moyenne d'une unité, compensation entre unités,
crédits acquis, mention : ce sont des fonctions nommées et typées dans l'ontologie, dans le même langage sûr
que les règles, versionnées avec elle. Un étudiant qui conteste sa moyenne doit pouvoir voir la formule appliquée
et la version du règlement applicable à sa cohorte.

**Le règlement change chaque année, et l'ancien reste valable pour les anciens cas.** Les règles académiques
(conditions de validation, formules, seuils) s'appliquent par cohorte et par date d'effet : une promotion entrée
sous un règlement est jugée selon lui pendant tout son parcours, à travers de nombreuses exécutions. Les règles de
protection (accès, séparation des fonctions, vérification critique) sont toujours celles de la dernière version.
Chaque exécution enregistre les deux. La correction d'une erreur matérielle dans une décision passée est un
processus modélisé, décidé par une personne, qui laisse l'ancienne décision visible.

**Le calendrier commande.** Dates limites de candidature, périodes d'inscription, sessions d'examens, délais de
recours : le moteur a besoin de déclencheurs sur échéances et d'une façon propre de dire « trop tard, sauf
dérogation accordée par telle personne ». Un arrêt du système (panne, agent suspendu, approbateur injoignable) ne
doit pas faire perdre un délai à quelqu'un : chaque arrêt entre dans une file d'escalade avec un responsable
nommé et un délai, une personne habilitée peut reprendre la main (acte journalisé), et un retard imputable au
système ne forclôt pas.

**Le recours fait partie du processus.** Toute décision défavorable a une voie de contestation modélisée :
réclamation, réexamen par une autre personne que la première, décision motivée. Le journal relie la décision
initiale, le recours et son issue. La date de notification est un fait enregistré avec sa preuve, parce que les
délais de recours partent d'elle.

**Protection des données.** Minimisation (un outil ne reçoit que les champs que son action déclare lire), accès
par champ et par ligne, journal de qui a lu quoi. Les données de santé, de handicap et de situation sociale sont
marquées sensibles et restreintes à des rôles nommés ; le modèle de langage ne les reçoit jamais. Un étudiant ne
voit que son dossier ; un enseignant, que ses groupes. Prévois le droit d'accès et de rectification. Ne suppose
aucune loi précise tant que le pays n'est pas donné : note la question comme décision en attente.

**Équité.** Les attributs concernés (âge, genre, nationalité, origine, handicap) portent un marqueur
générique « protégé ». Le linter signale toute règle qui s'appuie sur l'un d'eux ; une telle règle n'est acceptable qu'avec une justification écrite et une approbation.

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
- outils par capacité : fonction Python, service HTTP, table de décision déclarative (le code d'un outil Python
  s'exécute dans le moteur : il est versionné et approuvé avec la version publiée) ; politique d'échec
  (nouvel essai, outil de repli, attente, escalade) ;
- audit en chaîne de hachage, rapport de conformité, classes d'issue (terminé, décision défavorable prise par une personne, arrêt par règle, en attente d'un tiers,
  escaladé vers une personne, non prévu). La classe vient de marqueurs déclarés dans l'ontologie, jamais du nom
  d'un état. Une escalade nomme un rôle et ne se résout que vers des identités de type personne ;
- cas à plusieurs enregistrements (plusieurs inscriptions pédagogiques pour un étudiant, plusieurs notes pour une
  unité) avec règles par enregistrement et quantificateurs ;
- service : stockage SQLite, jetons, accès par ligne et par champ, revues asynchrones qui survivent à un
  redémarrage, automatisations sur changement de données et sur échéance ;
- journal des effets externes : aucun appel externe en double, aucune confirmation sans preuve, tout appel
  retrouvable après une panne ;
- versions publiées immuables avec approbation indépendante, détection de dérive, retour arrière ;
- équipes d'agents et agent critique selon la section 6 ;
- architecte IA : à partir d'une description (un règlement des études, par exemple), il propose un modèle dont
  chaque élément porte son fondement (énoncé par la source, ou inféré), ses hypothèses, ses questions et ses
  contradictions. Une personne accepte, corrige ou rejette **élément par élément** ; un élément inféré n'est jamais
  confirmé par défaut ; une réponse du modèle non conforme au contrat est refusée en entier.

Choix techniques par défaut : Python 3.10 ou plus, moteur sans dépendance obligatoire (bibliothèque standard,
`unittest`, SQLite), paquet `anthropic` optionnel pour Claude ; Studio en Next.js et TypeScript, client généré
depuis le contrat OpenAPI du moteur ; image Docker. Si tu vois une raison sérieuse de t'en écarter, dis-le et
propose, sans changer seul.

## 6. Les agents : une équipe, un seul coordinateur, un agent critique

Le système est multi-agents. Un dossier passe entre plusieurs agents spécialisés, chacun limité à ce qui lui a été
confié, et un agent critique vérifie le travail des autres avant qu'il n'arrive devant une personne. La
gouvernance de cette équipe est aussi stricte que celle des données.

### 6.1 L'équipe

Une équipe est déclarée dans un fichier de configuration du cas d'usage, à côté de l'ontologie. Elle fait partie
de la version publiée, approuvée par une seconde personne ; tant que les versions publiées n'existent pas
(première session), l'empreinte du fichier d'équipe est inscrite dans chaque exécution et en tient lieu. Pour
l'admission et l'inscription, par exemple :

| Agent | Ce qu'il fait | Ce qu'il ne peut pas faire |
|---|---|---|
| Agent d'instruction | Vérifie les pièces, relance le candidat, constate que le dossier est complet | Lire les données de santé ; évaluer le dossier |
| Agent d'évaluation | Prépare la fiche pour la commission : critères, calculs, points d'attention | Prononcer l'admission |
| Agent financier (sessions suivantes) | Calcule les droits, constate le paiement ou l'exonération | Lire le dossier pédagogique |
| Agent critique | Vérifie le travail des autres agents (6.3) | Agir, corriger, approuver |

Les noms et le découpage appartiennent à ce fichier, pas au moteur. Les actions réservées à une personne
(section 4) n'ont pas d'agent propriétaire.

L'**assistant** conversationnel n'est pas membre de l'équipe. C'est une porte d'entrée, comme l'API : il répond
avec les droits de la personne croisés avec les siens, ne reçoit jamais les champs sensibles quel que soit
l'utilisateur, et quand la personne veut lancer un traitement, il dépose une demande que le moteur exécute. Il
vient après la première session.

### 6.2 Règles de coordination

Le moteur reste le seul coordinateur. Il n'y a pas d'agent « chef d'orchestre » : ce serait une seconde autorité
d'exécution à côté du moteur, et la plus difficile à auditer.

- **Un propriétaire par action.** Dans une équipe, chaque action appartient à un seul agent. Une configuration où
  deux agents de la même équipe détiennent la même action est refusée à la validation. Qui fait quoi est donc
  décidé par la version approuvée, jamais à l'exécution.
- **L'autorité se calcule à chaque étape** : le périmètre du demandeur, les rôles de l'agent propriétaire de
  l'étape, les limites de l'espace et les règles (principe 10). Un agent n'agit jamais avec les rôles d'un autre, et rien ne se
  délègue d'agent à agent.
- **Chacun lit le dossier avec ses propres droits.** Un fait que le propriétaire de l'étape suivante n'a pas le
  droit de lire lui est inconnu ; le moteur escalade plutôt que de le faire lire par un autre agent à sa place.
- **Un passage de relais ne transporte aucun message.** Seuls les enregistrements du dossier passent. Les agents
  ne s'écrivent pas en texte libre : une consigne rédigée par l'un arriverait à l'autre comme une autorité. Un
  texte malveillant glissé dans une pièce reste une donnée, pour le premier agent comme pour le suivant. Un
  attribut de texte libre écrit par un agent (les « points d'attention » d'une fiche) est typé « contenu non
  fiable » : il n'entre jamais dans la consigne d'un agent, il est montré aux personnes avec son auteur, et un
  test avec un modèle « qui obéit à ce qu'il lit » vérifie qu'il ne détourne rien.
- **Ce qu'un agent ne peut jamais faire** : choisir l'agent suivant, élargir un rôle (le sien ou celui d'un
  autre), décider une revue, lancer une exécution de sa propre initiative, changer son niveau d'autonomie,
  modifier une règle.
- **Bornes** : huit agents au plus par équipe, relais comptés dans le budget d'étapes du planificateur, pas
  d'exécutions imbriquées, pas d'étapes parallèles dans la première version.
- **Panne et reprise** : une étape qui échoue ou s'interrompt garde son propriétaire. À la reprise, le moteur
  réévalue son autorité ; si elle a disparu, il escalade vers une personne et ne substitue aucun autre agent.
- **Autonomie par action, pas par agent.** Une action confiée à un agent a un niveau déclaré : exécutée seule,
  exécutée puis signalée, ou exécutée après revue par une personne. Une règle de revue peut durcir ce niveau,
  jamais l'assouplir. Le niveau ne monte que par une nouvelle version approuvée, sur la base de résultats
  mesurés. « Réservée à une personne » n'est pas un niveau : c'est le marqueur de la section 4, seule source de
  cette garantie ; la règle associée ne dit que qui décide (et, plus tard, quelle séparation des fonctions s'applique). Les
  niveaux viennent après la première session, où toute action d'agent est « exécutée seule » sous le contrôle du
  critique.
- **Une seule chaîne d'audit par exécution.** Chaque entrée nomme l'agent qui a agi et la règle appliquée ; chaque
  relais est une entrée (de qui, vers qui, pour quelle action). On peut lister, par agent, tout ce qu'il a fait.
- **Un agent se suspend.** Trop de propositions refusées, une dérive de coût, ou trop de défauts au-delà d'un
  seuil déclaré : le moteur suspend l'agent, ses dossiers en cours vont à une personne, et seule une personne le
  rétablit. Seuls comptent les défauts établis par un contrôle déterministe ou confirmés par une personne. Un
  constat issu d'un modèle de langage ne suspend personne : sinon un texte piégé dans une pièce suffirait à
  arrêter tout un processus.

### 6.3 L'agent critique

Un agent qui produit un travail est mal placé pour en voir les défauts. L'agent critique est un second regard
systématique. Il n'allège pas la décision humaine : il fait en sorte que la personne décide sur un dossier déjà
contrôlé, avec les réserves sous les yeux.

**Quand il intervient.** Avant chaque décision ou revue humaine, avant chaque effet externe irréversible
(notification au candidat, écriture dans un autre système), et avant qu'une exécution ne soit déclarée terminée.
Un contrôle de fin n'invalide jamais une décision prise par une personne : s'il n'est pas conforme, le dossier
va à une personne. La première session ne construit que le contrôle avant décision.
Ces points sont déclarés dans l'ontologie par une règle de type « vérification critique », au même titre qu'une
étape obligatoire ; la validation refuse une action réservée à une personne et porteuse d'une issue qui n'en a pas.

**Ce qu'il vérifie.**

- Le dossier est complet et chaque fait utilisé a une provenance (qui l'a écrit, quand, d'où il vient).
- Les calculs sont justes : il réévalue les fonctions déclarées à partir des faits et compare.
- Chaque étape obligatoire a bien eu lieu, avec l'issue requise, et n'a pas été invalidée depuis.
- Ce qui est présenté à la commission correspond aux enregistrements, sans omission d'un élément défavorable ou
  favorable.
- Aucune règle n'a été contournée par une suite d'actions chacune permise.
- Le dossier ne contient pas de texte qui cherche à diriger un agent.

Tout ce qui se vérifie de façon déterministe l'est par du code, sans modèle de langage. Le modèle ne sert qu'à ce
qui demande une lecture : cohérence entre une pièce et ce qui en a été retenu, clarté de la fiche.

**Ce qu'il rend.** Un avis structuré : conforme, réserves, ou non conforme. Chaque constat est fait de références
typées (identifiant de la règle, du fait, de l'étape ; gravité ; valeur attendue et valeur trouvée, remplacées
par une empreinte quand le champ est sensible), jamais de texte libre, pour que l'avis ne devienne pas le canal de messages entre agents que la section 6.2 interdit. Le
critique rend son avis au moteur ; c'est le moteur qui l'inscrit dans la chaîne d'audit et le montre à la personne
qui décide, à côté du dossier.

**L'avis vaut pour un état précis du dossier.** Ce qui est montré à la personne qui décide, ce sont exactement
les champs que l'action réservée déclare lire, filtrés par ses droits, plus l'avis. L'avis porte l'empreinte de
ces champs et de ceux que les contrôles ont lus. Si un
fait change après l'avis, l'empreinte ne correspond plus : la porte de revue reste fermée et la vérification est
refaite. La personne ne voit jamais « conforme » à côté d'un dossier différent de celui qui a été contrôlé.

**Ce qui suit un avis.** Une seule règle, appliquée par le moteur :

- *Conforme* : l'étape continue vers la revue humaine ou l'effet prévu. L'avis ne remplace aucune revue et ne
  lève aucune interdiction.
- *Non conforme sur un contrôle déterministe* (calcul faux, étape manquante, fait sans provenance) : le moteur
  invalide l'étape désignée par la règle de vérification critique. Invalider, c'est remettre à leur valeur antérieure les seuls champs écrits
  par cette étape, statut compris ; une écriture postérieure d'un autre auteur est conservée. C'est un acte du
  moteur, seule exception aux règles d'accès en écriture, déclenché uniquement par une règle de vérification
  critique et journalisé avec la règle, l'ancienne et la nouvelle valeur. Le moteur replanifie, et l'agent propriétaire refait l'étape à partir des faits ; il ne
  reçoit pas l'avis. Le moteur compte les échecs par exécution et par contrôle : au second, le dossier va à
  une personne.
- *Réserves, ou non conforme sur un constat issu d'un modèle* : le dossier va à une personne, qui voit le constat.

Chaque contrôle de l'avis porte aussi sa portée : vérifié, ou non vérifié quand le critique n'a pas pu lire un
fait. « Non vérifié » n'est pas une quatrième valeur de l'avis ni une réserve sur le candidat : c'est une
information pour la personne qui décide, compatible avec « conforme », et elle ne doit pas ralentir les dossiers
qui contiennent une donnée sensible. Elle n'est admise que pour le contrôle de provenance d'un champ sensible.
Un contrôle de calcul ne peut pas être « non vérifié » : la validation refuse une règle de vérification critique
dont une expression attendue, ou une fonction qu'elle appelle, lit un champ que le rôle du critique ne peut pas
lire.

**Ses limites, appliquées par le moteur.**

- Il lit et ne fait rien d'autre : aucune action qui change un enregistrement, aucun outil à effet externe, aucune
  suspension d'agent.
- Il peut **arrêter** une étape, il ne peut jamais en **débloquer** une.
- Il ne corrige pas.
- Il est indépendant de ce qu'il contrôle : identité et rôles distincts, consigne distincte, et, quand un modèle
  de langage est utilisé, un modèle ou au moins une configuration différente de celle de l'agent contrôlé. Il
  reçoit les enregistrements et le résultat, pas le raisonnement de l'agent qui l'a produit, pour ne pas s'y
  ancrer.
- Ses droits de lecture suivent les mêmes règles que ceux des autres : l'accès par défaut de la section 7, et,
  pour un champ sensible, son rôle doit figurer dans la règle d'accès. Il ne peut rien écrire. Sa partie
  « modèle » ne reçoit jamais les champs sensibles.
- Son silence ne vaut pas accord : critique en panne, hors délai ou réponse invalide, l'étape s'arrête et entre
  dans la file d'escalade (section 4, calendrier). En première session, sans horloge, l'escalade est un état
  final journalisé qui nomme le rôle responsable.

**Le critique est lui-même contrôlé.** Une suite d'évaluation contient des dossiers où des défauts ont été semés
exprès et des dossiers sains. Défauts déterministes : un calcul faux, une étape obligatoire sautée, un fait sans
provenance, un fait modifié après l'avis. Défauts qui demandent un modèle : un élément omis de la fiche, une
consigne cachée dans une pièce. On mesure le taux de détection et le taux de fausses alertes, avec des
seuils fixés avant l'exécution ; la CI échoue en dessous. Pour les contrôles déterministes, le seuil est simple :
tous les défauts semés détectés, aucune fausse alerte. Pour la partie « modèle », les seuils sont une décision du
propriétaire (U11), et tant qu'aucun modèle réel n'a été évalué le résultat s'écrit « non évalué » : le score
d'une doublure de test ne mesure rien. En service, on suit le désaccord entre le critique et
les personnes : un critique que les réviseurs contredisent souvent, ou qui ne trouve jamais rien, est un signal.

## 7. Le domaine : par où commencer

Commence par une **ontologie minimale viable** : le moins d'entités, de relations et d'actions qui règlent un cas
réel de bout en bout. Le premier processus par défaut est **admission puis inscription**, parce qu'il aura, une
fois complet, tout ce qu'il faut démontrer : pièces à vérifier, décision réservée à une commission, donnée
sensible, échéance, paiement, refus et recours. La première session n'en construit que le début : du dépôt de la
candidature à la décision d'admission.

Fragment pour fixer les idées. Ne le copie pas tel quel : écris l'ontologie de la première session, c'est-à-dire
ce que les huit scénarios ci-dessous exigent et rien de plus, et fais-la passer par ta propre validation.
Inscription, paiement, notification et recours viennent aux sessions suivantes. Les noms de clés pour les
nouveautés (action réservée, issue défavorable ou en attente, vérification critique, équipe) sont des
propositions ; choisis-les, documente-les dans le schéma, et garde-les génériques. `status` est l'attribut
implicite que portent les `states` d'une entité. Accès par défaut : un champ sans marque de sensibilité est
lisible par les rôles du cas d'usage ; un champ sensible est fermé à tous sauf aux rôles de sa règle d'accès ;
aucun champ n'est inscriptible hors des écritures déclarées par une action.

```jsonc
{
  "name": "admission", "version": "0.1.0",
  "roles": ["scolarite", "evaluation", "verification", "mission_handicap", "presidence_commission"],
  "entities": {
    "Candidat":    {"states": ["declare", "identite_verifiee"],
                    "attributes": {"date_naissance": {"type": "date", "protected": true},
                                   "situation_handicap": {"type": "string", "sensitivity": "sante",
                                                          "protected": true}}},
    "Candidature": {"states": ["deposee", "a_completer", "complete", "evaluee", "admise", "refusee"],
                    "attributes": {"moyenne_anterieure": {"type": "number", "decision_critical": true},
                                   "score_dossier": {"type": "number", "decision_critical": true},
                                   "pieces_fournies": {"type": "list", "of": ["identite", "releve", "diplome"]},
                                   "pieces_manquantes": {"type": "list", "of": ["identite", "releve", "diplome"]},
                                   "motif_decision": {"type": "string"}}}
  },
  "functions": {
    "Candidature.score_attendu": {"type": "number", "expr": "round(Candidature.moyenne_anterieure * 5, 1)"}
  },
  "actions": {
    "verifier_pieces": {
      "capability": "dossier.verifier",
      "requires": ["Candidature.status == 'deposee'"],
      "reads": ["Candidature.pieces_fournies"],
      "writes": ["Candidature.pieces_manquantes"],
      "outcomes": {"complete":   {"effects": {"Candidature": {"status": "complete"}}},
                   "incomplete": {"waiting_on": "third_party",
                                  "effects": {"Candidature": {"status": "a_completer"}}}},
      "on_failure": {"max_attempts": 3, "escalate_to": "presidence_commission"}
    },
    "evaluer_dossier": {
      "capability": "dossier.evaluer",
      "requires": ["Candidature.status == 'complete'"],
      "reads": ["Candidature.moyenne_anterieure"],
      "writes": ["Candidature.score_dossier"],
      "outcomes": {"evaluee": {"effects": {"Candidature": {"status": "evaluee"}}}},
      "on_failure": {"max_attempts": 2, "escalate_to": "presidence_commission"}
    },
    "prononcer_admission": {
      "reserved_to_human": true,                      // pas d'outil, pas d'agent : la personne saisit l'issue
      "requires": ["Candidature.status == 'evaluee'"],
      "reads": ["Candidature.moyenne_anterieure", "Candidature.score_dossier"],
      "writes": ["Candidature.motif_decision"],
      "outcomes": {"admise":  {"effects": {"Candidature": {"status": "admise"}}},
                   "refusee": {"adverse": true, "requires_fields": ["Candidature.motif_decision"],
                               "effects": {"Candidature": {"status": "refusee"}}}}
    },
    "corriger_moyenne": {
      "reserved_to_human": true, "unplanned": true,   // saisie par une personne, hors plan, motif obligatoire
      "requires": ["Candidature.status in ['deposee', 'complete', 'evaluee']"],
      "writes": ["Candidature.moyenne_anterieure"]
    }
  },
  "goals": {"statuer_sur_candidature": {"target": "Candidature.status in ['admise', 'refusee']"}},
  "rules": [
    {"id": "R-ADM-001", "type": "mandatory_step", "step": "verifier_pieces", "outcome": "complete",
     "before": "evaluer_dossier"},
    {"id": "R-ADM-002", "type": "human_decision", "action": "prononcer_admission",
     "decider": "presidence_commission"},
    {"id": "R-ADM-003", "type": "human_decision", "action": "corriger_moyenne", "decider": "scolarite"},
    {"id": "R-CRI-001", "type": "critical_check", "before": "prononcer_admission",
     "checks": ["mandatory_steps", "provenance"],
     "expect": ["Candidature.score_dossier == Candidature.score_attendu"],
     "on_deterministic_failure": {"invalidate": "evaluer_dossier"},
     "escalate_to": "presidence_commission"},
    {"id": "R-DON-001", "type": "data_access", "field": "Candidat.situation_handicap",
     "roles": ["mission_handicap"]},
    {"id": "R-ECR-001", "type": "write_access", "field": "Candidature.score_dossier",
     "roles": ["evaluation"]},
    {"id": "R-ECR-002", "type": "write_access", "field": "Candidature.moyenne_anterieure",
     "roles": ["scolarite"], "identity_type": "person"}
  ],
  "competency_questions": [
    {"id": "CQ-01", "question": "Quelles candidatures évaluées attendent la commission ?",
     "find": "Candidature", "where": "Candidature.status == 'evaluee'"}
  ]
}
```

```jsonc
// equipe.json : un propriétaire par action ; les actions réservées n'apparaissent chez aucun agent
{
  "agents": {
    "instruction": {"roles": ["scolarite"],  "actions": ["verifier_pieces"]},
    "evaluation":  {"roles": ["evaluation"], "actions": ["evaluer_dossier"]},
    "critique":    {"roles": ["verification"], "critic": true, "actions": []}
  }
}
```

Deux remarques sur ce fragment. Une action réservée « hors plan » (`corriger_moyenne`) n'est jamais choisie par
le planificateur : seule une personne la déclenche, et comme elle ne porte pas d'issue, elle n'a pas sa propre
vérification critique. La règle d'écriture `R-ECR-002` est limitée aux personnes, sans quoi l'agent d'instruction,
qui porte le rôle « scolarité », recevrait le même droit.

**Scénarios de la première session**, chacun avec son journal d'audit vérifié. Il n'y a ni service ni attente :
le script fournit, par la même porte gouvernée que tout le reste, les décisions des personnes au moment où le
moteur les demande, et, pour le scénario 8, une écriture à un point d'injection nommé entre l'avis et la
décision. Ces personnes sont des identités fictives du registre d'identités chargé avec les données
synthétiques ; il n'y a aucun approbateur automatique. Le demandeur de chaque exécution est l'identité de service
« dépôt de candidature », qui n'a de périmètre que sur le dossier déposé. Les faits initiaux d'un dossier sont
fournis au lancement de l'exécution par le demandeur, passent la validation de schéma et portent sa provenance
(identité, date, source). Les règles d'écriture s'appliquent aux modifications ultérieures, pas à ce dépôt
initial, qui est journalisé.

1. Dossier simple : instruit, évalué, contrôlé par le critique, admis par la présidente de la commission.
2. Dossier incomplet : l'agent d'instruction écrit la liste codée des pièces manquantes, l'état passe à « à
   compléter », et l'exécution se termine dans la classe « en attente d'un tiers », donnée par le marqueur de
   l'issue.
3. Refus prononcé par la présidente, avec motif obligatoire : décision défavorable prise par une personne.
4. Le script soumet à la porte de décision l'identifiant d'un service, puis celui de l'agent d'évaluation, puis
   celui d'une personne sans le rôle de présidence : trois refus journalisés.
5. Donnée de handicap présente au dossier : aucune action des agents ne la déclare en lecture, le journal des
   champs transmis prouve qu'elle n'est allée à aucun outil, et le dossier avance. Variante : une configuration
   où l'évaluation déclare la lire sans que son agent ait le rôle. La validation l'accepte et le linter la
   signale, parce que les rôles peuvent changer en cours de route ; à l'exécution le fait est inconnu et le
   moteur escalade vers le rôle `escalate_to` de l'action, le même que pour un échec d'outil. Une action d'agent
   sans `escalate_to` est une erreur de validation.
6. Score faux : l'outil d'évaluation simulé rend un score erroné au premier appel (panne injectée par le script).
   Le critique l'arrête avant la commission, le moteur invalide l'évaluation, elle est refaite et passe.
   Variante : l'outil se trompe deux fois, l'exécution est escaladée vers la présidence.
7. Critique en panne : l'étape s'arrête, escalade journalisée vers le rôle nommé par la règle.
8. Une gestionnaire de scolarité corrige la moyenne antérieure après l'avis du critique, par `corriger_moyenne`
   et sous son identité. L'empreinte ne correspond plus : la décision tentée est refusée. La nouvelle
   vérification est non conforme (le score ne correspond plus à la moyenne corrigée), l'évaluation est invalidée
   et refaite sans effacer la correction, le nouvel avis est conforme, la présidente décide.

**Scénarios des sessions suivantes**, quand les capacités existent (horloge et échéances, attente et reprise,
cas à plusieurs enregistrements, effets externes) : dossier complété plus tard et repris ; candidature hors délai
avec et sans dérogation ; recours réexaminé par une autre personne ; inscription et paiement des droits ; panne
passagère d'un outil externe. Le classement des candidats et la capacité d'accueil demandent des calculs sur
plusieurs dossiers à la fois : hors périmètre pour l'instant, à inscrire au registre.

Ensuite, deux autres cas d'usage sur le même moteur, pour prouver qu'il reste générique à l'intérieur de
l'université :

- **Examens et délibération** : saisie des notes par l'enseignant, validation par un second regard, calcul des
  moyennes et de la compensation par fonctions déclarées, délibération du jury, publication, réclamation.
  C'est le test des faits critiques, de la séparation des fonctions et des cas à plusieurs enregistrements.
- **Convention de stage** : étudiant, entreprise, enseignant référent, service des stages ; plusieurs
  approbations de rôles différents, outils en tables de décision, aucun code. C'est le test du « zéro code ».

Viennent plus tard, sans les construire maintenant : bourses et aides, doctorat (inscription en thèse, comité de
suivi, soutenance), mobilité internationale, discipline, recherche (projets, éthique), ressources humaines.

## 8. Limites fermes

Elles tiennent jusqu'à une décision explicite du propriétaire, écrite dans le registre des décisions.

- Aucune donnée réelle d'étudiant, de candidat ou de personnel. Données synthétiques seulement, générées par un
  script reproductible.
- Aucun déploiement en production.
- Aucune écriture dans un système réel de l'université. Les connecteurs commencent en lecture, sur un bac à sable.
- Aucune donnée confidentielle envoyée à un fournisseur d'IA externe. Les appels à un modèle réel demandent une
  autorisation qui nomme l'espace, le modèle exact, la classe de données, le plafond de dépense et la date de fin.
- Aucune auto-approbation d'une version publiée.
- Aucune décision académique prononcée par un agent, même en démonstration.

## 9. Façon de travailler

Le propriétaire n'est pas développeur et te lira en français. Il décide de tout ce qui engage l'université :
périmètre, fournisseurs, données, droits, mise en service. Tu décides de l'ingénierie.

- **Par incréments vérifiables.** Chaque incrément livre du code, ses tests et une ligne dans le journal. Un
  défaut de sécurité se corrige en écrivant d'abord le test qui échoue.
- **Chaque affirmation a sa preuve.** « Fait » renvoie à un test, une exécution de CI ou un fichier de résultat.
  Dis exactement ce qui a été vérifié et comment : « fait, avec des doublures de test seulement » et « démontré
  dans le navigateur sur données synthétiques » ne veulent pas dire la même chose que « fait ».
- **Une preuve manquante est « non évalué ».** Ne remplace jamais une mesure par une estimation sans le dire.
- **Les décisions du propriétaire se demandent, elles ne se supposent pas.** Trois états dans le registre : approuvée (avec la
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

**Ton propre travail passe aussi devant un critique.** À la fin de chaque incrément, avant de le déclarer fait,
lance un agent de revue indépendant, avec un contexte neuf. Donne-lui le code, les tests et les exigences de ce
document, pas tes conclusions : un relecteur à qui l'on remet la réponse la confirme. Sa mission est de chercher
ce qui est faux, pas de valider :

- tenter de contourner chaque règle par chaque porte d'entrée, et écrire une preuve exécutable de chaque défaut ;
- comparer chaque « fait » du journal à sa preuve, et signaler toute affirmation plus large que ce qui a été
  vérifié ;
- chercher des termes du domaine dans le moteur, des règles appliquées seulement dans une interface, des chemins
  d'écriture qui évitent la gouvernance ;
- relire l'ontologie comme le ferait un responsable de scolarité : une règle absente, une décision sans recours.

Si tu n'as pas d'outil pour lancer un tel agent, dis-le dans le compte rendu et demande au propriétaire de faire
relire l'incrément dans une session séparée ; ne te relis pas toi-même en appelant cela une revue indépendante.

Il ne modifie pas le code. Ses constats vont au registre des écarts avec leur gravité ; tu corriges en écrivant
d'abord le test qui échoue ; le compte rendu dit ce que le critique a trouvé, ce qui a été corrigé et ce qui reste
ouvert. Un incrément dont un constat grave reste ouvert n'est pas « fait ». Si tu n'es pas d'accord avec un
constat, écris pourquoi dans le registre ; ne le supprime pas.

Défauts que nous avons réellement rencontrés sur Autology, à prévenir dès la conception : une automatisation qui
approuvait sa propre demande ; un agent qui agissait sur des lignes que son demandeur ne pouvait pas voir ; une
comparaison de scénarios qui laissait fuir un champ protégé ; des identifiants sortants envoyés ailleurs qu'à
l'origine configurée ; un élément inféré par l'IA confirmé parce que personne ne l'avait rejeté. S'y ajoute un écart connu : Autology
n'exécute encore qu'un agent par dossier, la coordination de la section 6 y est conçue mais pas construite. Ici,
elle fait partie du socle.

## 10. Ce que j'attends de cette première session

Ne construis pas tout. Livre une base juste, petite et prouvée. Si le temps manque, réduis le nombre de
capacités, jamais la preuve : une capacité absente et annoncée comme telle vaut mieux qu'une capacité simulée
dans le script de démonstration et déclarée faite.

1. **Entretien avec le propriétaire, avant tout code.** Commence par lui poser tes questions, de façon
   interactive. Avant la première question, tu peux lire ce document, la référence Autology si elle t'est
   accessible, et l'état du dépôt. Pendant l'entretien, le seul fichier que tu écris est le registre des
   décisions (dans `planning/`, ou dans la conversation tant que l'emplacement du code n'est pas connu, à
   recopier ensuite mot pour mot). Aucun code ni autre document avant la fin, sauf le cas d'absence plus bas.
   - **Quoi demander.** D'abord ce qui change cette session, dans cet ordre : où ranger le code (seulement si
     tu n'es pas déjà dans un dépôt) ; le premier processus (U4) ; s'il a un texte de règles pour ce processus à
     te donner (pièces demandées, critères, qui décide), sinon tu inventes un exemple simple et tu le dis ;
     l'université et le pays (U2, U3), ou une université fictive ; le régime des études ; le nom de travail ; la
     langue. Ensuite, s'il reste de la place et s'il le veut, trois au plus parmi U13, U6, U9, U8 et les
     systèmes existants, en disant chaque fois : « cela ne change rien aujourd'hui, cela oriente la session
     suivante ». Ne pose aucune question d'ingénierie : celles-là sont à toi. Dix questions au plus, un groupe
     comptant pour autant de questions qu'il en contient ; une précision sur une réponse ambiguë et la
     confirmation finale ne comptent pas. Ce qui n'a pas été demandé est inscrit selon la section 11 :
     recommandation comme défaut à confirmer, ou « en attente ».
   - **Comment.** Une question à la fois, ou par petits groupes de trois au plus sur un même sujet. Si tu as un
     outil de question à choix, utilise-le ; sinon pose la question dans la conversation. Vérifie toi-même ce que
     tu peux constater (dépôt courant, branche) avant de le demander. Dis chaque question avec ses mots à lui,
     pas avec ceux de ce document : « Quand le système sera modifié, qui devra donner son accord avant que la
     modification s'applique ? » plutôt que « Qui approuve une version publiée dans chaque espace ? ».
     - *Pour un choix* : une phrase, deux à quatre réponses possibles, ta recommandation en premier avec sa
       raison en une ligne, et ce que chaque choix change concrètement. Il peut toujours répondre autre chose.
     - *Pour un fait* que lui seul connaît (nom, pays, université, systèmes en place) : une question ouverte,
       avec une seule sortie proposée, « pas encore décidé », et ce que tu feras dans ce cas (colonne « Si
       vide »). Ne recommande jamais un pays ou une université.
   - **Adapte la suite aux réponses.** Une réponse peut rendre une question inutile ou en faire naître une
     autre ; ne déroule pas une liste fixe. Le premier processus décide des rôles à nommer. Le pays, une fois
     donné, va au registre avec la liste des points à faire vérifier par un juriste (U2, U15, U16) : tu n'en
     tires aucune règle dans cette session et tu ne lui poses pas de question de droit.
   - **S'il choisit un autre premier processus que l'admission**, dis-lui en deux phrases ce que cette session
     sait démontrer : une décision réservée à une personne, une donnée sensible, le contrôle du critique ; ni
     échéance, ni plusieurs enregistrements, ni séparation des fonctions. Si son processus tient dans ces
     limites, écris-en l'ontologie minimale et huit scénarios qui prouvent les mêmes garanties que ceux de la
     section 7, et fais-les confirmer dans la reformulation finale. Sinon, propose de garder l'admission pour
     cette session et son processus pour la suivante, et inscris sa réponse.
   - **« Je ne sais pas » ou « décide pour moi »** est une réponse valable. Pour un choix de construction,
     applique ta recommandation et inscris-la comme défaut d'ingénierie à confirmer, pas comme une décision
     approuvée. Deux exceptions restent « en attente », sans rien supposer : un fait que lui seul connaît, où la
     colonne « Si vide » s'applique ; et tout ce qui touche une limite ferme de la section 8 (fournisseur d'IA
     réel, données réelles, mise en service), où la limite reste en place. Un défaut n'est jamais une
     autorisation. S'il demande d'arrêter les questions et d'avancer, applique la même règle à toutes celles qui
     restent.
   - **Après chaque réponse**, inscris-la au registre des décisions avec ses mots exacts et la date. Une réponse
     ne vaut que pour la question posée : « oui » à Claude comme fournisseur ne vaut pas l'autorisation d'appel
     de la section 8, qui doit nommer l'espace, le modèle exact, la classe de données, le plafond et la date de
     fin ; cette session n'utilise de toute façon qu'une doublure de test. Aucune réponse n'ajoute à cette
     session une capacité de la liste « pas encore » du point 3 : elle va au registre et à la feuille de route,
     et tu le lui dis en une phrase.
   - **Réponse ambiguë, contraire, ou qui change.** Si une réponse est ambiguë, reformule-la en une phrase et
     demande « est-ce bien cela ? » avant de l'inscrire comme approuvée ; sans confirmation, elle reste « en
     attente ». Si une réponse contredit un principe de la section 3 ou une limite de la section 8, ne
     l'applique pas, et n'ouvre aucun fichier de données réelles qu'il te donnerait. Dis-lui en une phrase ce
     que cela changerait. Pour une limite, pose la question explicite que la section 8 exige ; pour un
     principe, inscris sa demande « en attente » et continue selon le principe. S'il change d'avis plus tard,
     ajoute une nouvelle entrée datée qui remplace l'ancienne sans l'effacer, et dis ce que cela défait dans ce
     qui est déjà construit.
   - **Pour finir**, reformule en une demi-page ce que tu as compris, ce que ses réponses changent, et ce que tu
     vas livrer dans cette session. Demande-lui si c'est bien cela et attends sa réponse. Son « oui » confirme
     le périmètre de la session ; il ne fait passer aucun défaut à « approuvée ».
   - **S'il n'y a personne pour répondre.** Si la session n'est pas interactive, si l'outil de question est
     refusé ou indisponible et qu'il ne répond pas non plus dans la conversation, ou s'il s'absente en cours
     d'entretien, ne reste pas bloqué. Écris les questions restantes en tête de `WIP.md`, chacune avec ta
     recommandation. Applique la colonne « Si vide » et les recommandations de la section 11 comme défauts à
     confirmer, avec les deux exceptions ci-dessus. Construis ce qui ne dépend d'aucune réponse : le socle du
     moteur (point 3). Reprends l'entretien dès qu'il revient. La confirmation finale suit la même règle : sans
     réponse, commence par le socle, et ne construis l'ontologie du cas d'usage qu'après son accord ou, à
     défaut, sur le processus par défaut.

   Dans les sessions suivantes, garde la même forme chaque fois qu'une décision du propriétaire te bloque
   vraiment : une question courte, plutôt qu'une supposition ou qu'un long document à lire.
2. **Documents de départ** dans `planning/` : exigences produit (vision, personnes concernées, objectifs mesurables,
   périmètre), architecture cible, registre des décisions rempli avec les décisions en attente de la section 11,
   feuille de route en six étapes (socle du moteur ; service et Studio ; mise en place structurée d'un cas
   d'usage avec l'architecte IA ; intégrations ; interface de travail générée ; préparation au pilote).
3. **Socle du moteur.** Construit dans cette session :
   - ontologie stricte, expressions sûres et fonctions déclarées, planificateur déterministe ;
   - gouvernance : étape obligatoire, interdiction, accès par champ en lecture et en écriture, action réservée à
     une personne (planifiée ou hors plan), issue défavorable, issue en attente ;
   - registre d'identités typées, demandeur et périmètre, provenance de chaque fait, journal des champs transmis
     à chaque outil et montrés à chaque personne ;
   - marqueurs « sensible », « protégé », « contenu non fiable » et « critique pour la décision » : validation
     du marqueur ; règles de lint sur les attributs protégés et sur une lecture déclarée par une action dont
     l'agent propriétaire n'a pas le droit de lire le champ ; exclusion du contenu non fiable de toute entrée
     d'outil ; pour un fait critique, ancienne valeur, auteur et motif conservés à chaque changement (sans
     motif, le changement est refusé) ;
   - registre d'outils (fonctions Python simulées), politique d'échec, replanification ;
   - équipe d'agents avec un propriétaire par action, relais journalisés, empreinte du fichier d'équipe dans
     chaque exécution ;
   - point de décision synchrone pour les personnes ;
   - agent critique limité à ses contrôles déterministes, avis lié à l'empreinte du dossier, invalidation
     d'étape ;
   - classes d'issue, escalade vers un rôle, audit en chaîne de hachage ;
   - commandes `validate`, `lint`, `plan`, `run`, `report` ; interface du modèle de langage, avec une doublure de
     test seulement.

   Pas encore, et à dire comme tel dans le compte rendu : service et jetons ; horloge, échéances et file
   d'escalade avec délai ; attente et reprise ; cas à plusieurs enregistrements ; effets externes, notification
   et recours ; séparation des fonctions et conflits d'intérêts ; règles par cohorte et date d'effet ; versions
   publiées et approbation ; alias, modules importés et diff sémantique ; outils HTTP et tables de décision ;
   niveaux d'autonomie et suspension d'agent ; contrôle de fin d'exécution ; partie « modèle » du critique et
   test du modèle « qui obéit à ce qu'il lit » ; consignation externe de la tête de chaîne ; assistant ; Studio.
   Ce qui n'est dans aucune des deux listes n'est pas construit dans cette session.
4. **Ontologie minimale « admission »**, ses outils simulés, ses données synthétiques et la
   démonstration narrée des huit scénarios de la première session (section 7), exécutée par les trois agents du fichier d'équipe (instruction, évaluation, critique).
5. **Tests et CI** aux seuils de la section 9, y compris le test qui vérifie que le moteur ne contient aucun
   terme du domaine, les tests de coordination (une étape n'utilise jamais le rôle d'un autre agent ; une action
   détenue par deux agents est refusée ; un fait caché au propriétaire lui est inconnu) et la suite de défauts
   semés pour l'agent critique, limitée aux quatre défauts déterministes de la section 6.3 (tous détectés, aucune fausse alerte ; seuil
   inscrit au registre comme défaut d'ingénierie à confirmer).
6. **Revue par l'agent critique indépendant** (section 9) de tout ce qui précède, constats inscrits au registre,
   défauts graves corrigés.
7. **Compte rendu de fin de session**, en français, lisible par quelqu'un qui n'a pas suivi le travail : ce qui
   fonctionne et comment le lancer, la preuve de chaque point, ce qui n'est pas fait, ce qui attend une décision,
   et l'incrément suivant que tu recommandes.

## 11. Décisions en attente du propriétaire

À inscrire au registre dès le début. L'entretien de la section 10 en couvre une partie ; aucune ne bloque le
socle du moteur. Là où il te faut une valeur pour
avancer, applique la recommandation comme défaut d'ingénierie et note-la « à confirmer ».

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
| U11 | Seuils de l'agent critique (détection, fausses alertes) et seuils de suspension d'un agent | Fixés avant la première évaluation, révisés sur résultats mesurés |
| U12 | Modèle de l'agent critique : le même que les autres agents ou un autre | Un autre modèle, ou à défaut une configuration distincte |
| U13 | Délibération collégiale dans le système (vote, quorum, récusations) ou enregistrement du résultat par le président | Enregistrement par le président, procès-verbal joint |
| U14 | Référentiel commun des personnes entre facultés (un étudiant traverse plusieurs espaces isolés) | À décider avant le deuxième espace |
| U15 | Durées de conservation et effacement, y compris dans le journal d'audit | Dépend de U2 |
| U16 | Mineurs (représentant légal, consentement), doublons d'identité, accessibilité des interfaces | À traiter avant tout pilote avec des données réelles |
| U17 | Classement des candidats et capacité d'accueil (calculs sur plusieurs dossiers) | Hors périmètre du premier cas d'usage |
