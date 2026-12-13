"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { supabase } from "@/lib/supabaseClient";
import { AppHeader } from "@/ui/AppHeader/AppHeader";
import { Card } from "@/ui/Card/Card";
import { LoadingState } from "@/ui/LoadingState/LoadingState";
import { BookOpenIcon, RotateCcwIcon, XIcon } from "@/ui/Icons";
import styles from "./page.module.css";

export default function Learned() {
  const t = useTranslations();
  const [learnedArray, setLearnedArray] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    const fetchLearnedCards = async () => {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLearnedArray([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("cards")
        .select("french_word")
        .eq("user_id", user.id);

      if (error) {
        console.error("Error loading cards:", error.message);
        setLearnedArray([]);
      } else if (data) {
        const frenchWords = Array.from(
          new Set(data.map((card) => card.french_word))
        );
        setLearnedArray(frenchWords);
      }
      setLoading(false);
    };

    fetchLearnedCards();
  }, []);

  const resetProgress = async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error("User not authorized");
      return;
    }

    const { error } = await supabase
      .from("cards")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      console.error(error.message);
    } else {
      setLearnedArray([]);
      setConfirmingReset(false);
    }
  };

  const handleResetClick = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
    } else {
      resetProgress();
    }
  };

  return (
    <div className={styles.page}>
      <AppHeader backHref="/generator" backLabel={t("learned.goBack")} />
      <main className={styles.main}>
        {loading ? (
          <div className={styles.loadingWrap}>
            <LoadingState label={t("learned.loading")} />
          </div>
        ) : learnedArray.length > 0 ? (
          <>
            <header className={styles.headerBar}>
              <div className={styles.headerCopy}>
                <h1 className={styles.title}>
                  {t("learned.count", { count: learnedArray.length })}
                </h1>
                <p className={styles.note}>{t("home.repeatNote")}</p>
              </div>

              <div className={styles.resetActions}>
                <button
                  type="button"
                  className={`${styles.resetButton} ${
                    confirmingReset ? styles.resetButtonConfirm : ""
                  }`}
                  onClick={handleResetClick}
                >
                  <RotateCcwIcon size={16} />
                  <span>
                    {confirmingReset
                      ? t("learned.confirmReset")
                      : t("learned.reset")}
                  </span>
                </button>
                {confirmingReset && (
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => setConfirmingReset(false)}
                    aria-label={t("a11y.cancelReset")}
                  >
                    <XIcon size={16} />
                  </button>
                )}
              </div>
            </header>

            <ul role="list" className={styles.cardsGrid}>
              {learnedArray.map((word) => (
                <li key={word} className={styles.cardItem}>
                  <Card
                    text={word}
                    translateText={t("learned.knowTranslation")}
                    initialLearned={true}
                  />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <section className={styles.emptySheet}>
            <div className={styles.emptyIconBadge} aria-hidden="true">
              <BookOpenIcon size={32} />
            </div>
            <h1 className={styles.emptyTitle}>{t("learned.empty")}</h1>
            <Link href="/generator" className={styles.emptyCta}>
              {t("learned.goBack")}
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
