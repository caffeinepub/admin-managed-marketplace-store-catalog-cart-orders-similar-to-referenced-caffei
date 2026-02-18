import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X, Upload, Loader2 } from 'lucide-react';
import { ExternalBlob } from '../../backend';
import { Progress } from '@/components/ui/progress';

interface ProductMediaUploaderProps {
  imageBlobs: ExternalBlob[];
  onChange: (blobs: ExternalBlob[]) => void;
}

export default function ProductMediaUploader({ imageBlobs, onChange }: ProductMediaUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newBlobs: ExternalBlob[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileId = `${file.name}-${Date.now()}-${i}`;
      
      try {
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(prev => ({ ...prev, [fileId]: percentage }));
        });
        
        newBlobs.push(blob);
      } catch (error) {
        console.error('Failed to upload file:', file.name, error);
      }
    }

    onChange([...imageBlobs, ...newBlobs]);
    setUploading(false);
    setUploadProgress({});
    e.target.value = '';
  };

  const removeBlob = (index: number) => {
    onChange(imageBlobs.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="image-upload" className="cursor-pointer">
          <div className="flex items-center gap-2 p-4 border-2 border-dashed rounded-lg hover:border-primary transition-colors">
            <Upload className="h-5 w-5" />
            <span>Upload Images</span>
          </div>
        </Label>
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploading}
        />
      </div>

      {uploading && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Uploading images...</span>
          </div>
          {Object.entries(uploadProgress).map(([fileId, progress]) => (
            <div key={fileId} className="space-y-1">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground">{Math.round(progress)}%</p>
            </div>
          ))}
        </div>
      )}

      {imageBlobs.length > 0 && (
        <div className="space-y-2">
          <Label>Uploaded Images ({imageBlobs.length})</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {imageBlobs.map((blob, index) => (
              <div key={index} className="relative group">
                <img
                  src={blob.getDirectURL()}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-24 object-cover rounded border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeBlob(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
