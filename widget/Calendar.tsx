import { Gtk, Gdk } from 'ags/gtk4';
import Popup from '../components/Popup.tsx';
import { activePopup } from '../state.ts';

interface CalendarPopupProps {
  gdkmonitor: Gdk.Monitor;
  margin: any;
}

export function CalendarPopup({ gdkmonitor, margin }: CalendarPopupProps) {
  return (
    <Popup
      gdkmonitor={gdkmonitor}
      name="calendarPopup"
      visible={activePopup((a) => a === 'calendar')}
      margin={margin}
      cssClass="calendar-overlay"
    >
      <box class="calendar-container">
        <Gtk.Calendar />
      </box>
    </Popup>
  );
}