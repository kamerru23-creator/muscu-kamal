/* Programme PozziPrime — repris du fichier « Prog Sacha Prime – Post Ramadan ».
   Code uniquement : aucune charge ni saisie ici. Les identifiants (id) ne doivent
   jamais changer : ce sont eux qui relient les saisies aux exercices. */
const PROGRAM = {
 "appName": "PozziPrime",
 "storageKey": "pozziprime-v1",
 "sessions": {
  "s1": {
   "title": "Séance 1 — PEC · ÉPAULE · TRICEPS",
   "exercises": [
    {
     "id": "s1e1",
     "name": "Chest press incliné (Hammer)",
     "sets": 2,
     "group": "PECTORAUX"
    },
    {
     "id": "s1e2",
     "name": "Pec deck machine (Technogym)",
     "sets": 2,
     "group": "PECTORAUX"
    },
    {
     "id": "s1e3",
     "name": "Reverse fly machine",
     "sets": 2,
     "group": "ÉPAULES"
    },
    {
     "id": "s1e4",
     "name": "Élévations latérales assis guidé (Hammer)",
     "sets": 2,
     "group": "ÉPAULES"
    },
    {
     "id": "s1e5",
     "name": "Overhead triceps extension",
     "sets": 2,
     "group": "TRICEPS"
    },
    {
     "id": "s1e6",
     "name": "Triceps extension corde",
     "sets": 2,
     "group": "TRICEPS"
    }
   ]
  },
  "s2": {
   "title": "Séance 2 — DOS · BICEPS · ISCHIO",
   "exercises": [
    {
     "id": "s2e1",
     "name": "Tirage vertical prise serrée",
     "sets": 2,
     "group": "DOS"
    },
    {
     "id": "s2e2",
     "name": "Tirage horizontal machine (Hammer)",
     "sets": 2,
     "group": "DOS"
    },
    {
     "id": "s2e3",
     "name": "Curl marteau haltères",
     "sets": 2,
     "group": "BICEPS"
    },
    {
     "id": "s2e4",
     "name": "Curl pupitre machine (Hammer)",
     "sets": 2,
     "group": "BICEPS"
    },
    {
     "id": "s2e5",
     "name": "Curl poulie basse",
     "sets": 2,
     "group": "BICEPS"
    },
    {
     "id": "s2e6",
     "name": "Leg curl unilatérale (Hammer)",
     "sets": 2,
     "group": "FESSIERS & ISCHIO"
    }
   ]
  },
  "s3": {
   "title": "Séance 3 — QUADRICEPS · PECS · TRICEPS",
   "exercises": [
    {
     "id": "s3e1",
     "name": "Hack squat (Hammer)",
     "sets": 2,
     "group": "QUADRICEPS"
    },
    {
     "id": "s3e2",
     "name": "Leg extension unilatérale (Hammer)",
     "sets": 2,
     "group": "QUADRICEPS"
    },
    {
     "id": "s3e3",
     "name": "Chest press normal (Hammer)",
     "sets": 2,
     "group": "PECTORAUX"
    },
    {
     "id": "s3e4",
     "name": "Chest press décliné (Hammer)",
     "sets": 2,
     "group": "PECTORAUX"
    },
    {
     "id": "s3e5",
     "name": "Dips machine",
     "sets": 2,
     "group": "PECTORAUX"
    },
    {
     "id": "s3e6",
     "name": "Triceps extension machine unilatéral (Technogym)",
     "sets": 2,
     "group": "TRICEPS"
    }
   ]
  },
  "s4": {
   "title": "Séance 4 — DOS · ÉPAULE · ISCHIO",
   "exercises": [
    {
     "id": "s4e1",
     "name": "Tirage vertical prise moyenne",
     "sets": 2,
     "group": "DOS"
    },
    {
     "id": "s4e2",
     "name": "Tirage vertical unilatéral machine (Hammer)",
     "sets": 2,
     "group": "DOS"
    },
    {
     "id": "s4e3",
     "name": "Élévation latérale haltères",
     "sets": 2,
     "group": "ÉPAULES"
    },
    {
     "id": "s4e4",
     "name": "Extension arrière épaule poulie haute",
     "sets": 2,
     "group": "ÉPAULES"
    },
    {
     "id": "s4e5",
     "name": "Leg curl assis",
     "sets": 2,
     "group": "FESSIERS & ISCHIO"
    },
    {
     "id": "s4e6",
     "name": "Leg curl unilatérale (Hammer)",
     "sets": 2,
     "group": "FESSIERS & ISCHIO"
    }
   ]
  },
  "s5": {
   "title": "Séance 5 — QUADRICEPS · BICEPS",
   "exercises": [
    {
     "id": "s5e1",
     "name": "Leg press (Hammer)",
     "sets": 2,
     "group": "QUADRICEPS"
    },
    {
     "id": "s5e2",
     "name": "Leg extension",
     "sets": 2,
     "group": "QUADRICEPS"
    },
    {
     "id": "s5e3",
     "name": "Curl marteau poulie basse",
     "sets": 2,
     "group": "BICEPS"
    },
    {
     "id": "s5e4",
     "name": "Curl pupitre machine (Technogym)",
     "sets": 2,
     "group": "BICEPS"
    },
    {
     "id": "s5e5",
     "name": "Crunch machine",
     "sets": 2,
     "group": "ABDOMINAUX"
    },
    {
     "id": "s5e6",
     "name": "Gainage",
     "sets": 2,
     "group": "ABDOMINAUX",
     "timed": true
    }
   ]
  }
 },
 "week": [
  {
   "day": "Lundi",
   "session": "s1"
  },
  {
   "day": "Mardi",
   "session": "s2"
  },
  {
   "day": "Mercredi",
   "session": null
  },
  {
   "day": "Jeudi",
   "session": "s3"
  },
  {
   "day": "Vendredi",
   "session": "s4"
  },
  {
   "day": "Samedi",
   "session": "s5"
  },
  {
   "day": "Dimanche",
   "session": null
  }
 ],
 "alternatives": [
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
