'use client';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RestaurantFormData } from '@/app/owner/restaurants/new/page';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface AmenitiesTabProps {
  formData: RestaurantFormData;
  setFormData: (data: RestaurantFormData) => void;
}

export default function AmenitiesTab({ formData, setFormData }: AmenitiesTabProps) {
  const amenityCategories = [
    {
      title: 'Family Features',
      items: [
        { key: 'family_friendly', label: 'Family Friendly' },
        { key: 'kids_menu', label: 'Kids Menu Available' },
        { key: 'high_chairs', label: 'High Chairs' },
        { key: 'changing_table', label: 'Baby Changing Table' },
        { key: 'baby_change_mens', label: "Baby Change (Men's Room)" },
        { key: 'baby_change_womens', label: "Baby Change (Women's Room)" },
        { key: 'baby_change_unisex', label: 'Baby Change (Unisex)' },
        { key: 'pram_storage', label: 'Pram Storage' },
        { key: 'kids_coloring', label: 'Kids Coloring Activities' },
        { key: 'kids_play_space', label: 'Kids Play Space' },
        { key: 'kids_potty_toilet', label: 'Kids Potty/Toilet' },
        { key: 'games_available', label: 'Games Available' },
        { key: 'free_kids_meal', label: 'Free Kids Meal' },
        { key: 'one_pound_kids_meal', label: '£1 Kids Meal' },
        { key: 'teen_favourite', label: 'Teen Favourite' },
      ],
    },
    {
      title: 'Dietary Options',
      items: [
        { key: 'vegetarian_options', label: 'Vegetarian Options' },
        { key: 'vegan_options', label: 'Vegan Options' },
        { key: 'gluten_free_options', label: 'Gluten-Free Options' },
        { key: 'halal', label: 'Halal' },
        { key: 'kosher', label: 'Kosher' },
        { key: 'healthy_options', label: 'Healthy Options' },
        { key: 'small_plates', label: 'Small Plates/Tapas' },
      ],
    },
    {
      title: 'Accessibility & Comfort',
      items: [
        { key: 'wheelchair_access', label: 'Wheelchair Accessible' },
        { key: 'outdoor_seating', label: 'Outdoor Seating' },
        { key: 'air_conditioning', label: 'Air Conditioning' },
        { key: 'dog_friendly', label: 'Dog Friendly' },
      ],
    },
    {
      title: 'Service & Atmosphere',
      items: [
        { key: 'quick_service', label: 'Quick Service' },
        { key: 'good_for_groups', label: 'Good for Groups' },
        { key: 'friendly_staff', label: 'Friendly Staff' },
        { key: 'takeaway', label: 'Takeaway Available' },
        { key: 'buzzy', label: 'Buzzy Atmosphere' },
        { key: 'relaxed', label: 'Relaxed Atmosphere' },
        { key: 'posh', label: 'Upscale/Posh' },
        { key: 'fun_quirky', label: 'Fun & Quirky' },
      ],
    },
    {
      title: 'Location Features',
      items: [
        { key: 'playground_nearby', label: 'Playground Nearby' },
        { key: 'tourist_attraction_nearby', label: 'Tourist Attraction Nearby' },
      ],
    },
  ];

  const toggleAmenity = (key: string) => {
    setFormData({
      ...formData,
      [key]: !(formData as any)[key],
    });
  };

  return (
    <div className="space-y-6">
      <div className="p-4 bg-slate-50 rounded-lg">
        <p className="text-sm text-slate-700">
          Select all amenities and features that apply to your restaurant. This helps families
          find exactly what they're looking for.
        </p>
      </div>

      <Accordion type="multiple" className="w-full" defaultValue={['item-0', 'item-1']}>
        {amenityCategories.map((category, categoryIndex) => (
          <AccordionItem key={categoryIndex} value={`item-${categoryIndex}`}>
            <AccordionTrigger className="text-lg font-semibold">
              {category.title}
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {category.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    <Label htmlFor={item.key} className="cursor-pointer flex-1">
                      {item.label}
                    </Label>
                    <Switch
                      id={item.key}
                      checked={(formData as any)[item.key]}
                      onCheckedChange={() => toggleAmenity(item.key)}
                    />
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
        <h4 className="font-semibold text-green-900 mb-2">Pro Tip</h4>
        <p className="text-sm text-green-800">
          The more amenities you select accurately, the more likely families will find your
          restaurant when searching. Be honest about what you offer to set proper expectations.
        </p>
      </div>
    </div>
  );
}
