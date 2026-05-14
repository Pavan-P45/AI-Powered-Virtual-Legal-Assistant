"use client";

import { UserProfile } from "@clerk/nextjs";
import { useClerk } from "@clerk/nextjs";

export default function ProfilePage() {
  const { signOut } = useClerk();

  return (
    <div className="p-6 flex flex-col items-center space-y-6">
      {/* Clerk's full profile UI */}
      <div className="w-full max-w-3xl rounded-lg border bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <UserProfile routing="path" path="/dashboard/profile" />
      </div>

      {/* Logout button below the Clerk profile */}
      <button
        onClick={() => signOut({ redirectUrl: "/" })}
        className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2 rounded-md shadow-sm transition duration-200"
      >
        Logout
      </button>
    </div>
  );
}

