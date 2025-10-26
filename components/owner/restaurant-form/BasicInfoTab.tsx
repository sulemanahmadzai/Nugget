'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { RestaurantFormData } from '@/app/owner/restaurants/new/page';

interface BasicInfoTabProps {
  formData: RestaurantFormData;
  setFormData: (data: RestaurantFormData) => void;
}

export default function BasicInfoTab({ formData, setFormData }: BasicInfoTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="name">Restaurant Name *</Label>
          <Input
            id="name"
            placeholder="e.g., The Family Kitchen"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cuisine">Cuisine Type *</Label>
          <Input
            id="cuisine"
            placeholder="e.g., Italian, British, Japanese"
            value={formData.cuisine}
            onChange={(e) => setFormData({ ...formData, cuisine: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Tell families what makes your restaurant special..."
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={4}
          className="resize-none"
        />
        <p className="text-xs text-slate-500">
          {formData.description.length} characters
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+44 20 1234 5678"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="price_level">Price Level</Label>
          <Select
            value={formData.price_level.toString()}
            onValueChange={(value) =>
              setFormData({ ...formData, price_level: parseInt(value) })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">$ - Budget Friendly</SelectItem>
              <SelectItem value="2">$$ - Moderate</SelectItem>
              <SelectItem value="3">$$$ - Expensive</SelectItem>
              <SelectItem value="4">$$$$ - Fine Dining</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="website_url">Website URL</Label>
          <Input
            id="website_url"
            type="url"
            placeholder="https://www.yourrestaurant.com"
            value={formData.website_url}
            onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="image_url">Hero Image URL</Label>
          <Input
            id="image_url"
            type="url"
            placeholder="https://example.com/image.jpg"
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
          />
        </div>
      </div>

      {formData.image_url && (
        <div className="space-y-2">
          <Label>Image Preview</Label>
          <div className="relative w-full h-48 bg-slate-100 rounded-lg overflow-hidden">
            <img
              src={formData.image_url}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = '';
                e.currentTarget.alt = 'Invalid image URL';
              }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
        <div className="flex-1">
          <Label htmlFor="visible" className="cursor-pointer font-semibold">
            Publish Immediately
          </Label>
          <p className="text-sm text-slate-600 mt-1">
            Make this restaurant visible to the public right away
          </p>
        </div>
        <Switch
          id="visible"
          checked={formData.visible}
          onCheckedChange={(checked) => setFormData({ ...formData, visible: checked })}
        />
      </div>
    </div>
  );
}
