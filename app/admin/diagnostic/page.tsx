'use client';

import { AuthDiagnostic } from '@/components/AuthDiagnostic';

export default function AdminDiagnosticPage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Authentication Diagnostic</h1>
        <p className="text-slate-600 mt-2">
          Debug and monitor authentication status, user profiles, and permissions
        </p>
      </div>

      <AuthDiagnostic />
    </div>
  );
}
