"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase";

function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const sb = supabaseBrowser();
    const finish = () => router.replace("/");
    if (!sb) { finish(); return; }
    const code = params.get("code");
    if (code) {
      sb.auth.exchangeCodeForSession(code).then(finish, finish);
    } else {
      // implicit-flow fallback: session tokens arrive in the URL hash
      sb.auth.getSession().then(finish, finish);
    }
  }, [params, router]);

  return (
    <div className="flex flex-col items-center gap-3 py-24 text-sm text-zinc-500">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      Signing you in with Google…
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense>
      <CallbackInner />
    </Suspense>
  );
}
