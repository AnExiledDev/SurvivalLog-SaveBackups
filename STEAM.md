Title: Save Backups (BepInEx mod)
Preview: images/save-backups-steam.png
Required items: Exiled's Toolkit (3857695440) and Mod Manager (3857707463).

Description (Steam BBCode):
[url=https://steamcommunity.com/sharedfiles/filedetails/?id=3857711972][img]https://sldb.core-directive.com/media/steam/needs-bepinex.png?v=2[/img][/url]
[img]https://sldb.core-directive.com/media/steam/save/2-changes-stay.png?v=2[/img]
[img]https://sldb.core-directive.com/media/steam/languages.png?v=1[/img]
[list]
[*]This mod needs BepInEx 6. [url=https://steamcommunity.com/sharedfiles/filedetails/?id=3857711972]How to install it[/url][/*]
[*]本模组需要 BepInEx 6。[url=https://sldb.core-directive.com/zh/mods/install/]查看中文安装教程[/url][/*]
[*]이 모드를 사용하려면 BepInEx 6이 필요합니다. [url=https://sldb.core-directive.com/en/mods/install/ko/]한국어 설치 가이드[/url][/*]
[*]このMODにはBepInEx 6が必要です。[url=https://sldb.core-directive.com/en/mods/install/ja/]日本語の導入ガイド[/url][/*]
[*]Для этого мода нужен BepInEx 6. [url=https://sldb.core-directive.com/en/mods/install/ru/]Как установить (на русском)[/url][/*]
[*]Ce mod nécessite BepInEx 6. [url=https://sldb.core-directive.com/en/mods/install/fr/]Guide d'installation en français[/url][/*]
[/list]

[h2]Before you subscribe[/h2]
[list]
[*]This is a BepInEx mod. Install BepInEx 6 first with [url=https://steamcommunity.com/sharedfiles/filedetails/?id=3857711972]this guide[/url]. The game's mod menu can't load it.[/*]
[*]It also needs [url=https://steamcommunity.com/sharedfiles/filedetails/?id=3857695440]Exiled's Toolkit[/url] 0.37.0 or later and [url=https://steamcommunity.com/sharedfiles/filedetails/?id=3857707463]Mod Manager[/url] 0.22.1 or later.[/*]
[*]It writes outside the game folder: backups go next to your saves. See What it touches below.[/*]
[*]BepInEx mods can do anything on your PC, and nobody checks them. Only install mods from authors you trust.[/*]
[*]Subscribing doesn't put it in the game, and unsubscribing doesn't take it out. The guide shows how.[/*]
[*]Made for Survival Log 1.2.24510. A game update can break it until the mod is updated.[/*]
[/list]

The game keeps one copy of each save, and Steam Cloud can quietly put back an older one. Save Backups copies your save at the moments that matter, into a folder Steam Cloud never touches, with a picture of where you were. The title screen's Load button opens a save manager where you can see every backup on a timeline and put any of them back.

[h2]Features[/h2]
[list]
[*][b]Automatic backups:[/b] each morning, when you quit, before a rebirth, an expedition or a zombie wave, and at an ending.[/*]
[*][b]Timeline:[/b] see each backup's picture, your survivor's stats and items, and compare it with the save as it is now.[/*]
[*][b]Restore:[/b] load a backup as a new save, or replace the save with it. The current save gets backed up first.[/*]
[*][b]Steam Cloud check:[/b] if a save is suddenly behind its own last backup, you see both and keep either.[/*]
[*][b]Trash, export and import:[/b] removed backups wait 30 days. Share a backup as a .slsave file.[/*]
[*][b]Thinning and a size limit,[/b] 2 GB by default. Pinned backups are always kept.[/*]
[/list]

[h2]What it touches[/h2]
[list]
[*][b]Internet:[/b] none.[/*]
[*][b]Files:[/b] backups go in AppData\LocalLow\LLS\SLGame\SaveBackups, next to the game's Saves folder and out of Steam Cloud. You can pick another folder, and a second folder for copies. Screenshots pass through a temp file. It writes one thing into a save: your survivor's maximum stats, which the game ignores.[/*]
[*][b]Programs:[/b] it opens Windows Explorer at the backup folder when you click to show it. It never runs anything else.[/*]
[/list]

[h2]Uninstall[/h2]
Delete SaveBackups.dll from BepInEx\plugins. Your backups stay in the SaveBackups folder until you delete them.

[h2]Links[/h2]
[url=https://github.com/AnExiledDev/SurvivalLog-SaveBackups]Source code (MIT)[/url] | [url=https://www.nexusmods.com/survivallog/mods/137]Nexus page[/url] | [url=https://discord.gg/pDrQtqbZgb]Modding Discord[/url]
For bugs, send BepInEx\LogOutput.log and BepInEx\save-backups.log.

[hr][/hr]
[h2]简体中文[/h2]
[list]
[*]这是一个 BepInEx 模组。请先按[url=https://sldb.core-directive.com/zh/mods/install/]这篇教程[/url]安装 BepInEx 6。游戏的模组菜单无法加载它。[/*]
[*]还需要 [url=https://steamcommunity.com/sharedfiles/filedetails/?id=3857695440]Exiled's Toolkit[/url] 0.37.0 或更高版本和 [url=https://steamcommunity.com/sharedfiles/filedetails/?id=3857707463]Mod Manager[/url] 0.22.1 或更高版本。[/*]
[*]它会在游戏目录以外写入文件：备份放在存档旁边。详见下方「会用到什么」。[/*]
[*]BepInEx 模组能在你的电脑上做任何事，且无人审核。只安装你信任的作者的模组。[/*]
[*]订阅不会把它装进游戏，取消订阅也不会移除它。教程里有做法。[/*]
[*]适用于 Survival Log 1.2.24510。游戏更新后模组可能暂时失效，直到模组更新为止。[/*]
[/list]

游戏每个存档只保留一份，Steam 云还可能悄悄换回旧的存档。Save Backups 在关键时刻复制你的存档，放进 Steam 云不会碰的文件夹，并拍下当时的画面。标题画面的「读取」按钮会打开存档管理，可以在时间线上查看每个备份，并恢复任意一个。

[h2]主要功能[/h2]
[list]
[*][b]自动备份：[/b]每天早上、退出时、重生之前、出发探索之前、尸潮开始之前，以及到达结局时。[/*]
[*][b]时间线：[/b]查看每个备份的画面、角色的数值和物品，并与当前存档对比。[/*]
[*][b]恢复：[/b]把备份读取为新存档，或直接覆盖原存档。动手之前会先备份当前存档。[/*]
[*][b]Steam 云检查：[/b]如果存档突然比自己最近的备份还旧，会把两个都显示出来，保留哪个由你决定。[/*]
[*][b]回收站、导出与导入：[/b]移除的备份保留 30 天。可以把备份导出为 .slsave 文件分享。[/*]
[*][b]精简与空间上限，[/b]默认 2 GB。固定的备份始终保留。[/*]
[/list]

[h2]会用到什么[/h2]
[list]
[*][b]网络：[/b]不联网。[/*]
[*][b]文件：[/b]备份放在 AppData\LocalLow\LLS\SLGame\SaveBackups，与游戏的 Saves 文件夹相邻，不会被 Steam 云同步。可以另选文件夹，也可以再设一个文件夹存放副本。截图会经过一个临时文件。它只往存档里写入一样东西：角色各项数值的上限，游戏不会使用它。[/*]
[*][b]程序：[/b]你点击显示备份文件夹时，它会打开 Windows 资源管理器。除此之外不运行任何程序。[/*]
[/list]

[h2]卸载[/h2]
从 BepInEx\plugins 中删除 SaveBackups.dll。备份会留在 SaveBackups 文件夹里，直到你自己删除。
