'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RestaurantFormData } from '@/app/owner/restaurants/new/page';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MapPin } from 'lucide-react';

interface LocationTabProps {
  formData: RestaurantFormData;
  setFormData: (data: RestaurantFormData) => void;
}

export default function LocationTab({ formData, setFormData }: LocationTabProps) {
  return (
    <div className="space-y-6">
      <Alert>
        <MapPin className="h-4 w-4" />
        <AlertDescription>
          Enter the full address of your restaurant. Make sure to include accurate coordinates
          for map display.
        </AlertDescription>
      </Alert>

      <div className="space-y-2">
        <Label htmlFor="address">Street Address *</Label>
        <Input
          id="address"
          placeholder="123 High Street"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="city">City *</Label>
          <Input
            id="city"
            placeholder="London"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input
            id="country"
            placeholder="United Kingdom"
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="latitude">Latitude *</Label>
          <Input
            id="latitude"
            type="number"
            step="any"
            placeholder="51.5074"
            value={formData.latitude || ''}
            onChange={(e) =>
              setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })
            }
          />
          <p className="text-xs text-slate-500">e.g., 51.5074 for London</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="longitude">Longitude *</Label>
          <Input
            id="longitude"
            type="number"
            step="any"
            placeholder="-0.1278"
            value={formData.longitude || ''}
            onChange={(e) =>
              setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })
            }
          />
          <p className="text-xs text-slate-500">e.g., -0.1278 for London</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="google_maps_url">Google Maps URL</Label>
        <Input
          id="google_maps_url"
          type="url"
          placeholder="https://maps.google.com/..."
          value={formData.google_maps_url}
          onChange={(e) => setFormData({ ...formData, google_maps_url: e.target.value })}
        />
        <p className="text-xs text-slate-500">
          Optional: Link to your restaurant on Google Maps
        </p>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">How to find coordinates:</h4>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Open Google Maps and search for your restaurant</li>
          <li>Right-click on the location pin</li>
          <li>Click on the coordinates to copy them</li>
          <li>Paste the coordinates in the fields above</li>
        </ol>
      </div>
    </div>
  );
}
