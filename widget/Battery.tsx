import { createState, createComputed } from 'ags';
import { Gtk, Gdk } from 'ags/gtk4';
import { batteryPercent, batteryStatus } from '../polls.ts';
import { centeredMargin } from '../utils/margin.ts';
import Popup from '../components/Popup.tsx';
import { activePopup, setActivePopup } from '../state.ts';
import PangoCairo from 'gi://PangoCairo?version=1.0';
import Pango from 'gi://Pango?version=1.0';
import { cssColor } from '../utils/parseCss.ts';

const [batteryMargin, setBatteryMargin] = createState(0);

/* ---------------- STATUS TEXT ---------------- */

const batteryCharging = createComputed(() => {
  if (!batteryStatus()) return '';
  const status = JSON.parse(batteryStatus());
  return status.state + ' at ' + status['energy-rate'];
});

const batteryLeft = createComputed(() => {
  if (!batteryStatus()) return '';
  const status = JSON.parse(batteryStatus());

  if (status.state === 'charging') {
    return status['time to full'] + ' until full';
  } else {
    return status['time to empty'] + ' until empty';
  }
});

/* ---------------- BUTTON ---------------- */

export function BatteryButton({
  gdkmonitor,
}: {
  gdkmonitor: Gdk.Monitor;
}) {
  let batteryButtonRef!: Gtk.Widget;

  function toggleBattery() {
    if (activePopup() === 'battery') {
      setActivePopup(null);
    } else {
      setBatteryMargin(centeredMargin(batteryButtonRef, gdkmonitor));
      setActivePopup('battery');
    }
  }

  return (
    <button
      $={(self) => {
        batteryButtonRef = self;
        self.set_cursor(Gdk.Cursor.new_from_name('pointer', null));
      }}
      class="battery"
      onClicked={toggleBattery}
    >
      <box>
        {/* ONLY PERCENT */}
        <label label={batteryPercent} />
      </box>
    </button>
  );
}

/* ---------------- POPUP ---------------- */

export function BatteryPopup({
  gdkmonitor,
}: {
  gdkmonitor: Gdk.Monitor;
}) {
  return (
    <Popup
      gdkmonitor={gdkmonitor}
      name="batteryPopup"
      visible={activePopup(a => a === 'battery')}
      margin={batteryMargin}
      cssClass="batteryOverlay"
    >
      <box class="title">
        <label label="Battery" />
      </box>

      <box orientation={Gtk.Orientation.VERTICAL}>
        <Gtk.DrawingArea
          widthRequest={150}
          heightRequest={150}
          $={(self) => {
            self.set_draw_func((_, cr, w, h) => {
              const raw = batteryPercent();
              const percent = (parseInt(raw as any) || 0) / 100;

              const cx = w / 2;
              const cy = h / 2;
              const r = 60;

              const layout = PangoCairo.create_layout(cr);

              layout.set_font_description(
                Pango.FontDescription.from_string(
                  'JetBrainsMono Nerd Font Mono Bold 24'
                )
              );

              layout.set_text(`${Math.round(percent * 100)}%`, -1);

              // background ring
              cr.setLineWidth(12);
              cr.setSourceRGBA(...cssColor('green', 0.11));
              cr.arc(cx, cy, r, 0, 2 * Math.PI);
              cr.stroke();

              // progress ring
              cr.setSourceRGBA(...cssColor('fg', 0.7));
              cr.arc(
                cx,
                cy,
                r,
                -Math.PI / 2,
                -Math.PI / 2 + 2 * Math.PI * percent
              );
              cr.stroke();

              const [textW, textH] = layout.get_pixel_size();
              cr.moveTo(cx - textW / 2, cy - textH / 2);
              PangoCairo.show_layout(cr, layout);
            });

            batteryPercent.subscribe(() => self.queue_draw());
          }}
        />

        <label
          label="calculating..."
          visible={batteryLeft((b: string) => b.includes('undefined'))}
        />

        <label
          visible={batteryLeft((b: string) => !b.includes('undefined'))}
          label={batteryCharging}
        />

        <label
          visible={batteryLeft((b: string) => !b.includes('undefined'))}
          label={batteryLeft}
        />
      </box>
    </Popup>
  );
}