import { For, createState } from 'ags';
import { execAsync } from 'ags/process';
import { Gdk, Gtk } from 'ags/gtk4';
import { title, artist, coverArt, isPlaying } from '../polls.ts';
import { startMargin } from '../utils/margin.ts';
import Popup from '../components/Popup.tsx';
import { activePopup, setActivePopup } from '../state.ts';
import { spotifyAccessToken } from '../utils/spotifyAuth.ts';
import Gio from 'gi://Gio';
import { home } from '../polls.ts';

type Song = [title: string, artist: string, art: string];

const [currentSong, setCurrentSong] = createState<Song>([
  'Title',
  'Artist',
  `${home}/.config/ags/spotify/cover.jpg`,
]);

const [playerMarginState, setPlayerMargin] = createState(0);
export { playerMarginState as playerMargin };

const [queue, setQueue] = createState<Song[]>([]);
let queueOutdated = true;

// Keep track of our image widget reference globally so we can force-refresh it
let popupImageRef: Gtk.Image | null = null;

title.subscribe(() => {
  const songClone: Song = [...currentSong()];
  songClone[0] = title();
  setCurrentSong(songClone);

  queueOutdated = true;
  if (queue()[0] && queue()[0][0] == title()) {
    setQueue(queue().slice(1));
  }
  if (activePopup() == 'player') getQueue();
});

artist.subscribe(() => {
  const songClone: Song = [...currentSong()];
  songClone[1] = artist();
  setCurrentSong(songClone);
});

// Download management handled synchronously through standard sequential process triggers
coverArt.subscribe(() => {
  const url = coverArt();
  const localPath = `${home}/.config/ags/spotify/cover.jpg`;

  if (!url) {
    const songClone: Song = [...currentSong()];
    songClone[2] = 'audio-x-generic';
    setCurrentSong(songClone);
    if (popupImageRef) popupImageRef.set_from_icon_name('audio-x-generic');
    return;
  }

  execAsync(['curl', '-s', '-L', url, '-o', localPath])
    .then(() => {
      const songClone: Song = [...currentSong()];
      songClone[2] = localPath;
      setCurrentSong(songClone);
      
      // Force GTK to reload the file completely from disk bypassing cache structures
      if (popupImageRef) {
        popupImageRef.set_from_file(localPath);
      }
    })
    .catch(err => {
      console.error(`Failed to download art: ${err}`);
      if (popupImageRef) popupImageRef.set_from_icon_name('audio-x-generic');
    });
});

async function getQueue() {
  if (!queueOutdated) return;
  queueOutdated = false;
  const data = JSON.parse(
    await execAsync([
      'curl',
      '--request',
      'GET',
      '--url',
      'https://api.spotify.com/v1/me/player/queue',
      '--header',
      `Authorization: Bearer ${spotifyAccessToken()}`,
    ]).catch(r => {
      console.error(`Error with Spotify request: ${r}`);
      return r;
    })
  ).queue;

  const images = data.map((song: Record<string, any>) => {
    const imageUrl = song.album.images[0]?.url;
    if (!imageUrl && song.name) return `${home}/.config/ags/spotify/cover.jpg`;
    if (!song.name) return `${home}/.config/ags/spotify/cover.jpg`;
    const fileName = imageUrl.split('/').pop();

    execAsync(`test -f "${home}/.config/ags/spotify/${fileName}.jpg"`).catch(() =>
      execAsync(`wget -q "${imageUrl}" -O "${home}/.config/ags/spotify/${fileName}.jpg"`).catch(console.error)
    );
    return `${home}/.config/ags/spotify/${fileName}.jpg`;
  });

  setQueue(
    data.map((song: Record<string, any>, i: number) => [
      song.name || 'Song',
      song.artists[0].name || 'Artist',
      images[i],
    ])
  );
}

export function PlayerButton({ altLayout = false }: { altLayout?: Boolean }) {
  function togglePlayer() {
    if (activePopup() == 'player') {
      setActivePopup(null);
    } else {
      setPlayerMargin(startMargin(playerButtonRef));
      getQueue();
      setActivePopup('player');
    }
  }

  let playerButtonRef!: Gtk.Widget;

  return (
    <button
      class="bar-player-btn inline-text"
      $={self => {
        playerButtonRef = self;
        self.set_cursor(Gdk.Cursor.new_from_name('pointer', null));
      }}>
      <box 
        orientation={Gtk.Orientation.HORIZONTAL} 
        valign={Gtk.Align.CENTER} 
        halign={Gtk.Align.CENTER}
        spacing={6}
        class="player-btn-box">
        <label label={currentSong(s => s[0])} class="bar-title" maxWidthChars={20} ellipsize={3} />
        <label label="-" class="bar-separator" />
        <label label={currentSong(s => s[1])} class="bar-artist" maxWidthChars={15} ellipsize={3} />
        <Gtk.GestureClick button={1} onPressed={togglePlayer} />
      </box>
    </button>
  );
}

