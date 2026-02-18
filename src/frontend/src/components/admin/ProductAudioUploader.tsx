import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, X, Play, Pause, Loader2 } from 'lucide-react';
import { ExternalBlob } from '../../backend';
import { Progress } from '@/components/ui/progress';

interface ProductAudioUploaderProps {
  audio: ExternalBlob | undefined;
  onChange: (audio: ExternalBlob | undefined) => void;
}

export default function ProductAudioUploader({ audio, onChange }: ProductAudioUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });
      
      onChange(blob);
    } catch (error) {
      console.error('Failed to upload audio:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleRemove = () => {
    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
    }
    setIsPlaying(false);
    onChange(undefined);
  };

  const togglePlayback = () => {
    if (!audio) return;

    if (!audioElement) {
      const newAudio = new Audio(audio.getDirectURL());
      newAudio.addEventListener('ended', () => setIsPlaying(false));
      setAudioElement(newAudio);
      newAudio.play();
      setIsPlaying(true);
    } else {
      if (isPlaying) {
        audioElement.pause();
        setIsPlaying(false);
      } else {
        audioElement.play();
        setIsPlaying(true);
      }
    }
  };

  return (
    <div className="space-y-4">
      {!audio ? (
        <div>
          <Label htmlFor="audio-upload" className="cursor-pointer">
            <div className="flex items-center gap-2 p-4 border-2 border-dashed rounded-lg hover:border-primary transition-colors">
              <Upload className="h-5 w-5" />
              <span>Upload Audio File</span>
            </div>
          </Label>
          <input
            id="audio-upload"
            type="file"
            accept="audio/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Label>Audio File Attached</Label>
          <div className="flex items-center gap-2 p-4 border rounded-lg bg-muted/50">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={togglePlayback}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <span className="text-sm flex-1">Audio file ready</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {uploading && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Uploading audio...</span>
          </div>
          <Progress value={uploadProgress} className="h-2" />
          <p className="text-xs text-muted-foreground">{Math.round(uploadProgress)}%</p>
        </div>
      )}
    </div>
  );
}
