import type { Metadata } from "next";

import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Datenschutz – Jahrespakt" };

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung" updated="12.12.2026">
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
        <h2>3. Konto, Vorsätze und Check-ins</h2>
        <p>
          Du meldest dich mit deiner E-Mail-Adresse an und bekommst einen
          Anmeldelink, ein Passwort gibt es nicht. Für dein Konto speichern
          wir deine E-Mail-Adresse, den Zeitpunkt der Registrierung und der
          letzten Anmeldung sowie, falls du einen wählst, deinen
          Anzeigenamen.
        </p>
        <p>
          Für deine Vorsätze speichern wir, was du eingibst: Titel,
          Kategorie, Rhythmus (wöchentlich oder monatlich), Ziel pro Etappe
          bzw. Sparziel in CHF, Startdatum und Status. Pro Etappe speichern
          wir deine Check-ins (Anzahl) und bei Sparzielen den Betrag, den du
          selbst einträgst. Bei einem Neustart speichern wir das alte und das
          neue Ziel, damit vergangene Etappen fair bewertet werden. Daraus
          berechnen wir deine Höhe. Jahrespakt hat keine Bankanbindung und
          erfasst keine Ausgaben.
        </p>
        <p>
          Wir nutzen diese Daten nur, um dir die App bereitzustellen. Auf
          deiner Kontoseite kannst du jederzeit alle deine Daten als Datei
          (JSON) herunterladen und dein Konto selbst löschen. Beim Löschen
          entfernen wir sofort alle deine Daten, auch einen Eintrag auf der
          Warteliste mit derselben E-Mail-Adresse.
        </p>
        <p>
          Wenn du Jahrespakt als App auf deinem Startbildschirm installierst,
          speichert ein Service Worker nur die Offline-Seite und das App-Icon
          auf deinem Gerät. Persönliche Daten werden dort nicht
          zwischengespeichert.
        </p>
      </section>
      <section>
        <h2>4. Seilschaft</h2>
        <p>
          In einer Seilschaft (gratis zu zweit, mit Premium bis zu sechs
          Personen) sehen die Mitglieder voneinander nur: deinen
          Anzeigenamen (den du beim Gründen oder Beitreten selbst wählst),
          deine Höhe und – nur für Vorsätze, die du selbst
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
          hat und wann er gelesen wurde. Diese Angaben sehen nur du und die
          andere Person; sie werden gelöscht, wenn die Seilschaft aufgelöst
          oder dein Konto gelöscht wird. Wenn du eine Seilschaft verlässt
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
        <h2>5. Kompass: Warum-Satz, Wenn-Dann-Plan, Brief und Rasttage</h2>
        <p>
          Zu jedem Vorsatz kannst du freiwillig einen Warum-Satz (max. 140
          Zeichen) und einen Wenn-Dann-Plan (max. 80 Zeichen) speichern. Beide
          sind privat und werden nie geteilt. Aus deinem Plan erstellen wir
          auf Wunsch eine Kalenderdatei (.ics), die du herunterlädst und
          selbst in deinen Kalender importierst. Wir speichern die Datei
          nicht und haben keinen Zugriff auf deinen Kalender.
        </p>
        <p>
          Deinen Brief an dein Dezember-Ich (max. 2&apos;000 Zeichen)
          speichern wir bis zu deiner Konto-Löschung. Die App zeigt ihn dir
          erst ab dem 31.12.2027 an. Nach dem Versiegeln kannst du ihn nicht
          mehr ändern. Der Brief ist privat und wird nie geteilt.
        </p>
        <p>
          Für Rasttage speichern wir Beginn, Ende und einen Grund, den du aus
          drei Möglichkeiten wählst: Ferien, krank oder anderes. «Krank» ist
          eine Angabe zu deiner Gesundheit und damit besonders schützenswert.
          Wir nutzen sie nur, damit deine Rasttage richtig angezeigt werden.
          Wenn du das nicht angeben möchtest, wähle «anderes». Rasttage
          kannst du jederzeit löschen. Den Grund sieht niemand ausser dir,
          auch nicht deine Seilschaft.
        </p>
        <p>
          Alle diese Angaben sind in deinem Datenexport enthalten und werden
          gelöscht, wenn du dein Konto löschst.
        </p>
      </section>
      <section>
        <h2>6. Tourenbuch: Stempel, Gipfelbuch und Gipfelkarte</h2>
        <p>
          Für Hüttenstempel speichern wir, welchen Stempel du wann verdient
          hast und ob er dir schon gezeigt wurde. Einmal verdiente Stempel
          bleiben erhalten.
        </p>
        <p>
          Im Gipfelbuch kannst du pro Etappe einen kurzen Satz (max. 140
          Zeichen) zu einem Vorsatz notieren. Das Gipfelbuch ist immer privat,
          es wird nie geteilt, auch nicht in einer Seilschaft. Löschst du den
          Vorsatz, werden seine Einträge mitgelöscht.
        </p>
        <p>
          Die Gipfelkarte erstellen wir auf Anfrage als Bild und speichern sie
          nicht. Sie zeigt deine Höhe und die Zahl deiner Stempel, die Titel
          deiner Vorsätze nur, wenn du das einschaltest. Beträge, Warum-Satz
          und Gipfelbuch kommen nie auf die Karte. Geteilt wird die Karte nur
          über das Teilen-Menü deines Geräts oder als Download. Wohin du sie
          schickst, erfahren wir nicht.
        </p>
        <p>
          Stempel und Gipfelbuch sind in deinem Datenexport enthalten und
          werden gelöscht, wenn du dein Konto löschst.
        </p>
      </section>
      <section>
        <h2>7. Hosting und Datenbank</h2>
        <ul>
          <li>
            <strong>Vercel Inc.</strong> (USA) hostet diese Website. Die
            Server-Funktionen, die deine Eingaben verarbeiten (z. B.
            Anmeldung, Check-ins und Warteliste), laufen in einem Rechenzentrum in{" "}
            <strong>Dublin (Irland)</strong>. Statische Inhalte wie Texte und
            Bilder liefert Vercel über ein weltweites Netz von Servern aus,
            jeweils vom Standort in deiner Nähe. Dabei werden technisch
            notwendige Daten wie IP-Adresse, Zeitpunkt und aufgerufene Seite
            verarbeitet und kurzzeitig in Server-Logs gespeichert.
          </li>
          <li>
            <strong>Supabase Inc.</strong> (USA) betreibt unsere Datenbank und
            die Anmeldung per E-Mail-Link. Alle Daten von Jahrespakt (Konto,
            Vorsätze, Check-ins und Warteliste) werden in einem Rechenzentrum
            in <strong>Irland (EU)</strong> gespeichert. Dein Browser hat
            keinen direkten Kontakt zur Datenbank, alles läuft über unsere
            Server-Funktionen in Dublin.
          </li>
        </ul>
      </section>
      <section>
        <h2>8. Datenübermittlung ins Ausland</h2>
        <p>
          Alle Daten von Jahrespakt werden in der EU (Irland) gespeichert. Die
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
        <h2>9. Kontakt per E-Mail</h2>
        <p>
          Wenn du uns schreibst, verarbeiten wir deine Nachricht und
          E-Mail-Adresse, um dir zu antworten. Unser E-Mail-Postfach wird von
          der Hostpoint AG in der Schweiz betrieben.
        </p>
      </section>
      <section>
        <h2>10. Cookies und Analyse</h2>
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
        <h2>11. Deine Rechte</h2>
        <p>
          Du hast das Recht auf Auskunft, Berichtigung und Löschung deiner Daten
          sowie auf Herausgabe deiner Daten. Export und Löschung kannst du
          auf deiner Kontoseite selbst erledigen. Für alles andere schreib
          uns an <a href="mailto:hallo@jahrespakt.ch">hallo@jahrespakt.ch</a>.
        </p>
      </section>
    </LegalPage>
  );
}
