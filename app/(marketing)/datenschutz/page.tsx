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
          Patrick Schöpfer, Axenfels 10a, 6443 Morschach, Schweiz – Kontakt:{" "}
          <a href="mailto:hallo@jahrespakt.ch">hallo@jahrespakt.ch</a>
        </p>
      </section>
      <section>
        <h2>2. Warteliste</h2>
        <p>
          Wenn du dich auf die Warteliste einträgst, speichern wir deine
          E-Mail-Adresse und den Zeitpunkt der Anmeldung. Wir nutzen sie
          ausschliesslich, um dich über den Start von Jahrespakt zu informieren.
          Wir speichern deine E-Mail-Adresse bis spätestens 31.03.2027 und
          löschen sie danach. Auf Wunsch löschen wir sie jederzeit sofort –
          eine E-Mail an uns genügt.
        </p>
      </section>
      <section>
        <h2>3. Hosting und Datenbank</h2>
        <ul>
          <li>
            <strong>Vercel Inc.</strong> (USA) hostet diese Website. Die
            Server-Funktionen, die deine Eingaben verarbeiten (z. B. die
            Anmeldung zur Warteliste), laufen in einem Rechenzentrum in{" "}
            <strong>Dublin (Irland)</strong>. Statische Inhalte wie Texte und
            Bilder liefert Vercel über ein weltweites Netz von Servern aus,
            jeweils vom Standort in deiner Nähe. Dabei werden technisch
            notwendige Daten wie IP-Adresse, Zeitpunkt und aufgerufene Seite
            verarbeitet und kurzzeitig in Server-Logs gespeichert.
          </li>
          <li>
            <strong>Supabase Inc.</strong> (USA) betreibt unsere Datenbank. Die
            Daten der Warteliste werden in einem Rechenzentrum in{" "}
            <strong>Irland (EU)</strong> gespeichert. Dein Browser hat keinen
            direkten Kontakt zur Datenbank – die Anmeldung läuft über unsere
            Server-Funktion in Dublin.
          </li>
        </ul>
      </section>
      <section>
        <h2>4. Datenübermittlung ins Ausland</h2>
        <p>
          Die Daten der Warteliste werden in der EU (Irland) gespeichert. Die
          EU gilt nach Schweizer Recht als Raum mit angemessenem Datenschutz.
          Vercel verarbeitet technische Daten (z. B. Server-Logs) auch in den
          USA und an weiteren Standorten seines weltweiten Servernetzes. Da
          Vercel und Supabase Unternehmen mit Sitz in den USA sind, ist zudem
          ein Zugriff aus den USA (z. B. für Support oder aufgrund behördlicher
          Anordnungen) nicht auszuschliessen. Dafür gelten folgende Garantien:
        </p>
        <ul>
          <li>
            <strong>Vercel</strong> ist unter dem Swiss-U.S. und dem EU-U.S.
            Data Privacy Framework zertifiziert.
          </li>
          <li>
            Mit <strong>Supabase</strong> besteht ein
            Auftragsverarbeitungsvertrag mit den Standardvertragsklauseln der
            EU-Kommission, ergänzt für die Schweiz.
          </li>
        </ul>
        <p>
          Bei Fragen dazu kannst du dich jederzeit an uns wenden.
        </p>
      </section>
      <section>
        <h2>5. Kontakt per E-Mail</h2>
        <p>
          Wenn du uns schreibst, verarbeiten wir deine Nachricht und
          E-Mail-Adresse, um dir zu antworten. Unser E-Mail-Postfach wird von
          der Hostpoint AG in der Schweiz betrieben.
        </p>
      </section>
      <section>
        <h2>6. Cookies und Analyse</h2>
        <p>
          Diese Seite setzt derzeit keine Tracking-Cookies.
          [Abschnitt zum Analytics-Tool ergänzen, sobald eingebunden.]
        </p>
      </section>
      <section>
        <h2>7. Deine Rechte</h2>
        <p>
          Du hast das Recht auf Auskunft, Berichtigung und Löschung deiner Daten
          sowie auf Herausgabe deiner Daten. Schreib uns dazu an{" "}
          <a href="mailto:hallo@jahrespakt.ch">hallo@jahrespakt.ch</a>.
        </p>
      </section>
    </LegalPage>
  );
}
