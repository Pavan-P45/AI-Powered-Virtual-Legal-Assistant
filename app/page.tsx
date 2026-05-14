import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function HomePage() {
  return (
    <main
      // Removed 'bg-contain' as it conflicts with 'bg-cover'
      className="w-full min-h-screen flex items-center justify-center bg-cover bg-bottom bg-no-repeat" 
      style={{
        backgroundImage: 'url("/HomePage.png")',
      }}
    >
      {/* Overlay to improve text readability */}
      <div className="absolute inset-0 bg-black opacity-50"></div>

      {/* Content wrapper to ensure text is above the background and centered */}
      <div className="relative z-10 flex flex-col items-center justify-center text-white p-8 rounded-lg bg-white bg-opacity-10 backdrop-blur-sm shadow-xl">
        <h1 className="text-4xl font-bold">AI Legal Assistant ⚖️</h1>
        <p className="mt-4 text-lg text-gray-200">Welcome to the app!</p>

        <div className="mt-6">
          <SignedOut>
            <Link
              href="/sign-in"
              className="px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition duration-150 shadow-md"
            >
              Sign In
            </Link>
          </SignedOut>

          <SignedIn>
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="px-6 py-3 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition duration-150 shadow-md"
              >
                Go to Dashboard
              </Link>
              <UserButton afterSignOutUrl="/" />
            </div>
          </SignedIn>
        </div>
      </div>
    </main>
  );
}