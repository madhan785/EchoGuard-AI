import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { WaveBackground } from '@/components/WaveBackground';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full relative overflow-hidden">
        <WaveBackground variant="subtle" />
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center justify-between border-b border-border px-4 bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
              <span className="text-xs text-muted-foreground font-display uppercase tracking-widest hidden sm:inline">
                EchoTrace: Real-Time AI Framework for Detecting Synthetic and Impersonated Human Speech
              </span>
            </div>
            {user && (
              <span className="text-xs text-muted-foreground font-body">
                <span className="text-primary">●</span> {user.username}
              </span>
            )}
          </header>
          <main className="flex-1 overflow-auto p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
