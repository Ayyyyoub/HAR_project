# Reconnaissance d'Activité Humaine par Analyse Vidéo

## Description du projet

Système de reconnaissance automatique d'activités humaines dans des flux vidéo utilisant des réseaux de neurones convolutifs 3D. Le projet implémente une solution complète avec un backend FastAPI et un frontend React pour analyser des vidéos et classifier 400 types d'activités humaines différentes.

## Membres du projet

- **BENCHERAIK Abdessamad**
- **EL GHIOUAN Ansam**
- **EL GHIOUAN Israe**
- **MAGHNOUJ Ayoub**

## Technologies utilisées

### Backend
- Python 3.8+
- FastAPI - Framework web moderne
- PyTorch - Deep learning
- TorchVision - Modèles pré-entraînés
- OpenCV - Traitement vidéo
- Uvicorn - Serveur ASGI

### Frontend
- React 18
- TypeScript
- Vite - Build tool
- Tailwind CSS - Styling
- Axios - Client HTTP

### Modèle
- Architecture: R3D-18 (Residual 3D Network)
- Dataset: Kinetics-400
- Nombre de classes: 400 activités humaines
- Pré-entraîné sur plus de 160,000 vidéos

## Fonctionnalités principales

- Upload de vidéos via interface drag-and-drop
- Prévisualisation vidéo avant analyse
- Analyse en temps quasi-réel (4-6 secondes)
- Affichage du Top-5 des prédictions avec niveaux de confiance
- Interface responsive et moderne
- API REST documentée avec Swagger
- Indicateur de statut du backend en temps réel
- Gestion complète des erreurs

## Structure du projet

```
har-project/
├── backend/
│   ├── app.py                    # API FastAPI principale
│   ├── har_model.py              # Classe du modèle HAR
│   ├── requirements.txt          # Dépendances Python
│   └── kinetics_classes.txt      # Liste des 400 classes
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Composant principal
│   │   ├── main.tsx             # Point d'entrée React
│   │   ├── index.css            # Styles globaux
│   │   ├── components/
│   │   │   ├── VideoUploader.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── ResultsDisplay.tsx
│   │   ├── services/
│   │   │   └── api.ts           # Service de communication API
│   │   └── types/
│   │       └── index.ts         # Types TypeScript
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── postcss.config.js
│
└── README.md
```

## Installation et configuration

### Prérequis

- Python 3.8 ou supérieur
- Node.js 16 ou supérieur
- pip (gestionnaire de paquets Python)
- npm (gestionnaire de paquets Node.js)

### Installation du Backend

1. Cloner le repository
```bash
git clone https://github.com/Ayyyyoub/HAR_project
cd har-project/backend
```

2. Créer un environnement virtuel
```bash
python -m venv venv
```

3. Activer l'environnement virtuel
```bash
# Windows
venv\Scripts\activate

# Linux/MacOS
source venv/bin/activate
```

4. Installer les dépendances
```bash
pip install -r requirements.txt
```

5. Lancer le serveur backend
```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

Le backend sera accessible à: `http://127.0.0.1:8000`

Documentation API Swagger: `http://127.0.0.1:8000/docs`

### Installation du Frontend

1. Naviguer vers le dossier frontend
```bash
cd ../frontend
```

2. Installer les dépendances
```bash
npm install
```

3. Lancer le serveur de développement
```bash
npm run dev
```

Le frontend sera accessible à: `http://localhost:3000`

## Utilisation

1. Assurez-vous que le backend est démarré (port 8000)
2. Ouvrez le frontend dans votre navigateur (port 3000)
3. Vérifiez que l'indicateur "Backend Connected" est vert
4. Cliquez sur "Upload Video" ou glissez-déposez une vidéo
5. Prévisualisez la vidéo uploadée
6. Cliquez sur "Analyze Video"
7. Attendez l'analyse (4-6 secondes)
8. Consultez les résultats:
   - Prédiction principale avec niveau de confiance
   - Top-5 des activités détectées
   - Barres de progression colorées

## API Endpoints

### GET /health
Vérification de l'état du serveur

**Réponse:**
```json
{
  "status": "healthy"
}
```

### POST /predict
Analyse d'une vidéo et prédiction d'activité

**Paramètres:**
- `file` (multipart/form-data): Fichier vidéo à analyser

