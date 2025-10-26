'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RestaurantFormData } from '@/app/owner/restaurants/new/page';
import { Clock } from 'lucide-react';

interface OpeningHoursTabProps {
  formData: RestaurantFormData;
  setFormData: (data: RestaurantFormData) => void;
}

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
type Day = typeof days[number];

export default function OpeningHoursTab({ formData, setFormData }: OpeningHoursTabProps) {
  const updateDayHours = (day: Day, field: 'open' | 'close' | 'closed', value: string | boolean) => {
    const newOpeningTimes = { ...formData.opening_times };

    if (!newOpeningTimes[day]) {
      newOpeningTimes[day] = { open: '', close: '' };
    }

    if (field === 'closed') {
      newOpeningTimes[day]!.closed = value as boolean;
      if (value) {
        newOpeningTimes[day]!.open = '';
        newOpeningTimes[day]!.close = '';
      }
    } else {
      newOpeningTimes[day]![field] = value as string;
      if (newOpeningTimes[day]!.closed) {
        newOpeningTimes[day]!.closed = false;
      }
    }

    setFormData({ ...formData, opening_times: newOpeningTimes });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-slate-700">
        <Clock className="h-5 w-5" />
        <p className="text-sm">
          Set your opening hours for each day of the week. Leave blank if hours are not available.
        </p>
      </div>

      <div className="space-y-4">
        {days.map((day) => {
          const dayHours = formData.opening_times[day];
          const isClosed = dayHours?.closed || false;

          return (
            <div
              key={day}
              className="grid grid-cols-12 gap-3 items-center p-4 rounded-lg border border-slate-200"
            >
              <Label className="col-span-3 capitalize font-medium text-slate-900">
                {day}
              </Label>

              <div className="col-span-3">
                <Input
                  type="time"
                  value={dayHours?.open || ''}
                  onChange={(e) => updateDayHours(day, 'open', e.target.value)}
                  disabled={isClosed}
                  placeholder="09:00"
                  className="text-sm"
                />
              </div>

              <span className="col-span-1 text-center text-slate-500 text-sm">to</span>

              <div className="col-span-3">
                <Input
                  type="time"
                  value={dayHours?.close || ''}
                  onChange={(e) => updateDayHours(day, 'close', e.target.value)}
                  disabled={isClosed}
                  placeholder="22:00"
                  className="text-sm"
                />
              </div>

              <div className="col-span-2 flex items-center gap-2 justify-end">
                <Switch
                  checked={isClosed}
                  onCheckedChange={(checked) => updateDayHours(day, 'closed', checked)}
                />
                <Label className="text-xs text-slate-600">Closed</Label>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-slate-50 rounded-lg">
        <p className="text-sm text-slate-600">
          <span className="font-semibold">Tip:</span> Use 24-hour format for consistency.
          For example, 2:00 PM should be entered as 14:00.
        </p>
      </div>
    </div>
  );
}
