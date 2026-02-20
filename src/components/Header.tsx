import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { ContactFormPopup } from "@/components/ContactFormPopup";
import { Link, useLocation } from "react-router-dom";

const navLinks = [
  { href: "#services", label: "Услуги", isHash: true },
  { href: "#technologies", label: "Технологии", isHash: true },
  { href: "#cases", label: "Портфолио", isHash: true },
  { href: "/about", label: "О нас", isHash: false },
  { href: "#contacts", label: "Контакты", isHash: true },
];

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const headerClasses = !mounted
      ? "py-1" // Значение по умолчанию (как на сервере)
      : (isScrolled ? "py-0" : "py-1");
  useEffect(() => {
    setMounted(true);
  }, []);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      
      // Determine active section based on scroll position
      if (isHomePage) {
        const sections = ['services', 'technologies', 'cases', 'contacts'];
        let currentSection = '';
        
        for (const section of sections) {
          const element = document.getElementById(section);
          if (element) {
            const rect = element.getBoundingClientRect();
            if (rect.top <= 150 && rect.bottom >= 150) {
              currentSection = `#${section}`;
              break;
            }
          }
        }
        setActiveSection(currentSection);
      }
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomePage]);

  // Set active section based on current route
  useEffect(() => {
    if (location.pathname === "/about") {
      setActiveSection("/about");
    } else if (location.pathname === "/") {
      // Check hash on load
      if (location.hash) {
        setActiveSection(location.hash);
      }
    }
  }, [location]);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const isInDialog = target.closest('[role="dialog"]') || target.closest('[data-radix-portal]');

      if (
          isMenuOpen &&
          menuRef.current &&
          !menuRef.current.contains(target as Node) &&
          buttonRef.current &&
          !buttonRef.current.contains(target as Node) &&
          !isInDialog
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isMenuOpen]);

  const handleNavClick = (href: string) => {
    if (!isHomePage) {
      window.location.href = "/" + href;
    }
  };

  const isActive = (href: string) => {
    if (href === "/about") {
      return location.pathname === "/about";
    }
    return activeSection === href;
  };

  const getLinkClasses = (href: string, isMobile: boolean = false) => {
    const active = isActive(href);
    if (isMobile) {
      return `text-base font-medium transition-colors py-3 border-b border-border/50 last:border-b-0 ${
        active 
          ? 'text-primary' 
          : 'text-foreground hover:text-primary'
      }`;
    }
    return `text-sm font-medium transition-colors relative py-1 ${
      active 
        ? 'text-primary' 
        : 'text-muted-foreground hover:text-foreground'
    } after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:bg-primary after:transition-transform after:duration-300 ${
      active ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
    }`;
  };

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border transition-all duration-300 ${headerClasses}`}>
        <div className="section-container">
          <div className={`flex items-center justify-between transition-all duration-300 ${isScrolled ? 'h-14 md:h-16' : 'h-16 md:h-20'}`}>
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <span className="text-3xl md:text-4xl font-bold">
                <span className="text-purple-500">O</span>
                <span className="text-blue-500">V</span>
              </span>
              <span className="text-sm md:text-base font-medium text-muted-foreground">Digital Agency</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                link.isHash ? (
                  <a
                    key={link.href}
                    href={isHomePage ? link.href : "/" + link.href}
                    className={getLinkClasses(link.href)}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={getLinkClasses(link.href)}
                  >
                    {link.label}
                  </Link>
                )
              ))}
            </nav>

            {/* CTA Button */}
            <div className="hidden lg:block">
              <ContactFormPopup>
                <Button>Обсудить проект</Button>
              </ContactFormPopup>
            </div>

            {/* Mobile Menu Button */}
            <button
              ref={buttonRef}
              className="lg:hidden p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Меню"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation - Outside header for proper overlay */}
      {isMenuOpen && (
        <>
          {/* Backdrop overlay */}
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            style={{ top: isScrolled ? '56px' : '68px' }}
            onClick={() => setIsMenuOpen(false)}
          />
          {/* Menu panel */}
          <div 
            ref={menuRef} 
            className="lg:hidden fixed left-0 right-0 z-50 bg-background border-b border-border shadow-2xl animate-fade-in"
            style={{ top: isScrolled ? '56px' : '68px' }}
          >
            <nav className="flex flex-col px-6 py-6">
              {navLinks.map((link) => (
                link.isHash ? (
                  <a
                    key={link.href}
                    href={isHomePage ? link.href : "/" + link.href}
                    className={getLinkClasses(link.href, true)}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={getLinkClasses(link.href, true)}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                )
              ))}
                <ContactFormPopup>
                  <Button className="w-full" size="lg">
                    Обсудить проект
                  </Button>
                </ContactFormPopup>
            </nav>
          </div>
        </>
      )}
    </>
  );
};