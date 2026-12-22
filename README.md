
![Java 25](https://img.shields.io/badge/Java-25-orange)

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
* Le fichier de SQLite doit être dans le bon endroit

### 1. Démarrer le backend

Aller au répertoire `server` et écrire `java -cp "target\classes;target\dependency\*" org.udem.ift2255.Main`

### 2. Démarrer le frontend

Aller au répertoire `monCheminement` et écrire `npm run dev`

### 3. Adresse de notre système

Dans un navigatuer, ouvrir cette adresse `http://localhost:5173/`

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
* PowerPoint : utilisé pour la conception d'interface

---

## Cas d'utilisation implantés 

* Chercher un cours et voir son détail
* Ajouter un cours à une session 
* Importer un relevé de notes
* Évaluer la difficulté d'un cours avec des commentaires
* Configurer son profil académique 
* Retirer un cours d'une session

---

## Diagrammes de séquence 

Les diagrammes de séquence réalisés à l'aide de l'application de dessin de graphiques draw.io se trouvent dans les liens suivants :
* https://app.diagrams.net/#G1ckXSyt_VhtyMhBzMY8i7CDaklc7dWJsq#%7B%22pageId%22%3A%22ZGg_aO-vlzGxgueuIKAO%22%7D
* https://app.diagrams.net/#G1f2c5ZfjswK840-lxKCLN90lssi__NJQb#%7B%22pageId%22%3A%22XTQJ9ZXplDrcqsMrMXT9%22%7D
* https://app.diagrams.net/#G1JHlXp-XoDfERmy9m5pR05XVOv8RL_j1-#%7B%22pageId%22%3A%22ybvR2RksyO1B8MFdV8N_%22%7D

---

## État d'avancement

### À faire
* Implémenter le frontend.
* Implémenter le backend avec Spring Boot et Java.
* Mettre en place la base de données MySQL.
* Relier les différentes composantes de l'application.

---

## Auteurs

* Jimmy Pham (20347232)
* Noromihanta Raharinivo Raharison (20312477)
* Bing Shi (20088703)
* Kevin Wang (20292635)

---

## Répartition des tâches 

* Jimmy Pham : Réalisation des diagrammes des trois niveaux du modèle C4, correction du français dans le rapport, 
* Noromihanta Raharinivo Raharison : Correction du français dans le rapport, gestion des questions, réalisation des diagrammes de flux d'activité, réalisation des différents tests pour notre système
* Bing Shi : Conception d'interface, réalisation du diagramme de cas d'utilisation, réalisation des diagrammes de flux d'activité, simplification des fonctionnalités du prototype, réalisation du diagramme de classes, implémentation de l'architecture logicielle
* Kevin Wang : Grande partie de la rédaction du rapport d'analyse, réalisation d'un des diagrammes de flux d'activité, gestion des questions, réalisation du diagramme de classes, réalisation du modèle de données, début de réalisation de la programmation (frontend)

---

## Licence

Projet développé dans le cadre du cours de IFT2255 (Génie logiciel) à l'Université de Montréal (UdeM) dans la session d'automne 2026.

---

## Lien de la conception de l'interface

[Conception de l'interface: ](app_demo.pdf)
