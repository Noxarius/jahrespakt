import type { Metadata } from "next";

import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Datenschutz – Jahrespakt" };

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung" updated="05.12.2026">
      <p>
        Datenschutz ist uns wichtig: Wir speichern nur, was Jahrespakt wirklich
        braucht. Diese Erklärung richtet sich nach dem Schweizer
        Datenschutzgesetz (DSG) und, soweit anwendbar, der DSGVO.
      </p>
      <section>
        <h2>1. Verantwortliche Stelle</h2>
        <p>
          [Vorname Nachname, Adresse] – Kontakt:{" "}
          <a href="mailto:hallo@jahrespakt.ch">hallo@jahrespakt.ch</a>
        </p>
      </section>
      <section>
        <h2>2. Warteliste</h2>
        <p>
          Wenn du dich auf die Warteliste einträgst, speichern wir deine
          E-Mail-Adresse und den Zeitpunkt der Anmeldung. Wir nutzen sie
          ausschliesslich, um dich über den Start von Jahrespakt zu informieren.
          Du kannst die Löschung jederzeit per E-Mail an uns verlangen.
        </p>
      </section>
      <section>
        <h2>3. Hosting und Datenbank</h2>
        <ul>
          <li>
            <strong>Vercel Inc.</strong> (USA) hostet diese Website. Beim Aufruf
            werden technisch notwendige Daten wie IP-Adresse und Zeitpunkt
            verarbeitet (Server-Logs).
          </li>
          <li>
            <strong>Supabase</strong> speichert die Daten der Warteliste in
            einem Rechenzentrum in der EU (Irland).
          </li>
        </ul>
        <p>[Angaben zu Datenübermittlung in die USA / Standardvertragsklauseln ergänzen]</p>
      </section>
      <section>
        <h2>4. Cookies und Analyse</h2>
        <p>
          Diese Seite setzt derzeit keine Tracking-Cookies.
          [Abschnitt zum Analytics-Tool ergänzen, sobald eingebunden.]
        </p>
      </section>
      <section>
        <h2>5. Deine Rechte</h2>
        <p>
          Du hast das Recht auf Auskunft, Berichtigung und Löschung deiner Daten
          sowie auf Herausgabe deiner Daten. Schreib uns dazu an{" "}
          <a href="mailto:hallo@jahrespakt.ch">hallo@jahrespakt.ch</a>.
        </p>
      </section>
    </LegalPage>
  );
}
