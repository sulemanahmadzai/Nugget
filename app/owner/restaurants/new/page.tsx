'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Save, Eye, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import BasicInfoTab from '@/components/owner/restaurant-form/BasicInfoTab';
import LocationTab from '@/components/owner/restaurant-form/LocationTab';
import OpeningHoursTab from '@/components/owner/restaurant-form/OpeningHoursTab';
import AmenitiesTab from '@/components/owner/restaurant-form/AmenitiesTab';

interface DayHours {
  open: string;
  close: string;
  closed?: boolean;
}

interface OpeningTimes {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
}

export interface RestaurantFormData {
  name: string;
  cuisine: string;
  description: string;
  phone: string;
  price_level: number;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  image_url: string;
  website_url: string;
  google_maps_url: string;
  opening_times: OpeningTimes;
  family_friendly: boolean;
  kids_menu: boolean;
  high_chairs: boolean;
  wheelchair_access: boolean;
  outdoor_seating: boolean;
  changing_table: boolean;
  vegetarian_options: boolean;
  vegan_options: boolean;
  gluten_free_options: boolean;
  dog_friendly: boolean;
  playground_nearby: boolean;
  quick_service: boolean;
  good_for_groups: boolean;
  air_conditioning: boolean;
  baby_change_mens: boolean;
  baby_change_unisex: boolean;
  baby_change_womens: boolean;
  buzzy: boolean;
  free_kids_meal: boolean;
  friendly_staff: boolean;
  fun_quirky: boolean;
  games_available: boolean;
  halal: boolean;
  healthy_options: boolean;
  kids_coloring: boolean;
  kids_play_space: boolean;
  kids_potty_toilet: boolean;
  kosher: boolean;
  one_pound_kids_meal: boolean;
  posh: boolean;
  pram_storage: boolean;
  relaxed: boolean;
  small_plates: boolean;
  takeaway: boolean;
  teen_favourite: boolean;
  tourist_attraction_nearby: boolean;
  visible: boolean;
}

const initialFormData: RestaurantFormData = {
  name: '',
  cuisine: '',
  description: '',
  phone: '',
  price_level: 2,
  address: '',
  city: '',
  country: 'United Kingdom',
  latitude: 0,
  longitude: 0,
  image_url: '',
  website_url: '',
  google_maps_url: '',
  opening_times: {},
  family_friendly: false,
  kids_menu: false,
  high_chairs: false,
  wheelchair_access: false,
  outdoor_seating: false,
  changing_table: false,
  vegetarian_options: false,
  vegan_options: false,
  gluten_free_options: false,
  dog_friendly: false,
  playground_nearby: false,
  quick_service: false,
  good_for_groups: false,
  air_conditioning: false,
  baby_change_mens: false,
  baby_change_unisex: false,
  baby_change_womens: false,
  buzzy: false,
  free_kids_meal: false,
  friendly_staff: false,
  fun_quirky: false,
  games_available: false,
  halal: false,
  healthy_options: false,
  kids_coloring: false,
  kids_play_space: false,
  kids_potty_toilet: false,
  kosher: false,
  one_pound_kids_meal: false,
  posh: false,
  pram_storage: false,
  relaxed: false,
  small_plates: false,
  takeaway: false,
  teen_favourite: false,
  tourist_attraction_nearby: false,
  visible: true,
};

