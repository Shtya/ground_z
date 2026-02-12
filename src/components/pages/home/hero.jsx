"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";

// ─────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────

const GULF_COUNTRIES = [
	{ code: "+968", country: "OM", flag: "🇴🇲", name: "عمان",     format: "9212 3456",   regex: /^\d{8}$/,  minDigits: 8,  maxDigits: 8  },
	{ code: "+971", country: "AE", flag: "🇦🇪", name: "الإمارات", format: "50 123 4567", regex: /^\d{9}$/,  minDigits: 9,  maxDigits: 9  },
	{ code: "+966", country: "SA", flag: "🇸🇦", name: "السعودية", format: "50 123 4567", regex: /^\d{9}$/,  minDigits: 9,  maxDigits: 9  },
	{ code: "+965", country: "KW", flag: "🇰🇼", name: "الكويت",   format: "500 12345",   regex: /^\d{8}$/,  minDigits: 8,  maxDigits: 8  },
	{ code: "+973", country: "BH", flag: "🇧🇭", name: "البحرين",  format: "3600 1234",   regex: /^\d{8}$/,  minDigits: 8,  maxDigits: 8  },
	{ code: "+20",  country: "EG", flag: "🇪🇬", name: "مصر",      format: "10 1234 5678",regex: /^1\d{9}$/, minDigits: 10, maxDigits: 10 },
];

