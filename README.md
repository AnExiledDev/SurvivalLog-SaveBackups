# Save Backups

Save Backups backs up every Survival Log save automatically, keeps the backups where Steam Cloud can't touch them, and adds a save manager to the title screen where you can restore, copy and share any of them.

The game keeps one copy of each save, and Steam Cloud can quietly put back an older one. Save Backups copies your save each morning, when you quit, before a rebirth, an expedition or a zombie wave, and at an ending, into a folder Steam Cloud never touches. The title screen's Load button then opens a save manager where you can see every backup of every save and put any of them back with one click.

## Features

- **Automatic backups**: each morning right after the game saves, when you quit to the title screen or close the game, right before a rebirth rolls the run back, right before an expedition, right before a zombie wave (once a day), when a run reaches an ending, right before the Mod Manager installs mod updates, and, if you turn it on, every few minutes of play. Each backup copies every file of the save, including its rebirth day snapshots, and is read back and checked before it counts.
- **Pictures**: each backup made while you play takes a picture of the game, so you can see where you were. Click a picture to see it full size. Each save also shows its survivor's portrait.
- **Pause menu buttons**: **Backups of this run** opens the save manager over the run you are playing, and **Back up now** saves the run and backs it up.
- **Save manager**: the Load button on the title screen opens your saves, each with its survivor, loop, day and play time. A save's details show whether it plays by the Winter or Autumn Rules. Search, sort, filter, pin a save to the top, rename it or write a note on it. **Default Load screen** opens the game's normal Load screen.
- **Timeline**: a save's backups and the game's day snapshots on one timeline, grouped by day, with the save as it is now at the top. Click one to see its picture, your survivor's Life, Satiety, Morale, Stamina, Planning Points, Survival Points and items at that point, and what has changed since.
- **Compare with now**: shows what changed between a backup and the save as it is now, item by item.
- **Restore**: load any backup as a new save next to the original, or replace the save with it. The save as it is gets a backup of its own first, and if that backup cannot be made, nothing is changed.
- **Snapshots as new saves**: any of the game's day snapshots can become a save of its own.
- **Duplicate and export**: duplicate a save, export one backup to a `.slsave` file, or export a whole save with every backup. To bring one in, put `.slsave` files or loose save files in `SaveBackups\Import` and press **Import**: it lists what each file holds before you add it.
- **Trash**: removed backups and deleted saves wait in the trash for 30 days by default, where you can put them back or delete them for good.
- **Thinning**: by default, every backup from the last 3 days of play is kept, then one a day for 14 more days, then the last one of each loop. You set all of these. Thinned backups go to the trash. Pinned backups are never touched, and you also set how many of each kind of backup every save keeps.
- **Size limit**: all backups and the trash together stay under a limit you set, 2 GB by default. When it fills up, the trash is emptied first, then the oldest automatic backups are deleted. A bar in the save manager shows how much is in use.
- **Second copy**: set a second folder, such as another drive or a synced folder, and every backup is copied there too.
- **Steam Cloud check**: if a save is behind its own last backup, for example after Steam Cloud put back an older copy, the title screen says so and the save manager shows both days side by side so you can keep either.
- **Game version warning**: a backup made on another game version is marked, and restoring it warns that it may not load as it did.
- **Settings tab**: change every setting in the save manager, the backup key included. Changes apply at once.
- **Log file**: every backup, restore and delete is written to `BepInEx\save-backups.log`.

The save manager and messages follow the game's language: English, Chinese, Korean, Japanese, Russian or French. Korean, Japanese, Russian and French are machine translations and need Exiled's Toolkit 0.47.0 or later. The game has no French pack, so to get French, pick it in the Toolkit's `Language` setting.

Save Backups writes only one thing into a save: the maximum Life, Satiety, Morale and Stamina your survivor can reach, so the save manager can show them. Those numbers stay in the save if you remove the mod, and the game ignores them. You can remove the mod at any time. Your saves stay as they are, and the backups stay in their folder.

## Hotkeys

| Key | What it does |
| --- | --- |
| `BackupKey` (unbound) | Saves the run you are playing and backs it up, like **Back up now** in the pause menu. It only works in a run, when the game can save. Set a key in the save manager's Settings tab or in the config. |
| `Esc` | In the save manager, closes an open window first, then the save manager itself. In the search box or a note, it clears the search or closes the note first. |

## Where the backups are

By default in `C:\Users\<you>\AppData\LocalLow\LLS\SLGame\SaveBackups`, next to the game's `Saves` folder. Each save has a folder named after its save file, and each backup is a folder in it named after the date, time and kind of backup. **Open folder** in the save manager opens it. Set `Folder` to keep the backups somewhere else.

Steam Cloud only syncs `Saves`, so the backups stay on this PC. Copy the folder yourself if you want them on another one.

## Known issues and limits

