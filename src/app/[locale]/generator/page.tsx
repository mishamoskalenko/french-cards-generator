"use client";

import { CSSProperties, useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { useDispatch, useSelector } from "react-redux";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { supabase } from "@/lib/supabaseClient";
import { AppHeader } from "@/ui/AppHeader/AppHeader";
import {
  setCount,
  setLanguage,
  setTheme,
  setShowTranslation,
} from "../../../store/features/cards/cardsSlice";
import { AppDispatch, RootState } from "../../../store/store";
import styles from "./page.module.css";

const LANGUAGES = {
  de: "Deutsch",
  en: "English",
  es: "Español",
  it: "Italiano",
  nl: "Nederlands",
  pt: "Português",
  ru: "Русский",
  ar: "العربية",
  cs: "Čeština",
  hi: "हिन्दी",
  id: "Bahasa Indonesia",
  ja: "日本語",
  ko: "한국어",
  pl: "Polski",
  ro: "Română",
  sv: "Svenska",
  tr: "Türkçe",
  uk: "Українська",
  vi: "Tiếng Việt",
  zh: "中文",
} as const;

export default function Generator() {
  const dispatch = useDispatch<AppDispatch>();
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const countValue = useSelector((state: RootState) => state.cards.count);
  const themeValue = useSelector((state: RootState) => state.cards.theme);
  const languageValue = useSelector((state: RootState) => state.cards.language);
  const showTranslationCheck = useSelector(
    (state: RootState) => state.cards.isTranslationFirst
  );
  const router = useRouter();
  const t = useTranslations();

  useEffect(() => {
    const isTranslationFirst = JSON.parse(
      localStorage.getItem("isTranslationFirst") || "false"
    ) as boolean;
    const savedLanguage = localStorage.getItem("language") || "English";
    dispatch(setLanguage(savedLanguage));
    dispatch(setShowTranslation(isTranslationFirst));
    setIsLoaded(true);
  }, [dispatch]);

  useEffect(() => {
    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        console.error(error.message);
        return;
      }
      setUser(data.user);
    };

    fetchUser();
  }, []);

  const handleChangeCount = (e: React.ChangeEvent<HTMLInputElement>) => {
    const number = Number(e.target.value);
    dispatch(setCount(number));
  };

  const handleChangeTheme = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setTheme(e.target.value));
  };

  const handleChangeLanguage = (lang: string) => {
    dispatch(setLanguage(lang));
    localStorage.setItem("language", lang);
  };

  const handleChangeShowTranslation = (checked: boolean) => {
    dispatch(setShowTranslation(checked));
    localStorage.setItem("isTranslationFirst", JSON.stringify(checked));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (themeValue.trim()) {
      router.push("/cards");
    }
  };

  const fullName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const rangeProgress = `${((countValue - 1) / 19) * 100}%`;

  return (
    <div className={styles.page}>
      <AppHeader
        secondaryHref="/learned"
        secondaryLabel={t("home.viewLearned")}
      />
      <main className={styles.main}>
        {isLoaded && (
          <div className={styles.container}>
            <section className={styles.sheet}>
              <header className={styles.sheetHeader}>
                <h1 className={styles.title}>
                  {fullName ? `Salut, ${fullName}!` : t("home.title")}
                </h1>
              </header>

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="topic-input">
                    {t("home.chooseTopic")}
                  </label>
                  <input
                    id="topic-input"
                    required
                    type="text"
                    className={styles.textInput}
                    value={themeValue}
                    onChange={handleChangeTheme}
                    placeholder={t("home.placeholder")}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <div className={styles.rangeHeader}>
                    <label className={styles.label} htmlFor="card-count">
                      {t("home.chooseCount")}
                    </label>
                    <output htmlFor="card-count" className={styles.countPill}>
                      {countValue}
                    </output>
                  </div>
                  <input
                    id="card-count"
                    type="range"
                    className={styles.rangeInput}
                    value={countValue}
                    onChange={handleChangeCount}
                    min={1}
                    max={20}
                    style={
                      { "--range-progress": rangeProgress } as CSSProperties
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="language-picker">
                    {t("home.selectLanguage")}
                  </label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="language-picker"
                      name="languages"
                      className={styles.select}
                      value={languageValue}
                      onChange={(e) => handleChangeLanguage(e.target.value)}
                    >
                      {Object.entries(LANGUAGES).map(([key, lang]) => (
                        <option key={key} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={styles.toggleRow}>
                  <label
                    className={styles.toggleLabel}
                    htmlFor="translation-first"
                  >
                    {t("home.showTranslationFirst")}
                  </label>
                  <input
                    id="translation-first"
                    type="checkbox"
                    role="switch"
                    className={styles.switchInput}
                    checked={showTranslationCheck}
                    onChange={(e) =>
                      handleChangeShowTranslation(e.target.checked)
                    }
                  />
                </div>

                <button type="submit" className={styles.submitButton}>
                  {t("home.go")}
                </button>
              </form>
            </section>

            <p className={styles.aiNote}>{t("home.aiNote")}</p>
          </div>
        )}
      </main>
    </div>
  );
}
