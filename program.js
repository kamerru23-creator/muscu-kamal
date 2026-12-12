/* Programme d'entraînement — code uniquement, aucune donnée utilisateur ici.
   Chaque exercice a un identifiant stable ("id") : NE JAMAIS le changer,
   c'est lui qui relie les saisies enregistrées à l'exercice. */
const PROGRAM = {
  appName: "Kamass",
  storageKey: "kamal-muscu-v1", // ancienne clé conservée pour garder les saisies
  showLast: false, // pas de ligne « Dernière fois » : l'Historique suffit
  logo: "logo-kmlift.png", // bannière en haut de l'accueil
  sessions: {
    s1: {
      title: "Séance 1 — Pectoraux, Épaules, Triceps",
      exercises: [
        { id: "s1e1", group: "PECTORAUX", name: "Développé incliné à la Smith machine (ou haltères/machine)", scheme: "3-4 x 5-8", sets: 4, optional: 1, rest: "2m30-3m", tip: "Banc incliné à 30° pour recruter le faisceau claviculaire. Descente contrôlée (2-3 sec), poussée explosive." },
        { id: "s1e2", group: "PECTORAUX", name: "Chest press horizontal (convergente ou guidée)", scheme: "3 x 5-8", sets: 3, rest: "2m30", tip: "Épaules rétractées et déprimées pour maximiser l'étirement sous tension du faisceau sterno-costal." },
        { id: "s1e3", group: "ÉPAULES", name: "Élévations latérales unilatérales poulie avec cuffs", scheme: "3 x 6-8 (ou 8-10)", sets: 3, rest: "1m30", tip: "Poulie alignée à la hauteur du poignet/hanche. Résistance continue sur le deltoïde latéral." },
        { id: "s1e4", group: "ÉPAULES", name: "Butterfly inversé (Pec Deck inversé)", scheme: "3 x 6-8", sets: 3, rest: "1m30", tip: "Deltoïde postérieur. Limiter la rétraction scapulaire excessive pour éviter la compensation des trapèzes." },
        { id: "s1e5", group: "TRICEPS", name: "Extension triceps unilatérale à la poulie avec cuffs", scheme: "3 x 6-8", sets: 3, rest: "1m30", tip: "Coude fixe légèrement en arrière du buste. Extension complète sans dérive de l'épaule." },
        { id: "s1e6", group: "TRICEPS", name: "Dips machine (OU Extension triceps corde haute)", scheme: "3 x 5-8", sets: 3, rest: "2m", tip: "Buste vertical sur les dips pour charger les triceps. À la corde, ouvrir les mains en bas de course." }
      ]
    },
    s2: {
      title: "Séance 2 — Dos, Biceps, Ischio-jambiers",
      exercises: [
        { id: "s2e1", group: "DOS", name: "Tirage horizontal unilatéral à la machine", scheme: "3-4 x 5-8", sets: 4, optional: 1, rest: "2m-2m30", tip: "Tirer le coude en direction de la hanche. Étirement excentrique complet et contrôlé du grand dorsal." },
        { id: "s2e2", group: "DOS", name: "Tirage vertical prise serrée à la poulie haute", scheme: "3 x 5-8", sets: 3, rest: "2m30", tip: "Cage ouverte, tirage vers le sternum sans oscillation ni compensation lombaire." },
        { id: "s2e3", group: "BICEPS", name: "Curl marteau à la corde à la poulie basse", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Recrutement prioritaire du brachial antérieur et du brachio-radial pour l'épaisseur du bras." },
        { id: "s2e4", group: "BICEPS", name: "Arm curl classique (machine ou pupitre)", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Maintien d'une supination stricte et des coudes immobiles. Tension continue sur le biceps brachial." },
        { id: "s2e5", group: "FESSIERS & ISCHIO", name: "Leg curl assis (OU Leg curl allongé)", scheme: "3-4 x 5-8", sets: 4, optional: 1, rest: "2m-2m30", tip: "Version assise privilégiée pour l'étirement accru du chef long du biceps fémoral. Bassin stabilisé." }
      ]
    },
    s3: {
      title: "Séance 3 — Quadriceps, Pectoraux, Triceps",
      exercises: [
        { id: "s3e1", group: "QUADRICEPS", name: "Presse à cuisses oblique (ou horizontale)", scheme: "3-4 x 5-8", sets: 4, optional: 1, rest: "3m", tip: "Pieds bas sur le plateau selon morphologie pour maximiser la flexion de genou et l'étirement des quadriceps." },
        { id: "s3e2", group: "QUADRICEPS", name: "Leg extension unilatéral", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Travail unilatéral pour réduire le déficit bilatéral et rééquilibrer le recrutement neuromusculaire." },
        { id: "s3e3", group: "PECTORAUX", name: "Chest press horizontal", scheme: "3 x 5-8", sets: 3, rest: "2m30", tip: "Deuxième exposition polyarticulaire de la semaine pour consolider le volume effectif sur les pectoraux." },
        { id: "s3e4", group: "PECTORAUX", name: "Butterfly (Pec Deck)", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Travail d'isolation pectorale en position raccourcie. Contrôle strict de l'amplitude sans hyperextension d'épaule." },
        { id: "s3e5", group: "TRICEPS", name: "Extension triceps unilatérale à la poulie", scheme: "3 x 6-8", sets: 3, rest: "1m30", tip: "Stabilité totale du bras, verrouillage en fin d'extension." },
        { id: "s3e6", group: "TRICEPS", name: "Extension triceps barre V à la poulie haute", scheme: "3 x 5-8", sets: 3, rest: "1m30-2m", tip: "Surcharge mécanique sur les chefs latéral et médial." }
      ]
    },
    s4: {
      title: "Séance 4 — Dos, Épaules, Biceps",
      exercises: [
        { id: "s4e1", group: "DOS", name: "Tirage unilatéral à la poulie sur banc", scheme: "3-4 x 5-8", sets: 4, optional: 1, rest: "2m-2m30", tip: "Buste calé contre le banc pour éliminer les forces d'inertie et cibler le grand dorsal de façon pure." },
        { id: "s4e2", group: "ÉPAULES", name: "Shrugs (haltères, barre ou machine)", scheme: "3 x 6-8", sets: 3, rest: "2m", tip: "Élévation axiale des moignons d'épaules vers les oreilles avec marquage d'un arrêt d'une seconde en contraction." },
        { id: "s4e3", group: "ÉPAULES", name: "Élévations latérales unilatérales (poulie ou haltère)", scheme: "3 x 6-8", sets: 3, rest: "1m30", tip: "Volume complémentaire sur le deltoïde latéral pour l'élargissement de la ceinture scapulaire." },
        { id: "s4e4", group: "ÉPAULES", name: "Butterfly inversé", scheme: "3 x 6-8", sets: 3, rest: "1m30", tip: "Trajectoire fluide, maintien du plan d'abduction horizontale pour isoler l'arrière d'épaule." },
        { id: "s4e5", group: "BICEPS", name: "Curl à la corde à la poulie basse", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Tension mécanique constante tout au long de l'arc de flexion." },
        { id: "s4e6", group: "BICEPS", name: "Arm curl classique", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Travail analytique direct sur les fléchisseurs du coude en charges lourdes." }
      ]
    },
    s5: {
      title: "Séance 5 — Rappel Bas du Corps, Adducteurs & Ceinture Abdominale",
      exercises: [
        { id: "s5e1", group: "QUADRICEPS", name: "Hack squat", scheme: "3-4 x 5-8", sets: 4, optional: 1, rest: "3m", tip: "Flexion profonde contrôlée, appui talon/médio-pied. Hypertrophie ciblée sur les vastes externe et interne." },
        { id: "s5e2", group: "QUADRICEPS", name: "Leg extension unilatéral", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Pic de contraction isométrique maintenu 1 seconde à chaque répétition." },
        { id: "s5e3", group: "FESSIERS & ISCHIO", name: "Leg curl unilatéral", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Correction des déséquilibres unilatéraux de force sur la chaîne postérieure." },
        { id: "s5e4", group: "FESSIERS & ISCHIO", name: "Machine à adducteurs", scheme: "3 x 6-8", sets: 3, rest: "1m30-2m", tip: "Développement du grand adducteur, contributeur majeur de la circonférence de la cuisse." },
        { id: "s5e5", group: "ABDOMINAUX", name: "Crunch machine", scheme: "3 x 6-8 (ou 8-10)", sets: 3, rest: "1m30", tip: "Enroulement rachidien contrôlé pour surcharger le grand droit sous tension mécanique." },
        { id: "s5e6", group: "DOS", name: "Extensions lombaires à 45°", scheme: "3 x 8-10", sets: 3, rest: "1m30", tip: "Renforcement des érecteurs du rachis et stabilisation du caisson abdominal pour sécuriser les charges axiales." },
        { id: "s5e7", group: "ABDOMINAUX", name: "Gainage (RKC plank)", scheme: "3 x 30-45s", sets: 3, rest: "1m30", tip: "Saisie en secondes au lieu de kg/reps.", timed: true }
      ]
    }
  },
  // Lundi = index 0 … Dimanche = index 6
  week: [
    { day: "Lundi", session: "s1" },
    { day: "Mardi", session: "s2" },
    { day: "Mercredi", session: null },
    { day: "Jeudi", session: "s3" },
    { day: "Vendredi", session: "s4" },
    { day: "Samedi", session: "s5" },
    { day: "Dimanche", session: null }
  ],
  cardio: "20 min cardio LISS (120-135 bpm)",
  // Liste des alternatives (répertoire d'exercices)
  alternatives: [
  {
   "group": "PECTORAUX",
   "exercises": [
    "Chest press incliné (Hammer)",
    "Chest press normal (Hammer)",
    "Chest press décliné (Hammer)",
    "Chest press incliné (Matrix)",
    "Chest press normal (Matrix)",
    "Développé couché guidé (Hammer)",
    "Développé incliné Smith machine",
    "Pec fly",
    "Pec deck machine (Technogym)",
    "Pec deck machine (Matrix)",
    "Écarté machine",
    "Écartés poulie vis à vis basse",
    "Écartés poulie vis à vis milieu",
    "Écartés poulie vis à vis haute",
    "Vis à vis poulie basse",
    "Vis à vis poulie milieu",
    "Vis à vis poulie haute",
    "Dips machine",
    "Dips machine (focus triceps)",
    "Pull-over poulie",
    "Pull-over machine (Hammer)"
   ]
  },
  {
   "group": "ÉPAULES",
   "exercises": [
    "Développé épaule machine (Technogym)",
    "Développé épaule machine (Hammer)",
    "Overhead press",
    "Élévation latérale haltères",
    "Élévation latérale poulie",
    "Élévation latérale poulie (étirement)",
    "Élévations latérales assis guidé (Hammer)",
    "Élévation frontale haltères",
    "Reverse fly machine",
    "Reverse fly",
    "Extension arrière épaule poulie haute",
    "Tirage menton",
    "Kelso Shrug",
    "Shrugs haltères",
    "Shrugs barre",
    "Shrugs sur banc"
   ]
  },
  {
   "group": "DOS",
   "exercises": [
    "Tirage vertical uni",
    "Tirage vertical prise supination",
    "Tirage vertical prise large",
    "Tirage vertical prise moyenne",
    "Tirage vertical prise serrée",
    "Tirage vertical unilatéral machine (Hammer)",
    "Tirage horizontal machine (Hammer)",
    "Tirage horizontal machine (Technogym)",
    "Tirage horizontal prise large (Hammer)",
    "Tirage horizontal",
    "Tirage unilatéral poulie",
    "Tirage unilatéral machine (Hammer)",
    "Tirage serré poulie",
    "Rowing barre",
    "Rowing haltère unilatéral",
    "Pull-over poulie",
    "Pull-over machine (Hammer)",
    "Extension bas du dos",
    "Soulevé de terre",
    "Soulevé de terre jambes tendues guidé"
   ]
  },
  {
   "group": "BICEPS",
   "exercises": [
    "Curl pupitre machine (Hammer)",
    "Curl pupitre machine (Technogym)",
    "Curl pupitre sur banc incliné",
    "Curl biceps haltères",
    "Curl haltères alterné",
    "Curl haltères simultané",
    "Curl biceps unilatéral machine (Technogym)",
    "Curl marteau haltères",
    "Curl marteau poulie basse",
    "Curl incliné haltères",
    "Curl concentration",
    "Curl poulie basse",
    "Curl barre EZ",
    "Curl barre droite",
    "Preacher curl"
   ]
  },
  {
   "group": "TRICEPS",
   "exercises": [
    "Overhead triceps extension",
    "Triceps extension à la poulie haute",
    "Triceps extension corde",
    "Triceps extension barre V",
    "Triceps extension machine unilatéral (Technogym)",
    "Triceps extension poulie haute",
    "Kickback poulie",
    "Dips machine (focus triceps)",
    "Barre front skull crusher",
    "Close grip bench press"
   ]
  },
  {
   "group": "QUADRICEPS",
   "exercises": [
    "Leg extension",
    "Leg extension unilatérale (Hammer)",
    "Hack squat (Hammer)",
    "Squat barre",
    "Goblet squat",
    "Sumo squat",
    "Leg press (Hammer)",
    "Presse à cuisses",
    "Chaise presse inclinée Hammer",
    "Chaise presse déclinée Hammer",
    "Fentes avant barre",
    "Fentes avant haltères",
    "Fentes bulgares",
    "Step-up haltères"
   ]
  },
  {
   "group": "FESSIERS & ISCHIO",
   "exercises": [
    "Hip thrust barre",
    "Hip thrust machine",
    "Leg curl assis",
    "Leg curl unilatérale (Hammer)",
    "Soulevé de terre jambes tendues guidé",
    "Soulevé de terre",
    "Abduction machine",
    "Adducteur machine",
    "Fentes bulgares",
    "Kickback poulie"
   ]
  },
  {
   "group": "MOLLETS",
   "exercises": [
    "Mollets debout machine",
    "Mollets assis machine",
    "Mollets à la presse",
    "Mollet Jambe tendue",
    "Extension mollet assis",
    "Extension mollet Smith machine"
   ]
  },
  {
   "group": "ABDOMINAUX",
   "exercises": [
    "Crunch",
    "Crunch machine",
    "Planche",
    "Relevé de jambes",
    "Russian twist",
    "Ab wheel",
    "Obliques poulie"
   ]
  }
 ]
};
