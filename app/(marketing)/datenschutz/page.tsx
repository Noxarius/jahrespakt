import type { Metadata } from "next";

import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Datenschutz – Jahrespakt" };

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung" updated="08.12.2026">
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
        <h2>3. Seilschaft</h2>
        <p>
          In einer Seilschaft (gratis zu zweit, mit Premium bis zu sechs
          Personen) sehen die Mitglieder voneinander nur: deinen
          Anzeigenamen, deine Höhe und – nur für Vorsätze, die du selbst
          freischaltest – den Titel und den Status der laufenden Etappe
          (geschafft, unterwegs, Pause, Rast). Nichts ist standardmässig
          geteilt. Nie geteilt werden Beträge, dein Warum-Satz, dein
          Wenn-Dann-Plan, dein Gipfelbuch, dein Brief, der Grund deiner
          Rasttage und deine E-Mail-Adresse.
        </p>
        <p>
          Einladungslinks sind 7 Tage und nur einmal gültig; wir speichern
          sie nur als Prüfsumme (Hash). Mit «Zupf am Seil» kannst du einem
          Mitglied einen von vier vorgegebenen Sätzen schicken – Freitext ist
          nicht möglich. Wir speichern, wer wem wann welchen Satz geschickt
          hat und wann er gelesen wurde. Wenn du eine Seilschaft verlässt
          oder sie aufgelöst wird, seht ihr ab sofort nichts mehr
          voneinander.
        </p>
        <p>
          Die gemeinsamen Höhenmeter auf der Startseite sind die Summe der
          Höhen aller Nutzerinnen und Nutzer – ohne Rückschluss auf einzelne
          Personen.
        </p>
      </section>
      <section>
        <h2>4. Hosting und Datenbank</h2>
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
        <h2>5. Datenübermittlung ins Ausland</h2>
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
        <h2>6. Kontakt per E-Mail</h2>
        <p>
          Wenn du uns schreibst, verarbeiten wir deine Nachricht und
          E-Mail-Adresse, um dir zu antworten. Unser E-Mail-Postfach wird von
          der Hostpoint AG in der Schweiz betrieben.
        </p>
      </section>
      <section>
        <h2>7. Cookies und Analyse</h2>
        <p>
          Diese Seite setzt derzeit keine Tracking-Cookies. Technisch notwendig sind
          das Anmelde-Cookie und, wenn du einen Einladungslink zu einer
          Seilschaft öffnest, ohne angemeldet zu sein, das Cookie
          «jp_invite»: Es merkt sich die Einladung bis nach dem Login und
          verfällt spätestens nach einem Tag.
          [Abschnitt zum Analytics-Tool ergänzen, sobald eingebunden.]
        </p>
      </section>
      <section>
        <h2>8. Deine Rechte</h2>
        <p>
          Du hast das Recht auf Auskunft, Berichtigung und Löschung deiner Daten
          sowie auf Herausgabe deiner Daten. Schreib uns dazu an{" "}
          <a href="mailto:hallo@jahrespakt.ch">hallo@jahrespakt.ch</a>.
        </p>
      </section>
    </LegalPage>
  );
}
