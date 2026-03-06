"use client";

import { useUiStore } from "@/lib/store/uiStore";
import { LeftSidebar } from "./LeftSidebar";
import { MainPanel } from "./MainPanel";
import { RightInspector } from "./RightInspector";
import { TopBar } from "./TopBar";
import { AppBootstrap } from "./AppBootstrap";
import { SyncModal } from "@/components/sync/SyncModal";
import { ExportModal } from "@/components/export/ExportModal";
import { Toaster } from "@/components/ui/sonner";

export function AppShell() {
  const { isSyncModalOpen, isExportModalOpen, rightPanel } = useUiStore();

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <AppBootstrap />
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar />
        <MainPanel />
        {rightPanel && <RightInspector />}
      </div>

      {isSyncModalOpen && <SyncModal />}
      {isExportModalOpen && <ExportModal />}
      <Toaster richColors position="bottom-right" />
    </div>
  );
}