const AVATARS = [
	{
		bg: ["#C97B5A", "#A85E3E"],
		render: () => (<>
			<ellipse cx="20" cy="18" rx="13" ry="14" fill="#6B3A2A" />
			<ellipse cx="20" cy="22" rx="10" ry="10" fill="#F5C9A0" />
			<path d="M10 28 Q20 36 30 28" fill="#6B3A2A" />
			<ellipse cx="16.5" cy="22" rx="1.4" ry="1.6" fill="#3B1F0E" />
			<ellipse cx="23.5" cy="22" rx="1.4" ry="1.6" fill="#3B1F0E" />
			<path d="M16.5 26.5 Q20 29 23.5 26.5" stroke="#B07040" strokeWidth="1.2" fill="none" strokeLinecap="round" />
			<circle cx="17" cy="21.2" r=".55" fill="white" opacity=".7" />
			<circle cx="24" cy="21.2" r=".55" fill="white" opacity=".7" />
		</>),
	},
	{
		bg: ["#4A7FA5", "#2D5F82"],
		render: () => (<>
			<ellipse cx="20" cy="13" rx="11" ry="9" fill="#2A1A0E" />
			<rect x="16" y="29" width="8" height="5" rx="2" fill="#B87A40" />
			<ellipse cx="20" cy="24" rx="9.5" ry="11" fill="#C8884A" />
			<path d="M11.5 27 Q20 37 28.5 27 Q26 33 20 35 Q14 33 11.5 27z" fill="#2A1A0E" opacity=".85" />
			<ellipse cx="16.5" cy="22" rx="1.5" ry="1.7" fill="#1A0A05" />
			<ellipse cx="23.5" cy="22" rx="1.5" ry="1.7" fill="#1A0A05" />
			<circle cx="17.1" cy="21.2" r=".55" fill="white" opacity=".8" />
			<circle cx="24.1" cy="21.2" r=".55" fill="white" opacity=".8" />
		</>),
	},
	{
		bg: ["#9B6BB5", "#6B3A8A"],
		render: () => (<>
			<ellipse cx="20" cy="10" rx="10" ry="8" fill="#8B4513" />
			<rect x="25" y="8" width="5" height="12" rx="2.5" fill="#8B4513" />
			<ellipse cx="20" cy="24" rx="9" ry="10.5" fill="#FDDBB8" />
			<ellipse cx="14.5" cy="26" rx="2.5" ry="1.5" fill="#F0A080" opacity=".45" />
			<ellipse cx="25.5" cy="26" rx="2.5" ry="1.5" fill="#F0A080" opacity=".45" />
			<ellipse cx="16.5" cy="22" rx="1.4" ry="1.6" fill="#3B2010" />
			<ellipse cx="23.5" cy="22" rx="1.4" ry="1.6" fill="#3B2010" />
			<path d="M15 20.5 Q16.5 19.5 18 20.5" stroke="#3B2010" strokeWidth=".8" fill="none" />
			<path d="M22 20.5 Q23.5 19.5 25 20.5" stroke="#3B2010" strokeWidth=".8" fill="none" />
			<path d="M16.5 27 Q20 30 23.5 27" stroke="#D08060" strokeWidth="1.2" fill="none" strokeLinecap="round" />
			<circle cx="17" cy="21.2" r=".5" fill="white" opacity=".8" />
			<circle cx="24" cy="21.2" r=".5" fill="white" opacity=".8" />
		</>),
	},
	{
		bg: ["#4AA58C", "#2D7A65"],
		render: () => (<>
			<ellipse cx="20" cy="12" rx="11" ry="8" fill="#9A9A9A" />
			<ellipse cx="20" cy="24" rx="9.5" ry="11" fill="#E8B87A" />
			<rect x="12.5" y="20" width="6" height="5" rx="2.5" fill="none" stroke="#4A3020" strokeWidth="1.3" />
			<rect x="21.5" y="20" width="6" height="5" rx="2.5" fill="none" stroke="#4A3020" strokeWidth="1.3" />
			<line x1="18.5" y1="22.5" x2="21.5" y2="22.5" stroke="#4A3020" strokeWidth="1.3" />
			<ellipse cx="15.5" cy="22.5" rx="1.2" ry="1.3" fill="#2A1A08" />
			<ellipse cx="24.5" cy="22.5" rx="1.2" ry="1.3" fill="#2A1A08" />
			<path d="M16 27.5 Q20 30.5 24 27.5" stroke="#B07840" strokeWidth="1.2" fill="none" strokeLinecap="round" />
			<circle cx="16" cy="21.8" r=".45" fill="white" opacity=".7" />
			<circle cx="25" cy="21.8" r=".45" fill="white" opacity=".7" />
		</>),
	},
	{
		bg: ["#C0784A", "#9A5530"],
		render: () => (<>
			{[[12,11],[16,9],[20,8],[24,9],[28,11],[13,14],[27,14]].map(([cx,cy],i) => (
				<circle key={i} cx={cx} cy={cy} r="4.5" fill="#1A0A05" />
			))}
			<ellipse cx="20" cy="24" rx="9" ry="10.5" fill="#FDDBB8" />
			<ellipse cx="16.5" cy="22" rx="1.4" ry="1.6" fill="#2A1A08" />
			<ellipse cx="23.5" cy="22" rx="1.4" ry="1.6" fill="#2A1A08" />
			<path d="M16.5 27 Q20 30.5 23.5 27" stroke="#D09060" strokeWidth="1.2" fill="none" strokeLinecap="round" />
			<circle cx="14" cy="27" r=".7" fill="#D09060" opacity=".5" />
			<circle cx="26" cy="27" r=".7" fill="#D09060" opacity=".5" />
			<circle cx="17" cy="21.2" r=".5" fill="white" opacity=".8" />
			<circle cx="24" cy="21.2" r=".5" fill="white" opacity=".8" />
		</>),
	},
];

// ─────────────────────────────────────────────────────────────
// SMALL SHARED PRIMITIVES
// ─────────────────────────────────────────────────────────────

const ChevronDown = ({ className }) => (
	<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
		<path d="M6 9l6 6 6-6" />
	</svg>
);

const SendIcon = ({ rtl }) => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
		className="w-5 h-5"
		style={{ transform: rtl ? "scaleX(-1)" : "scaleX(1)" }}
	>
		<path d="M5 12h14M13 6l6 6-6 6" />
	</svg>
);

// ─────────────────────────────────────────────────────────────
// AVATAR
// ─────────────────────────────────────────────────────────────

const Avatar = ({ avatar, index, size = 38 }) => (
	<div
		className="relative rounded-full ring-[3px] ring-[#1e0906] transition-transform duration-300 hover:scale-110 hover:z-10 shrink-0"
		style={{ width: size, height: size, marginLeft: index === 0 ? 0 : -12, zIndex: index + 1 }}
	>
		<svg width={size} height={size} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" className="rounded-full block">
			<defs>
				<radialGradient id={`avbg${index}`} cx="50%" cy="35%" r="65%">
					<stop offset="0%" stopColor={avatar.bg[0]} />
					<stop offset="100%" stopColor={avatar.bg[1]} />
				</radialGradient>
				<clipPath id={`avclip${index}`}><circle cx="20" cy="20" r="20" /></clipPath>
			</defs>
			<circle cx="20" cy="20" r="20" fill={`url(#avbg${index})`} />
			<g clipPath={`url(#avclip${index})`}>{avatar.render()}</g>
			<circle cx="20" cy="20" r="19.5" fill="none" stroke="white" strokeOpacity=".12" strokeWidth="1" />
		</svg>
	</div>
);

