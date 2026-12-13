"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslations } from "next-intl";
import { RootState } from "../../../store/store";
import { supabase } from "@/lib/supabaseClient";
import { AppHeader } from "@/ui/AppHeader/AppHeader";
import { Card } from "@/ui/Card/Card";
import { LoadingState } from "@/ui/LoadingState/LoadingState";
import { AlertCircleIcon } from "@/ui/Icons";
import styles from "./page.module.css";

interface GeneratedWord {
  french: string;
  translated: string;
}

interface EnrichedCard extends GeneratedWord {
  isLearned: boolean;
}

export default function Cards() {
  const t = useTranslations();
  const [response, setResponse] = useState<EnrichedCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const cardLength = useSelector((state: RootState) => state.cards.count);
  const cardTheme = useSelector((state: RootState) => state.cards.theme);
  const cardLanguage = useSelector((state: RootState) => state.cards.language);
  const [reversed, setReversed] = useState(false);

  useEffect(() => {
    setReversed(
      typeof window !== "undefined"
        ? (JSON.parse(
            localStorage.getItem("isTranslationFirst") || "false"
          ) as boolean)
        : false
    );

    const fetchResponse = async () => {
      try {
        setError(false);
        const {
          data: { user },
        } = await supabase.auth.getUser();
        let cardStorage: string[] = [];

        if (user) {
          const { data: learnedData } = await supabase
            .from("cards")
            .select("french_word")
            .eq("user_id", user.id)
            .limit(200);

          if (learnedData) {
            cardStorage = learnedData.map((item) => item.french_word);
          }
        }

        const res = await fetch("/api/cards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            count: cardLength,
            theme: cardTheme,
            language: cardLanguage,
            storage: cardStorage,
          }),
        });

        if (!res.ok) {
          setError(true);
          return;
        }

        const data: GeneratedWord[] = await res.json();
        const newWords = data.map((item) => item.french);
        const learnedSet = new Set<string>();

        if (user && newWords.length > 0) {
          const { data: existingCards } = await supabase
            .from("cards")
            .select("french_word")
            .eq("user_id", user.id)
            .in("french_word", newWords);

          if (existingCards) {
            existingCards.forEach((c) => learnedSet.add(c.french_word));
          }
        }

        const enrichedData: EnrichedCard[] = data.map((item) => ({
          ...item,
          isLearned: learnedSet.has(item.french),
        }));

        setResponse(enrichedData);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchResponse();
  }, [cardLength, cardTheme, cardLanguage]);

  return (
    <div className={styles.page}>
      <AppHeader backHref="/generator" backLabel={t("cards.goBack")} />
      <main className={styles.main}>
        {loading ? (
          <div className={styles.loadingWrap}>
            <LoadingState label={t("cards.generating")} />
          </div>
        ) : (
          <>
            {cardTheme && (
              <header className={styles.deckHeader}>
                <h1 className={styles.deckTitle}>{cardTheme}</h1>
                <div className={styles.metaGroup}>
                  {cardLanguage && (
                    <span className={styles.metaPill}>{cardLanguage}</span>
                  )}
                  {response.length > 0 && (
                    <span className={styles.metaCount}>{response.length}</span>
                  )}
                </div>
              </header>
            )}

            {error && (
              <div role="alert" className={styles.errorBanner}>
                <AlertCircleIcon size={20} className={styles.errorIcon} />
                <p className={styles.errorText}>{t("cards.error")}</p>
              </div>
            )}

            {response.length > 0 && (
              <ul role="list" className={styles.cardsGrid}>
                {response.map((word, index) => (
                  <li key={`${word.french}-${index}`} className={styles.cardItem}>
                    <Card
                      text={word.french}
                      translateText={word.translated}
                      reversed={reversed}
                      initialLearned={word.isLearned}
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}
