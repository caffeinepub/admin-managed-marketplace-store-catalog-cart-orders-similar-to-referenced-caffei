import { useState, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProductById } from '../../hooks/queries/useProducts';
import { useCreateProduct, useUpdateProduct } from '../../hooks/mutations/useAdminProducts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import ImagePicker from '../../components/admin/ImagePicker';
import ProductMediaUploader from '../../components/admin/ProductMediaUploader';
import ProductAudioUploader from '../../components/admin/ProductAudioUploader';
import { LoadingState } from '../../components/feedback/QueryState';
import { ArrowLeft, Loader2 } from 'lucide-react';
import type { Product, Currency } from '../../backend';
import { ExternalBlob } from '../../backend';

export default function ProductEditor() {
  const params = useParams({ strict: false });
  const productId = 'productId' in params ? params.productId : undefined;
  const { data: existingProduct, isLoading } = useGetProductById(productId);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<'usd' | 'eur' | 'gbp'>('usd');
  const [images, setImages] = useState<string[]>([]);
  const [imageBlobs, setImageBlobs] = useState<ExternalBlob[]>([]);
  const [audio, setAudio] = useState<ExternalBlob | undefined>(undefined);
  const [categories, setCategories] = useState('');
  const [active, setActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existingProduct) {
      setTitle(existingProduct.title);
      setDescription(existingProduct.description);
      setPrice((Number(existingProduct.price) / 100).toString());
      
      if (existingProduct.currency.__kind__ === 'usd') setCurrency('usd');
      else if (existingProduct.currency.__kind__ === 'eur') setCurrency('eur');
      else if (existingProduct.currency.__kind__ === 'gbp') setCurrency('gbp');
      
      setImages(existingProduct.images);
      setImageBlobs(existingProduct.imageBlobs || []);
      setAudio(existingProduct.audio);
      setCategories(existingProduct.categories.join(', '));
      setActive(existingProduct.active);
    }
  }, [existingProduct]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!description.trim()) newErrors.description = 'Description is required';
    
    const priceNum = parseFloat(price);
    if (!price || isNaN(priceNum) || priceNum < 0) {
      newErrors.price = 'Valid price is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    const priceInCents = Math.round(parseFloat(price) * 100);
    const currencyObj: Currency = { __kind__: currency, [currency]: null } as Currency;
    
    const productData: Product = {
      id: existingProduct?.id || BigInt(0),
      title: title.trim(),
      description: description.trim(),
      price: BigInt(priceInCents),
      currency: currencyObj,
      images,
      imageBlobs,
      audio,
      categories: categories.split(',').map(c => c.trim()).filter(Boolean),
      active,
    };

    try {
      if (existingProduct) {
        await updateProduct.mutateAsync({ productId: existingProduct.id, product: productData });
      } else {
        await createProduct.mutateAsync(productData);
      }
      navigate({ to: '/admin/products' });
    } catch (error) {
      console.error('Failed to save product:', error);
    }
  };

  if (isLoading && productId) {
    return (
      <div className="container py-8">
        <LoadingState message="Loading product..." />
      </div>
    );
  }

  const isEditing = !!existingProduct;
  const isSaving = createProduct.isPending || updateProduct.isPending;

  return (
    <div className="container py-8 max-w-3xl">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/admin/products' })}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Products
      </Button>

      <Card className="border-border/50 shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="text-2xl">{isEditing ? 'Edit Product' : 'Create Product'}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-base">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Product title"
                className="h-11"
              />
              {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-base">Description *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Product description"
                rows={4}
                className="resize-none"
              />
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price" className="text-base">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="h-11"
                />
                {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency" className="text-base">Currency *</Label>
                <Select value={currency} onValueChange={(val) => setCurrency(val as 'usd' | 'eur' | 'gbp')}>
                  <SelectTrigger id="currency" className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="usd">USD ($)</SelectItem>
                    <SelectItem value="eur">EUR (€)</SelectItem>
                    <SelectItem value="gbp">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="categories" className="text-base">Categories (comma-separated)</Label>
              <Input
                id="categories"
                value={categories}
                onChange={(e) => setCategories(e.target.value)}
                placeholder="Electronics, Accessories"
                className="h-11"
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-base">Uploaded Images</Label>
              <p className="text-sm text-muted-foreground mb-3">Upload product images from your device</p>
              <ProductMediaUploader imageBlobs={imageBlobs} onChange={setImageBlobs} />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-base">Image URLs & Assets</Label>
              <p className="text-sm text-muted-foreground mb-3">Add images via URL or select from available assets</p>
              <ImagePicker images={images} onChange={setImages} />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-base">Product Audio</Label>
              <p className="text-sm text-muted-foreground mb-3">Upload an audio file to play on hover in the store</p>
              <ProductAudioUploader audio={audio} onChange={setAudio} />
            </div>

            <Separator />

            <div className="flex items-center justify-between p-5 border rounded-lg bg-muted/30">
              <div>
                <Label htmlFor="active" className="text-base">Active Status</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  {active ? 'Product is visible in the store' : 'Product is hidden from the store'}
                </p>
              </div>
              <Switch id="active" checked={active} onCheckedChange={setActive} />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={isSaving} className="flex-1 h-11">
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  isEditing ? 'Update Product' : 'Create Product'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: '/admin/products' })}
                className="h-11"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
