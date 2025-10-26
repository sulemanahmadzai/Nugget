'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { CheckCircle, XCircle, Crown, AlertCircle, Menu, Bookmark, Store, Settings, User, TrendingUp, Shield } from 'lucide-react';
import { Subscription, SubscriptionFeature } from '@/lib/types/roles';

export default function SubscriptionPage() {
  const { userProfile, hasCustomerPro, refreshProfile, permissions } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [features, setFeatures] = useState<SubscriptionFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!userProfile) {
      router.push('/login');
      return;
    }
    loadSubscriptionData();
  }, [userProfile]);

  const loadSubscriptionData = async () => {
    try {
      if (!userProfile) return;

      const { data: subData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userProfile.id)
        .eq('subscription_type', 'customer_subscription')
        .maybeSingle();

      const { data: featuresData } = await supabase
        .from('subscription_features')
        .select('*')
        .eq('subscription_type', 'customer_subscription')
        .order('plan_tier')
        .order('feature_key');

      setSubscription(subData);
      setFeatures(featuresData || []);
    } catch (error) {
      console.error('Error loading subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async () => {
    alert('Stripe integration would be triggered here to upgrade to Pro plan');
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;

    try {
      if (!userProfile) return;

      const { error } = await supabase
        .from('subscriptions')
        .update({ cancel_at_period_end: true })
        .eq('user_id', userProfile.id)
        .eq('subscription_type', 'customer_subscription');

      if (error) throw error;

      await refreshProfile();
      loadSubscriptionData();
    } catch (error) {
      console.error('Error canceling subscription:', error);
    }
  };

  if (!userProfile) return null;

  const currentPlan = subscription?.plan_tier || 'free';
  const isPro = hasCustomerPro();
  const freeFeatures = features.filter(f => f.plan_tier === 'free');
  const proFeatures = features.filter(f => f.plan_tier === 'pro');

  return (
    <div className="min-h-screen bg-white">
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <div className="flex flex-col h-full">
            <div className="p-6 border-b">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <img
                  src="https://cdn.prod.website-files.com/65c4e3031d72984c18dbb698/65e621c26e369137d198cadf_Black%20logo%20-%20no%20background-p-500.png"
                  alt="MapSearch"
                  className="h-16 w-auto"
                />
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                {userProfile ? (
                  <>
                    {!permissions.canAccessOwnerDashboard && (
                      <Link
                        href="/saved"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Bookmark className="h-5 w-5" />
                        <span className="font-medium">Saved Places</span>
                      </Link>
                    )}

                    <Link
                      href="/subscription"
                      className="flex items-center gap-3 p-3 rounded-lg bg-slate-100 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Crown className="h-5 w-5" />
                      <span className="font-medium">My Subscription</span>
                    </Link>

                    {permissions.canAccessOwnerDashboard && (
                      <>
                        <div className="pt-4 pb-2">
                          <p className="text-xs font-semibold text-muted-foreground uppercase">Restaurant Owner</p>
                        </div>
                        <Link
                          href="/owner/dashboard"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Store className="h-5 w-5" />
                          <span className="font-medium">Owner Dashboard</span>
                        </Link>
                        <Link
                          href="/owner/restaurants"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Settings className="h-5 w-5" />
                          <span className="font-medium">Manage Restaurants</span>
                        </Link>
                      </>
                    )}

                    {permissions.canAccessLocalHeroDashboard && (
                      <>
                        <div className="pt-4 pb-2">
                          <p className="text-xs font-semibold text-muted-foreground uppercase">Local Hero</p>
                        </div>
                        <Link
                          href="/local-hero/dashboard"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <TrendingUp className="h-5 w-5" />
                          <span className="font-medium">Hero Dashboard</span>
                        </Link>
                      </>
                    )}

                    {permissions.canApplyAsLocalHero && !permissions.canAccessOwnerDashboard && (
                      <Link
                        href="/local-hero/apply"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User className="h-5 w-5" />
                        <span className="font-medium">Become a Local Hero</span>
                      </Link>
                    )}

                    {permissions.canAccessAdminPanel && (
                      <>
                        <div className="pt-4 pb-2">
                          <p className="text-xs font-semibold text-muted-foreground uppercase">Administration</p>
                        </div>
                        <Link
                          href="/admin"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Shield className="h-5 w-5" />
                          <span className="font-medium">Admin Dashboard</span>
                        </Link>
                        <Link
                          href="/admin/users"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <User className="h-5 w-5" />
                          <span className="font-medium">Manage Users</span>
                        </Link>
                        <Link
                          href="/admin/local-heroes"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <TrendingUp className="h-5 w-5" />
                          <span className="font-medium">Manage Local Heroes</span>
                        </Link>
                      </>
                    )}

                  </>
                ) : (
                  <>
                    <Link
                      href="/owner/register"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Store className="h-5 w-5" />
                      <span className="font-medium">For Restaurants</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-200 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(true)}
          className="h-10 w-10 flex-shrink-0"
        >
          <Menu className="h-6 w-6" />
        </Button>
        <Link href="/">
          <img
            src="https://cdn.prod.website-files.com/65c4e3031d72984c18dbb698/65e621c26e369137d198cadf_Black%20logo%20-%20no%20background-p-500.png"
            alt="Nugget"
            className="h-8"
          />
        </Link>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-3xl font-bold mb-2">Your Subscription</h1>
      <p className="text-muted-foreground mb-8">
        Manage your Nugget subscription and billing
      </p>

      {subscription?.cancel_at_period_end && (
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Your subscription will be cancelled at the end of the current billing period on{' '}
            {subscription.current_period_end
              ? new Date(subscription.current_period_end).toLocaleDateString()
              : 'the end of the period'}
            .
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className={currentPlan === 'free' ? 'border-2 border-primary' : ''}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Free Plan</CardTitle>
                <CardDescription>Perfect for casual users</CardDescription>
              </div>
              {currentPlan === 'free' && (
                <Badge variant="default">Current Plan</Badge>
              )}
            </div>
            <div className="mt-4">
              <span className="text-3xl font-bold">£0</span>
              <span className="text-muted-foreground">/month</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {freeFeatures.map(feature => (
                <li key={feature.id} className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{feature.description}</span>
                </li>
              ))}
              {proFeatures.map(feature => (
                <li key={feature.id} className="flex items-start gap-2 text-muted-foreground">
                  <XCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <span className="text-sm line-through">{feature.description}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className={isPro ? 'border-2 border-yellow-500' : ''}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-yellow-500" />
                  Pro Plan
                </CardTitle>
                <CardDescription>For the ultimate experience</CardDescription>
              </div>
              {isPro && (
                <Badge className="bg-yellow-500">Current Plan</Badge>
              )}
            </div>
            <div className="mt-4">
              <span className="text-3xl font-bold">£4.99</span>
              <span className="text-muted-foreground">/month</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 mb-6">
              {proFeatures.map(feature => (
                <li key={feature.id} className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{feature.description}</span>
                </li>
              ))}
            </ul>
            {!isPro ? (
              <Button onClick={handleUpgrade} className="w-full">
                Upgrade to Pro
              </Button>
            ) : (
              <Button
                onClick={handleCancel}
                variant="outline"
                className="w-full"
                disabled={subscription?.cancel_at_period_end}
              >
                {subscription?.cancel_at_period_end ? 'Cancellation Pending' : 'Cancel Subscription'}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {subscription && isPro && (
        <Card>
          <CardHeader>
            <CardTitle>Billing Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge>{subscription.status}</Badge>
              </div>
              {subscription.current_period_start && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current period started</span>
                  <span>{new Date(subscription.current_period_start).toLocaleDateString()}</span>
                </div>
              )}
              {subscription.current_period_end && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Next billing date</span>
                  <span>{new Date(subscription.current_period_end).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      </div>
    </div>
  );
}
