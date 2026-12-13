"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { supabase } from "@/lib/supabaseClient";
import { CheckIcon, FlipIcon, VolumeIcon } from "@/ui/Icons";
import styles from "./Card.module.css";

export interface CardProps {
  translateText: string;
  text: string;
  reversed?: boolean;
  initialLearned?: boolean;
  demo?: boolean;
  onLearnedChange?: (learned: boolean) => void;
}

export const Card = ({
  text,
  translateText,
  reversed = false,
  initialLearned = false,
  demo = false,
  onLearnedChange,
}: CardProps) => {
  const t = useTranslations();

  const [flipped, setFlipped] = useState(false);
  const [learned, setLearned] = useState(initialLearned);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const frenchFlipRef = useRef<HTMLButtonElement>(null);
  const translationFlipRef = useRef<HTMLButtonElement>(null);
  const pendingKeyboardFocusRef = useRef(false);

  const isFrenchVisible = reversed ? flipped : !flipped;
  const isTranslationVisible = !isFrenchVisible;

  useEffect(() => {
    setLearned(initialLearned);
  }, [initialLearned]);

  useEffect(() => {
    if (!pendingKeyboardFocusRef.current) return;
    pendingKeyboardFocusRef.current = false;
    const nextButton = isFrenchVisible
      ? frenchFlipRef.current
      : translationFlipRef.current;
    nextButton?.focus({ preventScroll: true });
  }, [flipped, isFrenchVisible]);

  const handleFlip = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) {
      pendingKeyboardFocusRef.current = true;
    } else {
      e.currentTarget.blur();
    }
    setFlipped((prev) => !prev);
  };

  const handleLearn = async () => {
    const newLearned = !learned;
    setLearned(newLearned);
    onLearnedChange?.(newLearned);

    if (demo) return;

    if (newLearned) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from("cards").insert([
          {
            french_word: text,
            user_id: user.id,
          },
        ]);
        if (error) {
          console.error("Error saving:", error.message);
        }
      }
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      let query = supabase.from("cards").delete().eq("french_word", text);
      if (user) {
        query = query.eq("user_id", user.id);
      }
      const { error } = await query;

      if (error) {
        console.error("Error deleting:", error.message);
      }
    }
  };

  const playSound = () => {
    if (typeof window === "undefined") return;

    if (!demo) {
      const ua = window.navigator.userAgent;
      const isIOS = /iP(hone|od|ad)/.test(ua);
      let iosVersion: number | null = null;

      if (isIOS) {
        const match = ua.match(/OS (\d+)_?(\d+)?_?(\d+)?/);
        if (match) iosVersion = parseInt(match[1], 10);
      }

      if (iosVersion !== null && iosVersion >= 18) {
        const alertShown = localStorage.getItem("iosAlert");
        if (!alertShown) {
          alert(t("IOS18Alert"));
          localStorage.setItem("iosAlert", "true");
        }
      }
    }

    if (!("speechSynthesis" in window)) return;

    const synth = window.speechSynthesis;
    synth.cancel();

    const textSpeech = new SpeechSynthesisUtterance(text);
    textSpeech.lang = "fr-FR";
    textSpeech.onstart = () => setIsSpeaking(true);
    textSpeech.onend = () => setIsSpeaking(false);
    textSpeech.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    synth.speak(textSpeech);
  };

  const frenchFace = (isFront: boolean) => (
    <div
      className={[
        styles.face,
        styles.frenchFace,
        isFront ? styles.frontFace : styles.backFace,
        learned ? styles.learned : "",
        isFrenchVisible ? styles.activeFace : styles.inactiveFace,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden={!isFrenchVisible}
    >
      <button
        ref={frenchFlipRef}
        type="button"
        className={styles.flipOverlay}
        onClick={handleFlip}
        aria-pressed={flipped}
        aria-label={t("a11y.flipCard", { word: text })}
        tabIndex={isFrenchVisible ? 0 : -1}
      />

      <div className={styles.topBar}>
        <button
          type="button"
          className={[
            styles.iconButton,
            styles.soundButton,
            isSpeaking ? styles.speaking : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={playSound}
          tabIndex={isFrenchVisible ? 0 : -1}
          aria-label={t("a11y.pronounce", { word: text })}
        >
          <VolumeIcon size={18} />
        </button>
      </div>

      <div className={styles.wordArea}>
        <span className={styles.frenchWord} lang="fr">
          {text}
        </span>
      </div>

      <div className={styles.bottomBar}>
        <span className={styles.flipCue} aria-hidden="true">
          <FlipIcon size={15} />
        </span>

        <button
          type="button"
          className={[
            styles.iconButton,
            styles.learnedButton,
            learned ? styles.learnedButtonActive : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={handleLearn}
          tabIndex={isFrenchVisible ? 0 : -1}
          aria-pressed={learned}
          aria-label={
            learned
              ? t("a11y.unmarkLearned", { word: text })
              : t("a11y.markLearned", { word: text })
          }
        >
          <CheckIcon size={18} />
        </button>
      </div>
    </div>
  );

  const translationFace = (isFront: boolean) => (
    <div
      className={[
        styles.face,
        styles.translationFace,
        isFront ? styles.frontFace : styles.backFace,
        learned ? styles.translationLearned : "",
        isTranslationVisible ? styles.activeFace : styles.inactiveFace,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden={!isTranslationVisible}
    >
      <button
        ref={translationFlipRef}
        type="button"
        className={styles.flipOverlay}
        onClick={handleFlip}
        aria-pressed={flipped}
        aria-label={t("a11y.flipCard", { word: translateText })}
        tabIndex={isTranslationVisible ? 0 : -1}
      />

      <div className={styles.topBarSpacer} aria-hidden="true" />

      <div className={styles.wordArea}>
        <span className={styles.translationWord}>{translateText}</span>
      </div>

      <div className={styles.bottomBar}>
        <span className={styles.flipCueDark} aria-hidden="true">
          <FlipIcon size={15} />
        </span>
      </div>
    </div>
  );

  return (
    <div className={styles.flipCard}>
      <div
        className={`${styles.flipCardInner} ${flipped ? styles.flipped : ""}`}
      >
        {reversed ? (
          <>
            {translationFace(true)}
            {frenchFace(false)}
          </>
        ) : (
          <>
            {frenchFace(true)}
            {translationFace(false)}
          </>
        )}
      </div>
    </div>
  );
};
