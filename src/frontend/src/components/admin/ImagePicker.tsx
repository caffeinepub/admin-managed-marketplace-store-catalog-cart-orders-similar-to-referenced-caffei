import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Plus } from 'lucide-react';

interface ImagePickerProps {
  images: string[];
  onChange: (images: string[]) => void;
}

const AVAILABLE_ASSETS = [
  '/assets/generated/store-logo.dim_512x512.png',
  '/assets/generated/store-hero.dim_1600x600.png',
];

export default function ImagePicker({ images, onChange }: ImagePickerProps) {
  const [newImageUrl, setNewImageUrl] = useState('');

  const addImage = () => {
    if (newImageUrl.trim()) {
      onChange([...images, newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const addAsset = (assetUrl: string) => {
    if (!images.includes(assetUrl)) {
      onChange([...images, assetUrl]);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Image URLs</Label>
        <div className="flex gap-2 mt-2">
          <Input
            placeholder="Enter image URL"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImage())}
          />
          <Button type="button" onClick={addImage} size="sm">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {images.length > 0 && (
        <div className="space-y-2">
          <Label>Current Images</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((url, index) => (
              <div key={index} className="relative group">
                <img
                  src={url}
                  alt={`Product ${index + 1}`}
                  className="w-full h-24 object-cover rounded border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeImage(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <Label>Available Assets</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
          {AVAILABLE_ASSETS.map((asset) => (
            <button
              key={asset}
              type="button"
              onClick={() => addAsset(asset)}
              className="relative group cursor-pointer"
              disabled={images.includes(asset)}
            >
              <img
                src={asset}
                alt="Asset"
                className="w-full h-24 object-cover rounded border hover:border-primary transition-colors"
              />
              {images.includes(asset) && (
                <div className="absolute inset-0 bg-black/50 rounded flex items-center justify-center text-white text-xs">
                  Added
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
