// components/SiteHeader.jsx
"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Globe, Phone, Menu, X, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";

// shadcn/ui
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";

/* ---------------- Language Toggle Component ---------------- */
function LanguageToggle({ className = "" }) {
	const locale = useLocale();
	const router = useRouter();
	const pathname = usePathname();
	const search = useSearchParams();
	const [isPending, startTransition] = React.useTransition();
	const [focused, setFocused] = React.useState(false);

	const isEN = locale === "en";
	const nextLocale = isEN ? "ar" : "en";

	// Helper functions
	function setDocumentLangDir(nextLocale) {
		if (typeof document === "undefined") return;
		document.documentElement.lang = nextLocale;
		document.documentElement.dir = nextLocale === "ar" ? "rtl" : "ltr";
	}

	function setLocaleCookie(nextLocale) {
		if (typeof document === "undefined") return;
		document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=${60 * 60 * 24 * 365}`;
	}

	function showGlobalLoader(durationMs = 1200) {
		if (typeof document === "undefined") return;
		const existing = document.getElementById("lang-switch-loader");
		if (existing) existing.remove();

		const root = document.createElement("div");
		root.id = "lang-switch-loader";
		root.className = "fixed inset-0 z-[9999] grid place-items-center backdrop-blur-sm bg-black/60";
		root.innerHTML = `
      <div class="relative">
        <div class="h-20 w-20 rounded-full border-4 border-[#E69C7F]/30 border-t-[#FFAD8D] animate-spin"></div>
        <div class="absolute inset-0 rounded-full animate-ping bg-[#FFAD8D]/20"></div>
      </div>
    `;
		document.body.appendChild(root);
		setTimeout(() => root.remove(), durationMs);
	}

	function swapLocaleInPath(pathname, nextLocale) {
		const segs = pathname.split("/").filter(Boolean);
		if (segs.length && (segs[0] === "en" || segs[0] === "ar")) {
			segs[0] = nextLocale;
			return "/" + segs.join("/");
		}
		return "/" + [nextLocale, ...segs].join("/");
	}

	const nextHref = React.useMemo(() => {
		const base = swapLocaleInPath(pathname || "/", nextLocale);
		const qs = search?.toString();
		return qs ? `${base}?${qs}` : base;
	}, [pathname, search, nextLocale]);

	function toggle() {
		startTransition(() => {
			showGlobalLoader(1100);
			setLocaleCookie(nextLocale);
			setDocumentLangDir(nextLocale);
			router.replace(nextHref);
			router.refresh();
		});
	}

	React.useEffect(() => {
		setDocumentLangDir(locale);
	}, [locale]);

	// Match button height
	const H = 44;
	const W = 88;
	const knob = H - 8;

	return (
		<motion.button
			type="button"
			onClick={toggle}
			onFocus={() => setFocused(true)}
			onBlur={() => setFocused(false)}
			aria-label={isEN ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
			className={[
				"relative inline-flex select-none items-center rounded-full",
				"border-2 border-[#E69C7F]/40 shadow-lg hover:shadow-xl",
				"active:scale-[0.96] transition-all duration-300",
				"focus:outline-none focus:ring-2 focus:ring-[#FFAD8D]/50",
				className,
			].join(" ")}
			style={{
				height: H,
				width: W,
				background: "linear-gradient(135deg, #E69C7F 0%, #FFAD8D 100%)",
				boxShadow: "0 8px 20px -4px rgba(230, 156, 127, 0.4)",
			}}
			whileTap={{ scale: 0.94 }}
			whileHover={{ scale: 1.03 }}
		>
			{/* Shimmer effect */}
			<span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
				<motion.span
					className="absolute -top-1/2 left-0 right-0 h-full translate-y-1/2 rotate-12 bg-white/30"
					animate={{
						x: ["-100%", "100%"],
					}}
					transition={{
						duration: 2.5,
						repeat: Infinity,
						ease: "linear",
					}}
				/>
				<AnimatePresence>
					{focused && (
						<motion.span
							className="absolute inset-0 rounded-full ring-2 ring-white/60"
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.9 }}
						/>
					)}
				</AnimatePresence>
			</span>

			{/* Labels */}
			<div
				dir="ltr"
				className="relative z-10 flex w-full items-center justify-between px-3 text-[13px] font-black text-white tracking-wider"
			>
				<motion.span
					aria-hidden
					className={`font-sans transition-all ${isEN ? "opacity-60 scale-90" : "opacity-100 text-[#2b0f0b]"
						}`}
					animate={{
						opacity: isEN ? 0.6 : 1,
						scale: isEN ? 0.88 : 1,
						y: isEN ? 0 : -1,
					}}
					transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
				>
					AR
				</motion.span>
				<motion.span
					aria-hidden
					className={`font-sans transition-all ${!isEN ? "opacity-60 scale-90" : "opacity-100 text-[#2b0f0b]"
						}`}
					animate={{
						opacity: !isEN ? 0.6 : 1,
						scale: !isEN ? 0.88 : 1,
						y: !isEN ? 0 : -1,
					}}
					transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
				>
					EN
				</motion.span>
			</div>

			{/* Knob */}
			<motion.span
				layout
				className="absolute rounded-full bg-white shadow-xl"
				style={{
					width: knob,
					height: knob,
					top: 2,
					left: isEN ? W - knob - 6 : 2,
				}}
				transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
			>
				<span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/90 to-white/60" />

				{/* Animated glow on knob */}
				<motion.span
					className="absolute inset-0 rounded-full"
					animate={{
						boxShadow: [
							"0 0 0 0 rgba(255,255,255,0.6)",
							"0 0 0 6px rgba(255,255,255,0)",
						],
					}}
					transition={{
						duration: 1.5,
						repeat: Infinity,
						ease: "easeInOut",
					}}
				/>
			</motion.span>

			{/* Loading overlay */}
			<AnimatePresence>
				{isPending && (
					<motion.span
						className="pointer-events-none absolute inset-0 z-10 rounded-full bg-white/30 backdrop-blur-sm grid place-items-center"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
					>
						<motion.div
							animate={{ rotate: 360 }}
							transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
							className="w-5 h-5 border-3 border-[#2b0f0b]/30 border-t-[#2b0f0b] rounded-full"
						/>
					</motion.span>
				)}
			</AnimatePresence>
		</motion.button>
	);
}

/* ---------------- Main Header Component ---------------- */
export default function SiteHeader() {
	const t = useTranslations("header");
	const locale = useLocale();
	const pathname = usePathname();
	const isRTL = locale === "ar";
	const [isScrolled, setIsScrolled] = React.useState(false);
	const [isVisible, setIsVisible] = React.useState(true);
	const [lastScrollY, setLastScrollY] = React.useState(0);
	const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

	const { scrollY } = useScroll();

	// Control header visibility and background on scroll
	React.useEffect(() => {
		const handleScroll = () => {
			const currentScrollY = window.scrollY;

			// Set scrolled state for background
			setIsScrolled(currentScrollY > 20);

			// Hide header when scrolling down, show when scrolling up
			if (currentScrollY > lastScrollY && currentScrollY > 100) {
				setIsVisible(false);
			} else {
				setIsVisible(true);
			}

			setLastScrollY(currentScrollY);
		};

		window.addEventListener("scroll", handleScroll, { passive: true });
		return () => window.removeEventListener("scroll", handleScroll);
	}, [lastScrollY]);

	const NAV = [
		{ label: t("home"), href: `/${locale}` },
		{ label: t("about"), href: `/${locale}/about` },
		{ label: t("services"), href: `/${locale}/services` },
		{ label: t("blog"), href: `/${locale}/blog` },
	];

	return (
		<motion.header
			id="masthead"
			itemScope
			itemType="https://schema.org/WPHeader"
			className="fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300"
			dir={isRTL ? "rtl" : "ltr"}
			style={{
				backgroundColor: isScrolled ? "rgba(43, 15, 11, 0.98)" : "transparent",
				backdropFilter: isScrolled ? "blur(12px)" : "blur(0px)",
				boxShadow: isScrolled
					? "0 10px 30px -5px rgba(0,0,0,0.3)"
					: "0 0 0 0 rgba(0,0,0,0)",
			}}
			initial={{ y: 0 }}
			animate={{ y: isVisible ? 0 : -100 }}
			transition={{ duration: 0.3, ease: "easeInOut" }}
		>
			{/* Hidden SEO title */}
			<p className="sr-only" itemProp="headline">
				<Link href="/" title="Ground Z" rel="home">
					Ground Z
				</Link>
			</p>

			{/* Animated border at bottom */}
			<motion.div
				className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#E69C7F] via-[#FFAD8D] to-[#E69C7F]"
				initial={{ scaleX: 0 }}
				animate={{ scaleX: isScrolled ? 1 : 0 }}
				transition={{ duration: 0.3 }}
			/>

			<div className="mx-auto max-w-7xl">
				<div className="flex items-center justify-between gap-4 px-4 py-4 lg:px-6">
					{/* Logo */}
					<motion.div
						initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5, delay: 0.1 }}
					>
						<Link
							href={`/${locale}`}
							className="group flex items-center gap-3 relative"
						>
							<div className="relative h-12 w-32 transition-transform duration-300 group-hover:scale-105">
								<Image
									src="https://groundz.net/wp-content/uploads/2025/03/cropped-image-8-1.png"
									alt="Ground Z Logo"
									fill
									className="object-contain drop-shadow-lg"
									priority
								/>
								{/* Glow effect on logo */}
								<div className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#E69C7F]/20 to-[#FFAD8D]/20 blur-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
							</div>
						</Link>
					</motion.div>

					{/* Desktop Navigation */}
					<motion.nav
						className="hidden items-center gap-1 lg:flex"
						initial={{ opacity: 0, y: -20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.2 }}
					>
						{NAV.map((item, idx) => {
							const isActive = pathname === item.href;

							return (
								<motion.div
									key={item.href}
									initial={{ opacity: 0, y: -20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.5, delay: 0.2 + idx * 0.1 }}
								>
									<Link
										href={item.href}
										className="group relative px-5 py-2.5 text-[15px] font-semibold text-white/90 transition-colors hover:text-white overflow-hidden"
									>
										<span className="relative z-10">{item.label}</span>

										{/* Spotlight effect (like a flashlight from top) */}
										<motion.span
											className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-full bg-gradient-to-b from-[#FFAD8D]/30 via-[#E69C7F]/20 to-transparent opacity-0 blur-xl"
											initial={{ width: 0, opacity: 0 }}
											whileHover={{
												width: "120%",
												opacity: 1,
												transition: { duration: 0.4 }
											}}
										/>

										{/* Active/Hover spotlight beam */}
										<motion.span
											className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-full bg-gradient-to-b from-[#FFAD8D]/40 via-[#E69C7F]/30 to-transparent"
											animate={isActive ? {
												width: "100%",
												opacity: 1
											} : {
												width: 0,
												opacity: 0
											}}
											whileHover={{
												width: "100%",
												opacity: 1,
												transition: { duration: 0.3 }
											}}
											transition={{ duration: 0.3 }}
										/>

										{/* Bottom glow line */}
										<motion.span
											className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[3px] bg-gradient-to-r from-transparent via-[#FFAD8D] to-transparent rounded-full shadow-[0_0_10px_rgba(255,173,141,0.8)]"
											initial={{ width: 0, opacity: 0 }}
											animate={isActive ? {
												width: "80%",
												opacity: 1
											} : {
												width: 0,
												opacity: 0
											}}
											whileHover={{
												width: "80%",
												opacity: 1,
												transition: { duration: 0.3 }
											}}
											transition={{ duration: 0.3 }}
										/>

										{/* Animated particles effect on active */}
										{isActive && (
											<>
												{[...Array(3)].map((_, i) => (
													<motion.span
														key={i}
														className="absolute top-0 left-1/2 w-1 h-1 bg-[#FFAD8D] rounded-full"
														animate={{
															y: [0, 40],
															x: [0, (i - 1) * 10],
															opacity: [1, 0],
															scale: [1, 0],
														}}
														transition={{
															duration: 1.5,
															repeat: Infinity,
															delay: i * 0.2,
															ease: "easeOut"
														}}
													/>
												))}
											</>
										)}
									</Link>
								</motion.div>
							);
						})}
					</motion.nav>

					{/* Actions */}
					<motion.div
						className="flex items-center gap-3"
						initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5, delay: 0.3 }}
					>
						{/* Language Toggle */}
						<LanguageToggle />

						{/* Call Button - Desktop */}
						<motion.div
							className="hidden lg:block"
							whileHover={{ scale: 1.05 }}
							whileTap={{ scale: 0.95 }}
						>
							<Button
								asChild
								className="group relative h-11 gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#E69C7F] to-[#FFAD8D] px-6 font-bold text-[#2b0f0b] shadow-lg shadow-[#FFAD8D]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[#FFAD8D]/40"
							>
								<a
									href="https://api.whatsapp.com/send/?phone=96877222858&text&type=phone_number&app_absent=0"
									target="_blank"
									rel="noreferrer"
								>
									{/* Shine effect */}
									<span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

									<Phone className="h-4 w-4 relative z-10" />
									<span className="relative z-10">{t("callNow")}</span>
								</a>
							</Button>
						</motion.div>

						{/* Mobile Menu Button */}
						<div className="lg:hidden">
							<Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
								<SheetTrigger asChild>
									<motion.button
										className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#E69C7F]/40 bg-white/10 text-white backdrop-blur-sm transition-all hover:bg-white/15 hover:border-[#FFAD8D]/60"
										aria-label={t("menuToggle")}
										whileHover={{ scale: 1.05 }}
										whileTap={{ scale: 0.95 }}
									>
										<AnimatePresence mode="wait">
											{mobileMenuOpen ? (
												<motion.div
													key="close"
													initial={{ rotate: -90, opacity: 0 }}
													animate={{ rotate: 0, opacity: 1 }}
													exit={{ rotate: 90, opacity: 0 }}
													transition={{ duration: 0.2 }}
												>
													<X className="h-5 w-5" />
												</motion.div>
											) : (
												<motion.div
													key="menu"
													initial={{ rotate: 90, opacity: 0 }}
													animate={{ rotate: 0, opacity: 1 }}
													exit={{ rotate: -90, opacity: 0 }}
													transition={{ duration: 0.2 }}
												>
													<Menu className="h-5 w-5" />
												</motion.div>
											)}
										</AnimatePresence>
									</motion.button>
								</SheetTrigger>

								<SheetContent
									side={isRTL ? "right" : "left"}
									className="w-[320px] border-l-2 border-[#E69C7F]/20 bg-gradient-to-b from-[#2b0f0b] to-[#1a0a08] text-white backdrop-blur-xl"
								>
									<SheetHeader>
										<SheetTitle className="flex items-center justify-between text-xl font-bold text-white">
											<span className="bg-gradient-to-r from-[#E69C7F] to-[#FFAD8D] bg-clip-text text-transparent">
												{t("menu")}
											</span>
										</SheetTitle>
									</SheetHeader>

									<motion.div
										className="mt-8 flex flex-col gap-2"
										initial="closed"
										animate="open"
										variants={{
											open: {
												transition: { staggerChildren: 0.07, delayChildren: 0.1 },
											},
											closed: {
												transition: { staggerChildren: 0.05, staggerDirection: -1 },
											},
										}}
									>
										{NAV.map((item, idx) => {
											const isActive = pathname === item.href;

											return (
												<motion.div
													key={item.href}
													variants={{
														open: {
															y: 0,
															opacity: 1,
															transition: {
																y: { stiffness: 1000, velocity: -100 },
															},
														},
														closed: {
															y: 20,
															opacity: 0,
															transition: {
																y: { stiffness: 1000 },
															},
														},
													}}
												>
													<Link
														href={item.href}
														onClick={() => setMobileMenuOpen(false)}
														className={`group relative flex items-center gap-3 rounded-xl px-4 py-4 text-base font-semibold transition-all hover:bg-white/10 ${isActive ? "bg-white/10" : ""
															}`}
													>
														<span className="relative z-10">{item.label}</span>

														{/* Active indicator */}
														{isActive && (
															<motion.span
																className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-[#E69C7F] to-[#FFAD8D] rounded-r-full"
																layoutId="mobileActiveIndicator"
															/>
														)}

														{/* Gradient border on hover */}
														<span className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#E69C7F]/20 to-[#FFAD8D]/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

														{/* Arrow indicator */}
														<ChevronDown
															className={`h-4 w-4 transition-transform duration-300 group-hover:${isRTL ? "rotate-90" : "-rotate-90"
																} ${isRTL ? "mr-auto" : "ml-auto"}`}
														/>
													</Link>
												</motion.div>
											);
										})}

										{/* Mobile Call Button */}
										<motion.div
											className="mt-6 mx-3 border-t border-white/15 pt-6"
											variants={{
												open: {
													y: 0,
													opacity: 1,
													transition: {
														y: { stiffness: 1000, velocity: -100 },
													},
												},
												closed: {
													y: 20,
													opacity: 0,
													transition: {
														y: { stiffness: 1000 },
													},
												},
											}}
										>
											<Button
												asChild
												className="group relative h-12 w-full gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#E69C7F] to-[#FFAD8D] font-bold text-[#2b0f0b] shadow-lg shadow-[#FFAD8D]/30"
											>
												<a
													href="https://api.whatsapp.com/send/?phone=96877222858&text&type=phone_number&app_absent=0"
													target="_blank"
													rel="noreferrer"
												>
													{/* Shine effect */}
													<span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

													<Phone className="h-5 w-5 relative z-10" />
													<span className="relative z-10">{t("callNow")}</span>
												</a>
											</Button>
										</motion.div>
									</motion.div>
								</SheetContent>
							</Sheet>
						</div>
					</motion.div>
				</div>
			</div>
		</motion.header>
	);
}