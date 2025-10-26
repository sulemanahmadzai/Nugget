'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Menu, LogOut, Bookmark, Settings, User, Crown, Shield, Store, TrendingUp, Home, Handshake, Award, HelpCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { getRoleName } from '@/lib/permissions';

export function MobileHeader() {
  const { user, userProfile, permissions, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-slate-200 z-40">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>

          <Link href="/" className="flex items-center">
            <img
              src="https://cdn.prod.website-files.com/65c4e3031d72984c18dbb698/65e621c26e369137d198cadf_Black%20logo%20-%20no%20background-p-500.png"
              alt="MapSearch"
              className="h-12"
            />
          </Link>

          <div className="w-10"></div>
        </div>
      </header>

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

            {user && userProfile && (
              <div className="px-6 py-4 bg-slate-50 border-b">
                <p className="text-sm font-semibold text-slate-900">{userProfile.full_name || 'User'}</p>
                <p className="text-xs text-slate-600">{user.email}</p>
                <Badge className="mt-2 w-fit">{getRoleName(userProfile.role)}</Badge>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-1">
                <Link
                  href="/"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Home className="h-5 w-5 text-slate-700" />
                  <span className="font-medium text-slate-900">Home</span>
                </Link>

                <Link
                  href="/partner"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Handshake className="h-5 w-5 text-slate-700" />
                  <span className="font-medium text-slate-900">Restaurant Partner</span>
                </Link>

                <Link
                  href="/local-hero"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Award className="h-5 w-5 text-slate-700" />
                  <span className="font-medium text-slate-900">Local Heroes</span>
                </Link>

                <Link
                  href="/faq"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <HelpCircle className="h-5 w-5 text-slate-700" />
                  <span className="font-medium text-slate-900">FAQs</span>
                </Link>

                {user ? (
                  <>
                    {!permissions.canAccessOwnerDashboard && (
                      <Link
                        href="/saved"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Bookmark className="h-5 w-5 text-slate-700" />
                        <span className="font-medium text-slate-900">Saved Places</span>
                      </Link>
                    )}

                    <Link
                      href="/subscription"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Crown className="h-5 w-5 text-slate-700" />
                      <span className="font-medium text-slate-900">My Subscription</span>
                    </Link>

                    {permissions.canAccessOwnerDashboard && (
                      <>
                        <div className="pt-4 pb-2 px-3">
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Restaurant Owner</p>
                        </div>
                        <Link
                          href="/owner/dashboard"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Store className="h-5 w-5 text-slate-700" />
                          <span className="font-medium text-slate-900">Owner Dashboard</span>
                        </Link>
                        <Link
                          href="/owner/restaurants"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Settings className="h-5 w-5 text-slate-700" />
                          <span className="font-medium text-slate-900">Manage Restaurants</span>
                        </Link>
                      </>
                    )}

                    {permissions.canAccessLocalHeroDashboard && (
                      <>
                        <div className="pt-4 pb-2 px-3">
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Local Hero</p>
                        </div>
                        <Link
                          href="/local-hero/dashboard"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <TrendingUp className="h-5 w-5 text-slate-700" />
                          <span className="font-medium text-slate-900">Hero Dashboard</span>
                        </Link>
                      </>
                    )}

                    {permissions.canApplyAsLocalHero && !permissions.canAccessOwnerDashboard && (
                      <Link
                        href="/local-hero/apply"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User className="h-5 w-5 text-slate-700" />
                        <span className="font-medium text-slate-900">Become a Local Hero</span>
                      </Link>
                    )}

                    {permissions.canAccessAdminPanel && (
                      <>
                        <div className="pt-4 pb-2 px-3">
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Administration</p>
                        </div>
                        <Link
                          href="/admin"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Shield className="h-5 w-5 text-slate-700" />
                          <span className="font-medium text-slate-900">Admin Dashboard</span>
                        </Link>
                        <Link
                          href="/admin/users"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <User className="h-5 w-5 text-slate-700" />
                          <span className="font-medium text-slate-900">Manage Users</span>
                        </Link>
                        <Link
                          href="/admin/local-heroes"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <TrendingUp className="h-5 w-5 text-slate-700" />
                          <span className="font-medium text-slate-900">Manage Local Heroes</span>
                        </Link>
                      </>
                    )}

                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User className="h-5 w-5 text-slate-700" />
                      <span className="font-medium text-slate-900">Sign In</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {user && (
              <div className="p-4 border-t">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut();
                  }}
                >
                  <LogOut className="h-5 w-5" />
                  <span>Sign Out</span>
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
