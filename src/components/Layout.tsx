import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../types';
import { buildDirectWhatsAppUrl, categoryToSlug } from '../utils/format';

export function Layout({ children }: { children: React.ReactNode }) {
  const { banners, cartCount, toast, dismissToast } = useStore();
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm tracking-wide transition-colors border-b pb-0.5 ${
      isActive
        ? 'text-[#342219] border-[#5A3828] font-semibold'
        : 'text-[#5A3828]/85 border-transparent hover:text-[#342219] hover:border-[#5A3828]/50 font-medium'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#342219]">
      {announcementVisible && (
        <div className="bg-[#342219] text-[#FAF8F4] text-xs px-4 py-2 flex items-center justify-center relative min-h-[36px]">
          <p className="text-center pr-6 truncate max-w-4xl tracking-wide">
            {banners.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#FAF8F4]/75 hover:text-[#FAF8F4]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#5A3828]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 -ml-2 text-[#5A3828] hover:bg-[#DCEAF3] min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#5A3828] whitespace-nowrap shrink-0"
            >
              Afsha Fashion&apos;s Hub
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          <div className="flex items-center shrink-0">
            <Link
              to="/cart"
              aria-label={`Shopping bag with ${cartCount} items`}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-[#5A3828] text-[#FAF8F4] text-xs font-medium tracking-wider uppercase hover:bg-[#342219] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </Link>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#342219]/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#FAF8F4] h-full flex flex-col justify-between p-6 border-r border-[#5A3828]/15 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#5A3828]/15">
                <span className="font-serif text-xl font-semibold text-[#5A3828]">
                  Afsha Fashion&apos;s Hub
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#5A3828] min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-3" aria-label="Mobile Navigation">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-base font-medium text-[#342219] border-b border-[#5A3828]/10"
                >
                  Home
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-base font-medium text-[#342219] border-b border-[#5A3828]/10"
                >
                  Shop All
                </Link>
                <Link
                  to="/categories"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-base font-medium text-[#342219] border-b border-[#5A3828]/10"
                >
                  All Categories
                </Link>
                <div className="pl-3 flex flex-col gap-1.5 py-1">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      to={`/category/${categoryToSlug(cat)}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-1 text-sm text-[#5A3828]/85 hover:text-[#342219]"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-base font-medium text-[#342219] border-b border-[#5A3828]/10"
                >
                  About Us
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-base font-medium text-[#342219] border-b border-[#5A3828]/10"
                >
                  Contact Us
                </Link>
              </nav>
            </div>
            <div className="pt-6 border-t border-[#5A3828]/15 space-y-3">
              <a
                href={buildDirectWhatsAppUrl("Hello Afsha Fashion's Hub, I would like styling assistance.")}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-3 px-4 bg-[#B7D5E8] text-[#342219] text-xs font-semibold tracking-wider uppercase"
              >
                WhatsApp Concierge
              </a>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center text-xs text-[#5A3828]/70 hover:text-[#5A3828] py-1"
              >
                Owner Portal
              </Link>
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="bg-[#342219] text-[#FAF8F4] border-t border-[#5A3828]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#FAF8F4]">
              Afsha Fashion&apos;s Hub
            </h2>
            <p className="mt-3 text-sm text-[#FAF8F4]/75 leading-relaxed">
              Curated luxury ethnic, western, and occasion attire crafted with quiet restraint, rich fabrics, and personal WhatsApp concierge care.
            </p>
            <p className="mt-4 text-xs text-[#B7D5E8] tracking-wide">
              WhatsApp Concierge: +91 7981665091
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B7D5E8]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#FAF8F4]/80">
              {CATEGORIES.slice(0, 4).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/category/${categoryToSlug(cat)}`}
                    className="hover:text-[#B7D5E8] transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B7D5E8]">
              Occasions &amp; More
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#FAF8F4]/80">
              {CATEGORIES.slice(4).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/category/${categoryToSlug(cat)}`}
                    className="hover:text-[#B7D5E8] transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B7D5E8]">
              House &amp; Support
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#FAF8F4]/80">
              <li>
                <Link to="/about" className="hover:text-[#B7D5E8] transition-colors">
                  Our Brand Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#B7D5E8] transition-colors">
                  Contact &amp; Inquiries
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#B7D5E8] transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <a
                  href={buildDirectWhatsAppUrl("Hello Afsha Fashion's Hub, I have a question about an order.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#B7D5E8] transition-colors"
                >
                  Order via WhatsApp
                </a>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#B7D5E8] transition-colors text-[#FAF8F4]/60">
                  Owner Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#FAF8F4]/12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF8F4]/65">
            <p>&copy; {new Date().getFullYear()} Afsha Fashion&apos;s Hub. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#B7D5E8] transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#B7D5E8] transition-colors"
              >
                Facebook
              </a>
              <a
                href={buildDirectWhatsAppUrl("Hello Afsha Fashion's Hub!")}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#B7D5E8] transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-5 py-3.5 shadow-lg border flex items-center justify-between gap-4 text-sm ${
            toast.tone === 'error'
              ? 'bg-[#342219] text-[#FAF8F4] border-[#B7D5E8]'
              : 'bg-[#5A3828] text-[#FAF8F4] border-[#B7D5E8]/50'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Close notification"
            className="text-[#FAF8F4]/80 hover:text-[#FAF8F4] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
