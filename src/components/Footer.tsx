
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
  Leaf,
} from "lucide-react";

const Footer = () => {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="bg-[#1B4332] text-[#FAF8F2]">
      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-6 py-14 md:px-10 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand Section */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/logo-removebg.png"
                alt="Nature Avenue Logo"
                width={55}
                height={55}
                className="h-14 w-14 object-contain"
              />

              <div>
                <h2 className="text-lg font-bold tracking-wider text-white">
                  NATURE
                </h2>
                <p className="text-sm font-semibold tracking-[3px] text-[#C5A46D]">
                  AVENUE
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-white/65">
              Bringing nature's freshness to your doorstep. Shop fresh,
              healthy, and quality groceries at affordable prices with
              Nature Avenue.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-sm font-bold text-white/75 transition hover:border-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#1B4332]"
              >
                f
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-lg text-white/75 transition hover:border-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#1B4332]"
              >
                ◎
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-sm font-bold text-white/75 transition hover:border-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#1B4332]"
              >
                in
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-base font-bold text-white">
              Quick Links
            </h3>

            <ul className="space-y-4 text-sm text-white/65">
              <li>
                <Link
                  href="/"
                  className="transition hover:text-[#C5A46D]"
                >
                  Home
                </Link>
              </li>

              <li>
                <Link
                  href="/shop"
                  className="transition hover:text-[#C5A46D]"
                >
                  Shop
                </Link>
              </li>

              <li>
                <Link
                  href="/categories"
                  className="transition hover:text-[#C5A46D]"
                >
                  Categories
                </Link>
              </li>

              <li>
                <Link
                  href="/about"
                  className="transition hover:text-[#C5A46D]"
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="mb-6 text-base font-bold text-white">
              Customer Support
            </h3>

            <ul className="space-y-4 text-sm text-white/65">
              <li>
                <Link
                  href="/profile"
                  className="transition hover:text-[#C5A46D]"
                >
                  My Profile
                </Link>
              </li>

              <li>
                <Link
                  href="/my-orders"
                  className="transition hover:text-[#C5A46D]"
                >
                  My Orders
                </Link>
              </li>

              <li>
                <Link
                  href="/cart"
                  className="transition hover:text-[#C5A46D]"
                >
                  Shopping Cart
                </Link>
              </li>

              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-[#C5A46D]"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="mb-6 text-base font-bold text-white">
              Get In Touch
            </h3>

            <ul className="space-y-5 text-sm text-white/65">
              <li className="flex items-start gap-3">
                <MapPin
                  size={19}
                  className="mt-0.5 shrink-0 text-[#C5A46D]"
                />
                <span>
                  Bangladesh
                </span>
              </li>

              <li className="flex items-center gap-3">
                <Phone
                  size={18}
                  className="shrink-0 text-[#C5A46D]"
                />
                <span>+880 1000-000000</span>
              </li>

              <li className="flex items-center gap-3">
                <Mail
                  size={18}
                  className="shrink-0 text-[#C5A46D]"
                />
                <span>support@natureavenue.com</span>
              </li>
            </ul>

            <div className="mt-7 flex items-center gap-2 text-sm font-medium text-[#C5A46D]">
              <Leaf size={17} />
              <span>Freshness You Can Trust</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center text-xs text-white/50 md:flex-row md:px-10 lg:px-8 md:text-left">
          <p>
            © {currentYear ?? "2026"} Nature Avenue. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5">
            Made with
            <span className="text-[#C5A46D]">♥</span>
            for a healthier lifestyle.
          </p>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1 transition hover:text-[#C5A46D]"
          >
            Explore Products
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
