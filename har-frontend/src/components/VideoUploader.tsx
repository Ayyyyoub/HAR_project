import React, { useRef, useState } from 'react';

interface VideoUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

/**
 * Composant React qui fournit une interface pour le téléversement de vidéos.
 * Il prend en charge le glisser-déposer (drag-and-drop) ainsi qu'un sélecteur de fichier classique.
 */
export const VideoUploader: React.FC<VideoUploaderProps> = ({ onFileSelect, selectedFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  // État pour le feedback visuel lors du survol d'un fichier.
  const [isDragging, setIsDragging] = useState(false);
  // État pour stocker l'URL de l'aperçu local de la vidéo.
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Gère l'événement de survol d'un fichier sur la zone de dépôt.
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  // Gère la sortie d'un fichier de la zone de dépôt.
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  // Gère le dépôt d'un fichier dans la zone.
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    // On s'assure qu'un fichier a été déposé et que c'est une vidéo.
    if (files.length > 0 && files[0].type.startsWith('video/')) {
      handleFile(files[0]);
    }
  };

  // Gère la sélection d'un fichier via l'input de type 'file'.
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  /**
   * Fonction centrale pour traiter le fichier sélectionné.
   * Elle met à jour l'état du composant parent et génère une URL pour l'aperçu.
   */
  const handleFile = (file: File) => {
    onFileSelect(file); // Notifie le composant parent du nouveau fichier.
    const url = URL.createObjectURL(file); // Crée une URL locale pour la prévisualisation.
    setPreviewUrl(url);
  };

  // Déclenche le clic sur l'input de fichier caché.
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  // Formate la taille du fichier pour un affichage lisible.
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-all duration-200 ease-in-out
          ${isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="flex flex-col items-center space-y-3">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>

          <div>
            <p className="text-lg font-medium text-gray-700">
              Cliquez pour téléverser ou glissez-déposez
            </p>
            <p className="text-sm text-gray-500 mt-1">
              MP4, AVI, MOV (max. 100Mo)
            </p>
          </div>
        </div>
      </div>

      {selectedFile && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 rounded flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-gray-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>
          </div>

          {previewUrl && (
            <video
              src={previewUrl}
              controls
              className="w-full rounded-lg max-h-60 bg-black"
            />
          )}
        </div>
      )}
    </div>
  );
};