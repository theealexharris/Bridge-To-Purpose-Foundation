import React, { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetMe } from "@workspace/api-client-react";
import { removeToken } from "@/lib/auth";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading } = useGetMe({
    query: {
      retry: false,
    }
  });

  const handleLogout = () => {
    removeToken();
    window.location.href = "/";
  };

  return (
    <nav className="w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-serif font-bold text-xl text-primary tracking-tight">
          Bridge to Purpose
        </Link>
        <div className="hidden md:flex gap-6 items-center">
          <Link href="/resources" className="text-sm font-medium hover:text-primary transition-colors">Resources</Link>
          <Link href="/events" className="text-sm font-medium hover:text-primary transition-colors">Events</Link>
          <Link href="/donate" className="text-sm font-medium hover:text-primary transition-colors">Donate</Link>
          
          {isLoading ? (
            <div className="w-20 h-8 animate-pulse bg-muted rounded"></div>
          ) : user ? (
            <>
              <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">Dashboard</Link>
              <Link href="/profile" className="text-sm font-medium hover:text-primary transition-colors">Profile</Link>
              {user.role === "admin" && (
                <Link href="/admin" className="text-sm font-medium hover:text-primary transition-colors">Admin</Link>
              )}
              <Button variant="ghost" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">Login</Link>
              <Link href="/register">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
