
import Link from "next/link";
import {
  Construction,
  Code2,
  Rocket,
  ArrowLeft,
  Clock3,
  Sparkles,
  Headset,
} from "lucide-react";

export default function UnderDevelopmentPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--background)] px-4 py-12">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-purple-500/10 blur-[100px]" />

      <div className="relative z-10 mx-auto w-full max-w-3xl">

        {/* Main Card */}
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">

          {/* Top Gradient */}
          <div className="relative flex h-3 overflow-hidden bg-[var(--surface-secondary)]">
            <div className="h-full w-1/3 bg-brand" />
            <div className="h-full w-1/3 bg-blue-500" />
            <div className="h-full w-1/3 bg-purple-500" />
          </div>

          <div className="px-6 py-12 text-center sm:px-12 sm:py-16">

            {/* Logo */}
            <Link
              href="/"
              className="mb-12 inline-flex items-center gap-2"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white shadow-brand-button">
                <Rocket size={23} />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-main">
                Dot<span className="text-brand">Store</span>
              </span>
            </Link>

            {/* Development Illustration */}
            <div className="relative mx-auto mb-10 flex h-48 w-48 items-center justify-center">

              <div className="absolute inset-0 rounded-full border border-dashed border-brand/30 animate-[spin_20s_linear_infinite]" />

              <div className="absolute inset-5 rounded-full bg-brand/5" />

              <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-brand text-white shadow-brand-button rotate-[-8deg]">
                <Construction size={55} strokeWidth={1.5} />
              </div>

              <div className="absolute right-1 top-7 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-brand shadow-lg">
                <Code2 size={22} />
              </div>

              <div className="absolute bottom-5 left-0 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-purple-500 shadow-lg">
                <Sparkles size={19} />
              </div>

              <div className="absolute bottom-0 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
                <Rocket size={17} />
              </div>
            </div>

            {/* Status Badge */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
              </span>
              Under Development
            </div>

            {/* Heading */}
            <h1 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-main sm:text-5xl">
              We&apos;re Building
              <span className="block mt-2 text-brand">
                Something Amazing!
              </span>
            </h1>

            {/* Description */}
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-secondary sm:text-base">
              We&apos;re working hard to bring you an amazing experience.
              This page is currently under development and will be
              available soon. Thank you for your patience!
            </p>

            {/* Progress */}
            <div className="mx-auto mt-9 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 text-left">

              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-main">
                  <Clock3 size={17} className="text-brand" />
                  Development Status
                </div>

                <span className="text-xs font-bold text-brand">
                  In Progress
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[var(--border)]">
                <div className="h-full w-2/3 rounded-full bg-brand" />
              </div>

              <p className="mt-3 text-xs text-secondary">
                Our team is working on making this experience better.
              </p>
            </div>

            {/* Footer Text */}
            <p className="mt-12 text-xs text-[var(--text-muted)]">
              Thank you for being part of the DotStore journey.
            </p>

          </div>
        </div>

      </div>
    </main>
  );
}