export function PlayerPopup({ gdkmonitor, margin }: { gdkmonitor: Gdk.Monitor; margin: any }) {
  return (
    <Popup
      gdkmonitor={gdkmonitor}
      name="playerPopup"
      visible={activePopup(a => a == 'player')}
      margin={margin}
      cssClass="playerOverlay"
      halign={Gtk.Align.START}
      widthRequest={320}>
      <box orientation={Gtk.Orientation.VERTICAL} class="popup-container" spacing={10} hexpand={true}>
        
        <label label="Currently Playing" class="header-title" halign={Gtk.Align.CENTER} />

        <box orientation={Gtk.Orientation.VERTICAL} class="song-display" spacing={10} halign={Gtk.Align.CENTER}>
          
          <button class="song-info-button">
            <box orientation={Gtk.Orientation.HORIZONTAL} spacing={14} valign={Gtk.Align.CENTER}>
              
              {/* Force-loaded clean file widget wrapper */}
              <image 
                class="popup-cover-art" 
                pixelSize={64}
                valign={Gtk.Align.CENTER}
                halign={Gtk.Align.CENTER}
                $={self => {
                  popupImageRef = self;
                  // Initial fallback load
                  const path = currentSong()[2];
                  if (path.startsWith('/')) {
                    self.set_from_file(path);
                  } else {
                    self.set_from_icon_name('audio-x-generic');
                  }
                }}
              />
              
              <box orientation={Gtk.Orientation.VERTICAL} halign={Gtk.Align.START} valign={Gtk.Align.CENTER} class="song-info-box">
                <label class="primary popup-song-title" label={currentSong(s => s[0])} halign={Gtk.Align.START} maxWidthChars={18} ellipsize={3} />
                <label class="secondary popup-song-artist" label={currentSong(s => s[1])} halign={Gtk.Align.START} maxWidthChars={18} ellipsize={3} />
              </box>
            </box>
            <Gtk.GestureClick button={1} onPressed={() => execAsync('playerctl play-pause -p spotify')} />
          </button>

          {/* Controls */}
          <box class="controls" orientation={Gtk.Orientation.HORIZONTAL} halign={Gtk.Align.CENTER} spacing={24}>
            <label class="control-btn" label="󰙣" $={self => self.set_cursor(Gdk.Cursor.new_from_name('pointer', null))}>
              <Gtk.GestureClick button={1} onPressed={() => execAsync('playerctl previous -p spotify')} />
            </label>
            <label class="control-btn play-pause" label={isPlaying(v => (v ? '' : ''))} $={self => self.set_cursor(Gdk.Cursor.new_from_name('pointer', null))}>
              <Gtk.GestureClick button={1} onPressed={() => execAsync('playerctl play-pause -p spotify')} />
            </label>
            <label class="control-btn" label="󰙡" $={self => self.set_cursor(Gdk.Cursor.new_from_name('pointer', null))}>
              <Gtk.GestureClick button={1} onPressed={() => {
                setCurrentSong(queue()[0] || currentSong());
                setQueue(queue().slice(1));
                execAsync('playerctl next -p spotify');
              }} />
            </label>
          </box>
        </box>

        {/* Queue Section */}
        <box orientation={Gtk.Orientation.VERTICAL} class="queue-section" spacing={4}>
          <label label="Queue" class="qlabel" halign={Gtk.Align.CENTER} />
          <scrolledwindow heightRequest={100} widthRequest={280} halign={Gtk.Align.CENTER}>
            <box orientation={Gtk.Orientation.VERTICAL} class="songs" spacing={6}>
              <For each={queue}>
                {song => (
                  <box orientation={Gtk.Orientation.HORIZONTAL} spacing={12} class="queue-item" halign={Gtk.Align.CENTER}>
                    <box orientation={Gtk.Orientation.VERTICAL} valign={Gtk.Align.CENTER}>
                      <label class="primary queue-title" label={song[0]} halign={Gtk.Align.CENTER} />
                      <label class="secondary queue-artist" label={song[1]} halign={Gtk.Align.CENTER} />
                    </box>
                  </box>
                )}
              </For>
            </box>
          </scrolledwindow>
        </box>
        
      </box>
    </Popup>
  );
}