import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "./utils";
import { base44 } from "@/api/base44Client";
import { 
  Heart, 
  Menu, 
  X, 
  Home, 
  Info, 
  Phone, 
  PawPrint, 
  Search, 
  Eye, 
  BookOpen, 
  Calendar, 
  Shield,
  LogIn,
  LogOut,
  UserPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Layout({ children, currentPageName }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const userData = await base44.auth.me();
          setUser(userData);
        }
      } catch (e) {
        console.log("Not authenticated");
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const navItems = [
    { name: "Home", href: createPageUrl("Home"), icon: Home },
    { name: "About Us", href: createPageUrl("About"), icon: Info },
    { name: "Register Pet", href: createPageUrl("RegisterPet"), icon: PawPrint },
    { name: "Missing Pets", href: createPageUrl("MissingPets"), icon: Search },
    { name: "Spotted Pets", href: createPageUrl("SpottedPets"), icon: Eye },
    { name: "Pet Care", href: createPageUrl("PetCare"), icon: BookOpen },
    { name: "Events", href: createPageUrl("Events"), icon: Calendar },
    { name: "Contact", href: createPageUrl("Contact"), icon: Phone },
  ];

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-rose-50">
      <style>{`
        :root {
          --primary: #f59e0b;
          --primary-dark: #d97706;
          --accent: #ec4899;
          --text-primary: #1f2937;
          --text-secondary: #6b7280;
        }
        
        .nav-link {
          position: relative;
          transition: all 0.3s ease;
        }
        
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, #f59e0b, #ec4899);
          transition: width 0.3s ease;
        }
        
        .nav-link:hover::after,
        .nav-link.active::after {
          width: 100%;
        }
        
        .glass-effect {
          backdrop-filter: blur(12px);
          background: rgba(255, 255, 255, 0.85);
        }
        
        .gradient-text {
          background: linear-gradient(135deg, #f59e0b 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-amber-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-3 group">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-400 flex items-center justify-center shadow-lg shadow-amber-200/50 group-hover:shadow-amber-300/50 transition-all duration-300 group-hover:scale-105">
                  <Heart className="w-6 h-6 text-white" fill="white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-rose-400 flex items-center justify-center">
                  <PawPrint className="w-2.5 h-2.5 text-white" />
                </div>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold gradient-text">Pet Lovers Club</h1>
                <p className="text-xs text-gray-500 -mt-0.5">Rescue • Care • Love</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "nav-link px-4 py-2 text-sm font-medium text-gray-600 hover:text-amber-600 rounded-lg transition-colors",
                    location.pathname === item.href && "active text-amber-600"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Auth Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              {!isLoading && (
                <>
                  {user ? (
                    <div className="flex items-center gap-3">
                      {user.role === 'admin' && (
                        <Link to={createPageUrl("Admin")}>
                          <Button variant="ghost" size="sm" className="text-amber-600 hover:text-amber-700 hover:bg-amber-50">
                            <Shield className="w-4 h-4 mr-2" />
                            Admin
                          </Button>
                        </Link>
                      )}
                      <span className="text-sm text-gray-600">Hi, {user.full_name || user.email}</span>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleLogout}
                        className="border-gray-200 hover:border-amber-300 hover:bg-amber-50"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => base44.auth.redirectToLogin()}
                        className="text-gray-600 hover:text-amber-600"
                      >
                        <LogIn className="w-4 h-4 mr-2" />
                        Login
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => base44.auth.redirectToLogin()}
                        className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white shadow-lg shadow-amber-200/50"
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Join Club
                      </Button>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-amber-50 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-600" />
              ) : (
                <Menu className="w-6 h-6 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden glass-effect border-t border-amber-100/50">
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-amber-50 hover:text-amber-600 transition-colors",
                    location.pathname === item.href && "bg-amber-50 text-amber-600"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              ))}
              <div className="pt-4 border-t border-gray-100 space-y-2">
                {!isLoading && (
                  <>
                    {user ? (
                      <>
                        {user.role === 'admin' && (
                          <Link
                            to={createPageUrl("Admin")}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-amber-600 hover:bg-amber-50"
                          >
                            <Shield className="w-5 h-5" />
                            Admin Panel
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50"
                        >
                          <LogOut className="w-5 h-5" />
                          Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => base44.auth.redirectToLogin()}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50"
                        >
                          <LogIn className="w-5 h-5" />
                          Login
                        </button>
                        <button
                          onClick={() => base44.auth.redirectToLogin()}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white"
                        >
                          <UserPlus className="w-5 h-5" />
                          Join the Club
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="pt-20">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-rose-400 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" fill="white" />
                </div>
                <span className="text-lg font-bold">Pet Lovers Club</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Dedicated to reuniting lost pets with their families and promoting responsible pet ownership in our community.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-3">
                {navItems.slice(0, 4).map((item) => (
                  <li key={item.name}>
                    <Link to={item.href} className="text-gray-400 hover:text-amber-400 transition-colors text-sm">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-3">
                {navItems.slice(4).map((item) => (
                  <li key={item.name}>
                    <Link to={item.href} className="text-gray-400 hover:text-amber-400 transition-colors text-sm">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-semibold mb-4">Get in Touch</h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>📧 hello@petloversclub.org</li>
                <li>📞 (555) 123-4567</li>
                <li>📍 123 Pet Street, Pawsville</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Pet Lovers Club. Made with ❤️ for pets everywhere.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-gray-500 hover:text-amber-400 text-sm">Privacy Policy</a>
              <a href="#" className="text-gray-500 hover:text-amber-400 text-sm">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}