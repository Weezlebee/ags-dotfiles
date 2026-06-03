import { Gdk, Gtk } from 'ags/gtk4';
import { weather } from '../utils/weather';

/**
 * Maps WMO Weather Codes to Nerd Font weather glyphs
 */
function weatherIcon(code: number): string {
  if (code === 0) return '󰖙'; // sunny
  if (code <= 2) return '󰖕'; // partly cloudy
  if (code === 3) return '󰖐'; // cloudy
  if (code <= 48) return '󰖑'; // hazy
  if (code <= 57) return '󰼳'; // drizzle
  if (code <= 67) return '󰖗'; // rain
  if (code <= 77) return '󰖘'; // snow
  if (code <= 82) return '󰖖'; // pouring
  if (code <= 86) return '󰙿'; // snowy rainy
  if (code <= 99) return '󰙾'; // thunderstorm
  return '󰖙';
}

/**
 * Maps WMO Weather Codes to user-friendly text descriptions
 */
function weatherLabel(code: number): string {
  if (code === 0) return 'Sunny';
  if (code <= 2) return 'Partly Cloudy';
  if (code === 3) return 'Cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rainy';
  if (code <= 77) return 'Snowy';
  if (code <= 82) return 'Showers';
  if (code <= 86) return 'Snowy Rainy';
  if (code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

interface WeatherButtonProps {
  gdkmonitor: Gdk.Monitor;
  minimal?: boolean;
}

export function WeatherButton({ gdkmonitor, minimal = false }: WeatherButtonProps) {
  return (
    <button class="weather-button">
      {/* Main layout box. Aligns the icon side-by-side with the text content.
      */}
      <box 
        orientation={Gtk.Orientation.HORIZONTAL} 
        spacing={8}
        valign={Gtk.Align.CENTER}
        halign={Gtk.Align.CENTER}
      >
        {/* Weather Icon Label */}
        <label
          class={minimal ? 'icon-minimal' : 'weather-icon'}
          label={weather(w => weatherIcon(w.current?.weathercode ?? 0))}
        />
        
        {/* Text block container. Stacks the temperature vertically on top 
          of the condition label ("Sunny").
        */}
        <box
          orientation={
            minimal
              ? Gtk.Orientation.HORIZONTAL
              : Gtk.Orientation.VERTICAL
          }
          valign={Gtk.Align.CENTER}
        >
          {/* Temperature Display */}
          <label
            class="temperature-label"
            label={weather(w =>
              (w.current?.temperature_2m?.toString() ?? '') +
              (minimal
                ? '°'
                : (w.current_units?.temperature_2m?.toString() ?? ''))
            )}
          />
          
          {/* Condition Text (e.g. "Sunny") - hidden if in minimal layout */}
          <label
            visible={!minimal}
            class="condition-label"
            label={weather(w => weatherLabel(w.current?.weathercode ?? 0))}
          />
        </box>
      </box>
    </button>
  );
}