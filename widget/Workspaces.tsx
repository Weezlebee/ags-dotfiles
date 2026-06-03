import { createPoll } from "ags/time";
import { For } from "ags";
import { execAsync } from "ags/process";
import { Gdk } from "ags/gtk4";

export function WorkspaceButtons({
  icons = {},
}: {
  icons?: Record<number, string>;
}) {
  const workspaces = createPoll(
    [],
    1000,
    "hyprctl workspaces -j",
    (out) => {
      const existing = JSON.parse(out)
        .filter((ws: any) => ws.id > 0)
        .sort((a: any, b: any) => a.id - b.id);

      const result: any[] = [];

      // Always show workspaces 1-5
      for (let i = 1; i <= 5; i++) {
        result.push(
          existing.find((ws: any) => ws.id === i) ?? {
            id: i,
            windows: 0,
          }
        );
      }

      // Show any additional existing workspaces
      existing.forEach((ws: any) => {
        if (ws.id > 5) result.push(ws);
      });

      return result;
    }
  );

  const activeWorkspace = createPoll(
    { id: 0 } as any,
    200,
    "hyprctl activeworkspace -j",
    (out) => JSON.parse(out)
  );

  return (
    <box class="workspace">
      <For each={workspaces}>
        {(ws: any) => (
          <button
            label={icons[ws.id] ?? String(ws.id)}
            onClicked={() =>
              execAsync(`hyprctl dispatch workspace ${ws.id}`)
            }
            class={activeWorkspace((aws: any) => {
              const classes: string[] = [];

              if (!ws.windows) classes.push("empty");
              if (ws.id === aws.id) classes.push("active");

              return classes.join(" ");
            })}
            $={(self) =>
              self.set_cursor(
                Gdk.Cursor.new_from_name("pointer", null)
              )
            }
            widthRequest={10}
          />
        )}
      </For>
    </box>
  );
}