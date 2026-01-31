Workflow complet

L’utilisateur décrit son univers

Exemple : “Monde médiéval fantastique avec dragons et guildes de voleurs”

Appel Gemini 3 – Génération univers

Gemini 3 crée :

Scénario initial

Personnages principaux

Première quête

Appel Gemini 3 – Génération cartes / scènes

Génération d’images pour les lieux principaux

Appel Gemini 3 – Dialogues interactifs

Génération de dialogues pour quêtes et personnages

Frontend

Affiche scénario, dialogues, cartes et personnages

Permet modifications ou ajout de nouvelles quêtes

Sauvegarde / Export

Backend stocke toutes les données et assets

Export pour partage ou intégration dans moteur de jeu

Pipeline visuel (Workflow)
Utilisateur
   ↓ prompt univers
Frontend → Backend → Gemini 3 API
   ↓ scenario + personnages
Frontend affiche texte
   ↓ prompt images cartes
Backend → Gemini 3 API
   ↓ URLs images
Frontend affiche cartes/scènes
   ↓ prompt dialogues
Backend → Gemini 3 API
   ↓ dialogues + audio
Frontend interactif temps réel
   ↓ modifications / ajout quêtes
Backend sauvegarde / export
