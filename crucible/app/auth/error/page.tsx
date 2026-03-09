"use client";

import { useSearchParams } from "next/navigation";

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "There is a problem with the server configuration.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The sign-in link is no longer valid. It may have expired or already been used.",
  Default: "An error occurred during sign in.",
};

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") ?? "Default";
  const message = ERROR_MESSAGES[error] ?? ERROR_MESSAGES.Default;

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center max-w-sm px-4">
        <h1 className="text-2xl font-bold mb-4">Sign in error</h1>
        <p className="text-gray-600 mb-6">{message}</p>
        <a
          href="/auth/signin"
          className="inline-block bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800"
        >
          Try again
        </a>
      </div>
    </main>
  );
}
