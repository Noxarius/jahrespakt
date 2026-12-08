import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DISPLAY_NAME_MAX } from "@/lib/validation/ropes";

// Shown to your rope instead of your e-mail address, which stays private.
export function DisplayNameField({ defaultValue }: { defaultValue: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="rope-display-name">Dein Anzeigename</Label>
      <Input
        id="rope-display-name"
        name="displayName"
        defaultValue={defaultValue}
        maxLength={DISPLAY_NAME_MAX}
        autoComplete="given-name"
        required
        aria-describedby="rope-display-name-hint"
        className="h-12 text-base"
      />
      <p id="rope-display-name-hint" className="text-sm text-muted-foreground">
        So sieht dich deine Seilschaft. Deine E-Mail-Adresse bleibt immer privat.
      </p>
    </div>
  );
}