- In a run, the save manager can't load a save, start a new game, or restore over, rename or delete the run you are playing. Quit to the title screen to do those.
- A copied save doesn't get the original's ending snapshots, so you can't jump back to one of the original's endings from it.
- The Veteran's endings end the run right away, and the game doesn't save an ending choice for him, so his runs get no ending backup. Restore that day's morning backup to play his ending again.
- A game snapshot can only be loaded as a new save. It can't replace the save it belongs to.
- Pictures are taken only while you play. Backups made on the title screen, and those from before 0.3.0, have none. Backups from before 0.4.0 have only the small picture.
- The Steam Cloud check compares the loop and day the game's save list shows with the newest backup. A save you rolled back on purpose with the game's tools can show the warning once. **Dismiss** clears it.
- Backups from earlier game versions can be restored, but the game decides whether it can still read them.
- Saves and backups made before 0.4.2 show Life, Satiety, Morale and Stamina without their maximum until the save is next saved in game.

## Requirements

- Survival Log 1.2.24806. It was built on this version, and a game update can break it until the mod is updated.
- The [BepInEx Pack for Survival Log](https://www.nexusmods.com/survivallog/mods/12), the BepInEx 6 (IL2CPP) build for the game.
- [Exiled's Toolkit](https://github.com/AnExiledDev/SurvivalLog-ExiledToolkit) 0.37.0 or newer. Save Backups does not load without it. It shows the mod's messages as toasts, sizes the save manager to the Toolkit's UI size, and applies settings changed on the Mod Manager's Mods screen without a restart.
- Optional: [Mod Manager](https://www.nexusmods.com/survivallog/mods/73). With it, you can change every setting in game on its Mods screen and see what each one does, without opening the config file.

## Install

1. Install the [BepInEx Pack for Survival Log](https://www.nexusmods.com/survivallog/mods/12) (if no other mods were installed before, start the game once so BepInEx finishes setup, then quit).
2. Install Exiled's Toolkit. Download `ExiledToolkit-x.y.z.zip` from [its latest release](https://github.com/AnExiledDev/SurvivalLog-ExiledToolkit/releases/latest) or from [Nexus Mods](https://www.nexusmods.com/survivallog/mods/61), and extract it into the game folder (the folder with `SurvivalLog.exe`).
3. Download `SaveBackups-x.y.z.zip` from the [latest release](https://github.com/AnExiledDev/SurvivalLog-SaveBackups/releases/latest) or from [Nexus Mods](https://www.nexusmods.com/survivallog/mods/137).
4. Extract the zip into the game folder. It holds a `BepInEx` folder, so the DLL lands in the right place. When asked, merge the folders. The result should be:
   `C:\Program Files (x86)\Steam\steamapps\common\Survival Log\BepInEx\plugins\SaveBackups.dll`

## Uninstall

Delete `SaveBackups.dll` from the `BepInEx\plugins` folder. Your backups stay in `SaveBackups` until you delete that folder. For a clean slate, also delete `BepInEx\config\com.dev.survivallog.savebackups.cfg` and `BepInEx\save-backups.log`.

## Configuration

Settings live in `BepInEx\config\com.dev.survivallog.savebackups.cfg`, created the first time the game starts with the mod. Change them in game on the Mod Manager's Mods screen, where they take effect at once, or edit the file while the game is closed. Each setting in the cfg file is explained in English and Simplified Chinese. See [CONFIG.md](CONFIG.md) for every setting.

## Troubleshooting

Check `BepInEx\LogOutput.log` for `===== Save Backups <version> started`, then a `backup key` line with the key you set (`None` when unbound). Every backup, restore and delete, and anything that went wrong, is in `BepInEx\save-backups.log`, which survives restarts.

If the pause menu has no **Back up now** button, check that Exiled's Toolkit 0.37.0 or newer is installed, since the Toolkit places the button. If the Load button opens the game's normal Load screen, check that `ReplaceLoadScreen` is `true`, and look in the log for a line starting with `could not hook`.

## Feedback and bug reports

Found a bug, have an idea, or something feels off? Come say hi in the [unofficial modding Discord for Survival Log](https://discord.gg/pDrQtqbZgb). When reporting a bug, attach `BepInEx\LogOutput.log` and `BepInEx\save-backups.log`.

To reach me directly, message `exiled.dev` on Discord. You can find me in the [unofficial modding Discord](https://discord.gg/pDrQtqbZgb) and the [official Survival Log Discord](https://discord.gg/MZGg4gQAUe). I'm also on X as [@AnExiledDev](https://x.com/AnExiledDev).

## Build

This is a BepInEx 6 IL2CPP plugin. It compiles against BepInEx and the game's IL2CPP interop assemblies, so a game install with BepInEx set up and started once is required. Those assemblies come from the game and are not part of this repo. The .NET 8 SDK is required.

```
dotnet build src/SaveBackups -c Release -p:GameDir="C:\path\to\Survival Log" -p:ToolkitDll="C:\path\to\ExiledToolkit.dll"
```

The output DLL is at `src\SaveBackups\bin\Release\SaveBackups.dll`.

The unit tests cover the backup folder (copy, restore, cleanup and refusing paths outside it), copying a backup as a new save, export and import, notes, the limits, thinning, the trash, the second copy, the stats, the Steam Cloud check and the save manager's messages, and need nothing from the game:

```
dotnet test tests/SaveBackups.Tests
```

## License

MIT. Copyright (c) 2026 AnExiledDev. See [LICENSE](LICENSE).
