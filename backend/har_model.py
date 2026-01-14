import torch
import cv2
import numpy as np
from torchvision.models.video import r3d_18, R3D_18_Weights
from torchvision.transforms import Compose, Lambda
from torchvision.transforms._transforms_video import NormalizeVideo

# Sélection du périphérique de calcul : GPU si disponible pour accélérer les calculs, sinon CPU.
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# Chargement du modèle R3D-18 pré-entraîné sur le jeu de données Kinetics-400.
# Le modèle est placé en mode évaluation (.eval()) car nous ne faisons que de l'inférence.
weights = R3D_18_Weights.KINETICS400_V1
model = r3d_18(weights=weights).to(DEVICE).eval()
CLASSES = weights.meta["categories"]

# Pipeline de transformation des frames vidéo.
# Indispensable pour que les données d'entrée correspondent à ce que le modèle a vu pendant son entraînement.
transform = Compose([
    # 1. Normalise les valeurs des pixels de [0, 255] à [0.0, 1.0].
    Lambda(lambda x: x / 255.0),
    # 2. Normalise le tenseur vidéo avec la moyenne et l'écart-type spécifiques à Kinetics.
    NormalizeVideo(
        mean=[0.43216, 0.394666, 0.37645],
        std=[0.22803, 0.22145, 0.216989]
    ),
])


def load_video(video_path, num_frames=16, size=112):
    """
    Charge une vidéo, l'échantillonne et la prétraite pour la rendre compatible avec le modèle R3D-18.
    
    Args:
        video_path (str): Chemin d'accès au fichier vidéo.
        num_frames (int): Nombre de frames à extraire uniformément de la vidéo.
        size (int): La taille (hauteur et largeur) à laquelle chaque frame doit être redimensionnée.
    
    Returns:
        torch.Tensor: Un tenseur PyTorch de dimensions (C, T, H, W), prêt pour le modèle.
    """
    cap = cv2.VideoCapture(video_path)
    frames = []
    
    try:
        # Tente d'extraire `num_frames` images de la vidéo.
        while len(frames) < num_frames:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Conversion de l'espace colorimétrique BGR (utilisé par OpenCV) vers RGB.
            frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            # Redimensionnement de chaque frame à la taille attendue par le modèle.
            frame = cv2.resize(frame, (size, size))
            frames.append(frame)
    finally:
        cap.release()
    
    if not frames:
        raise RuntimeError("Impossible de lire la vidéo ou la vidéo est vide.")
    
    # Si la vidéo est plus courte que `num_frames`, on duplique les frames existantes
    # pour atteindre le nombre requis.
    if len(frames) < num_frames:
        frames_to_add = num_frames - len(frames)
        # Ajoute les frames manquantes en bouclant sur les frames déjà extraites
        frames.extend(frames[:frames_to_add])

    # Conversion de la liste de frames en un tenseur PyTorch.
    # La permutation est cruciale pour passer de (T, H, W, C) à (C, T, H, W),
    # le format attendu par les modèles vidéo PyTorch.
    video_tensor = torch.from_numpy(np.stack(frames))
    video_tensor = video_tensor.permute(3, 0, 1, 2).float()
    
    return video_tensor


@torch.inference_mode()
def predict(video_path, topk=5):
    """
    Analyse une vidéo et prédit les 'topk' actions les plus probables.
    
    Args:
        video_path (str): Chemin d'accès au fichier vidéo à analyser.
        topk (int): Le nombre de prédictions les plus probables à retourner.
    
    Returns:
        list: Une liste de dictionnaires, chacun contenant une 'action' et sa 'confidence'.
    """
    # 1. Charger et prétraiter la vidéo pour obtenir un tenseur.
    video_tensor = load_video(video_path)
    
    # 2. Appliquer les transformations de normalisation.
    video_tensor = transform(video_tensor)
    
    # 3. Ajouter une dimension "batch" (N=1) et envoyer le tenseur sur le bon périphérique (CPU/GPU).
    # Le modèle attend un lot (batch) de vidéos, même s'il n'y en a qu'une.
    video_batch = video_tensor.unsqueeze(0).to(DEVICE)
    
    # 4. Exécuter l'inférence du modèle.
    logits = model(video_batch)
    
    # 5. Convertir les logits en probabilités via une fonction softmax.
    probabilities = torch.softmax(logits, dim=1)[0]
    
    # 6. Obtenir les 'topk' indices et valeurs les plus élevés.
    top_probs, top_indices = probabilities.topk(topk)
    
    # 7. Formater les résultats en associant les noms des classes aux probabilités.
    return [
        {
            "action": CLASSES[i],
            "confidence": float(v)
        }
        for v, i in zip(top_probs, top_indices)
    ]