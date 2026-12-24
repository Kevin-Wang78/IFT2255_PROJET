
![Java 25](https://img.shields.io/badge/Java-25-orange)
![SQLite](https://img.shields.io/badge/SQLite-Database-blue)

# MonCheminement - Plateforme Personnalisée de Planification des Études 


Application web pour la planification des études d'un étudiant.

## Description

Mon cheminement est une plateforme personnalisée qui planifie les études. En effet, il place l'étudiant au centre, et rassemble la composition d'un parcours, c'est-à-dire des cours, des projets, des postes en laboratoire, des stages, des séminaires, des concours, des équipes de recherche et des organisations partenaires. 

### Points clés

* Organiser le choix des cours pour chaque session de l'étudiant.
* Mettre en avant les tâches à accomplir.
* Participer à des séminaires, des concours et des organisations partenaires.
* Postuler dans des laboratoires et des stages.

---

## Technologies utilisées

### Backend

* Java 25
* Spring Boot
* Javalin

### Frontend

* JavaScript
* React
* CSS3
* HTML5

### Base de données

* SQLite
   
---

## Installation du logiciel

### Prérequis

* Java doit déjà être installé
* Maven doit déjà être installé
* Node.js et npm doivent déjà être installés
* Docker Desktop déjà installé
* Le fichier de SQLite doit être dans le bon endroit

### 1. Démarrer le backend

1. Ouvrir le fichier `Main.java` qui se situe dans le dossier `server`.
2. Cliquer sur le bouton Run.
3. Attendre que le message ci-dessous apparait :
   
`Listening on http://localhost:7070/`

### 2. Démarrer le frontend

Aller au répertoire `monCheminement` et écrire :

`npm run dev`

### 3. Adresse de notre système

Dans un navigateur, ouvrir cette adresse :

`http://localhost:5173/`

---

## Lancement de tests

### Exécution des tests

Pour exécuter les tests unitaires JUnit dans le conteneur Docker, écrire la commande dans `server` :

`mvn test`

Pour exécuter seulement des tests d'une classe en particulier, écrire :

`mvn -Dtest=NomDeLaClasseTest test`

Remplacer NomDeLaClasseTest par le vrai nom de la classe à tester.

---

## Variables d'environnement

Notre projet utilise les variables d'environnement ci-dessous pour configurer les chemins et les adresses des différents serveurs sur différents fichiers.

| Variable         | Description                                                   |
|------------------|---------------------------------------------------------------|
| DATA_PATH        | Définit le chemin vers la base de données SQLite (ift2255.db) |
| VITE_API_BASE_URL| Définit l'adresse de l'API distante                           |
| VITE_BASE_URL    | Définit l'adresse du serveur back-end                         |

---

## Outils d'assistance logicielle 

* Overleaf : utilisé pour la rédaction et la mise en forme du Rapport d'analyse et de conception sous forme de Latex.
* GitHub : utilisé pour l'hébergement du projet, la gestion des versions et le travail collaboratif.
* Visual Studio Code : utilisé pour la rédaction et la modification des fichiers de code et de documentation.
* draw.io : utilisé pour la création des diagrammes de UML du projet.
* PowerPoint : utilisé pour la conception d'interface.
  
---

## Diagrammes de séquence 

Les diagrammes de séquence réalisés à l'aide de l'application de dessin de graphiques draw.io se trouvent dans les liens suivants :
* Chercher un cours et voir son détail: https://app.diagrams.net/#G1ckXSyt_VhtyMhBzMY8i7CDaklc7dWJsq#%7B%22pageId%22%3A%22ZGg_aO-vlzGxgueuIKAO%22%7D
* Ajouter un cours à une session:
https://app.diagrams.net/#G1f2c5ZfjswK840-lxKCLN90lssi__NJQb#%7B%22pageId%22%3A%22XTQJ9ZXplDrcqsMrMXT9%22%7D
* Évaluer la difficulté d'un cours avec des commentaires: 
https://app.diagrams.net/#G1JHlXp-XoDfERmy9m5pR05XVOv8RL_j1-#%7B%22pageId%22%3A%22ybvR2RksyO1B8MFdV8N_%22%7D

---

## Cas d'utilisation implantés

### Configurer son profil académique

1. Ouvrir l'application.
2. Accéder à la création du profil.
3. Entrer les données en lien avec le relevé de notes.
4. Vérifier que les données entrées sont cohérentes.

### Importer un relevé de notes

1. Ouvrir l'application.
2. Cliquer sur le bouton permettant de téléverser le relevé de notes.
3. Vérifier que le relevé est dans le bon format et contient les bonnes informations.

### Chercher un cours et voir son détail

1. Ouvrir l'application.
2. Entrer manuellement les données.
3. Cliquer sur le bouton qui permet de planifier la session.
4. Dans la barre de recherche, écrire le nom du cours en question.
5. Cliquer sur le cours en question pour voir son détail.

### Ajouter un cours à une session

1. Ouvrir l'application.
2. Entrer manuellement les données.
3. Cliquer sur le bouton qui permet de planifier la session.
4. Sélectionner une session.
5. Sélectionner un cours.
6. Vérifier les prérequis.
7. Vérifier les horaires.
8. Ajouter le cours.

### Retirer un cours à une session

1. Ouvrir l'application.
2. Entrer manuellement les données.
3. Sélectionner une session.
4. Voir les cours de cette session.
6. Cliquer sur le bouton permettant de retirer le cours de cette session.

### Évaluer la difficulté d'un cours avec commentaires

1. Ouvrir l'application.
2. Entrer manuellement les données.
3. Cliquer sur le bouton qui permet d'évaluer les cours.
4. Choisir une note entre 1 à 5 pour la difficulté du cours.
5. Écrire un commentaire dans la boîte de texte.
6. Cliquer sur le bouton permettant d'enregistrer l'évaluation.
   
---

## Auteurs

* Jimmy Pham (20347232)
* Noromihanta Raharinivo Raharison (20312477)
* Bing Shi (20088703)
* Kevin Wang (20292635)

---

## Licence

Projet développé dans le cadre du cours de IFT2255 (Génie logiciel) à l'Université de Montréal (UdeM) dans la session d'automne 2026.

---

## Lien de la conception de l'interface

[Conception de l'interface: ](app_demo.pdf)
