"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { supabase } from "@/lib/supabaseClient";
import { AppHeader } from "@/ui/AppHeader/AppHeader";
import { Card } from "@/ui/Card/Card";
import styles from "./page.module.css";

interface GoogleCredentialResponse {
  credential: string;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google: any;
  }
}

const DEMO_TRANSLATIONS: Record<string, string> = {
  en: "aimless strolling",
  fr: "promenade sans but",
  es: "paseo sin rumbo",
  de: "zielloses Schlendern",
  uk: "неспішна прогулянка",
};

export default function Welcome() {
  const t = useTranslations("welcome");
  const router = useRouter();
  const locale = useLocale();

  useEffect(() => {
    const handleCredentialResponse = async (
      response: GoogleCredentialResponse
    ) => {
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: response.credential,
      });

      if (error) {
        console.error(error.message);
      } else {
        router.push("/generator");
      }
    };

    const initializeGoogleSignIn = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
          use_fedcm_for_prompt: true,
        });

        const buttonDiv = document.getElementById("buttonDiv");
        if (buttonDiv) {
          buttonDiv.innerHTML = "";
          window.google.accounts.id.renderButton(buttonDiv, {
            type: "standard",
            shape: "pill",
            theme: "outline",
            text: "continue_with",
            size: "large",
            logo_alignment: "left",
          });
        }
      }
    };

    if (window.google?.accounts) {
      initializeGoogleSignIn();
    } else {
      const interval = setInterval(() => {
        if (window.google?.accounts) {
          initializeGoogleSignIn();
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [router]);

  return (
    <div className={styles.page}>
      <AppHeader />
      <main className={styles.main}>
        <div className={styles.hero}>
          <section className={styles.copyColumn}>
            <h1 className={styles.title}>{t("title")}</h1>
            <p className={styles.subtitle}>{t("subtitle")}</p>
            <div className={styles.loginSheet}>
              <p className={styles.loginText}>{t("login")}</p>
              <div id="buttonDiv" className={styles.buttonSlot} />
            </div>
          </section>

          <div className={styles.showcaseColumn}>
            <div className={styles.ficheStack}>
              <div className={styles.ficheBackFar} aria-hidden="true" />
              <div className={styles.ficheBackMid} aria-hidden="true" />
              <div className={styles.ficheFront}>
                <Card
                  demo
                  text="la flânerie"
                  translateText={
                    DEMO_TRANSLATIONS[locale] ?? DEMO_TRANSLATIONS.en
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
