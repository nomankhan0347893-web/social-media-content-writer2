'use client';

import React from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  Sparkles, 
  Calendar, 
  Settings, 
  CreditCard, 
  LogOut, 
  PenTool,
  Menu,
  X
} from 'lucide-react';
import './globals.css';

function SidebarNav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { name: 'AI Writer', href: '/generator', icon: PenTool },
    { name: 'Calendar', href: '/calendar', icon: Calendar },
    { name: 'Templates', href: '/templates', icon: Settings },
    { name: 'Billing', href: '/billing', icon: CreditCard },
  ];

  if (!user) return null;

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-zinc-950 border-b border-zinc-800 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-lg">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-white tracking-wider">REWRITER.AI</span>
        </div>
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-zinc-400 hover:text-white"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar container */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-zinc-950/80 backdrop-blur-md border-r border-zinc-900 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 lg:static lg:h-screen
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          {/* Logo */}
          <div className="p-6 hidden lg:flex items-center gap-3 border-b border-zinc-900/60">
            <div className="p-2 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-lg animate-pulse">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-white tracking-wider text-lg">REWRITER.AI</span>
          </div>

          {/* Navigation Links */}
          <nav className="mt-8 px-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-violet-600/20 to-fuchsia-600/10 text-white border-l-2 border-violet-500 pl-3.5' 
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'}
                  `}
                >
                  <item.icon className={`h-5 w-5 ${isActive ? 'text-violet-400' : 'text-zinc-400'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-zinc-900 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center font-semibold text-white">
              {user.name ? user.name[0].toUpperCase() : user.email[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.name || 'User'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-zinc-400 truncate max-w-[100px]">{user.email}</span>
                <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wide bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white">
                  {user.role}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              setMobileOpen(false);
              logout();
            }}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-zinc-800 hover:border-red-500/50 hover:bg-red-500/5 text-xs font-semibold text-zinc-400 hover:text-red-400 transition-all duration-200"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
}

function MainLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAuthRoute = ['/login', '/signup'].includes(pathname);
  const isLandingRoute = pathname === '/';

  if (!user || isAuthRoute || isLandingRoute) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto max-h-screen p-4 lg:p-8">
        {children}
      </main>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <title>Rewriter.ai - AI-Powered Social Media Content Repurposer</title>
        <meta name="description" content="Instantly transform blogs, URLs, PDFs, and Word documents into viral Twitter threads, LinkedIn posts, and email newsletters using advanced AI." />
      </head>
      <body className="antialiased">
        <AuthProvider>
          <MainLayoutContent>{children}</MainLayoutContent>
        </AuthProvider>
      </body>
    </html>
  );
}
