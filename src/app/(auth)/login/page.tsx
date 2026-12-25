"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Leaf, Loader2, LockKeyhole, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const { error: loginError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (loginError) {
        setError(loginError.message || "Invalid email or password.");
        return;
      }

      // Fetch the latest authenticated user session
      const { data: session, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !session?.user) {
        setError("Unable to retrieve your account information.");
        return;
      }

      // Get user role
      const user = session.user as typeof session.user & {
        role?: string;
      };

      // Role-based dashboard redirect
router.replace("/dashboard");
router.refresh();

      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#FAF8F2] px-4 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-[#1B4332]/10 md:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden min-h-[600px] flex-col justify-between overflow-hidden bg-[#1B4332] p-10 text-white md:flex">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1B4332] via-[#285C45] to-[#102D20]" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <Leaf size={30} className="text-[#C5A46D]" />
              <span className="text-xl font-bold tracking-wider">
                NATURE AVENUE
              </span>
            </div>
          </div>

          <div className="relative z-10">
            <p className="mb-4 text-sm font-semibold tracking-[3px] text-[#C5A46D]">
              WELCOME BACK
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Freshness is just a click away.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">
              Sign in to discover fresh groceries, explore great deals and enjoy
              convenient shopping with Nature Avenue.
            </p>
          </div>

          <p className="relative z-10 text-xs text-white/50">
            © {currentYear ?? "2026"} Nature Avenue. All rights reserved.
          </p>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-center p-7 sm:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <div className="mb-5 flex items-center gap-2 md:hidden">
                <Leaf className="text-[#1B4332]" size={25} />
                <span className="font-bold tracking-wider text-[#1B4332]">
                  NATURE AVENUE
                </span>
              </div>

              <p className="mb-2 text-sm font-semibold tracking-[2px] text-[#A3B18A]">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-bold text-[#1B4332]">
                Login to your account
              </h2>

              <p className="mt-3 text-sm text-[#788276]">
                Enter your details to access your account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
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
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2]/60 py-3.5 pl-11 pr-4 text-sm text-[#26352B] outline-none transition focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
                  />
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
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2]/60 py-3.5 pl-11 pr-12 text-sm text-[#26352B] outline-none transition focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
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
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#1B4332] hover:text-[#A3B18A]"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] py-3.5 text-sm font-bold text-white transition hover:bg-[#285C45] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#788276]">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-[#1B4332] hover:text-[#A3B18A]"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
