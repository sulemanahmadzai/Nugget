'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { Header } from '@/components/Header';
import { LocalHeroSidebar } from '@/components/LocalHeroSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DollarSign,
  Eye,
  TrendingUp,
  MapPin,
  Edit,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

interface CityAssignment {
  id: string;
  city_name: string;
  state: string;
  is_active: boolean;
  assigned_at: string;
}

interface Restaurant {
  id: string;
  name: string;
  city: string;
  state: string;
  cuisine_type: string;
  visible: boolean;
  likes_count: number;
}

interface Stats {
  totalEarnings: number;
  monthlyEarnings: number;
  totalViews: number;
  totalRestaurants: number;
}

export default function LocalHeroDashboard() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState<CityAssignment[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalEarnings: 0,
    monthlyEarnings: 0,
    totalViews: 0,
    totalRestaurants: 0,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (!authLoading && userProfile && userProfile.role !== 'local_hero') {
      router.push('/');
      return;
    }

    if (user && userProfile?.role === 'local_hero') {
      loadDashboardData();
    }
  }, [user, userProfile, authLoading, router]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('local_hero_assignments')
        .select('*')
        .eq('user_id', user?.id)
        .order('assigned_at', { ascending: false });

      if (assignmentsError) throw assignmentsError;

      setAssignments(assignmentsData || []);

      const activeCities = assignmentsData
        ?.filter((a) => a.is_active)
        .map((a) => a.city_name) || [];

      if (activeCities.length > 0) {
        const { data: restaurantsData, error: restaurantsError } = await supabase
          .from('restaurants')
          .select('id, name, city, state, cuisine_type, visible, likes_count')
          .in('city', activeCities)
          .order('name');

        if (restaurantsError) throw restaurantsError;

        setRestaurants(restaurantsData || []);

        setStats({
          totalEarnings: 0,
          monthlyEarnings: 0,
          totalViews: 0,
          totalRestaurants: restaurantsData?.length || 0,
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleRestaurantVisibility = async (restaurantId: string, currentVisibility: boolean) => {
    try {
      const { error } = await supabase
        .from('restaurants')
        .update({ visible: !currentVisibility })
        .eq('id', restaurantId);

      if (error) throw error;

      setRestaurants(
        restaurants.map((r) =>
          r.id === restaurantId ? { ...r, visible: !currentVisibility } : r
        )
      );
    } catch (error) {
      console.error('Error toggling visibility:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#8dbf65]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <LocalHeroSidebar />

      <div className="ml-64 container mx-auto px-4 py-8 mt-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Local Hero Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {userProfile?.full_name || user?.email}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                All-time commission
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.monthlyEarnings.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                Current month earnings
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalViews}</div>
              <p className="text-xs text-muted-foreground">
                Restaurant page views
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Restaurants</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRestaurants}</div>
              <p className="text-xs text-muted-foreground">
                In your cities
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Your City Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              {assignments.length === 0 ? (
                <p className="text-gray-500 text-sm">
                  No city assignments yet. Contact admin for assignment.
                </p>
              ) : (
                <div className="space-y-3">
                  {assignments.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{assignment.city_name}</p>
                        <p className="text-sm text-gray-600">{assignment.state}</p>
                      </div>
                      {assignment.is_active ? (
                        <Badge className="bg-green-500">Active</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500 text-sm">
                Activity tracking coming soon. You'll see clicks, views, and conversions here.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Your Restaurants</CardTitle>
              <Button variant="outline" size="sm" onClick={loadDashboardData}>
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {restaurants.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No restaurants found in your assigned cities.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Restaurant Name</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Cuisine</TableHead>
                      <TableHead>Likes</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {restaurants.map((restaurant) => (
                      <TableRow key={restaurant.id}>
                        <TableCell className="font-medium">{restaurant.name}</TableCell>
                        <TableCell>
                          {restaurant.city}, {restaurant.state}
                        </TableCell>
                        <TableCell>{restaurant.cuisine_type || 'N/A'}</TableCell>
                        <TableCell>{restaurant.likes_count || 0}</TableCell>
                        <TableCell>
                          <button
                            onClick={() =>
                              toggleRestaurantVisibility(restaurant.id, restaurant.visible)
                            }
                            className="flex items-center gap-1"
                          >
                            {restaurant.visible ? (
                              <>
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                <span className="text-green-600 text-sm">Visible</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-500 text-sm">Hidden</span>
                              </>
                            )}
                          </button>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href={`/restaurant/${restaurant.id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
