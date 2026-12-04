import { useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AppShell({ activePage, onNavigate, onOpenQr, onReset, qrUrl, onQrUrlChange, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = (page) => {
    onNavigate(page);
    setSidebarOpen(false);
  };
  return <div className="application-shell">
    <Sidebar activePage={activePage} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)} qrUrl={qrUrl} onQrUrlChange={onQrUrlChange} onOpenQr={onOpenQr} />
    <main className="main-area">
      <Header onReset={onReset} onMenu={() => setSidebarOpen(true)} />
      <div className="page-content">{children}</div>
    </main>
  </div>;
}
