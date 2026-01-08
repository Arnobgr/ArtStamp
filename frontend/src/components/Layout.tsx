import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Github } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-500">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-xl items-center justify-between px-4 md:px-8">
            <Link to="/" className="flex items-center gap-2 group">
              <ShieldCheck className="h-5 w-5 text-primary transition-transform group-hover:scale-110 duration-500" />
              <span className="font-display text-lg font-bold tracking-widest text-foreground">
                ArtStamp
              </span>
            </Link>

          <nav className="flex items-center gap-4">
            <Link 
              to="/" 
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Home
            </Link>
            <Link 
              to="/workspace" 
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Workspace
            </Link>
            <div className="h-4 w-px bg-border/60 mx-1" />
            <a
              href="https://github.com/arnobgr/artstamp"
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              <Github className="h-5 w-5" />
              <span className="sr-only">GitHub</span>
            </a>
            <ThemeToggle />
          </nav>
        </div>
      </header>


      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-muted/30">
        <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0 px-4 md:px-8">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built by Artists, for Artists. Open Source &amp; Privacy First.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">© {new Date().getFullYear()} ArtStamp </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

