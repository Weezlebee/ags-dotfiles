import { createState } from 'ags';
import { Gtk, Gdk } from 'ags/gtk4';
import { centeredMargin } from '../utils/margin.ts';
import { activePopup, setActivePopup } from '../state.ts';

const [clock, setClock] = createState('now');
const [clockMargin, setClockMargin] = createState(0);

function updateTime() {
  const now = new Date();
  // Removed the date concatenation and kept only the time
  setClock(
    now.toLocaleTimeString('pl-PL', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    })
  );
}

updateTime();
setTimeout(
  () => {
    updateTime();
    setInterval(updateTime, 60000);
  },
  60000 - (Date.now() % 60000)
);

export function ClockButton({ gdkmonitor }: { gdkmonitor: Gdk.Monitor }) {
  let clockButtonRef!: Gtk.Widget;

  function toggleCalendar() {
    if (activePopup() === 'calendar') {
      setActivePopup(null);
    } else {
      // Calculate the alignment margin before opening
      setClockMargin(centeredMargin(clockButtonRef, gdkmonitor));
      setActivePopup('calendar');
    }
  }

  return (
    <button
      $={(self) => {
        clockButtonRef = self;
        self.set_cursor(Gdk.Cursor.new_from_name('pointer', null));
      }}
      class="clock-button"
      onClicked={toggleCalendar}
    >
      <box>
        <label label={clock} />
      </box>
    </button>
  );
}

export { clockMargin };