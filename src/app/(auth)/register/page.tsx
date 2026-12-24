
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
  Image as ImageIcon,
  Leaf,
  Loader2,
  ShoppingBag,
  Store,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"customer" | "store_manager">("customer");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const { error: registerError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: image.trim() || undefined,
        role,
      });

      if (registerError) {
        setError(
          registerError.message || "Registration failed. Please try again."
        );
        return;
      }

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, 1500);
    } catch (err) {
      console.error("Registration error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E8E5DC] bg-white py-3 pl-11 pr-4 text-sm !text-[#26352B] placeholder:!text-[#9A9F91] outline-none transition focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10";

  const passwordInputClass =
    "w-full rounded-xl border border-[#E8E5DC] bg-white py-3 pl-11 pr-12 text-sm !text-[#26352B] placeholder:!text-[#9A9F91] outline-none transition focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10";

  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#FAF8F2] px-4 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-[#1B4332]/10 md:grid-cols-2">

        {/* Left Side */}
        <div className="relative hidden min-h-[720px] flex-col justify-between overflow-hidden bg-[#1B4332] p-10 text-white md:flex">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1B4332] via-[#285C45] to-[#102D20]" />

          <div className="relative z-10 flex items-center gap-3">
            <Leaf size={30} className="text-[#C5A46D]" />
            <span className="text-xl font-bold tracking-wider">
              NATURE AVENUE
            </span>
          </div>

          <div className="relative z-10">
            <p className="mb-4 text-sm font-semibold tracking-[3px] text-[#C5A46D]">
              JOIN OUR COMMUNITY
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              A fresher way to shop for groceries.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">
              Create your account and experience convenient grocery shopping,
              fresh products and amazing deals with Nature Avenue.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-white/10 p-3">
                  <ShoppingBag size={20} className="text-[#C5A46D]" />
                </div>
                <div>
                  <p className="text-sm font-semibold">For Customers</p>
                  <p className="text-xs text-white/60">
                    Shop your daily essentials.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-full bg-white/10 p-3">
                  <Store size={20} className="text-[#C5A46D]" />
                </div>
                <div>
                  <p className="text-sm font-semibold">For Store Managers</p>
                  <p className="text-xs text-white/60">
                    Manage your grocery store.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-white/50">
            © {new Date().getFullYear()} Nature Avenue. All rights reserved.
          </p>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">

            <div className="mb-7">
              <div className="mb-5 flex items-center gap-2 md:hidden">
                <Leaf className="text-[#1B4332]" size={25} />
                <span className="font-bold tracking-wider text-[#1B4332]">
                  NATURE AVENUE
                </span>
              </div>

              <p className="mb-2 text-sm font-semibold tracking-[2px] text-[#A3B18A]">
                GET STARTED
              </p>

              <h2 className="text-3xl font-bold text-[#1B4332]">
                Create an account
              </h2>

              <p className="mt-3 text-sm text-[#788276]">
                Join Nature Avenue and start shopping fresh.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">

              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Full Name
                </label>
                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Photo URL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Profile Photo URL{" "}
                  <span className="font-normal text-[#9A9F91]">
                    (Optional)
                  </span>
                </label>
                <div className="relative">
                  <ImageIcon
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Account Role */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Select Account Type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      role === "customer"
                        ? "border-[#1B4332] bg-[#EAEDE3] text-[#1B4332]"
                        : "border-[#E8E5DC] text-[#788276] hover:border-[#A3B18A]"
                    }`}
                  >
                    <ShoppingBag size={17} />
                    Customer
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("store_manager")}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      role === "store_manager"
                        ? "border-[#1B4332] bg-[#EAEDE3] text-[#1B4332]"
                        : "border-[#E8E5DC] text-[#788276] hover:border-[#A3B18A]"
                    }`}
                  >
                    <Store size={17} />
                    Store Manager
                  </button>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    required
                    autoComplete="new-password"
                    className={passwordInputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-[#8A9878]">
                  At least 6 characters, including uppercase and lowercase
                  letters.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Confirm Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    autoComplete="new-password"
                    className={passwordInputClass}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label="Toggle confirm password visibility"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {/* Success Message */}
              {success && (
                <p
                  role="status"
                  className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"
                >
                  {success}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] py-3.5 text-sm font-bold text-white transition hover:bg-[#285C45] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#788276]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#1B4332] hover:text-[#A3B18A]"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
