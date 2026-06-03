import app from 'ags/gtk4/app';
import { Astal, Gdk } from 'ags/gtk4';
const { TOP, LEFT, RIGHT } = Astal.WindowAnchor;

import { ArchButton, ArchPopup } from '../widget/Arch.tsx';
import { WorkspaceButtons } from '../widget/Workspaces.tsx';
import { PlayerButton, PlayerPopup, playerMargin } from '../widget/Player.tsx'; 
import { ClockButton, clockMargin } from '../widget/Clock.tsx'; 
import { CalendarPopup } from '../widget/Calendar.tsx';       
import { Keyboard } from '../widget/Keyboard.tsx';
import { WifiButton, WifiPopup } from '../widget/Wifi.tsx';
import {
  BluetoothButton,
  BluetoothPopup,
} from '../widget/Bluetooth.tsx';
import { BatteryButton, BatteryPopup } from '../widget/Battery.tsx';
import { VolumeButton, VolumePopup } from '../widget/Volume.tsx';
import { NotificationButton } from '../widget/Notifications.tsx';
import { WeatherButton } from '../widget/Weather.tsx';

export default function Bar(gdkmonitor: Gdk.Monitor) {
  return (
    <>
      <window
        visible
        name="bar"
        class="Bar"
        gdkmonitor={gdkmonitor}
        exclusivity={Astal.Exclusivity.EXCLUSIVE}
        anchor={TOP | LEFT | RIGHT}
        application={app}>
        <centerbox cssName="centerbox">
          <box $type="start">
            <ArchButton />
            <WeatherButton gdkmonitor={gdkmonitor} />
            <NotificationButton />
            <PlayerButton altLayout={true} />
          </box>
          <box $type="center">
            <WorkspaceButtons
              icons={{ 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' }}
            />
          </box>
          <box $type="end">
            <ClockButton gdkmonitor={gdkmonitor} />
            <Keyboard />
            <BluetoothButton gdkmonitor={gdkmonitor} />
            <VolumeButton gdkmonitor={gdkmonitor} />
            <WifiButton gdkmonitor={gdkmonitor} />
            <BatteryButton gdkmonitor={gdkmonitor} />
          </box>
        </centerbox>
      </window>
      
      {/* Popups Overlay Layer */}
      <ArchPopup gdkmonitor={gdkmonitor} />
      <PlayerPopup gdkmonitor={gdkmonitor} margin={playerMargin} /> 
      <CalendarPopup gdkmonitor={gdkmonitor} margin={clockMargin} /> 
      <WifiPopup gdkmonitor={gdkmonitor} />
      <BluetoothPopup gdkmonitor={gdkmonitor} />
      <BatteryPopup gdkmonitor={gdkmonitor} />
      <VolumePopup gdkmonitor={gdkmonitor} />
    </>
  );
}