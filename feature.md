Fonctionnalités détaillées
Frontend

Interface univers / prompt

Champ texte pour décrire l’univers

Option multimodale : uploader image d’inspiration

Personnages

Tableau des personnages générés

Option pour modifier traits ou nom

Scénario et quêtes

Section texte pour quêtes principales / secondaires

Système de “branching” pour choix joueur

Carte / scènes

Zone visuelle pour afficher les images générées

Drag & drop simple pour déplacer éléments

Dialogues

Interface conversationnelle avec choix multiples

Option audio pour voix des personnages

Export / partage

Export JSON ou fichier ZIP avec assets + scénario

Option partage public ou demo

Backend

Gestion des prompts Gemini 3

Endpoint /generate/universe → génère scénario + personnages

Endpoint /generate/images → génère cartes / scènes

Endpoint /generate/dialogues → génère dialogues avec branching

Orchestration multimodale

Recevoir prompt utilisateur

Appeler Gemini 3 pour texte, images et audio

Sauvegarder assets générés et retourner URLs frontend

Base de données

Tables : users, univers, characters, quests, assets

Caching / latence

Cache les scénarios déjà générés pour accélérer expérience

Streaming Gemini 3 pour réponses temps réel