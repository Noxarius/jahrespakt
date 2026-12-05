import type { Metadata } from "next";

import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Impressum – Jahrespakt" };

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum" updated="05.12.2026">
      <section>
        <h2>Verantwortlich für den Inhalt</h2>
        <p>
          [Vorname Nachname]
          <br />
          [Strasse Nr.]
          <br />
          [PLZ Ort]
          <br />
          Schweiz
        </p>
      </section>
      <section>
        <h2>Kontakt</h2>
        <p>
          E-Mail: <a href="mailto:hallo@jahrespakt.ch">hallo@jahrespakt.ch</a>
        </p>
      </section>
      <section>
        <h2>Unternehmensangaben</h2>
        <p>[Rechtsform, ggf. Handelsregister-Eintrag und UID – oder streichen, falls Einzelperson ohne Eintrag]</p>
      </section>
      <section>
        <h2>Haftungsausschluss</h2>
        <p>
          Wir prüfen die Inhalte dieser Website sorgfältig, übernehmen aber keine
          Gewähr für Richtigkeit, Vollständigkeit und Aktualität. Für Inhalte
          externer Links sind ausschliesslich deren Betreiber verantwortlich.
        </p>
      </section>
    </LegalPage>
  );
}
