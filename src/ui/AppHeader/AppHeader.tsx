"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  BrandMarkIcon,
  GlobeIcon,
} from "@/ui/Icons";
import styles from "./AppHeader.module.css";

const LOCALES = ["en", "fr", "es", "de", "uk"] as const;
type AppLocale = (typeof LOCALES)[number];

export interface AppHeaderProps {
  backHref?: string;
  backLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  showLocaleSwitcher?: boolean;
}

export function AppHeader({
  backHref,
  backLabel,
  secondaryHref,
  secondaryLabel,
  showLocaleSwitcher = true,
}: AppHeaderProps) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const tLang = useTranslations("lang");
  const tA11y = useTranslations("a11y");

  const currentIndex = LOCALES.indexOf(locale as AppLocale);
  const nextLocale =
    LOCALES[(currentIndex >= 0 ? currentIndex + 1 : 0) % LOCALES.length];

  const handleCycleLocale = () => {
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.left}>
          {backHref && backLabel ? (
            <Link href={backHref} className={styles.backLink}>
              <ArrowLeftIcon size={18} className={styles.icon} />
              <span>{backLabel}</span>
            </Link>
          ) : (
            <div className={styles.brand}>
              <BrandMarkIcon size={26} className={styles.brandIcon} />
              <span className={styles.brandName}>French Cards</span>
            </div>
          )}
        </div>

        <nav className={styles.actions} aria-label={tA11y("headerNav")}>
          {secondaryHref && secondaryLabel ? (
            <Link href={secondaryHref} className={styles.secondaryLink}>
              <BookOpenIcon size={16} className={styles.icon} />
              <span>{secondaryLabel}</span>
            </Link>
          ) : null}

          {showLocaleSwitcher ? (
            <button
              type="button"
              onClick={handleCycleLocale}
              className={styles.localeButton}
              aria-label={`${tLang(locale)} (${tLang(nextLocale)})`}
              title={tLang(nextLocale)}
            >
              <GlobeIcon size={17} className={styles.icon} />
              <span>{tLang(locale)}</span>
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
