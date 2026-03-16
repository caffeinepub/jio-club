import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import JioClubGame from "./components/JioClubGame";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-game-gradient">
        <JioClubGame />
        <Toaster richColors position="top-center" />
      </div>
    </QueryClientProvider>
  );
}
