import { WEATHER_TEXT, type Weather } from "@/lib/checkins/weather";

// Bergwetter: a small mood picture with one line of text. The picture is
// decorative (aria-hidden); its gentle movement stops with "reduce motion".
export function MountainWeather({ weather }: { weather: Weather }) {
  const { title, text } = WEATHER_TEXT[weather];
  return (
    <section aria-label="Bergwetter" className="panel flex items-center gap-4 overflow-hidden rounded-3xl p-3 pr-5">
      <WeatherArt weather={weather} />
      <div className="flex flex-col gap-0.5">
        <span className="label-caps text-ink/70">Bergwetter</span>
        <span className="font-title text-xl leading-tight">{title}</span>
        <span className="text-sm text-muted-foreground">{text}</span>
      </div>
    </section>
  );
}

const SKY: Record<Weather, [string, string]> = {
  sonne: ["#cfe2ec", "#f4ecdc"],
  nebel: ["#dfe5e8", "#eef0ef"],
  huettenruhe: ["#d9e4ea", "#f2ebe0"],
  abendrot: ["#f1b98a", "#f6dcc4"],
};

function WeatherArt({ weather }: { weather: Weather }) {
  const [top, bottom] = SKY[weather];
  const id = `wx-${weather}`;
  return (
    <svg viewBox="0 0 96 72" aria-hidden className="h-18 w-24 shrink-0 overflow-hidden rounded-2xl">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="96" height="72" fill={`url(#${id})`} />
      {weather === "sonne" && (
        <g className="weather-sun">
          <circle cx="72" cy="20" r="9" fill="#f2b45c" />
          <circle cx="72" cy="20" r="14" fill="#f2b45c" fillOpacity="0.25" />
        </g>
      )}
      {weather === "abendrot" && <circle cx="24" cy="44" r="12" fill="#e9893b" fillOpacity="0.85" />}
      <path d="M0 72 L0 48 L18 38 L30 46 L48 22 L66 42 L78 34 L96 50 V72 Z" fill={weather === "abendrot" ? "#8a5a5a" : "#7f97a4"} />
      <path d="M42 29 L48 22 L54 30 L50 28 L48 31 Z" fill="#f6f3ec" />
      <path d="M0 72 L0 60 L24 54 L50 62 L76 56 L96 60 V72 Z" fill={weather === "abendrot" ? "#5f4a52" : "#5f7988"} />
      {weather === "nebel" && (
        <g className="weather-fog" fill="#ffffff">
          <rect x="-10" y="44" width="70" height="6" rx="3" fillOpacity="0.8" />
          <rect x="30" y="54" width="80" height="6" rx="3" fillOpacity="0.7" />
          <rect x="0" y="62" width="60" height="5" rx="2.5" fillOpacity="0.6" />
        </g>
      )}
      {weather === "huettenruhe" && (
        <g>
          <path d="M58 60 L66 52 L74 60 V68 H58 Z" fill="#b93a1e" />
          <rect x="64" y="62" width="4" height="6" fill="#f2c230" />
          <g className="weather-smoke" fill="#ffffff" fillOpacity="0.8">
            <circle cx="71" cy="47" r="2" />
            <circle cx="73" cy="42" r="2.6" />
            <circle cx="76" cy="36" r="3.2" />
          </g>
        </g>
      )}
      {weather === "abendrot" && (
        <g fill="#f6f3ec">
          <path d="M14 66 L20 58 L26 66 Z" />
          <circle cx="20" cy="64" r="0.9" fill="#f2c230" />
        </g>
      )}
    </svg>
  );
}
