"use client";

import { useCart } from "@/contexts/CartContext";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBasket,
  Search,
  Menu,
  X,
  ArrowRight,
  UserRound,
  LogOut,
  LayoutDashboard,
  ChevronDown,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { cartCount } = useCart();
  const pathname = usePathname();
  const router = useRouter();

  // Better Auth Session
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userRole = (
  user as typeof user & { role?: string }
)?.role;

const isCustomer = userRole === "customer";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  ...(user ? [{ name: "Dashboard", href: "/dashboard" }] : []),
];

  const isActive = (href: string) => pathname === href;

  // Logout
  const handleLogout = async () => {
    try {
      await authClient.signOut();

      setProfileOpen(false);
      setIsOpen(false);

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Profile Dropdown
  const ProfileDropdown = () => (
    <div className="relative">
      <button
        onClick={() => setProfileOpen(!profileOpen)}
        className="flex items-center gap-2 rounded-full border border-[#E8E5DC] bg-white p-1.5 pr-3 transition hover:border-[#A3B18A]"
        aria-label="User profile menu"
        aria-expanded={profileOpen}
      >
        {user?.image ? (
          <Image
            src={user.image}
            alt={user.name || "User"}
            width={36}
            height={36}
            unoptimized
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAEDE3] text-sm font-bold text-[#1B4332]">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
        )}

        <ChevronDown
          size={15}
          className={`text-[#526052] transition-transform ${
            profileOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {profileOpen && (
        <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-xl border border-[#E8E5DC] bg-white p-2 shadow-xl shadow-[#1B4332]/10">
          {/* User Information */}
          <div className="border-b border-[#E8E5DC] px-3 py-3">
            <p className="truncate text-sm font-bold text-[#1B4332]">
              {user?.name}
            </p>

            <p className="mt-1 truncate text-xs text-[#788276]">
              {user?.email}
            </p>
          </div>

          {/* Profile */}
          <Link
            href="/profile"
            onClick={() => setProfileOpen(false)}
            className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#26352B] transition hover:bg-[#FAF8F2]"
          >
            <UserRound size={17} />
            My Profile
          </Link>

          {/* Dashboard */}
          <Link
            href="/dashboard"
            onClick={() => setProfileOpen(false)}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#26352B] transition hover:bg-[#FAF8F2]"
          >
            <LayoutDashboard size={17} />
            Dashboard
          </Link>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8E5DC] bg-[#FAF8F2]/95 shadow-[0_2px_15px_rgba(27,67,50,0.05)] backdrop-blur-md">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-1">
            <Image
              src="/logo-removebg.png"
              alt="Nature Avenue Logo"
              width={75}
              height={75}
              priority
              className="h-[82px] w-[82px] object-contain"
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
          <div className="hidden items-center gap-7 lg:flex xl:gap-9">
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
                  after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:bg-[#C5A46D] after:transition-all after:duration-300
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

          {/* Desktop Right Side Actions */}
          <div className="hidden items-center gap-5 lg:flex">
            {/* Search */}
            <form action="/shop" method="GET" className="relative">
              <input
                type="search"
                name="q"
                placeholder="Search products..."
                className="w-40 rounded-full border border-[#E5E5DA] bg-white py-2.5 pl-9 pr-3 text-xs text-[#26352B] outline-none transition-all placeholder:text-[#9A9F91] focus:border-[#8A9878] focus:ring-2 focus:ring-[#A3B18A]/20 xl:w-48"
              />

              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9878]"
              />
            </form>

            {/* Cart */}
            {/* Cart - Only Logged In Users */}
            {isCustomer  && (
              <Link
                href="/cart"
                className="relative flex items-center gap-2 text-[#1B4332] transition hover:text-[#285C45]"
              >
                <ShoppingBasket size={22} />

                <span className="font-medium">Cart</span>

                {cartCount > 0 && (
                  <span className="absolute -right-3 -top-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C5A46D] px-1 text-xs font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Authentication */}
            {isPending ? (
              <div className="h-10 w-10 animate-pulse rounded-full bg-[#E8E5DC]" />
            ) : user ? (
              <ProfileDropdown />
            ) : (
              <>
                {/* Login */}
                <Link
                  href="/login"
                  className="text-[13px] font-semibold text-[#1B4332] transition-colors hover:text-[#8A9878]"
                >
                  Login
                </Link>

                {/* Register */}
                <Link
                  href="/register"
                  className="flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-[13px] font-semibold text-white transition-all duration-300 hover:bg-[#285C45] hover:shadow-md"
                >
                  Register
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 text-[#1B4332] transition-colors hover:bg-[#EAEDE3] lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="animate-in slide-in-from-top-2 border-t border-[#E8E5DC] py-5 duration-200 fade-in lg:hidden">
            {/* Mobile Search */}
            <form action="/shop" method="GET" className="relative mb-5">
              <input
                type="search"
                name="q"
                placeholder="Search grocery products..."
                className="w-full rounded-xl border border-[#E5E5DA] bg-white py-3 pl-10 pr-4 text-sm text-[#26352B] outline-none placeholder:text-[#9A9F91] focus:border-[#8A9878]"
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
                  className={`rounded-lg px-4 py-3 text-sm font-semibold transition-colors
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

            {/* Mobile Authentication */}
            <div className="mt-5 border-t border-[#E8E5DC] pt-5">
              {isPending ? (
                <div className="h-10 w-full animate-pulse rounded-lg bg-[#E8E5DC]" />
              ) : user ? (
                <div className="space-y-3">
                  {/* Mobile User Info */}
                  <div className="flex items-center gap-3 rounded-xl bg-white p-3">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.name || "User"}
                        width={42}
                        height={42}
                        unoptimized
                        className="h-[42px] w-[42px] rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#EAEDE3] font-bold text-[#1B4332]">
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#1B4332]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[#788276]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#26352B] hover:bg-[#EAEDE3]"
                  >
                    <UserRound size={18} />
                    My Profile
                  </Link>

                  <Link
                    href="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#26352B] hover:bg-[#EAEDE3]"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center rounded-full border border-[#1B4332] py-3 text-sm font-semibold text-[#1B4332] transition-colors hover:bg-[#EAEDE3]"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-full bg-[#1B4332] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#285C45]"
                  >
                    Register
                    <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Cart - Only Logged In Users */}
{isCustomer && (
  <Link
    href="/cart"
                onClick={() => setIsOpen(false)}
                className="mt-4 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-[#1B4332]"
              >
                <ShoppingBasket size={19} />
                Shopping Cart
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