**Réponse:**
```json
{
  "predictions": [
    {
      "action": "javelin throw",
      "confidence": 0.8632
    },
    {
      "action": "high jump",
      "confidence": 0.0591
    },
    ...
  ]
}
```

### Exemple de requête cURL

```bash
curl -X 'POST' \
  'http://127.0.0.1:8000/predict' \
  -H 'accept: application/json' \
  -H 'Content-Type: multipart/form-data' \
  -F 'file=@video.mp4'
```

## Formats vidéo supportés

- MP4 (.mp4)
- AVI (.avi)
- MOV (.mov)
- WebM (.webm)
- MKV (.mkv)

Taille maximale recommandée: 100 MB

## Architecture technique

### Pipeline de traitement

1. **Upload** - Réception de la vidéo côté serveur
2. **Extraction** - Échantillonnage de 16 frames uniformément espacées
3. **Prétraitement** - Resize à 128px, crop central 112x112, normalisation
4. **Inférence** - Propagation à travers le réseau R3D-18
5. **Post-traitement** - Application de softmax et extraction du Top-5
6. **Réponse** - Retour des prédictions au format JSON

### Modèle R3D-18

- Type: Réseau de neurones convolutif 3D résiduel
- Entrée: Tenseur [1, 3, 16, 112, 112]
  - Batch: 1
  - Canaux: 3 (RGB)
  - Frames: 16
  - Dimensions: 112x112 pixels
- Sortie: Vecteur de 400 logits
- Activation: Softmax pour probabilités

### Communication Frontend-Backend

- Protocol: HTTP REST
- Format: JSON
- Upload: multipart/form-data
- CORS: Activé (allow_origins="*")

## Performance

- Temps de traitement moyen: 4-6 secondes (CPU)
- Temps d'inférence: 2-3 secondes
- Prétraitement: 0.5-1 seconde
- Upload: Variable selon la taille du fichier

Note: L'utilisation d'un GPU réduirait significativement le temps d'inférence.

## Classes d'activités

Le modèle peut reconnaître 400 classes d'activités incluant:

**Sports:**
- Basketball, Football, Tennis, Natation, Gymnastique
- Lancer de javelot, Saut en hauteur, Course, etc.

**Activités quotidiennes:**
- Marcher, Courir, S'asseoir, Cuisiner
- Se brosser les dents, Laver la vaisselle, etc.

**Interactions:**
- Serrer la main, Étreindre, Applaudir
- Jouer d'un instrument, Danser, etc.

**Liste complète:** Voir `backend/kinetics_classes.txt`

## Limitations connues

- Confusion possible entre activités avec mouvements similaires
- Fenêtre temporelle limitée (16 frames, environ 0.5 seconde)
- Résolution spatiale réduite (112x112 pixels)
- Sensibilité à l'angle de vue et aux conditions d'éclairage
- Pas de fine-tuning pour domaines spécifiques

## Dépendances

### Backend (requirements.txt)

```
fastapi==0.109.0
uvicorn[standard]==0.27.0
python-multipart==0.0.6
torch==2.1.2
torchvision==0.16.2
opencv-python==4.9.0.80
numpy==1.24.3
```

### Frontend (package.json)

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.5"
  },
  "devDependencies": {
    "@types/react": "^18.2.48",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.33",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.12"
  }
}
```

## Tests

### Tester l'API avec Swagger

1. Ouvrir `http://127.0.0.1:8000/docs`
2. Cliquer sur l'endpoint `/predict`
3. Cliquer sur "Try it out"
4. Uploader une vidéo
5. Cliquer sur "Execute"
6. Voir la réponse JSON

### Tester avec cURL

```bash
curl -X POST "http://127.0.0.1:8000/predict" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test_video.mp4"
```

## Références

- **Dataset:** Kinetics-400 - https://www.deepmind.com/open-source/kinetics
- **Article:** Carreira & Zisserman (2017) - https://arxiv.org/pdf/1705.06950.pdf
- **PyTorch:** https://pytorch.org/
- **FastAPI:** https://fastapi.tiangolo.com/
- **React:** https://react.dev/

## Licence

Ce projet a été développé dans le cadre du cours de Traitement Vidéo et Vision par Ordinateur.