const OverflowBubble = ({ count, size = 38 }) => (
	<div
		className="relative shrink-0 flex items-center justify-center rounded-full ring-[3px] ring-[#1e0906] bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-sm"
		style={{ width: size, height: size, marginLeft: -12, zIndex: 10 }}
	>
		<span className="text-[9px] font-black text-white/80 tracking-tight leading-none">+{count}</span>
	</div>
);

// ─────────────────────────────────────────────────────────────
// COUNTRY DROPDOWN
// ─────────────────────────────────────────────────────────────

const CountryDropdown = ({ value, onChange, countries, isRTL }) => {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);
	const current = countries.find(c => c.code === value) ?? countries[0];

	useEffect(() => {
		const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	return (
		<div ref={ref} className="relative shrink-0">
			<button
				type="button"
				onClick={() => setOpen(o => !o)}
				className={`flex items-center gap-2 h-14 px-4 rounded-full bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 hover:border-white/25 text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FFAD8D]/50 ${isRTL ? "flex-row-reverse" : ""}`}
			>
				<span className="text-xl leading-none">{current.flag}</span>
				<span className="text-sm font-bold tracking-wide tabular-nums">{current.code}</span>
				<ChevronDown className={`w-3.5 h-3.5 text-white/50 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
			</button>

			{open && (
				<div className={`absolute z-50 top-[calc(100%+8px)] min-w-[200px] bg-[#1a0a08]/98 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden ${isRTL ? "right-0" : "left-0"}`}
					style={{ animation: "dropdown .18s ease both" }}>
					<div className="py-1.5 max-h-64 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
						{countries.map((country) => {
							const sel = country.code === value;
							return (
								<button key={country.code} type="button"
									onClick={() => { onChange(country.code); setOpen(false); }}
									className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-150 ${sel ? "bg-[#FFAD8D]/15 text-[#FFAD8D]" : "text-white/80 hover:bg-white/8 hover:text-white"} ${isRTL ? "flex-row-reverse" : ""}`}
								>
									<span className="text-xl leading-none">{country.flag}</span>
									<div className={`flex-1 flex items-center gap-2 ${isRTL ? "flex-row-reverse" : ""}`}>
										<span className="font-bold text-sm tabular-nums">{country.code}</span>
										<span className="text-sm opacity-70">{country.name}</span>
									</div>
									{sel && (
										<svg className="w-3.5 h-3.5 shrink-0 text-[#FFAD8D]" viewBox="0 0 20 20" fill="currentColor">
											<path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
										</svg>
									)}
								</button>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
};

// ─────────────────────────────────────────────────────────────
// PHONE FORM
// ─────────────────────────────────────────────────────────────

const EnhancedPhoneForm = ({ loading = false, error = "", success = false, onSubmitPhone, isRTL = true, t }) => {
	const [selectedCountry, setSelectedCountry] = useState("+968");
	const [phoneNumber, setPhoneNumber]         = useState("");
	const [validationError, setValidationError] = useState("");
	const [focused, setFocused]                 = useState(false);

	const currentCountry = GULF_COUNTRIES.find(c => c.code === selectedCountry) ?? GULF_COUNTRIES[0];

	useEffect(() => {
		if (!phoneNumber) { setValidationError(""); return; }
		const digits = phoneNumber.replace(/\D/g, "");
		if (digits.length < currentCountry.minDigits)
			setValidationError(isRTL ? `الحد الأدنى ${currentCountry.minDigits} أرقام` : `Min ${currentCountry.minDigits} digits`);
		else if (digits.length > currentCountry.maxDigits)
			setValidationError(isRTL ? `الحد الأقصى ${currentCountry.maxDigits} أرقام` : `Max ${currentCountry.maxDigits} digits`);
		else if (!currentCountry.regex.test(digits))
			setValidationError(isRTL ? "صيغة الرقم غير صحيحة" : "Invalid number format");
		else
			setValidationError("");
	}, [phoneNumber, currentCountry, isRTL]);

	const canSubmit = !loading && phoneNumber && !validationError;

	const handleSubmit = (e) => {
		e.preventDefault();
		if (canSubmit) onSubmitPhone(selectedCountry + phoneNumber.replace(/\D/g, ""));
	};

	const ringColor =
		validationError || error ? "ring-red-500/60 bg-red-500/5"
		: success                ? "ring-green-500/60 bg-green-500/5"
		: focused                ? "ring-[#FFAD8D]/60 bg-white/10"
		:                          "ring-white/15 bg-white/7";

	return (
		<form onSubmit={handleSubmit} dir={isRTL ? "rtl" : "ltr"}
			className="mx-auto w-full max-w-xl relative z-[100] space-y-3 animate-fade-up"
			style={{ animationDelay: "0.5s" }}>

			{/* Input pill */}
			<div className={`flex items-center gap-2 rounded-full px-2 py-2 ring-2 backdrop-blur-xl transition-all duration-300 ${ringColor}`}>
				<CountryDropdown
					value={selectedCountry}
					onChange={(v) => { setSelectedCountry(v); setPhoneNumber(""); }}
					countries={GULF_COUNTRIES}
					isRTL={isRTL}
				/>
				<div className="h-7 w-px bg-white/15 shrink-0" />
				<input
					type="tel"
					value={phoneNumber}
					onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d\s\-()]/g, ""))}
					onFocus={() => setFocused(true)}
					onBlur={() => setFocused(false)}
					placeholder={currentCountry.format}
					maxLength={currentCountry.maxDigits + 5}
					dir="ltr"
					className={`flex-1 h-10 bg-transparent text-white placeholder:text-white/30 outline-none text-base font-medium tracking-wide ${isRTL ? "text-right px-3" : "text-left px-3"}`}
				/>
				<button
					type="submit"
					disabled={!canSubmit}
					className={`group/btn relative shrink-0 h-10 w-10 rounded-full flex items-center justify-center transition-all duration-300 overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#FFAD8D]/60 ${canSubmit ? "bg-gradient-to-br from-[#FFAD8D] to-[#E69C7F] text-[#2b0f0b] shadow-lg shadow-[#FFAD8D]/30 hover:scale-110 active:scale-95 cursor-pointer" : "bg-white/10 text-white/25 cursor-not-allowed"}`}
				>
					{canSubmit && <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-500 group-hover/btn:translate-x-full" />}
					{loading ? (
						<svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
							<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
						</svg>
					) : success ? (
						<svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
							<path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
						</svg>
					) : (
						<SendIcon rtl={isRTL} />
					)}
				</button>
			</div>

			{/* Error */}
			{(validationError || error) && (
				<div key={validationError || error}
					className={`flex items-center gap-2 text-red-400 text-sm font-medium animate-shake px-2 ${isRTL ? "flex-row-reverse justify-end" : "justify-start"}`}>
					<svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
						<path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
					</svg>
					<span>{validationError || error}</span>
				</div>
			)}

			{/* Success */}
			{success && (
				<div className={`flex items-center gap-2 text-green-400 text-sm font-medium animate-bounce-in px-2 ${isRTL ? "flex-row-reverse justify-end" : "justify-start"}`}>
					<svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
						<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
					</svg>
					<span>{t("success")}</span>
				</div>
			)}
		</form>
	);
};

// ─────────────────────────────────────────────────────────────
// TRUST INDICATORS
// ─────────────────────────────────────────────────────────────

const TrustIndicators = ({ isRTL = true, happyClientsText = "عميل سعيد", ratingText = "تقييم ممتاز", clientCount = "+1,200", rating = "4.9" }) => {
	const [starsVisible, setStarsVisible] = useState(false);

	useEffect(() => {
		const timer = setTimeout(() => setStarsVisible(true), 600);
		return () => clearTimeout(timer);
	}, []);

	return (
		<div dir={isRTL ? "rtl" : "ltr"}
			className="flex flex-wrap items-center justify-center gap-3 pt-6 animate-fade-up"
			style={{ animationDelay: "0.7s" }}>

			{/* ── Clients badge ── */}
			<div className="flex items-center gap-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 backdrop-blur-md px-4 py-2.5 transition-all duration-300 hover:scale-[1.03] cursor-default"
				style={{ animation: "floatBadge 3.5s ease-in-out infinite" }}>
				{/* Avatars — forced LTR so stacking is always left→right */}
				<div className="flex items-center" style={{ direction: "ltr" }}>
					{AVATARS.map((av, i) => (
						<Avatar key={i} avatar={av} index={i} size={36} />
					))}
					<OverflowBubble count={99} size={36} />
				</div>
				{/* Divider */}
				<div className="w-px h-6 bg-white/15 shrink-0" />
				{/* Text */}
				<div className={`flex flex-col leading-tight ${isRTL ? "items-end" : "items-start"}`}>
					<span className="text-sm font-black text-shimmer">{clientCount}</span>
					<span className="text-white/50 text-[11px] font-medium whitespace-nowrap">{happyClientsText}</span>
				</div>
			</div>

			{/* Dot separator */}
			<div className="w-1 h-1 rounded-full bg-white/20 hidden sm:block" />

			{/* ── Rating badge ── */}
			<div className="flex items-center gap-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 backdrop-blur-md px-4 py-2.5 transition-all duration-300 hover:scale-[1.03] cursor-default"
				style={{ animation: "floatBadge 3.5s ease-in-out 0.6s infinite" }}>

				{/* Score circle */}
				<div className="relative shrink-0 w-10 h-10 flex items-center justify-center">
					{/* Outer glow ring */}
					<svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 40 40">
						<circle cx="20" cy="20" r="17" fill="none" stroke="rgba(255,173,141,0.12)" strokeWidth="3" />
						<circle cx="20" cy="20" r="17" fill="none"
							stroke="url(#scoreGrad)"
							strokeWidth="3"
							strokeLinecap="round"
							strokeDasharray={`${(parseFloat(rating) / 5) * 106.8} 106.8`}
							style={{ transition: "stroke-dasharray 1s ease" }}
						/>
						<defs>
							<linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
								<stop offset="0%" stopColor="#FFD080" />
								<stop offset="100%" stopColor="#FFAD8D" />
							</linearGradient>
						</defs>
					</svg>
					<span className="relative text-xs font-black text-shimmer leading-none">{rating}</span>
				</div>

				{/* Divider */}
				<div className="w-px h-6 bg-white/15 shrink-0" />

				{/* Stars + label */}
				<div className={`flex flex-col gap-1 ${isRTL ? "items-end" : "items-start"}`}>
					{/* Stars */}
					<div className="flex items-center gap-0.5" style={{ direction: "ltr" }}>
						{[...Array(5)].map((_, i) => (
							<svg key={i}
								className={`transition-transform duration-200 hover:scale-125 ${starsVisible ? "animate-star-pop" : "opacity-0"}`}
								style={{ width: 14, height: 14, animationDelay: `${0.65 + i * 0.09}s`, filter: "drop-shadow(0 0 3px rgba(255,173,141,0.7))" }}
								viewBox="0 0 20 20">
								<defs>
									<linearGradient id={`sg${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
										<stop offset="0%" stopColor="#FFD080" />
										<stop offset="100%" stopColor="#FFAD8D" />
									</linearGradient>
								</defs>
								<path d="M10 1l2.39 6.26H18.5l-4.95 3.84 1.9 6.26L10 13.5l-5.45 3.86 1.9-6.26L1.5 7.26h6.11z"
									fill={`url(#sg${i})`} />
							</svg>
						))}
					</div>
					{/* Label */}
					<span className="text-white/50 text-[11px] font-medium whitespace-nowrap">{ratingText}</span>
				</div>
			</div>
		</div>
	);
};

// ─────────────────────────────────────────────────────────────
// HERO BLOCK
// ─────────────────────────────────────────────────────────────

export default function HeroBlock() {
	const t       = useTranslations("home.hero");
	const locale  = useLocale();
	const isRTL   = locale === "ar";

	const [loading, setLoading] = useState(false);
	const [error,   setError]   = useState("");
	const [success, setSuccess] = useState(false);
	const [mounted, setMounted] = useState(false);

	useEffect(() => { setMounted(true); }, []);

	async function handlePhoneSubmit(fullPhone) {
		setLoading(true);
		setError("");
		setSuccess(false);
		try {
			console.log("PHONE:", fullPhone);
			// await fetch('/api/send-otp', { method:'POST', body: JSON.stringify({ phone: fullPhone }) });
			setSuccess(true);
			setTimeout(() => setSuccess(false), 3000);
		} catch (err) {
			setError(err.message || "فشل إرسال الرمز");
		} finally {
			setLoading(false);
		}
	}

	return (
		<section className="relative w-full overflow-hidden bg-gradient-to-br from-[#1a0a08] via-[#2b0f0b] to-[#3d1612] text-white">

			{/* ── Background layer ── */}
			<div className="absolute inset-0">
				<div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/home/hero.png')", animation: "bgZoom 20s ease-in-out infinite alternate" }} />
				<div className="absolute inset-0 bg-[#0D0D0D99]" />
				<div className="absolute inset-0 bg-gradient-to-r from-[#E69C7F]/10 via-transparent to-[#FFAD8D]/10" style={{ animation: "gradientX 15s ease-in-out infinite" }} />
				<div className="absolute inset-0 pointer-events-none ltr:hidden "><img src="/frame/polygon1.svg" alt="" /></div>
				<div className="absolute inset-0 pointer-events-none ltr:hidden scale-x-[-1]"><img src="/frame/polygon1.svg" alt="" /></div>
				<div className="absolute inset-0 pointer-events-none rtl:hidden "><img src="/frame/polygon2.svg" alt="" /></div>
				<div className="absolute inset-0 pointer-events-none rtl:hidden scale-x-[-1]"><img src="/frame/polygon2.svg" alt="" /></div>
			</div>

			{/* ── Orbs & particles ── */}
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#E69C7F]/20 blur-[100px]" style={{ animation: "pulseOrb 8s ease-in-out infinite" }} />
				<div className="absolute top-1/3 -right-60 h-[600px] w-[600px] rounded-full bg-[#FFAD8D]/15 blur-[120px]" style={{ animation: "pulseOrb 10s ease-in-out 1s infinite" }} />
				<div className="absolute -bottom-40 left-1/4 h-[450px] w-[450px] rounded-full bg-[#E69C7F]/15 blur-[100px]" style={{ animation: "floatOrb 20s ease-in-out infinite" }} />
				<div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
				{[...Array(25)].map((_, i) => (
					<div key={i} className="absolute rounded-full bg-white/40"
						style={{ left: `${Math.random()*100}%`, top: `${Math.random()*100}%`, width: `${2+Math.random()*3}px`, height: `${2+Math.random()*3}px`, animation: `floatParticle ${10+Math.random()*15}s linear ${Math.random()*8}s infinite` }} />
				))}
				<div className="absolute top-0 left-1/4 h-full w-px bg-gradient-to-b from-transparent via-[#FFAD8D]/20 to-transparent" style={{ animation: "beam 8s ease-in-out infinite" }} />
				<div className="absolute top-0 right-1/3 h-full w-px bg-gradient-to-b from-transparent via-[#E69C7F]/20 to-transparent" style={{ animation: "beam 10s ease-in-out 2s infinite" }} />
			</div>

			{/* ── Main content ── */}
			<div className="container relative z-10 flex min-h-screen items-center justify-center px-4 py-16">
				<div className={`mx-auto max-w-4xl text-center space-y-5 ${mounted ? "animate-scale-in" : "opacity-0"}`}>
					<h1 className="text-5xl font-black leading-tight rtl:md:text-7xl ltr:md:text-6xl animate-text-reveal">
						{t.rich("title", {
							accent: (chunks) => (
								<span className="relative inline-block" style={{ animation: "floatText 3s ease-in-out infinite" }}>
									<span className="relative z-10 bg-gradient-to-r from-[#E69C7F] via-[#FFAD8D] to-[#E69C7F] bg-clip-text text-transparent bg-[length:200%_auto]" style={{ animation: "gradientFlow 3s ease infinite" }}>
										{chunks}
									</span>
								</span>
							),
						})}
					</h1>

					<p className=" mb-18 mx-auto max-w-2xl text-lg leading-relaxed text-white/80 md:text-xl lg:text-2xl animate-fade-up" style={{ animationDelay: "0.3s" }}>
						{t("subtitle")}
					</p>

					<EnhancedPhoneForm
						t={t}
						loading={loading}
						error={error}
						success={success}
						onSubmitPhone={handlePhoneSubmit}
						isRTL={isRTL}
					/>

					<TrustIndicators
						isRTL={isRTL}
						happyClientsText={t("happyClients")}
						ratingText={t("rating")}
					/>
				</div>
			</div>

			{/* ── All keyframes — single source of truth ── */}
			<style jsx global>{`
				@keyframes scale-in      { from{opacity:0;transform:scale(.8) translateY(50px)} to{opacity:1;transform:scale(1) translateY(0)} }
				@keyframes text-reveal   { from{opacity:0;transform:translateY(30px) rotateX(-90deg)} to{opacity:1;transform:translateY(0) rotateX(0)} }
				@keyframes fade-up       { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
				@keyframes floatText     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
				@keyframes gradientFlow  { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
				@keyframes gradientX     { 0%,100%{transform:translateX(-25%);opacity:.3} 50%{transform:translateX(25%);opacity:.6} }
				@keyframes shake         { 0%,100%{transform:translateX(0)} 10%,30%,50%,70%,90%{transform:translateX(-5px)} 20%,40%,60%,80%{transform:translateX(5px)} }
				@keyframes bounce-in     { 0%{opacity:0;transform:scale(.3) translateY(-100px)} 50%{opacity:1;transform:scale(1.05)} 70%{transform:scale(.9)} 100%{transform:scale(1)} }
				@keyframes floatBadge    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
				@keyframes star-pop      { 0%{opacity:0;transform:scale(0) rotate(-20deg)} 70%{transform:scale(1.25) rotate(4deg)} 100%{opacity:1;transform:scale(1) rotate(0)} }
				@keyframes avatarRise    { from{opacity:0;transform:translateY(8px) scale(.85)} to{opacity:1;transform:translateY(0) scale(1)} }
				@keyframes dropdown      { from{opacity:0;transform:translateY(-6px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
				@keyframes pulseOrb      { 0%,100%{opacity:.3;transform:scale(1)} 50%{opacity:.6;transform:scale(1.1)} }
				@keyframes floatOrb      { 0%,100%{transform:translate(0,0)} 33%{transform:translate(30px,-30px)} 66%{transform:translate(-20px,20px)} }
				@keyframes floatParticle { 0%{transform:translate(0,0) scale(0);opacity:0} 10%{opacity:.8;transform:scale(1)} 90%{opacity:.8} 100%{transform:translate(80px,-80px) scale(0);opacity:0} }
				@keyframes beam          { 0%,100%{opacity:0;transform:translateY(-100%)} 50%{opacity:.5;transform:translateY(100%)} }
				@keyframes bgZoom        { from{transform:scale(1)} to{transform:scale(1.1)} }
				@keyframes shimmer       { 0%{background-position:200% center} 100%{background-position:-200% center} }

				.animate-scale-in  { animation: scale-in 1s cubic-bezier(.16,1,.3,1) forwards }
				.animate-text-reveal { animation: text-reveal 1s cubic-bezier(.16,1,.3,1) .2s forwards; opacity:0 }
				.animate-fade-up   { animation: fade-up 1s ease-out forwards; opacity:0 }
				.animate-shake     { animation: shake .5s ease-in-out }
				.animate-bounce-in { animation: bounce-in 1.2s cubic-bezier(.68,-.55,.265,1.55) forwards }
				.animate-star-pop  { animation: star-pop .4s cubic-bezier(.34,1.56,.64,1) both; transform:scale(0) }
				.animate-avatar    { animation: avatarRise .45s cubic-bezier(.22,1,.36,1) both }

				.text-shimmer {
					background: linear-gradient(90deg,#FFAD8D,#FFD080,#FFAD8D);
					background-size: 200% auto;
					-webkit-background-clip: text;
					-webkit-text-fill-color: transparent;
					background-clip: text;
					animation: shimmer 3s linear infinite;
				}
			`}</style>
		</section>
	);
}