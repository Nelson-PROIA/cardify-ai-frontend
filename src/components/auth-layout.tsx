import { Sparkles } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Landing Header - Exact copy from landing page */}
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <span className="font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-lg">
            Cardify AI
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {/* Empty div to maintain exact same layout as landing page */}
          <div></div>
        </div>
      </div>

      {/* Auth Content - Using same structure as landing page hero section */}
      <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-20">
        <div className="text-center mb-8">
          <div className="flex w-full max-w-sm flex-col gap-6 mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
