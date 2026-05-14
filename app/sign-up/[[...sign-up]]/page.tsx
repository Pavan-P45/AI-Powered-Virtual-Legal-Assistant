"use client";

import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        afterSignInUrl="/dashboard"   // ✅ redirect after login
        afterSignUpUrl="/dashboard"   // ✅ redirect after signup
      />
    </div>
  );
}
