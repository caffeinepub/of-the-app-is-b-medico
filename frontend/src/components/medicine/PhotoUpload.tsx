import { useState, useRef } from 'react';
import { Camera, Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PhotoUploadProps {
  photoUrl?: string;
  onPhotoChange: (url: string | undefined, file?: File) => void;
}

export default function PhotoUpload({ photoUrl, onPhotoChange }: PhotoUploadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      onPhotoChange(url, file);
      setIsLoading(false);
    };
    reader.onerror = () => setIsLoading(false);
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  return (
    <div className="space-y-3">
      {photoUrl ? (
        <div className="relative w-full h-40 rounded-2xl overflow-hidden bg-muted">
          <img src={photoUrl} alt="Medicine" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onPhotoChange(undefined)}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center shadow-soft"
          >
            <X className="w-4 h-4 text-foreground" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-32 rounded-2xl border-2 border-dashed border-border hover:border-mint/50 bg-muted/30 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200"
        >
          {isLoading ? (
            <div className="w-8 h-8 border-2 border-mint border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <ImageIcon className="w-8 h-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground font-medium">Tap to add photo</p>
            </>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 h-11 rounded-xl text-base"
        >
          <Upload className="w-4 h-4 mr-2" /> Gallery
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (fileInputRef.current) {
              fileInputRef.current.accept = 'image/*';
              fileInputRef.current.capture = 'environment';
              fileInputRef.current.click();
            }
          }}
          className="flex-1 h-11 rounded-xl text-base"
        >
          <Camera className="w-4 h-4 mr-2" /> Camera
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
}
