"use client";

import { AuthGuard } from "@/components/auth-guard";
import { Sidebar } from "@/components/sidebar";

export default function RecordPage() {
  return (
    <AuthGuard>
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar */}
        <Sidebar />
        
        {/* Main Content - takes remaining space */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Header */}
          <header className="bg-white border-b border-gray-200 px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">Record</h1>
            <p className="text-sm text-gray-600 mt-1">
              Record audio and create flashcards from your voice.
            </p>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-6">
            <div className="max-w-7xl mx-auto">
              <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                <h2 className="text-lg font-semibold mb-4">Voice Recording</h2>
                <p className="text-gray-600">Record page coming soon...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
