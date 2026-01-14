from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import shutil
from pathlib import Path
import har_model

app = FastAPI(title="HAR API", version="0.1.0")

# Configuration CORS pour permettre les requêtes depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dossier pour stocker temporairement les vidéos uploadées
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


@app.post("/predict")
async def predict_action(file: UploadFile = File(...)):
    """
    Point de terminaison principal pour la prédiction d'action à partir d'un fichier vidéo.
    Il gère la réception du fichier, sa validation, l'appel au modèle et le nettoyage.
    """
    # S'assurer que le fichier téléversé est bien une vidéo.
    if not file.content_type.startswith("video/"):
        raise HTTPException(
            status_code=400,
            detail="Type de fichier non valide. Seuls les formats vidéo sont acceptés."
        )
    
    # Chemin temporaire pour stocker la vidéo le temps de l'analyse.
    video_path = UPLOAD_DIR / file.filename
    
    try:
        # Sauvegarde la vidéo reçue sur le disque.
        with video_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Appel du modèle de prédiction sur le fichier vidéo sauvegardé.
        predictions = har_model.predict(str(video_path), topk=5)
        
        return {"predictions": predictions}
    
    except Exception as e:
        # Gérer les erreurs potentielles durant la prédiction.
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors de l'analyse de la vidéo: {str(e)}"
        )
    
    finally:
        # Action essentielle : supprimer la vidéo temporaire après la prédiction
        # pour libérer de l'espace disque.
        if video_path.exists():
            video_path.unlink()


@app.get("/")
async def root():
    """Endpoint racine pour vérifier que l'API fonctionne"""
    return {
        "message": "HAR API - Human Activity Recognition",
        "model": "R3D-18",
        "dataset": "Kinetics-400",
        "classes": 400
    }


@app.get("/health")
async def health_check():
    """Endpoint de santé"""
    return {"status": "healthy"}