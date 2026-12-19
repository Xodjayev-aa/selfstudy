import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata = { title: "Offline — CodePath" };

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800">
        <WifiOff className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight">You're offline</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
        No connection right now. Lessons you've already opened stay available in the
        installed app — reconnect to sync progress and chat with the AI Helper.
      </p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">
        Back to Dashboard
      </Link>
    </div>
  );
}