export default function AddRestaurantPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState<RestaurantFormData>(initialFormData);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [validationDialogOpen, setValidationDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const validateForm = (): string[] => {
    const errors: string[] = [];

    if (!formData.name.trim()) {
      errors.push('Restaurant name is required');
    }
    if (!formData.cuisine.trim()) {
      errors.push('Cuisine type is required');
    }
    if (!formData.address.trim()) {
      errors.push('Address is required');
    }
    if (!formData.city.trim()) {
      errors.push('City is required');
    }
    if (formData.latitude === 0 || formData.longitude === 0) {
      errors.push('Please set the restaurant location on the map (Location tab)');
    }

    return errors;
  };

  const handleSave = async (publish: boolean) => {
    console.log('handleSave called with publish:', publish);
    console.log('Current user:', user);
    console.log('Form data:', formData);

    const errors = validateForm();
    console.log('Validation errors:', errors);

    if (errors.length > 0) {
      setValidationErrors(errors);
      setValidationDialogOpen(true);
      return;
    }

    if (!user) {
      console.error('No user found!');
      toast({
        title: 'Error',
        description: 'You must be logged in to create a restaurant',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    console.log('Starting save process...');

    try {
      const slug = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const dataToSave = {
        ...formData,
        slug,
        visible: publish,
        city: formData.city.trim() || null,
        country: formData.country.trim() || null,
        phone: formData.phone.trim() || null,
        description: formData.description.trim() || null,
        image_url: formData.image_url.trim() || null,
        website_url: formData.website_url.trim() || null,
        google_maps_url: formData.google_maps_url.trim() || null,
      };

      console.log('Data to save:', dataToSave);

      const { data: restaurant, error: restaurantError } = await supabase
        .from('restaurants')
        .insert([dataToSave])
        .select()
        .single();

      if (restaurantError) {
        console.error('Restaurant insert error:', restaurantError);
        throw restaurantError;
      }

      console.log('Restaurant created:', restaurant);

      const ownershipData = {
        owner_id: user.id,
        restaurant_id: restaurant.id,
        is_primary_owner: true,
        verified: true,
      };
      console.log('Creating ownership record:', ownershipData);

      const { error: ownershipError } = await supabase
        .from('restaurant_ownership')
        .insert(ownershipData);

      if (ownershipError) {
        console.error('Ownership insert error:', ownershipError);
        throw ownershipError;
      }

      console.log('Ownership record created');

      const { error: analyticsError } = await supabase
        .from('restaurant_analytics')
        .insert({
          restaurant_id: restaurant.id,
          date: new Date().toISOString().split('T')[0],
          views: 0,
        });

      if (analyticsError) {
        console.error('Analytics insert error:', analyticsError);
      }

      console.log('Restaurant saved successfully, redirecting...');

      toast({
        title: 'Success',
        description: `Restaurant ${publish ? 'published' : 'saved as draft'} successfully`,
      });

      router.push('/owner/restaurants');
    } catch (error: any) {
      console.error('Error saving restaurant:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save restaurant',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/owner/restaurants">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Add New Restaurant</h1>
            <p className="text-slate-600 mt-1">Fill in the details to list your restaurant</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Restaurant Information</CardTitle>
          <CardDescription>
            Complete all sections to create a detailed listing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="location">Location</TabsTrigger>
              <TabsTrigger value="hours">Opening Hours</TabsTrigger>
              <TabsTrigger value="amenities">Amenities</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-6">
              <BasicInfoTab formData={formData} setFormData={setFormData} />
            </TabsContent>

            <TabsContent value="location" className="space-y-6">
              <LocationTab formData={formData} setFormData={setFormData} />
            </TabsContent>

            <TabsContent value="hours" className="space-y-6">
              <OpeningHoursTab formData={formData} setFormData={setFormData} />
            </TabsContent>

            <TabsContent value="amenities" className="space-y-6">
              <AmenitiesTab formData={formData} setFormData={setFormData} />
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 mt-8 pt-6 border-t border-slate-200">
            <Button
              variant="outline"
              onClick={() => handleSave(false)}
              disabled={saving}
              className="flex-1"
            >
              <Save className="mr-2 h-4 w-4" />
              Save as Draft
            </Button>
            <Button
              onClick={() => handleSave(true)}
              disabled={saving}
              className="flex-1 bg-[#8dbf65] hover:bg-[#7aaa56]"
            >
              <Eye className="mr-2 h-4 w-4" />
              {saving ? 'Publishing...' : 'Publish Restaurant'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={validationDialogOpen} onOpenChange={setValidationDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              Missing Required Information
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>Please complete the following required fields before publishing:</p>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                {validationErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setValidationDialogOpen(false)}>
              Got it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
