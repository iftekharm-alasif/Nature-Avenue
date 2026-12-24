"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ShoppingBasket, Search, Menu, X, ArrowRight } from "lucide-react";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Categories", href: "/categories" },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <header className="sticky  top-0 z-50 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-[#E8E5DC] shadow-[0_2px_15px_rgba(27,67,50,0.05)]">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0 gap-1">
            <Image
              src="/logo-removebg.png"
              alt="Nature Avenue Logo"
              width={75}
              height={75}
              priority
              className="w-[82px] h-[82px] object-contain"
            />

            <div className="leading-tight">
              <h1
                style={{
                  fontSize: "14px",
                  lineHeight: "1.3",
                  letterSpacing: "1px",
                  fontWeight: 700,
                  color: "#1B4332",
                }}
              >
                NATURE
                <br />
                AVENUE
              </h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-7 xl:gap-9">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`relative py-2 text-[13px] font-semibold tracking-wide transition-colors duration-300
                  ${
                    isActive(link.href)
                      ? "text-[#1B4332]"
                      : "text-[#526052] hover:text-[#1B4332]"
                  }
                  after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:bg-[#C5A46D] after:transition-all after:duration-300
                  ${
                    isActive(link.href)
                      ? "after:w-full"
                      : "after:w-0 hover:after:w-full"
                  }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="hidden lg:flex items-center gap-5">
            {/* Search */}
            <form action="/shop" method="GET" className="relative">
              <input
                type="search"
                name="q"
                placeholder="Search products..."
                className="w-40 xl:w-48 pl-9 pr-3 py-2.5 rounded-full bg-white border border-[#E5E5DA] text-xs text-[#26352B] placeholder:text-[#9A9F91] outline-none focus:border-[#8A9878] focus:ring-2 focus:ring-[#A3B18A]/20 transition-all"
              />

              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9878]"
              />
            </form>

            {/* Cart */}
            <Link
              href="/cart"
              aria-label="Shopping Cart"
              className="relative p-2 text-[#1B4332] hover:text-[#A3B18A] transition-colors"
            >
              <ShoppingBasket size={22} strokeWidth={1.8} />

              <span className="absolute top-0 right-0 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#C5A46D] text-white text-[9px] font-bold">
                0
              </span>
            </Link>

            {/* Login */}
            <Link
              href="/login"
              className="text-[13px] font-semibold text-[#1B4332] hover:text-[#8A9878] transition-colors"
            >
              Login
            </Link>

            {/* Register */}
            <Link
              href="/register"
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B4332] text-white text-[13px] font-semibold hover:bg-[#285C45] hover:shadow-md transition-all duration-300"
            >
              Register
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-[#1B4332] hover:bg-[#EAEDE3] rounded-lg transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden border-t border-[#E8E5DC] py-5 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Mobile Search */}
            <form action="/shop" method="GET" className="relative mb-5">
              <input
                type="search"
                name="q"
                placeholder="Search grocery products..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#E5E5DA] text-sm outline-none focus:border-[#8A9878]"
              />

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9878]"
              />
            </form>

            {/* Mobile Links */}
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`px-4 py-3 rounded-lg text-sm font-semibold transition-colors
                    ${
                      isActive(link.href)
                        ? "bg-[#EAEDE3] text-[#1B4332]"
                        : "text-[#526052] hover:bg-[#EAEDE3] hover:text-[#1B4332]"
                    }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Mobile Actions */}
            <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-[#E8E5DC]">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center py-3 rounded-full border border-[#1B4332] text-[#1B4332] text-sm font-semibold hover:bg-[#EAEDE3] transition-colors"
              >
                Login
              </Link>

              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 py-3 rounded-full bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#285C45] transition-colors"
              >
                Register
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* Mobile Cart */}
            <Link
              href="/cart"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 mt-4 py-3 text-[#1B4332] text-sm font-semibold"
            >
              <ShoppingBasket size={19} />
              Shopping Cart
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
