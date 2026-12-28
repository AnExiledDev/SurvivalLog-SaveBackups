// Save Backups' web half. Runs in Root.html, the document every game page iframe sits in. Draws the save manager over
// the title screen (or over a run, from the pause menu) when the plugin opens it. The pause menu's "Backups of this
// run" and "Back up now" buttons are placed by Exiled's Toolkit, from the plugin. Talks to the plugin through Exiled's
// Toolkit's page API ("slmod|savebackups|<verb>") and is driven by window.__slsavebackups. Every step that changes a
// save waits for the plugin: the page takes no clicks until the plugin sends the new view (show) or says the step is
// over (done).
//
// The window is built once each time it opens. After that a redraw only writes what changed (window.ExiledLook), so
// text boxes keep their focus and long lists keep their place.
(function () {
  if (window.__slsavebackups) return;

  var PREFIX = 'slmod|savebackups|';
  var ROOT_ID = 'slsb-root';
  var DOT = ' \u00b7 ';

  var CSS = [
    '.slsb-root{z-index:2147481000}',
    '.slsb-win{position:relative;width:min(1440px,96vw);height:min(870px,93vh)}',
    '.slsb-root.busy{cursor:progress}',
    '.slsb-root.busy .slsb-win{pointer-events:none}',
    '.slsb-tabs{border-radius:9px;overflow:hidden}',
    '.slsb-tabs .ex-tab{flex:0 0 auto;padding:0 18px}',
    '.slsb-body{display:flex;flex:1;min-height:0}',
    '.slsb-side{width:320px}',
    '.slsb-side .ex-find svg{width:16px;height:16px;flex:none;color:#a9a196}',
    '.slsb-clear{width:22px;height:22px;flex:none;padding:0;border:0;background:transparent;color:#a9a196;font:inherit;font-size:16px;line-height:1;cursor:pointer}',
    '.slsb-listhead{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none;padding-right:8px;color:#a9a196;font-size:12px}',
    '.slsb-list{flex:1;display:flex;flex-direction:column;gap:4px;min-height:0;padding-right:4px}',
    '.slsb-list .ex-h{margin:6px 0 2px}',
    '.slsb-save{align-items:flex-start;flex:none;padding:8px;border:2px solid transparent}',
    '.slsb-save.on{border-color:#ffc933;background:#2c251e}',
    '.slsb-words{flex:1;min-width:0;overflow-wrap:anywhere}',
    '.slsb-words b{display:block;font-size:14px;line-height:1.25}',
    '.slsb-words small{display:block;color:#a9a196;font-size:12px;line-height:1.35}',
    '.slsb-words small.gold,.slsb-star{color:#ffc933}',
    '.slsb-ends{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:none}',
    '.slsb-num{min-width:26px;padding:1px 7px;border-radius:9px;background:#40372d;color:#f4efe6;font-size:12px;font-weight:700;text-align:center}',
    '.slsb-num.none{background:#8f4337}',
    '.slsb-face{position:relative;display:flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border-radius:9px;background-color:#0f0c0a;background-repeat:no-repeat;color:#a9a196;font-size:18px;font-weight:700}',
    '.slsb-face i{position:absolute;right:-3px;bottom:-3px;width:13px;height:13px;border:2px solid #1b1612;border-radius:50%;background:#74d162}',
    '.slsb-face i.warn{background:#ffb02e}.slsb-face i.none{background:#7f858d}.slsb-face i.play{background:#7fc4ff}',
    '.slsb-store{flex:none;margin-right:8px;padding:9px 10px;border-radius:8px;background:#0f0c0a;color:#a9a196;font-size:12px}',
    '.slsb-store .ex-line{min-height:20px}.slsb-store b{color:#f4efe6}',
    '.slsb-use{display:flex;height:6px;margin:6px 0;overflow:hidden;border-radius:3px;background:#2c251e}',
    '.slsb-use i{display:block;height:100%;background:#ffc933}.slsb-use i+i{background:#7f858d}',
    '.slsb-key{display:inline-block;width:9px;height:9px;margin-right:6px;border-radius:3px;background:#ffc933}.slsb-key.bin{background:#7f858d}',
    // The picked save
    '.slsb-main{padding:0}',
    '.slsb-main>.ex-scroll{flex:1;min-height:0;padding:12px 8px 12px 12px}',
    '.slsb-hero{display:flex;gap:14px}',
    '.slsb-pic{position:relative;flex:none;overflow:hidden;border-radius:10px;background:#0f0c0a}',
    '.slsb-pic img{display:block;width:100%;height:100%;object-fit:cover}',
    '.slsb-pic.act{cursor:zoom-in}',
    '.slsb-hero .slsb-pic{width:224px;height:126px}',
    '.slsb-hero h2{margin:0 0 3px;font-size:21px;line-height:1.2;overflow-wrap:anywhere}',
    '.slsb-reach{margin:5px 0;color:#ffc933;font-size:15px;font-weight:700}',
    '.slsb-facts{display:flex;flex-wrap:wrap;gap:2px 16px;color:#a9a196;font-size:12px}',
    '.slsb-guard{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-top:10px;padding:9px 10px;border-radius:10px;background:#211b16}',
    '.slsb-guard>svg,.slsb-guard>span>svg{display:block;width:28px;height:28px}',
    '.slsb-guard .slsb-words{min-width:150px}',
    '.slsb-guard>span{color:#74d162}.slsb-guard.warn>span{color:#ffb02e}.slsb-guard.none>span{color:#a9a196}.slsb-guard.play>span{color:#7fc4ff}',
    '.slsb-notes>div{margin-top:8px}',
    '.slsb-notes .slsb-acts{margin-top:8px}',
    '.slsb-acts{display:flex;flex-wrap:wrap;gap:6px}',
    '.slsb-tools{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.slsb-tools .ex-in{flex:1 1 220px;height:28px}',
    '.slsb-sub{position:sticky;top:-12px;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 0;padding:8px 0;background:#17130f}',
    '.slsb-sub .ex-tabs{background:#0f0c0a}',
    '.slsb-sub .ex-tab{height:32px}',
    '.slsb-sub .ex-chips{flex:0 1 auto;min-width:0;margin-left:auto;padding:0}',
    '.slsb-sub .ex-chip{height:26px;padding:0 10px}',
    '.slsb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(258px,1fr));gap:6px}',
    '.slsb-day{grid-column:1/-1;margin:6px 0 0}',
    '.slsb-wide{grid-column:1/-1}',
    '.slsb-pt{display:flex;gap:10px;min-width:0;padding:6px}',
    '.slsb-pt .slsb-pic{width:96px;height:60px}',
    '.slsb-pt b{display:flex;align-items:center;flex-wrap:wrap;gap:0 7px}',
    '.slsb-dot{display:inline-block;width:9px;height:9px;flex:none;border-radius:50%}',
    '.slsb-pills{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}.slsb-pills .ex-pill{padding:0 7px;font-size:11px}',
    '.slsb-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(258px,1fr));gap:8px}',
    '.slsb-photos .slsb-pic{aspect-ratio:16/9}',
    '@media (max-height:800px){.slsb-store>div:nth-child(n+3){display:none}}',
    '.slsb-gap{margin-top:12px}',
    '.slsb-intro{margin-bottom:8px}',
    '.slsb-how{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-top:10px}',
    '.slsb-how .slsb-words small{margin-top:4px;font-size:13px}',
    // The picked backup
    '.slsb-det{width:336px}',
    '.slsb-det>.ex-scroll{flex:1;min-height:0;padding:12px 8px 12px 12px}',
    '.slsb-det .slsb-pic{height:176px}',
    '.slsb-none{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:100%;padding:12px;color:#a9a196;text-align:center}',
    '.slsb-det .slsb-pic.off,.slsb-dlg .slsb-pic.off{height:88px}',
    '.slsb-det h3{margin:10px 0 2px;font-size:18px;line-height:1.2}',
    '.slsb-kind{display:flex;align-items:center;gap:7px;color:#d9cfc0}',
    '.slsb-det .slsb-acts{margin-top:8px}',
    '.slsb-det .ex-go{flex:1 1 auto}',
    '.slsb-det .ex-h{margin:14px 0 6px}',
    '.slsb-det .ex-grp{margin-top:8px;overflow-wrap:anywhere}',
    '.slsb-meter{display:grid;grid-template-columns:18px minmax(0,1fr) auto;align-items:center;gap:0 8px;margin-bottom:7px}',
    '.slsb-meter svg{width:16px;height:16px}',
    '.slsb-meter b{font-size:13px}.slsb-meter small,.slsb-tile small{color:#a9a196;font-size:12px}',
    '.slsb-meter .ex-bar{grid-column:2/-1;height:6px;border-radius:3px}',
    '.slsb-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}',
    '.slsb-tile{display:flex;flex-direction:column;gap:1px;padding:7px 8px;border-radius:8px;background:#1b1612}',
    '.slsb-tile span{flex:1;color:#a9a196;font-size:12px;line-height:1.2;overflow-wrap:anywhere}.slsb-tile b{font-size:16px}',
    '.slsb-item{min-height:34px;margin-bottom:4px;padding:3px 8px}.slsb-item img{width:26px;height:26px}.slsb-item span{flex:1;min-width:0}',
    '.slsb-made{margin-top:12px;color:#a9a196;font-size:12px}',
    // Trash and settings
    '.slsb-page{display:flex;flex-direction:column;flex:1;gap:10px;min-width:0;padding:12px 4px 0 14px}',
    '.slsb-binhead{display:flex;flex-wrap:wrap;align-items:center;gap:10px;flex:none;padding-right:8px}',
    '.slsb-binhead p{flex:1 1 320px;margin:0;color:#d9cfc0}',
    '.slsb-binhead .ex-find{width:240px;margin:0}',
    '.slsb-bin{flex:1;display:flex;flex-direction:column;gap:6px;min-height:0;padding:0 8px 12px 0}',
    '.slsb-gone{align-items:center;gap:12px;flex:none;padding:8px}',
    '.slsb-gone .slsb-pic{width:112px;height:64px}.slsb-gone .slsb-face{position:absolute;right:4px;bottom:4px;width:30px;height:30px;font-size:14px}.slsb-gone .slsb-face.alone{left:41px;top:17px}',
    '.slsb-left{width:150px;flex:none;color:#d9cfc0;font-size:12px}.slsb-left .ex-bar{margin-top:5px}.slsb-left.low{color:#ff8a78}',
    '.slsb-nav{flex:none;display:flex;gap:10px;align-items:center;margin-right:8px}',
    '.slsb-nav svg{width:22px;height:22px;flex:none;color:#ffc933}',
    '.slsb-sets{flex:1;min-height:0;padding:14px 10px 14px 16px}',
    '.slsb-sets>div{max-width:960px}',
    '.slsb-sets h2{margin:0 0 4px;font-size:19px}',
    '.slsb-sets p{margin:0 0 12px;color:#a9a196}',
    '.slsb-set{gap:12px;margin-bottom:5px;padding:8px 12px}',
    '.slsb-set.off .slsb-words,.slsb-set.off .slsb-ctl{opacity:.5}',
    '.slsb-set>.slsb-dot{margin-left:-2px}',
    '.slsb-set>em{width:56px;flex:none;color:#74d162;font-size:12px;font-style:normal;font-weight:700}',
    '.slsb-set>.ex-sw{margin-right:18px}',
    '.slsb-ctl{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;flex:0 1 auto;color:#a9a196}',
    '.slsb-ctl .ex-in{width:64px;text-align:center}.slsb-ctl .ex-in.path{width:340px;text-align:left}.slsb-ctl .ex-in.wide{width:90px}',
    '.slsb-all{min-width:34px;color:#74d162;font-weight:700}',
    '.slsb-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
    '.slsb-steps .ex-card{display:flex;flex-wrap:wrap;align-items:center;gap:8px;align-content:flex-start}.slsb-steps .ex-in{width:60px;text-align:center}',
    '.slsb-steps .ex-card>b{display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:12px;background:#ffc933;color:#17110a}',
    '.slsb-dense{margin:10px 0 12px;padding:10px 12px;border-radius:10px;background:#0f0c0a;color:#a9a196;font-size:12px}',
    '.slsb-ticks{position:relative;height:44px}.slsb-ticks i{position:absolute;bottom:0;width:2px;background:#ffc933}.slsb-ticks i.day{background:#a87420}.slsb-ticks i.loop{width:3px;background:#74d162}',
    '.slsb-zones{display:flex;margin:4px 0}.slsb-zones span{overflow:hidden;border-top:2px solid #40372d;text-align:center}',
    '.slsb-dense .ex-line{min-height:0;justify-content:space-between}.slsb-dense .ex-line span{flex:none}',
    '.slsb-sets .ex-grp{margin:8px 0 14px}',
    // Dialogs
    '.slsb-dlg{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:#0f0c0ad9}',
    '.slsb-box{display:flex;flex-direction:column;width:min(560px,92%);max-height:94%;overflow:hidden;border:1px solid #ffffff1c;border-radius:12px;background:#211b16}',
    '.slsb-box.wide{width:min(940px,94%)}',
    '.slsb-box>.ex-head{min-height:48px;background:#2c251e}',
    '.slsb-box>.ex-scroll{flex:0 1 auto;min-height:0;padding:14px;contain:none}',
    '.slsb-box p{margin:0 0 10px;color:#d9cfc0;font-size:14px;line-height:1.45;overflow-wrap:anywhere}.slsb-box p b{color:#fff}',
    '.slsb-end{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;flex:none;padding:10px 14px;border-top:1px solid #ffffff1c}',
    '.slsb-end .ex-soft{flex:1 1 200px}',
    '.slsb-root .slsb-del{color:#ff8a78}',
    '.slsb-vs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px}',
    '.slsb-vs .slsb-pic{height:190px;margin-bottom:8px}.slsb-vs .slsb-words em{color:#ffc933;font-size:12px;font-style:normal;font-weight:700}',
    '.slsb-opt{display:flex;gap:10px;margin-bottom:8px}.slsb-opt>i{width:18px;height:18px;flex:none;margin-top:1px;border:2px solid #a9a196;border-radius:50%}.slsb-opt.on>i{border:5px solid #ffc933}.slsb-opt.off{opacity:.5;cursor:default}',
    '.slsb-opt .ex-pill{margin-left:8px;padding:0 8px}',
    '.slsb-table{width:100%;border-collapse:collapse}.slsb-table th{padding:5px 8px;color:#a9a196;font-size:12px;font-weight:400;text-align:right}.slsb-table td{padding:6px 8px;border-top:1px solid #ffffff1c;text-align:right}.slsb-table td:first-child{color:#d9cfc0;text-align:left}',
    '.slsb-split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}.slsb-split .ex-h{margin:0 0 6px}.slsb-split.one{grid-template-columns:minmax(0,1fr)}',
    '.slsb-path{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:10px;padding:7px 8px 7px 12px;border-radius:8px;background:#0f0c0a;color:#a9a196}.slsb-path span{flex:1 1 220px;min-width:0;overflow-wrap:anywhere;user-select:text}',
    '.slsb-file{align-items:center;margin-bottom:5px;border:2px solid transparent}.slsb-file.on{border-color:#ffc933;background:#2c251e}.slsb-file.bad{opacity:.55}',
    '.slsb-box .ex-in{width:100%;height:34px;font-size:14px}',
    '.slsb-zoom{position:fixed;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;background:#000000e6;cursor:zoom-out}',
    '.slsb-zoom img{max-width:94%;max-height:92%;min-width:50%;object-fit:contain;border-radius:8px}',
    '.slsb-root .slsb-foot{flex-wrap:wrap}'
  ].join('\n');

  // Where the face sits in each survivor's picture: the background size and position.
  var FACE_CROPS = {
    1: ['330% auto', '50% 12%'],
    2: ['250% auto', '50% 10%'],
    3: ['250% auto', '50% 10%'],
    4: ['240% auto', '50% 8%'],
    5: ['230% auto', '45% 35%']
  };
  var DEFAULT_CROP = ['250% auto', '50% 10%'];
  var KIND_COLORS = {
    now: '#8fc7bf', morning: '#FFC83A', expedition: '#8fc7bf', wave: '#ff5a5a', rebirth: '#c9a4ff', ending: '#EBA308',
    manual: '#ffffff', quit: '#9a9a9a', timer: '#d8b070', update: '#a0c86e', safety: '#6f6a60', imported: '#4fa8ff', snap: '#6f8fb8', round: '#6f8fb8'
  };
  var METER_COLORS = { life: '#e06a5a', satiety: '#d8b070', mood: '#c9a4ff', stamina: '#8fc7bf' };
  var METERS = ['life', 'satiety', 'mood', 'stamina'];
  var TILES = ['planning', 'survival', 'items'];
  var SORTS = ['played', 'days', 'survivor', 'name'];
  var FILTERS = ['all', 'live', 'end', 'warn'];
  var BACKUP_FILTERS = ['all', 'auto', 'mine', 'kept'];
  var TRIGGERS = [
    ['morning', 'Backups.OnMorning', 'Keep.Morning'],
    ['expedition', 'Backups.BeforeExpedition', 'Keep.Expedition'],
    ['wave', 'Backups.BeforeWave', 'Keep.Wave'],
    ['rebirth', 'Backups.BeforeRebirth', 'Keep.Rebirth'],
    ['ending', 'Backups.AtEnding', 'Keep.Ending'],
    ['quit', 'Backups.OnQuit', 'Keep.Quit'],
    ['timer', 'Backups.OnTimer', 'Keep.Timer'],
    ['update', 'Backups.BeforeModUpdates', 'Keep.Update'],
    ['manual', '', 'Keep.Manual'],
    ['safety', '', 'Keep.Safety']
  ];
  var SETTING_SECTIONS = [0, 1, 2, 3];
  var EXTRAS = [
    ['Backups.TakePictures', 'pics'], ['Backups.Verify', 'verify'], ['Screen.WarnWhenBehind', 'warnBehind'],
    ['Screen.ShowGameSnapshots', 'snapsRow'], ['Screen.ReplaceLoadScreen', 'replaceScreen'], ['Toasts.AutoBackupToasts', 'toasts']
  ];

  // How many rows of each long list are drawn at first, and how many more each time its end comes near.
  var FIRST = 40;
  var DETAIL_ITEMS = 6;

  var STROKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  var FILLED = '<svg viewBox="0 0 12 12" fill="currentColor">';
  var LOGO = STROKE + '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3.5 2"/></svg>';
  var FIND = STROKE + '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  var GUARDS = {
    ok: STROKE + '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    none: STROKE + '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    warn: STROKE + '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
  };
  var NAV_ICONS = [
    GUARDS.none,
    STROKE + '<path d="M4 7h16M4 12h10M4 17h5"/></svg>',
    STROKE + '<path d="M3 6h6l2 2h10v11H3z"/></svg>',
    STROKE + '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>'
  ];
  var METER_ICONS = {
    life: FILLED + '<path d="M4.4 1h3.2v3.4H11v3.2H7.6V11H4.4V7.6H1V4.4h3.4z"/></svg>',
    satiety: FILLED + '<path d="M1 6.2h10c-.2 2.6-2.3 4.6-5 4.6S1.2 8.8 1 6.2z"/><path d="M4.4 1.2c-.7.9.7 1.5 0 2.8M7.6 1.2c-.7.9.7 1.5 0 2.8" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>',
    mood: FILLED + '<circle cx="6" cy="6" r="4.9" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="4.3" cy="4.9" r=".85"/><circle cx="7.7" cy="4.9" r=".85"/><path d="M3.7 7.1c1.2 1.6 3.4 1.6 4.6 0" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    stamina: FILLED + '<path d="M7.2.6 2 7h3.3l-.6 4.4L10 4.9H6.6z"/></svg>'
  };

  var view = null;
  var tally = null;
  var detail = null;
  var detailKey = '';
  var imports = null;
  var ui = freshUi();
  // Text typed in a box and not sent yet, by the box's name, so a new view does not wipe it.
  var drafts = {};
  // The window's own nodes, made when it opens.
  var dom = null;
  var isBusy = false;
  var isTyping = false;
  var pageEscAt = 0;
  // The Toolkit's page API, once its script has run.
  var etk = null;

  function freshUi() {
    return {
      tab: 'saves', selected: null, pointKey: null, sub: 'backups', bkFilter: 'all', filter: 'all', sortBy: 'played', isSorting: false,
      query: '', binQuery: '', modal: null, setSec: 0, isListening: false, rows: { saves: FIRST, points: FIRST, bin: FIRST }
    };
  }

  function look() {
    return window.ExiledLook;
  }

  // ---------- talking to the plugin ----------

  function post(parts) {
    if (etk) etk.send(PREFIX, parts.join('|'));
  }

  // A step that changes saves: the page takes no clicks until the plugin sends the new view or says it is done.
  function step(parts) {
    setBusy(true);
    post(parts);
  }

  function setBusy(isOn) {
    isBusy = isOn;
    if (dom) look().cls(dom.root, 'ex-ui ex-mask slsb-root' + (isOn ? ' busy' : ''));
  }

  // ---------- words ----------

  function isZh() {
    return !!(view && view.zh);
  }

  // A game name sent in both languages, such as an item or a survivor.
  function pick(pair) {
    return pair ? pair[isZh() ? 1 : 0] || pair[0] : '';
  }

  // The plugin sends the words in the game's language (Core/PageTexts.cs) before it opens the manager, and the page
  // reads them by name.
  function words() {
    return window.__slsavebackupsWords || {};
  }

  function has(name) {
    return Object.prototype.hasOwnProperty.call(words(), name);
  }

  // A missing word shows its name, so a gap is easy to spot.
  function word(name) {
    return has(name) ? words()[name] : name;
  }

  function hintOf(name) {
    return has(name + '.hint') ? words()[name + '.hint'] : '';
  }

  function fill(text, args) {
    return String(text).replace(/\{(\d)\}/g, function (m, i) { return args[i] == null ? '' : args[i]; });
  }

  // A word by name, with {0}, {1}... filled from the remaining arguments.
  function t(name) {
    return fill(word(name), [].slice.call(arguments, 1));
  }

  function tf(group, key) {
    return word(group + '.' + key);
  }

  // A line that changes with a count, such as "1 backup" and "2 backups". The count is {0}, the rest {1} and on.
  function counted(name, count) {
    return window.ExiledText.countNamed.apply(null, [words(), name, count].concat([].slice.call(arguments, 2)));
  }

  // A line with a name in bold in it: fill() with parts instead of text. Goes on the page through putParts.
  function boldLine(text, args) {
    return String(text).split(/(\{\d\})/).map(function (part) {
      var gap = /^\{(\d)\}$/.exec(part);

      return gap ? args[gap[1]] : part;
    }).filter(function (part) { return part != null && part !== ''; });
  }

  function putParts(node, parts) {
    parts.forEach(function (part) {
      node.appendChild(typeof part === 'string' ? document.createTextNode(part) : h('b', '', part.bold));
    });

    return node;
  }

  // Two sentences joined the way the game's language joins them.
  function sentences(a, b) {
    return fill(word('sentences'), [a, b]);
  }

  function size(bytes) {
    bytes = bytes || 0;
    if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(2) + ' GB';
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
    return (bytes ? Math.max(1, Math.round(bytes / 1024)) : 0) + ' KB';
  }

  function ago(seconds) {
    if (seconds == null) return '-';
    if (seconds < 90) return tf('ago', 'now');
    if (seconds < 3600) return fill(tf('ago', 'min'), [Math.round(seconds / 60)]);
    if (seconds < 86400) return fill(tf('ago', 'hour'), [Math.round(seconds / 3600)]);
    if (seconds < 172800) return tf('ago', 'day');
    return counted('ago.days', Math.round(seconds / 86400));
  }

  function playTime(seconds) {
    return seconds ? t('playTime', Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60)) : '-';
  }

  function where(p) {
    return p.turn > 1 ? t('loopDay', p.turn, p.day) : t('day', p.day);
  }

  function whereAt(p) {
    if (!p.clock) return where(p);
    return p.turn > 1 ? t('loopDayAt', p.turn, p.day, p.clock) : t('dayAt', p.day, p.clock);
  }

  function kindName(kind) {
    return has('kinds.' + kind) ? tf('kinds', kind) : kind;
  }

  function setting(id) {
    return view && view.settings && view.settings[id] != null ? String(view.settings[id]) : '';
  }

  function isOn(id) {
    return setting(id) === 'true';
  }

  // ---------- runs and pictures ----------

  // The game's WebUI folder, from this page's own address; the survivors' and items' pictures are in it.
  function webRoot() {
    var at = location.href.indexOf('/WebUI/');
    return at >= 0 ? location.href.slice(0, at + 7) : '';
  }

  // The game writes a picture as "../../Res/NPC/Play01.png" (from a page two folders down), a path under WebUI, or a
  // bare file name in the folder it belongs to.
  function gamePic(path, folder) {
    if (!path) return '';
    if (/^(\.\.\/)+/.test(path)) return webRoot() + path.replace(/^(\.\.\/)+/, '');
    return path.indexOf('/') >= 0 ? webRoot() + path : webRoot() + folder + path;
  }

  function survivor(run) {
    return view && view.survivors ? view.survivors[String(run.survivor)] || null : null;
  }

  function survivorName(run) {
    var s = survivor(run);
    if (!s) return run.role || '';
    return (isZh() ? s.zh || s.en : s.en || s.zh) || run.role || '';
  }

  function isStampName(name) {
    return /^\d{4}_\d\d_\d\d_\d\d_\d\d/.test(name || '');
  }

  // A run the player never named shows its survivor and start time, not the game's raw stamp.
  function title(run) {
    if (run.name && !isStampName(run.name)) return run.name;
    var m = /(\d{4})_(\d\d)_(\d\d)_(\d\d)_(\d\d)/.exec(run.name || '');
    var who = survivorName(run) || run.stem || '';
    return m ? who + ' ' + m[1] + '-' + m[2] + '-' + m[3] + ' ' + m[4] + ':' + m[5] : who;
  }

  function shotOf(stem, backup) {
    return backup && backup.shot && view.shots ? view.shots + encodeURIComponent(stem) + '/' + encodeURIComponent(backup.id) + '/shot.jpg' : '';
  }

  // The full-size picture beside shot.jpg; backups made before 0.4 have none, and the enlarged view falls back.
  function largeOf(small) {
    return small ? small.replace(/shot\.jpg$/, 'shot-large.jpg') : '';
  }

  function binShot(entry) {
    return entry.shot && view.shots ? view.shots + 'Bin/' + encodeURIComponent(entry.stem) + '/' + encodeURIComponent(entry.id) + '/shot.jpg' : '';
  }

  function newestShot(stem, backups) {
    for (var i = 0; i < (backups || []).length; i++) if (backups[i].shot) return shotOf(stem, backups[i]);
    return '';
  }

  // The picture a run is shown with: its newest backup picture, else the survivor's new game background.
  function runPic(run) {
    var shot = newestShot(run.stem, run.backups);
    if (shot) return shot;
    var s = survivor(run);
    return s ? gamePic(s.bg, 'UI/SelectPeople/') : '';
  }

  function faceStyle(run) {
    var s = survivor(run);
    var pic = s ? gamePic(s.pic, 'UI/SelectPeople/') : '';
    if (!pic) return '';
    var crop = FACE_CROPS[run.survivor] || DEFAULT_CROP;

    return 'background-image:url("' + pic.replace(/"/g, '%22') + '");background-size:' + crop[0] + ';background-position:' + crop[1];
  }

  function runs() {
    return view ? view.runs || [] : [];
  }

  function findRun(stem) {
    var list = runs();
    for (var i = 0; i < list.length; i++) if (list[i].stem === stem) return list[i];
    return null;
  }

  function selRun() {
    return ui.selected ? findRun(ui.selected) : null;
  }

  function isPlaying(run) {
    return !!view.inRun && run.stem === view.inRun;
  }

  function backupBytes(run) {
    return (run.backups || []).reduce(function (n, b) { return n + (b.bytes || 0); }, 0);
  }

  function backupById(run, id) {
    var list = run.backups || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function detailOf(run) {
    return detail && detail.stem === run.stem ? detail : null;
  }

  // Totals over every save, counted once for each view the plugin sends.
  function count() {
    var all = { live: 0, end: 0, warn: 0, backed: 0, backups: 0, newest: null, newestRun: null, trash: view.binBytes || 0 };

    runs().forEach(function (run) {
      var newest = (run.backups || [])[0];

      if (run.finished) all.end++;
      else all.live++;
      if (run.behind) all.warn++;
      if (newest) all.backed++;
      all.backups += (run.backups || []).length;
      if (newest && (!all.newest || newest.at > all.newest.at)) { all.newest = newest; all.newestRun = run; }
    });
    (view.deleted || []).forEach(function (run) { all.trash += backupBytes(run); });

    return all;
  }

  function trashCount() {
    return (view.bin || []).length + (view.deleted || []).length;
  }

  // ---------- small nodes ----------

  function h(tag, className, text) {
    return look().el(document, tag, className, text);
  }

  // A node with its children in it. Empty places in the list are skipped.
  function box(className, kids, tag) {
    var node = h(tag || 'div', className);

    kids.forEach(function (kid) { if (kid) node.appendChild(kid); });

    return node;
  }

  function svg(className, markup) {
    var node = h('span', className);

    node.innerHTML = markup;

    return node;
  }

  // What a click on the node does: a name in ACT and its argument.
  function act(node, action, arg) {
    look().attr(node, 'data-act', action || null);
    look().attr(node, 'data-arg', arg == null ? null : arg);

    return node;
  }

  function button(className, text, action, arg) {
    return act(h('button', className, text), action, arg);
  }

  function dot(kind) {
    return paint(h('i', 'slsb-dot'), kind);
  }

  function paint(node, kind) {
    look().attr(node, 'style', 'background:' + (KIND_COLORS[kind] || '#888'));

    return node;
  }

  // A picture that loads only once it comes near the screen. url is '' for none.
  function picture() {
    var img = h('img');

    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');

    var node = box('slsb-pic', [img]);

    node.sbImg = img;

    return node;
  }

  function drawPicture(node, url, canZoom) {
    look().img(node.sbImg, url);
    look().cls(node, 'slsb-pic' + (url && canZoom ? ' act' : ''));
    if (canZoom) act(node, url ? 'zoom' : null, url || null);
  }

  // The survivor's face, or the first letter of the save's name. A small light on it says how the save is doing.
  function face(withState) {
    var letter = h('span');
    var node = box('slsb-face', [letter]);

    node.sbLetter = letter;
    if (withState) { node.sbState = h('i'); node.appendChild(node.sbState); }

    return node;
  }

  function drawFace(node, run) {
    var style = faceStyle(run);

    look().attr(node, 'style', style || null);
    look().text(node.sbLetter, style ? '' : title(run).charAt(0).toUpperCase());
    if (node.sbState) look().cls(node.sbState, isPlaying(run) ? 'play' : run.behind ? 'warn' : (run.backups || []).length ? '' : 'none');
  }

  // A text box keeps what is typed in it; otherwise it shows the saved value.
  function fillBox(node, draft, value) {
    var next = drafts[draft] != null ? drafts[draft] : value;

    if (node.value !== next) node.value = next;
  }

  function textBox(className, attrs) {
    var node = h('input', className);

    node.setAttribute('type', 'text');
    node.setAttribute('spellcheck', 'false');
    Object.keys(attrs).forEach(function (name) { node.setAttribute(name, attrs[name]); });

    return node;
  }

  function findBox(name, words) {
    var input = textBox('', { 'data-find': name, placeholder: words });
    var clear = button('slsb-clear', '\u00d7', 'clear', name);
    var node = box('ex-find', [svg('', FIND), input, clear]);

    node.sbInput = input;
    node.sbClear = clear;

    return node;
  }

  function drawFind(node, text) {
    fillBox(node.sbInput, '', text);
    look().show(node.sbClear, !!text);
  }

  // ---------- the window ----------

  function build() {
    var root = h('div', 'ex-ui ex-mask slsb-root');

    root.id = ROOT_ID;
    dom = { root: root, panes: {} };
    buildHead();
    dom.body = h('div', 'slsb-body');
    dom.status = h('span', 'ex-say');
    dom.footLight = h('i', 'slsb-dot');
    dom.gamelist = button('ex-btn', t('defaultLoad'), 'gamelist');
    dom.foot = box('ex-foot slsb-foot', [
      dom.footLight, dom.status, button('ex-btn', t('importBtn'), 'import'), button('ex-btn', t('openFolder'), 'folder'), dom.gamelist
    ]);
    dom.dlg = act(h('div', 'slsb-dlg'), 'backdrop');
    dom.win = box('ex-win slsb-win unity-interactive', [dom.head, dom.body, dom.foot, dom.dlg]);
    dom.zoom = box('slsb-zoom unity-interactive', [h('img')]);
    act(dom.zoom, 'mclose');
    root.appendChild(dom.win);
    root.appendChild(dom.zoom);

    root.addEventListener('click', onClick);
    root.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    root.addEventListener('input', onInput);
    root.addEventListener('change', onChange);
    root.addEventListener('keydown', onKey);
    root.addEventListener('error', onBroken, true);
    root.addEventListener('focusin', function (e) { if (isTextBox(e.target)) typing(true); });
    root.addEventListener('focusout', function () {
      setTimeout(function () {
        if (isTextBox(document.activeElement)) return;
        typing(false);
        if (ui.isListening) { ui.isListening = false; draw(); }
      }, 0);
    });

    look().dress(document);
    etk.addStyle(document, ROOT_ID + '-css', CSS);
    (document.body || document.documentElement).appendChild(root);
    etk.size(root, { mod: 'SaveBackups', fit: dom.win });
  }

  // A picture that is not on disk: the full size falls back to the small one, and any other is hidden.
  function onBroken(e) {
    var node = e.target;

    if (!node || node.tagName !== 'IMG') return;
    if (node.parentNode === dom.zoom && ui.modal && ui.modal.small && ui.modal.src !== ui.modal.small) {
      ui.modal.src = ui.modal.small;
      drawZoom();
    } else node.style.display = 'none';
  }

  function buildHead() {
    dom.tabs = {};

    var tabs = ['saves', 'trash', 'settings'].map(function (key) {
      var node = button('ex-tab', { saves: t('tabSaves'), trash: t('tabBin'), settings: t('tabSettings') }[key], 'tab', key);

      node.sbCount = h('b');
      node.appendChild(node.sbCount);
      dom.tabs[key] = node;

      return node;
    });

    dom.sub = h('div', 'ex-sub');
    dom.figs = ['saves', 'backups', 'size'].map(function () { return h('div', 'ex-fig'); });
    dom.head = box('ex-head', [
      svg('ex-logo', LOGO), box('', [h('div', 'ex-title', t('title')), dom.sub]), box('ex-tabs slsb-tabs', tabs), h('div', 'ex-gap'),
      box('ex-figs', dom.figs), button('ex-x', '\u2715', 'close')
    ]);
  }

  function drawHead() {
    var x = look();
    var playing = view.inRun ? findRun(view.inRun) : null;
    var bin = trashCount();

    Object.keys(dom.tabs).forEach(function (key) { x.cls(dom.tabs[key], 'ex-tab' + (ui.tab === key ? ' on' : '')); });
    x.text(dom.tabs.saves.sbCount, runs().length || '');
    x.text(dom.tabs.trash.sbCount, bin || '');
    x.text(dom.sub, playing ? t('decoPlaying', title(playing)) : '');
    x.show(dom.sub, !!playing);
    x.text(dom.figs[0], counted('saves', runs().length));
    x.text(dom.figs[1], counted('backups', tally.backups));
    x.text(dom.figs[2], used());
  }

  // How much space the backups and the trash take, out of the limit if there is one.
  function used() {
    var bytes = (view.bytes || 0) + tally.trash;

    return view.limit ? t('storageOf', size(bytes), size(view.limit)) : size(bytes);
  }

  function drawFoot() {
    var x = look();
    var total = runs().length;
    var newest = tally.newest;
    var text;
    var light = '#74d162';

    if (view.inRun) { text = t('footRun'); light = '#7fc4ff'; }
    else if (!newest) { text = t('footNone'); light = '#7f858d'; }
    else {
      text = tally.backed === total ? counted('footOk', total, title(tally.newestRun), whereAt(newest)) : counted('footSome', tally.backed, total, title(tally.newestRun), whereAt(newest));
      if (tally.warn) { text = sentences(text, counted('footWarn', tally.warn)); light = '#ffb02e'; }
    }
    x.text(dom.status, text);
    x.attr(dom.footLight, 'style', 'background:' + light);
    x.show(dom.gamelist, !view.inRun);
  }

  function draw() {
    if (!view) return;
    if (!dom) build();
    if (ui.tab === 'saves') ensureSelected();
    setBusy(isBusy);
    drawHead();

    var make = { saves: buildSaves, trash: buildTrash, settings: buildSettings };

    if (!dom.panes[ui.tab]) {
      dom.panes[ui.tab] = make[ui.tab]();
      dom.body.appendChild(dom.panes[ui.tab]);
    }
    Object.keys(dom.panes).forEach(function (key) { look().show(dom.panes[key], key === ui.tab); });
    ({ saves: drawSaves, trash: drawTrash, settings: drawSettings })[ui.tab]();
    drawFoot();
    drawDialog();
    drawZoom();
    if (!isTextBox(document.activeElement)) typing(false);
    askDetail();
  }

  // ---------- the list of saves ----------

  function matches(run) {
    if (ui.filter === 'live' && run.finished) return false;
    if (ui.filter === 'end' && !run.finished) return false;
    if (ui.filter === 'warn' && !run.behind) return false;
    var q = ui.query.trim().toLowerCase();
    if (!q) return true;
    var s = survivor(run) || {};
    var text = [run.name, title(run), s.en, s.zh, run.diff, run.note, run.finished ? run.status : ''].join(' ');
    (run.backups || []).forEach(function (b) { text += ' ' + (b.note || ''); });
    return text.toLowerCase().indexOf(q) >= 0;
  }

  function sorted(list) {
    var by = {
      played: function (a, b) { return (a.lastPlayedAgo || 0) - (b.lastPlayedAgo || 0); },
      days: function (a, b) { return (b.turn * 1000 + b.day) - (a.turn * 1000 + a.day); },
      survivor: function (a, b) { return survivorName(a).localeCompare(survivorName(b)); },
      name: function (a, b) { return title(a).localeCompare(title(b)); }
    }[ui.sortBy];
    return list.slice().sort(by);
  }

  function buildSaves() {
    buildRail();
    buildRun();
    buildPoint();
    dom.noRun = h('div', 'ex-note', t('noRuns'));

    return box('ex-cols', [dom.rail, dom.noRun, dom.main, dom.det]);
  }

  function buildRail() {
    dom.find = findBox('query', t('search'));
    dom.filters = FILTERS.map(function (key) {
      var node = button('ex-chip', tf('filters', key), 'filter', key);

      node.sbCount = h('b');
      node.appendChild(node.sbCount);

      return node;
    });
    dom.sortBtn = button('ex-btn', '', 'sorting');
    dom.sorts = SORTS.map(function (key) { return button('ex-chip', tf('sorts', key), 'sort', key); });
    dom.sortRow = box('ex-chips', dom.sorts);
    dom.newGame = button('ex-btn', t('newGame'), 'newgame');
    dom.list = h('div', 'ex-scroll slsb-list');
    dom.listMore = look().grow(dom.list, function () { more('saves', drawList); });
    dom.store = store();
    dom.rail = box('ex-side slsb-side', [
      dom.find, box('ex-chips', dom.filters), box('slsb-listhead', [dom.sortBtn, dom.newGame]), dom.sortRow, dom.list, dom.store
    ]);
  }

  // More rows of a long list, once its end is near.
  function more(name, redraw) {
    if (!dom || !view || ui.rows[name] >= (dom['all_' + name] || 0)) return;
    ui.rows[name] += FIRST;
    redraw();
  }

  // The rows to draw now. Without an IntersectionObserver nothing would ask for more, so then it is all of them.
  function firstRows(name, list) {
    dom['all_' + name] = list.length;

    return typeof IntersectionObserver === 'undefined' ? list : list.slice(0, ui.rows[name]);
  }

  function drawList() {
    var shown = sorted(runs().filter(matches));
    var pinned = shown.filter(function (run) { return run.pinned; });
    var rest = shown.filter(function (run) { return !run.pinned; });
    var items = [];

    if (pinned.length) items = [{ head: t('grpPinned'), count: pinned.length, key: 'h1' }].concat(pinned);
    if (rest.length) items = items.concat([{ head: t('grpSaves'), count: rest.length, key: 'h2' }], rest);
    if (!items.length) items = [{ note: runs().length ? t('noMatch') : t('noRuns'), key: 'none' }];

    look().list(dom.list, firstRows('saves', items), itemKey, makeSave, drawSave);
    dom.listMore.again();
  }

  // Headings and notes share a list with the rows, so their keys start apart.
  function itemKey(item) {
    return item.key ? '#' + item.key : (item.kind && item.id ? item.id + '@' : '') + item.stem;
  }

  // A heading with a count, or a line that says why the list is empty.
  function makeHeading(item) {
    if (item.note) return h('div', 'ex-note slsb-wide', item.note);

    var node = h('div', 'ex-h slsb-day');

    node.sbText = h('span');
    node.sbCount = h('em');
    node.appendChild(node.sbText);
    node.appendChild(node.sbCount);

    return node;
  }

  function drawHeading(node, item) {
    if (item.note) { look().text(node, item.note); return; }
    look().text(node.sbText, item.head);
    look().text(node.sbCount, item.count);
  }

  function makeSave(run) {
    if (run.key) return makeHeading(run);

    var node = act(h('div', 'ex-row act slsb-save'), 'run', run.stem);

    node.sbFace = face(true);
    node.sbName = h('b');
    node.sbWho = h('small');
    node.sbWhen = h('small');
    node.sbPill = h('span', 'ex-pill');
    node.sbNum = h('span', 'slsb-num');
    node.appendChild(node.sbFace);
    node.appendChild(box('slsb-words', [node.sbName, node.sbWho, node.sbWhen]));
    node.appendChild(box('slsb-ends', [node.sbPill, node.sbNum]));

    return node;
  }

  function drawSave(node, run) {
    if (run.key) { drawHeading(node, run); return; }

    var x = look();
    var total = (run.backups || []).length;
    var ending = run.finished && run.status ? run.status : run.endless ? t('endless') : '';
    var pill = isPlaying(run) ? tf('pip', 'playing') : run.behind ? tf('pip', 'check') : run.finished ? tf('pip', 'ending') : '';

    x.cls(node, 'ex-row act slsb-save' + (run.stem === ui.selected ? ' on' : ''));
    drawFace(node.sbFace, run);
    x.text(node.sbName, (run.pinned ? '\u2605 ' : '') + title(run));
    x.text(node.sbWho, [survivorName(run), where(run)].filter(Boolean).join(DOT));
    x.text(node.sbWhen, [ending, ago(run.lastPlayedAgo)].filter(Boolean).join(DOT));
    x.text(node.sbPill, pill);
    x.cls(node.sbPill, 'ex-pill' + (isPlaying(run) ? ' good' : run.behind ? ' warn' : ''));
    x.show(node.sbPill, !!pill);
    x.text(node.sbNum, total);
    x.cls(node.sbNum, 'slsb-num' + (total ? '' : ' none'));
  }

  function drawRail() {
    var x = look();
    var counts = { all: runs().length, live: tally.live, end: tally.end, warn: tally.warn };

    drawFind(dom.find, ui.query);
    FILTERS.forEach(function (key, i) {
      x.cls(dom.filters[i], 'ex-chip' + (ui.filter === key ? ' on' : '') + (key === 'warn' ? ' warn' : ''));
      x.text(dom.filters[i].sbCount, counts[key]);
      x.show(dom.filters[i], key !== 'warn' || counts.warn > 0 || ui.filter === 'warn');
    });
    x.text(dom.sortBtn, t('grpSort', tf('sorts', ui.sortBy)) + (ui.isSorting ? ' \u25b4' : ' \u25be'));
    x.show(dom.sortRow, ui.isSorting);
    SORTS.forEach(function (key, i) { x.cls(dom.sorts[i], 'ex-chip' + (ui.sortBy === key ? ' on' : '')); });
    x.show(dom.newGame, !view.inRun);
    drawList();
    drawStore(dom.store);
  }

  // How much space everything takes. Shown under the saves and under the settings.
  function store() {
    var node = h('div', 'slsb-store');

    node.sbUsed = h('b');
    node.sbBar = box('slsb-use', [h('i'), h('i')]);
    node.sbOurs = h('div');
    node.sbBin = h('div');
    node.sbSaves = h('div');

    var ours = box('', [h('i', 'slsb-key'), h('span')]);
    var bin = box('', [h('i', 'slsb-key bin'), h('span')]);

    node.sbOurs = ours.lastChild;
    node.sbBin = bin.lastChild;
    [box('ex-line', [h('span', '', t('storage')), node.sbUsed]), node.sbBar, ours, bin, node.sbSaves].forEach(function (kid) { node.appendChild(kid); });

    return node;
  }

  function drawStore(node) {
    var x = look();
    var whole = view.limit || (view.bytes || 0) + tally.trash;
    var part = function (bytes) { return 'width:' + (whole ? Math.min(100, bytes / whole * 100).toFixed(1) : 0) + '%'; };

    x.text(node.sbUsed, used());
    x.attr(node.sbBar.firstChild, 'style', part(view.bytes || 0));
    x.attr(node.sbBar.lastChild, 'style', part(tally.trash));
    x.text(node.sbOurs, t('storage') + ' ' + size(view.bytes));
    x.text(node.sbBin, t('storageBin', size(tally.trash)));
    x.text(node.sbSaves, t('storageSaves', size(view.saveBytes)));
  }

  // ---------- the picked save ----------

  function buildRun() {
    var run = dom.run = {};

    run.pic = picture();
    run.name = h('h2');
    run.mode = h('div', 'ex-soft');
    run.reach = h('div', 'slsb-reach');
    run.facts = h('div', 'slsb-facts');
    run.guardIcon = h('span');
    run.guard = h('b');
    run.guardSub = h('small');
    run.load = button('ex-go', '', 'load');
    run.strip = box('', [
      run.guardIcon, box('slsb-words', [run.guard, run.guardSub]), button('ex-go alt', t('backUp'), 'backup'), run.load
    ]);
    run.hint = h('div', 'ex-grp');
    run.behindText = h('div');
    run.behindLook = button('ex-btn on', t('lookBoth'), 'cloud');
    run.behind = box('ex-grp', [
      h('b', 'ex-warn', t('behindTitle')), run.behindText, box('slsb-acts', [run.behindLook, button('ex-btn', t('dismiss'), 'dismiss')])
    ]);
    run.autoOff = box('ex-grp', [h('div', 'ex-warn', t('autoOff')), box('slsb-acts', [button('ex-btn', t('tabSettings'), 'autoset')])]);
    run.note = textBox('ex-in', { 'data-note': '1', maxlength: '300', placeholder: t('notePh') });
    run.rename = button('ex-btn', t('rename'), 'rename');
    run.pin = button('ex-btn', '', 'runpin');
    run.del = button('ex-btn danger', t('del'), 'delrun');
    run.tools = box('slsb-tools', [
      run.note, run.rename, run.pin, button('ex-btn', t('duplicate'), 'duplicate'), button('ex-btn', t('exportBtn'), 'export'),
      button('ex-btn', t('openFolder'), 'runfolder'), run.del
    ]);

    run.subs = {};
    [['backups', t('tabBackups')], ['snaps', t('tabSnaps')], ['photos', t('tabPhotos')]].forEach(function (tab) {
      var node = button('ex-tab', tab[1], 'sub', tab[0]);

      node.sbCount = h('b');
      node.appendChild(node.sbCount);
      run.subs[tab[0]] = node;
    });
    run.chips = BACKUP_FILTERS.map(function (key) {
      var node = button('ex-chip', tf('bkFilter', key), 'bkfilter', key);

      node.sbCount = h('b');
      node.appendChild(node.sbCount);

      return node;
    });
    run.chipRow = box('ex-chips', run.chips);
    run.intro = h('div', 'ex-soft slsb-intro');
    run.grid = h('div', 'slsb-grid');
    run.photos = h('div', 'slsb-photos');
    run.how = howItWorks();

    var scroller = box('ex-scroll', [
      box('slsb-hero', [run.pic, box('slsb-words', [run.name, run.mode, run.reach, run.facts])]), run.strip,
      box('slsb-notes', [run.hint, run.behind, run.autoOff]), run.tools,
      box('slsb-sub', [box('ex-tabs slsb-tabs', [run.subs.backups, run.subs.snaps, run.subs.photos]), run.chipRow]),
      run.intro, run.grid, run.photos, run.how
    ]);

    run.scroller = scroller;
    run.more = look().grow(scroller, function () { more('points', function () { drawPoints(selRun()); }); });
    dom.main = box('ex-main slsb-main', [scroller]);
  }

  function howItWorks() {
    dom.howKey = h('div', 'ex-soft slsb-gap');

    return box('slsb-gap', [
      h('div', 'ex-h', t('howTitle')),
      box('slsb-how', [['how1', 'how1b'], ['how2', 'how2b'], ['how3', 'how3b']].map(function (card) {
        return box('ex-card slsb-words', [h('b', '', word(card[0])), h('small', '', word(card[1]))]);
      })),
      dom.howKey
    ]);
  }

  // How safe a save is: being played, behind its newest backup, never backed up, or fine.
  function guard(run) {
    var newest = (run.backups || [])[0];

    if (isPlaying(run)) return ['play', t('playingNow'), newest ? t('safeSub', whereAt(newest), kindName(newest.kind)) : t('noneYet')];
    if (run.behind) return ['warn', t('wentBack'), t('wentBackSub')];
    if (!newest) return ['none', t('noneYet'), t('noneYetSub')];

    return ['ok', t('safe'), t('safeSub', whereAt(newest), kindName(newest.kind))];
  }

  function hasAuto() {
    return TRIGGERS.some(function (x) { return x[1] && isOn(x[1]); });
  }

  function drawRun(run) {
    var x = look();
    var n = dom.run;
    var playing = isPlaying(run);
    var state = guard(run);
    var facts = [t('played', playTime(run.played)), t('lastPlayed', ago(run.lastPlayedAgo)), t('game', view.version || '-'), t('withBackups', size((run.saveBytes || 0) + backupBytes(run)))];
    var ahead = run.behind ? backupById(run, run.behind.id) : null;

    drawPicture(n.pic, runPic(run), true);
    x.text(n.name, title(run));
    x.text(n.mode, [survivorName(run), run.diff, run.endless ? t('endless') : '', run.season ? t(run.season) : ''].filter(Boolean).join(DOT));
    x.text(n.reach, whereAt(run) + (run.finished && run.status ? DOT + run.status : ''));
    x.list(n.facts, facts, function (fact, i) { return i; }, function () { return h('span'); }, x.text);

    if (n.guardState !== state[0]) {
      n.guardState = state[0];
      n.guardIcon.innerHTML = GUARDS[state[0]];
    }
    x.cls(n.strip, 'slsb-guard ' + state[0]);
    x.text(n.guard, state[1]);
    x.text(n.guardSub, state[2]);
    x.text(n.load, run.finished ? t('seeEnding') : t('cont'));
    x.show(n.load, !playing);
    x.off(n.load, !!view.inRun);

    x.text(n.hint, playing ? t('playingHint') : t('otherHint'));
    x.show(n.hint, !!view.inRun);
    x.show(n.behind, !!run.behind);
    if (run.behind) x.text(n.behindText, t('behindBody', where(run), ahead ? ahead.at : '-', where(run.behind)));
    x.show(n.behindLook, !!ahead);
    x.show(n.autoOff, !hasAuto());

    n.note.sbStem = run.stem;
    fillBox(n.note, 'note:' + run.stem, run.note || '');
    x.text(n.pin, run.pinned ? '\u2605 ' + t('unpin') : '\u2606 ' + t('pin'));
    x.cls(n.pin, 'ex-btn' + (run.pinned ? ' on' : ''));
    x.show(n.rename, !playing);
    x.show(n.del, !playing);
  }

  function drawSaves() {
    var run = selRun();

    drawRail();
    look().show(dom.noRun, !run);
    look().show(dom.main, !!run);
    look().show(dom.det, !!run && ui.sub !== 'photos');
    if (!run) return;
    drawRun(run);
    drawWork(run);
  }

  // ---------- what a save can go back to ----------

  // Every point a save can go back to on the open tab: the save right now and its backups, or the game's day
  // snapshots, newest first.
  function points(run) {
    var d = detailOf(run);
    var list = [];
    if (ui.sub === 'backups') {
      list.push({ key: 'now', kind: 'now', turn: run.turn, day: run.day, clock: run.clock, isNow: true, shot: runPic(run), stats: d && d.now ? d.now : null });
      (run.backups || []).forEach(function (b, i) {
        if (ui.bkFilter === 'auto' && !b.auto) return;
        if (ui.bkFilter === 'mine' && b.kind !== 'manual') return;
        if (ui.bkFilter === 'kept' && !b.pinned) return;
        list.push({ key: b.id, kind: b.kind, turn: b.turn, day: b.day, clock: b.clock, backup: b, isNewest: i === 0, shot: shotOf(run.stem, b), stats: b.stats || null });
      });
    } else if (ui.sub === 'snaps' && d) {
      (d.snaps || []).slice().reverse().forEach(function (s) {
        list.push({ key: 'snap:' + s.file, kind: s.round ? 'round' : 'snap', turn: s.turn, day: s.day, clock: s.clock, snap: s, shot: '', stats: s.stats || null });
      });
    }
    return list;
  }

  function pickedPoint(pts) {
    for (var i = 0; i < pts.length; i++) if (pts[i].key === ui.pointKey) return pts[i];
    var first = pts.length > 1 && pts[0].isNow ? pts[1] : pts[0];
    ui.pointKey = first ? first.key : null;
    return first || null;
  }

  function currentPoint() {
    var run = selRun();
    if (!run) return null;
    var pts = points(run);
    for (var i = 0; i < pts.length; i++) if (pts[i].key === ui.pointKey) return pts[i];
    return null;
  }

  // The tabs under the save. The game's snapshots and the ending photos come with the detail, a moment later.
  function drawWork(run) {
    var x = look();
    var n = dom.run;
    var d = detailOf(run);
    var snaps = d && isOn('Screen.ShowGameSnapshots') ? d.snaps || [] : [];
    var photos = d ? d.photos || [] : [];
    var backups = run.backups || [];

    if (ui.sub === 'snaps' && !snaps.length) ui.sub = 'backups';
    if (ui.sub === 'photos' && !photos.length) ui.sub = 'backups';

    var counts = { backups: backups.length, snaps: snaps.length, photos: photos.length };

    Object.keys(n.subs).forEach(function (key) {
      x.cls(n.subs[key], 'ex-tab' + (ui.sub === key ? ' on' : ''));
      x.text(n.subs[key].sbCount, counts[key]);
      x.show(n.subs[key], key === 'backups' || counts[key] > 0);
    });

    var kinds = { all: backups.length, auto: 0, mine: 0, kept: 0 };

    backups.forEach(function (b) {
      if (b.auto) kinds.auto++;
      if (b.kind === 'manual') kinds.mine++;
      if (b.pinned) kinds.kept++;
    });
    BACKUP_FILTERS.forEach(function (key, i) {
      x.cls(n.chips[i], 'ex-chip' + (ui.bkFilter === key ? ' on' : ''));
      x.text(n.chips[i].sbCount, kinds[key]);
    });
    x.show(n.chipRow, ui.sub === 'backups' && backups.length > 0);
    x.text(n.intro, ui.sub === 'snaps' ? t('snapsIntro') : ui.sub === 'photos' ? t('photosIntro') : '');
    x.show(n.intro, ui.sub !== 'backups');
    x.show(n.grid, ui.sub !== 'photos');
    x.show(n.photos, ui.sub === 'photos');
    x.show(n.how, ui.sub === 'backups' && !backups.length);
    if (!backups.length) {
      var key = setting('Controls.BackupKey');

      x.text(dom.howKey, key && key !== 'None' ? t('howKey', key) : t('howPause'));
    }
    x.show(dom.det, ui.sub !== 'photos');

    if (ui.sub === 'photos') {
      x.list(n.photos, photos, String, picture, function (node, url) {
        if (!node.sbImg.sbDone) { node.sbImg.sbDone = true; drawPicture(node, url, true); }
      });

      return;
    }
    drawPoints(run);
    drawPoint(run, pickedPoint(points(run)));
  }

  function drawPoints(run) {
    if (!run || ui.sub === 'photos') return;

    var all = points(run);
    var picked = pickedPoint(all);
    var last = '';
    var items = [];

    firstRows('points', all).forEach(function (p, i) {
      var day = p.turn + ':' + p.day;

      if (p.backup && day !== last) {
        items.push({ key: 'day' + day + (i ? '' : 'top'), head: where(p), count: '' });
        last = day;
      }
      items.push({ point: p, isPicked: picked === p });
    });
    if (all.length <= (ui.sub === 'backups' ? 1 : 0) && (run.backups || []).length) items.push({ key: 'none', note: t('noKind') });

    look().list(dom.run.grid, items, function (item) { return item.key ? '#' + item.key : run.stem + '/' + item.point.key; }, makePoint, drawPointRow);
    dom.run.more.again();
  }

  function makePoint(item) {
    if (item.key) return makeHeading(item);

    var node = act(h('div', 'ex-card act slsb-pt'), 'pt', item.point.key);

    node.sbPic = picture();
    node.sbDot = h('i', 'slsb-dot');
    node.sbClock = h('span');
    node.sbKind = h('span');
    node.sbNote = h('small', 'gold');
    node.sbFacts = h('small');
    node.sbPills = h('div', 'slsb-pills');
    node.appendChild(node.sbPic);
    node.appendChild(box('slsb-words', [box('', [node.sbDot, node.sbClock, node.sbKind], 'b'), node.sbNote, node.sbFacts, node.sbPills]));

    return node;
  }

  function drawPointRow(node, item) {
    if (item.key) { drawHeading(node, item); return; }

    var x = look();
    var p = item.point;
    var b = p.backup;
    var pills = [];

    if (p.isNewest) pills.push(['good', t('newest')]);
    if (b && b.pinned) pills.push(['warn', '\u2605 ' + t('unkeep')]);
    if (b && b.oldVersion) pills.push(['', t('older')]);

    x.cls(node, 'ex-card act slsb-pt' + (p.isNow ? ' slsb-wide' : '') + (item.isPicked ? ' on' : ''));
    drawPicture(node.sbPic, p.shot, false);
    x.show(node.sbPic, p.isNow || !!b);
    paint(node.sbDot, p.kind);
    x.text(node.sbClock, p.clock);
    x.text(node.sbKind, p.isNow ? t('nowRow') : b ? kindName(p.kind) : where(p));
    x.text(node.sbNote, b ? b.note : '');
    x.show(node.sbNote, !!(b && b.note));
    x.text(node.sbFacts, p.isNow ? where(p) : b ? b.at + DOT + size(b.bytes) : p.snap.at + DOT + size(p.snap.bytes));
    x.list(node.sbPills, pills, function (pill, i) { return i; }, function () { return h('span'); }, function (pill, value) {
      x.cls(pill, 'ex-pill ' + value[0]);
      x.text(pill, value[1]);
    });
    x.show(node.sbPills, pills.length > 0);
  }

  // ---------- the picked backup ----------

  function buildPoint() {
    var n = dom.pt = {};

    n.pic = picture();
    n.noPic = box('slsb-none', [h('b', '', t('noPicture')), h('small')]);
    n.pic.appendChild(n.noPic);
    n.at = h('h3');
    n.dot = h('i', 'slsb-dot');
    n.kind = h('span');
    n.backup = button('ex-go', t('backUp'), 'backup');
    n.restore = button('ex-go', t('restore'), 'restore');
    n.asNew = button('ex-go', t('playAsNew'), 'snapnew');
    n.compare = button('ex-go alt', t('compare'), 'compare');
    n.keep = button('ex-btn', '', 'keep');
    n.small = box('slsb-acts', [n.keep, button('ex-btn', t('noteBtn'), 'ptnote'), button('ex-btn', t('exportBtn'), 'ptexport'), button('ex-btn danger', t('del'), 'delpt')]);
    n.note = h('div', 'ex-grp');
    n.old = h('div', 'ex-grp ex-warn');
    n.statsHead = h('div', 'ex-h');
    n.meters = METERS.map(meter);
    n.tiles = TILES.map(tile);
    n.stats = box('', n.meters.concat([box('slsb-tiles', n.tiles)]));
    n.itemsHead = h('div', 'ex-h', t('itemsChanged'));
    n.items = h('div');
    n.allItems = button('ex-btn', '', 'compare');
    n.itemsBox = box('', [n.itemsHead, n.items, n.allItems]);
    n.made = h('div', 'slsb-made');
    n.scroller = box('ex-scroll', [
      n.pic, n.at, box('slsb-kind', [n.dot, n.kind]), box('slsb-acts', [n.backup, n.restore, n.asNew, n.compare]), n.small, n.note, n.old,
      n.statsHead, n.stats, n.itemsBox, n.made
    ]);
    dom.det = box('ex-det slsb-det', [n.scroller]);
  }

  function meter(key) {
    var icon = svg('', METER_ICONS[key]);
    var bar = box('ex-bar', [h('i')]);
    var value = h('b');
    var now = h('small');

    look().attr(icon, 'style', 'color:' + METER_COLORS[key]);
    look().attr(bar.firstChild, 'style', 'background:' + METER_COLORS[key]);

    var node = box('slsb-meter', [icon, h('span', '', tf('st', key)), box('', [value, now]), bar]);

    node.sbBar = bar;
    node.sbValue = value;
    node.sbNow = now;

    return node;
  }

  function tile(key) {
    var node = box('slsb-tile', [h('span', '', tf('st', key)), h('b'), h('small')]);

    node.sbValue = node.childNodes[1];
    node.sbNow = node.childNodes[2];

    return node;
  }

  // The same figure in the save right now, green when the backup has more and red when it has less.
  function drawNow(node, then, now) {
    var gap = now == null || then == null ? null : Math.round(then - now);

    look().text(node, gap == null ? '' : t('nowVal', Math.round(now)));
    look().cls(node, gap > 0 ? 'ex-good' : gap < 0 ? 'ex-bad' : '');
  }

  function drawStats(p, nowStats) {
    var x = look();
    var now = p.isNow ? null : nowStats;

    METERS.forEach(function (key, i) {
      var v = p.stats[key] || [0, 0];

      x.bar(dom.pt.meters[i].sbBar, v[0] / (v[1] || 100));
      x.text(dom.pt.meters[i].sbValue, Math.round(v[0]) + (v[1] ? ' / ' + v[1] : '') + (now ? ' ' : ''));
      drawNow(dom.pt.meters[i].sbNow, v[0], now && now[key] ? now[key][0] : null);
    });
    TILES.forEach(function (key, i) {
      x.text(dom.pt.tiles[i].sbValue, p.stats[key] || 0);
      drawNow(dom.pt.tiles[i].sbNow, p.stats[key] || 0, now ? now[key] : null);
    });
  }

  function drawPoint(run, p) {
    var x = look();
    var n = dom.pt;
    var b = p ? p.backup : null;
    var d = detailOf(run);
    var facts = [];

    x.show(n.scroller, !!p);
    if (!p) return;
    if (n.key !== run.stem + '/' + p.key) {
      n.key = run.stem + '/' + p.key;
      n.scroller.scrollTop = 0;
    }

    drawPicture(n.pic, p.shot, true);
    if (!p.shot) x.cls(n.pic, 'slsb-pic off');
    x.show(n.noPic, !p.shot);
    x.text(n.noPic.lastChild, p.snap ? t('noPictureSnap') : t('noPictureWhy'));
    x.text(n.at, whereAt(p));
    paint(n.dot, p.kind);
    x.text(n.kind, p.isNow ? t('thisIsNow') : kindName(p.kind));
    x.show(n.backup, !!p.isNow);
    x.show(n.restore, !!b);
    x.show(n.asNew, !!p.snap);
    x.show(n.compare, !p.isNow);
    x.show(n.small, !!b);
    x.text(n.keep, b && b.pinned ? '\u2605 ' + t('unkeep') : '\u2606 ' + t('keep'));
    x.cls(n.keep, 'ex-btn' + (b && b.pinned ? ' on' : ''));
    x.text(n.note, b ? b.note : '');
    x.show(n.note, !!(b && b.note));
    x.text(n.old, b && b.oldVersion ? t('oldWarn', b.version, view.version) : '');
    x.show(n.old, !!(b && b.oldVersion));

    x.text(n.statsHead, !p.stats ? t('reading') : p.isNow ? t('atNow') : p.snap ? t('atSnap') : t('atThis'));
    x.show(n.statsHead, !!p.stats || !d);
    x.show(n.stats, !!p.stats);
    if (p.stats) drawStats(p, d ? d.now : null);
    drawChanged(b, d);

    if (b) facts = [t('madeAt', b.at), b.auto ? t('madeAuto') : t('madeYou'), size(b.bytes), t('game', b.version || '-')];
    if (p.snap) facts = [t('made', p.snap.at), t('byGame'), size(p.snap.bytes)];
    x.text(n.made, facts.join(DOT));
    x.show(n.made, facts.length > 0);
  }

  // The biggest item changes since the backup. The Compare dialog lists them all.
  function drawChanged(b, d) {
    var then = b && d && d.items ? d.items[b.id] : null;
    var changes = then && d.nowItems ? itemChanges(then, d.nowItems) : [];

    look().show(dom.pt.itemsBox, changes.length > 0);
    look().list(dom.pt.items, changes.slice(0, DETAIL_ITEMS), function (c) { return c.id; }, makeItem, function (node, c) { drawItem(node, c, d.names); });
    look().text(dom.pt.allItems, t('allItems', changes.length));
    look().show(dom.pt.allItems, changes.length > DETAIL_ITEMS);
  }

  function itemChanges(then, now) {
    var ids = {};

    Object.keys(then).forEach(function (id) { ids[id] = 1; });
    Object.keys(now).forEach(function (id) { ids[id] = 1; });

    return Object.keys(ids)
      .map(function (id) { return { id: id, by: (now[id] || 0) - (then[id] || 0) }; })
      .filter(function (c) { return c.by; })
      .sort(function (a, b) { return Math.abs(b.by) - Math.abs(a.by); });
  }

  function makeItem() {
    var node = h('div', 'ex-row slsb-item');

    node.sbImg = h('img');
    node.sbName = h('span');
    node.sbBy = h('b');
    node.sbImg.setAttribute('loading', 'lazy');
    [node.sbImg, node.sbName, node.sbBy].forEach(function (kid) { node.appendChild(kid); });

    return node;
  }

  function drawItem(node, c, names) {
    var it = (names || {})[c.id] || ['#' + c.id, '#' + c.id, ''];

    look().img(node.sbImg, it[2] ? gamePic(it[2], 'Res/') : '');
    look().text(node.sbName, pick(it));
    look().text(node.sbBy, signed(c.by));
    look().cls(node.sbBy, c.by > 0 ? 'ex-good' : 'ex-bad');
  }

  function signed(n) {
    return (n > 0 ? '+' : '') + n;
  }

  // ---------- trash ----------

  function buildTrash() {
    dom.binIntro = h('p');
    dom.binFind = findBox('binQuery', t('searchBin'));
    dom.binEmpty = button('ex-btn danger', '', 'emptybin');
    dom.bin = h('div', 'ex-scroll slsb-bin');
    dom.binMore = look().grow(dom.bin, function () { more('bin', drawBin); });

    return box('slsb-page', [box('slsb-binhead', [dom.binIntro, dom.binFind, dom.binEmpty]), dom.bin]);
  }

  function drawTrash() {
    var x = look();

    x.text(dom.binIntro, view.binDays > 0 ? counted('binIntro', view.binDays) : t('binIntroKeep'));
    x.text(dom.binEmpty, t('emptyBin', size(tally.trash)));
    x.show(dom.binEmpty, trashCount() > 0);
    x.show(dom.binFind, trashCount() > 0);
    drawFind(dom.binFind, ui.binQuery);
    drawBin();
  }

  function drawBin() {
    var q = ui.binQuery.trim().toLowerCase();
    var has = function (run) { return !q || (title(run) + ' ' + survivorName(run)).toLowerCase().indexOf(q) >= 0; };
    var gone = (view.deleted || []).filter(has);
    var bin = (view.bin || []).filter(has);
    var items = [];

    if (gone.length) items = [{ key: 'saves', head: t('binSaves'), count: gone.length }].concat(gone);
    if (bin.length) items = items.concat([{ key: 'backups', head: t('binBackups'), count: bin.length }], bin);
    if (!items.length) items = [{ key: 'none', note: trashCount() ? t('noBin') : t('binEmpty') }];

    look().list(dom.bin, firstRows('bin', items), itemKey, makeGone, drawGone);
    dom.binMore.again();
  }

  function makeGone(item) {
    if (item.key) return makeHeading(item);

    var node = h('div', 'ex-row slsb-gone');

    node.sbPic = picture();
    if (!item.id) { node.sbFace = face(false); node.sbPic.appendChild(node.sbFace); }
    node.sbName = h('b');
    node.sbFacts = h('small');
    node.sbMore = h('small');
    node.sbDays = h('span');
    node.sbBar = box('ex-bar', [h('i')]);
    node.sbLeft = box('slsb-left', [node.sbDays, node.sbBar]);
    node.sbBack = button('ex-btn', t('putBack'));
    node.sbDel = button('ex-btn danger', t('deleteNow'));
    [node.sbPic, box('slsb-words', [node.sbName, node.sbFacts, node.sbMore]), node.sbLeft, node.sbBack, node.sbDel].forEach(function (kid) { node.appendChild(kid); });

    return node;
  }

  function drawGone(node, item) {
    if (item.key) { drawHeading(node, item); return; }

    var x = look();
    var newest = item.id ? null : (item.backups || [])[0];
    var shot = item.id ? binShot(item) : newestShot(item.stem, item.backups);
    var days = item.daysLeft;

    drawPicture(node.sbPic, shot, true);
    if (item.id) {
      x.text(node.sbName, title(item) + DOT + whereAt(item));
      x.text(node.sbFacts, [kindName(item.kind), item.at, size(item.bytes), item.why === 'thinned' ? t('thinned') : t('deletedWhy')].join(DOT));
      x.show(node.sbMore, false);
      act(node.sbBack, 'binback', item.stem + '|' + item.id);
      act(node.sbDel, 'bindel', item.stem + '|' + item.id);
    } else {
      drawFace(node.sbFace, item);
      x.cls(node.sbFace, 'slsb-face' + (shot ? '' : ' alone'));
      x.text(node.sbName, title(item));
      x.text(node.sbFacts, [survivorName(item), where(item), counted('backups', (item.backups || []).length), size(backupBytes(item))].filter(Boolean).join(DOT));
      x.text(node.sbMore, t('goneRun'));
      act(node.sbBack, newest ? 'bringback' : null, newest ? item.stem + '|' + newest.id : null);
      act(node.sbDel, 'binrundel', item.stem);
    }
    x.show(node.sbBack, !!item.id || !!newest);
    x.text(node.sbDays, days < 0 ? t('untilEmptied') : counted('daysLeft', days));
    x.cls(node.sbLeft, 'slsb-left' + (days >= 0 && days <= 5 ? ' low' : ''));
    x.show(node.sbBar, days >= 0);
    x.cls(node.sbBar, 'ex-bar' + (days <= 5 ? ' bad' : ''));
    x.bar(node.sbBar, Math.max(0.03, days / (Number(view.binDays) || 30)));
  }

  // ---------- settings ----------

  function setNavSub(i) {
    if (i === 0) return t('setNavSub.0', TRIGGERS.filter(function (x) { return x[1] && isOn(x[1]); }).length);
    if (i === 1) return counted('setNavSub.1', Number(setting('Keep.KeepAllDays')) || 0);
    if (i === 2) return setting('Backups.Folder') || t('setNavSub.2');

    return t('setNavSub.3');
  }

  // Each section is made the first time it is looked at. What it shows is written by the functions it leaves in marks.
  function buildSettings() {
    dom.navs = SETTING_SECTIONS.map(function (i) {
      var node = act(h('div', 'ex-card act slsb-nav'), 'sec', i);

      node.sbSub = h('small');
      node.appendChild(svg('', NAV_ICONS[i]));
      node.appendChild(box('slsb-words', [h('b', '', tf('setNav', i)), node.sbSub]));

      return node;
    });
    dom.secs = [];
    dom.setsBox = h('div', 'ex-scroll slsb-sets');
    dom.setStore = store();

    return box('ex-cols', [box('ex-side slsb-side', dom.navs.concat([h('div', 'ex-gap'), dom.setStore])), dom.setsBox]);
  }

  function drawSettings() {
    var x = look();

    SETTING_SECTIONS.forEach(function (i) {
      x.cls(dom.navs[i], 'ex-card act slsb-nav' + (ui.setSec === i ? ' on' : ''));
      x.text(dom.navs[i].sbSub, setNavSub(i));
    });
    drawStore(dom.setStore);

    if (!dom.secs[ui.setSec]) {
      var marks = [];
      var node = box('', [h('h2', '', tf('setNav', ui.setSec))].concat([whenSection, keepSection, whereSection, extrasSection][ui.setSec](marks)));

      dom.secs[ui.setSec] = { node: node, marks: marks };
      dom.setsBox.appendChild(node);
    }
    dom.secs.forEach(function (sec, i) { if (sec) x.show(sec.node, i === ui.setSec); });
    dom.secs[ui.setSec].marks.forEach(function (mark) { mark(); });
  }

  function toggle(marks, id) {
    var node = button('ex-sw', '', 'tg', id);

    marks.push(function () { look().cls(node, 'ex-sw' + (isOn(id) ? ' on' : '')); });

    return node;
  }

  function number(marks, id, className) {
    var node = textBox('ex-in' + (className || ''), { 'data-set': id, maxlength: '7' });

    marks.push(function () { fillBox(node, 'set:' + id, setting(id)); });

    return node;
  }

  // A setting's label with its hint under it, if it has one.
  function lab(name) {
    var hint = hintOf(name);

    return box('slsb-words', [h('b', '', word(name)), hint ? h('small', '', hint) : null]);
  }

  function row(kids) {
    return box('ex-row slsb-set', kids);
  }

  function whenSection(marks) {
    return [h('p', '', t('setWhenEx'))].concat(TRIGGERS.map(function (x) {
      var all = h('span', 'slsb-all');
      var ctl = [h('span', '', t('keepN')), number(marks, x[2]), all];

      if (x[0] === 'timer') ctl = [h('span', '', t('every')), number(marks, 'Backups.TimerMinutes'), h('span', '', t('minutes'))].concat(ctl);

      var node = row([x[1] ? toggle(marks, x[1]) : h('em', '', t('always')), dot(x[0]), lab('trig.' + x[0]), box('slsb-ctl', ctl)]);

      marks.push(function () {
        look().cls(node, 'ex-row slsb-set' + (!x[1] || isOn(x[1]) ? '' : ' off'));
        look().text(all, setting(x[2]) === '0' ? tf('bkFilter', 'all') : '');
      });

      return node;
    }));
  }

  // A strip of ticks for how backups are thinned out: every one kept in the newest days, one a day after, one per loop.
  function density(marks) {
    var ticks = h('div', 'slsb-ticks');
    var zones = box('slsb-zones', [h('span', '', '3'), h('span', '', '2'), h('span', '', '1')]);
    var drawn = '';

    marks.push(function () {
      var all = Number(setting('Keep.KeepAllDays')) || 0;
      var daily = Number(setting('Keep.DailyDays')) || 0;
      var key = all + '|' + daily + '|' + isOn('Keep.PerLoop');

      if (key === drawn) return;
      drawn = key;

      var span = Math.max(30, all + daily + 8);
      var put = function (day, height, className) {
        var tick = h('i', className);

        tick.setAttribute('style', 'left:' + (100 - day / span * 100).toFixed(2) + '%;height:' + height + '%');
        ticks.appendChild(tick);
      };

      // At most 80 ticks a zone, however many days it covers.
      ticks.textContent = '';
      for (var a = 0; a < all; a += Math.max(0.25, all / 80)) put(a, 60 + Math.round(a * 4) % 4 * 12, '');
      for (var b = all; b < all + daily; b += Math.max(1, daily / 80)) put(b, 55, 'day');
      if (isOn('Keep.PerLoop')) [all + daily + 3, all + daily + 7, span - 1].forEach(function (day) { if (day < span) put(day, 100, 'loop'); });
      [span - all - daily, daily, all].forEach(function (days, i) { look().attr(zones.childNodes[i], 'style', 'width:' + (days / span * 100).toFixed(2) + '%'); });
    });

    return box('slsb-dense', [ticks, zones, box('ex-line', [h('span', '', t('ladOld')), h('span', '', t('ladNow'))])]);
  }

  function keepSection(marks) {
    var bar = box('ex-bar', [h('i')]);
    var usedText = h('small');
    var limit = lab('maxMb');

    limit.appendChild(usedText);
    limit.appendChild(bar);
    marks.push(function () {
      look().text(usedText, view.limit ? used() : '');
      look().show(usedText, !!view.limit);
      look().show(bar, !!view.limit);
      look().bar(bar, view.limit ? ((view.bytes || 0) + tally.trash) / view.limit : 0);
    });

    return [
      h('p', '', t('ladderEx')),
      box('slsb-steps', [
        box('ex-card', [h('b', '', '1'), h('span', '', t('lad1a')), number(marks, 'Keep.KeepAllDays'), h('span', '', t('lad1b'))]),
        box('ex-card', [h('b', '', '2'), h('span', '', t('lad2a')), number(marks, 'Keep.DailyDays'), h('span', '', t('lad2b'))]),
        box('ex-card', [h('b', '', '3'), h('span', '', t('lad3a')), toggle(marks, 'Keep.PerLoop')])
      ]),
      density(marks), h('div', 'ex-grp', '\u2605 ' + t('ladKept')),
      row([limit, box('slsb-ctl', [number(marks, 'Keep.MaxTotalMB', ' wide'), h('span', '', t('mb'))])]),
      row([lab('binDays'), box('slsb-ctl', [number(marks, 'Keep.TrashDays'), h('span', '', t('days'))])])
    ];
  }

  function pathRow(marks, id, name, placeholder) {
    var node = textBox('ex-in path', { 'data-path': id, placeholder: placeholder });

    marks.push(function () { fillBox(node, 'set:' + id, setting(id)); });
    dom['path_' + id] = node;

    return row([lab(name), box('slsb-ctl', [node, button('ex-btn', t('setPath'), 'setpath', id)])]);
  }

  function whereSection(marks) {
    return [
      pathRow(marks, 'Backups.Folder', 'folder', view.folder || ''), pathRow(marks, 'Backups.SecondFolder', 'second', 'D:\\Backups\\Survival Log'),
      row([lab('openNow'), box('slsb-ctl', [button('ex-btn', t('openFolder'), 'folder')])]), h('div', 'ex-grp', t('cloudNote'))
    ];
  }

  function extrasSection(marks) {
    dom.key = button('ex-btn', '', 'listen');
    dom.key.setAttribute('data-key', '1');
    marks.push(function () {
      var key = setting('Controls.BackupKey');

      look().text(dom.key, ui.isListening ? t('keyPress') : !key || key === 'None' ? t('keyNone') : key);
      look().cls(dom.key, 'ex-btn' + (ui.isListening ? ' on' : ''));
    });

    return [
      row([lab('keyRow'), box('slsb-ctl', [dom.key])]),
      row([lab('uiScale'), box('slsb-ctl', [number(marks, 'Interface.UiScale'), h('span', '', t('percent'))])])
    ].concat(EXTRAS.map(function (x) { return row([toggle(marks, x[0]), lab(x[1])]); }));
  }

  // ---------- dialogs ----------

  // A dialog is made again whenever it is drawn, except one with a text box in it, which keeps what is typed.
  function drawDialog() {
    var modal = ui.modal && ui.modal.kind !== 'zoom' ? ui.modal : null;
    var made = modal && !(modal.kind === 'text' && dom.shown === modal) ? dialog(modal) : null;

    if (modal && !made && dom.shown !== modal) modal = ui.modal = null;
    look().show(dom.dlg, !!modal);
    if (!modal) {
      if (dom.shown) dom.dlg.textContent = '';
      dom.shown = null;

      return;
    }
    if (!made) return;

    var top = dom.shown === modal ? dom.dlg.firstChild.childNodes[1].scrollTop : 0;

    dom.dlg.textContent = '';
    dom.dlg.appendChild(made);
    if (top) made.childNodes[1].scrollTop = top;
    dom.shown = modal;
    if (modal.kind === 'text') {
      dom.dlgText.focus();
      dom.dlgText.setSelectionRange(dom.dlgText.value.length, dom.dlgText.value.length);
    }
  }

  function dialog(modal) {
    var run = selRun();
    var p = currentPoint();

    switch (modal.kind) {
      case 'restore': return run && p && p.backup ? restoreDialog(run, p) : null;
      case 'compare': return run && p && !p.isNow ? compareDialog(run, p) : null;
      case 'cloud': return run && run.behind && backupById(run, run.behind.id) ? cloudDialog(run) : null;
      case 'export': return run ? exportDialog(run) : null;
      case 'import': return importDialog();
      case 'confirm': return frame(modal.title, [putParts(h('p'), modal.body)], [cancelBtn(), button('ex-go alt slsb-del', modal.label, 'confirm')]);
      case 'text': return textDialog(modal);
      default: return null;
    }
  }

  function frame(heading, body, foot, isWide) {
    return box('slsb-box' + (isWide ? ' wide' : ''), [
      box('ex-head', [h('div', 'ex-title', heading), h('div', 'ex-gap'), button('ex-x', '\u2715', 'mclose')]),
      box('ex-scroll', body), box('slsb-end', foot)
    ]);
  }

  function cancelBtn() {
    return button('ex-go alt', t('cancel'), 'mclose');
  }

  // One of the two saves side by side in a dialog. One that is picked by a click does not enlarge its picture.
  function side(label, url, p, small, action) {
    var pic = picture();

    drawPicture(pic, url, !action);
    if (!url) {
      pic.className = 'slsb-pic off';
      pic.appendChild(box('slsb-none', [h('b', '', t('noPicture'))]));
    }

    var node = box('ex-card' + (action ? ' act' : ''), [pic, box('slsb-words', [h('em', '', label), h('b', '', whereAt(p)), h('small', '', small)])]);

    return action ? act(node, action) : node;
  }

  function restoreDialog(run, p) {
    var playing = isPlaying(run);
    var asNew = playing || ui.modal.asNew !== false;
    var option = function (isPicked, isOff, value, words, body, pill) {
      var name = h('b', '', words);

      if (pill) name.appendChild(h('span', 'ex-pill good', pill));

      return act(box('ex-card act slsb-opt' + (isPicked ? ' on' : '') + (isOff ? ' off' : ''), [h('i'), box('slsb-words', [name, h('small', '', body)])]), isOff ? null : 'asnew', value);
    };

    return frame(t('restoreTitle'), [
      box('slsb-vs', [side(t('restoreNow'), runPic(run), run, title(run)), side(t('then'), p.shot, p, kindName(p.kind))]),
      option(asNew, false, '1', t('asNew'), t('asNewBody', whereAt(p), title(run)), t('safest')),
      option(!asNew, playing, '0', t('replace'), playing ? t('replaceBlocked') : t('replaceBody', whereAt(p), whereAt(run))),
      p.backup.oldVersion ? h('div', 'ex-grp ex-warn', t('oldWarn', p.backup.version, view.version)) : null
    ], [cancelBtn(), button('ex-go', asNew ? t('doAsNew') : t('doReplace', where(p)), 'dorestore')], true);
  }

  function statValue(stats, key) {
    var v = stats ? stats[key] : null;
    return Array.isArray(v) ? v[0] : v;
  }

  function statTable(a, aStats, b, bStats, headA, headB) {
    var line = function (cells, gap) {
      var node = box('', cells.map(function (cell) { return h('td', '', cell); }), 'tr');

      node.appendChild(h('td', gap > 0 ? 'ex-good' : gap < 0 ? 'ex-bad' : 'ex-soft', gap ? signed(gap) : t('same')));

      return node;
    };
    var rows = [
      box('', ['', headA, headB, t('change')].map(function (cell) { return h('th', '', cell); }), 'tr'),
      line([tf('st', 'day'), where(a), where(b)], a.turn === b.turn ? b.day - a.day : 0)
    ];

    if (aStats && bStats) {
      METERS.concat(TILES).forEach(function (key) {
        var from = Math.round(statValue(aStats, key) || 0);
        var to = Math.round(statValue(bStats, key) || 0);

        rows.push(line([tf('st', key), from, to], to - from));
      });
    }

    return box('slsb-table', rows, 'table');
  }

  function changedItems(then, d) {
    var changes = itemChanges(then, d.nowItems);
    var half = function (heading, list) {
      return box('', [h('div', 'ex-h', heading)].concat(list.map(function (c) {
        var node = makeItem();

        drawItem(node, c, d.names);

        return node;
      })));
    };

    if (!changes.length) return h('div', 'ex-soft', t('noItemChange'));

    return box('slsb-split', [
      half(t('gained'), changes.filter(function (c) { return c.by > 0; })), half(t('lost'), changes.filter(function (c) { return c.by < 0; }))
    ]);
  }

  function compareDialog(run, p) {
    var d = detailOf(run);
    var then = p.backup && d && d.items ? d.items[p.backup.id] : null;
    var showsItems = !!(then && d.nowItems);

    return frame(t('compareTitle'), [
      box('slsb-vs', [side(t('then'), p.shot, p, kindName(p.kind)), side(t('nowCol'), runPic(run), run, title(run))]),
      statTable(p, p.stats, run, d ? d.now : null, t('then'), t('nowCol')),
      showsItems ? h('div', 'ex-h', t('itemsChanged')) : null,
      showsItems ? changedItems(then, d) : null
    ], [
      button('ex-go alt', t('closeBtn'), 'mclose'),
      p.backup ? button('ex-go', t('restore'), 'restore') : button('ex-go', t('playAsNew'), 'snapnew')
    ], true);
  }

  function cloudDialog(run) {
    var b = backupById(run, run.behind.id);
    var d = detailOf(run);

    return frame(t('cloudTitle'), [
      putParts(h('p'), boldLine(word('cloudBody'), [{ bold: title(run) }])),
      box('slsb-vs', [
        side(t('onDisk'), runPic(run), run, t('written', run.lastPlayed || '-'), 'dismiss'),
        side(t('newestBackup'), shotOf(run.stem, b), b, t('made', b.at) + DOT + kindName(b.kind), 'usebackup')
      ]),
      statTable(run, d ? d.now : null, b, b.stats, t('onDisk'), t('newestBackup'))
    ], [
      h('span', 'ex-soft', t('cloudFoot')), button('ex-go alt', t('keepDisk', where(run)), 'dismiss'), button('ex-go', t('useBackup', where(b)), 'usebackup')
    ], true);
  }

  function exportDialog(run) {
    var total = (run.backups || []).length;
    var line = function (words, small, isOn, action) {
      var control = action ? button('ex-sw' + (isOn ? ' on' : ''), '', action) : h('span', 'ex-good', '\u2713');

      return row([box('slsb-words', [h('b', '', words), small ? h('small', '', small) : null]), control]);
    };

    return frame(t('exportTitle'), [
      putParts(h('p'), boldLine(word('exportBody'), [{ bold: title(run) }])),
      line(t('exportSave')),
      total ? line(counted('exportAll', total), t('exportAllSize', size((run.saveBytes || 0) + backupBytes(run)), size(run.saveBytes)), !!ui.modal.all, 'exall') : null,
      line(t('exportExtras'), '', ui.modal.extras !== false, 'exextras'),
      box('slsb-path', [h('span', '', t('savedTo') + ': ' + (view.folder || '') + '\\Exports'), button('ex-btn', t('openFolder'), 'openexports')])
    ], [cancelBtn(), button('ex-go', t('exportBtn'), 'doexport')]);
  }

  function importRow(f) {
    var facts = f.loose ? [t('importLoose')] : !f.readable ? [t('importBad')] : [survivorName(f), where(f), counted('backups', f.points), t('game', f.version || '-')];
    var picture = face(false);

    if (f.survivor) drawFace(picture, f);
    else look().text(picture.sbLetter, f.readable ? '?' : '\u2715');

    var node = box('ex-row slsb-file' + (f.readable ? ' act' : ' bad') + (ui.modal.file === f.file ? ' on' : ''), [
      picture, box('slsb-words', [h('b', '', f.name || f.file), h('small', '', (f.name ? [f.file] : []).concat(facts, [size(f.bytes), f.at]).filter(Boolean).join(DOT))])
    ]);

    return f.readable ? act(node, 'ipick', f.file) : node;
  }

  function importDialog() {
    var files = imports ? imports.files || [] : null;
    var add = button('ex-go', t('importBtn'), 'doimport');

    look().off(add, !ui.modal.file);

    return frame(t('importTitle'), [
      putParts(h('p'), boldLine(word('importBody'), [{ bold: '.slsave' }, { bold: 'Save_*.bytes' }])),
      box('slsb-path', [
        h('span', '', imports ? imports.folder : (view.folder || '') + '\\Import'), button('ex-btn', t('openFolder'), 'openimport'), button('ex-btn', t('lookAgain'), 'importlist')
      ])
    ].concat(files && files.length ? files.map(importRow) : [h('div', 'ex-note', files ? t('importNone') : t('looking'))]), [
      h('span', 'ex-soft', t('importFoot')), cancelBtn(), add
    ], true);
  }

  function textDialog(modal) {
    dom.dlgText = textBox('ex-in', { 'data-modal': '1', maxlength: String(modal.max || 120) });
    dom.dlgText.value = modal.value;

    return frame(modal.title, [modal.hint ? h('p', '', modal.hint) : null, dom.dlgText], [cancelBtn(), button('ex-go', t('save'), 'savetext')]);
  }

  // The enlarged picture, over the whole screen.
  function drawZoom() {
    var isOpen = !!ui.modal && ui.modal.kind === 'zoom';

    look().show(dom.zoom, isOpen);
    look().img(dom.zoom.firstChild, isOpen ? ui.modal.src : '');
  }

  // ---------- drawing ----------

  function ensureSelected() {
    if (ui.selected && findRun(ui.selected)) return;
    var shown = sorted(runs().filter(matches));
    shown = shown.filter(function (run) { return run.pinned; }).concat(shown.filter(function (run) { return !run.pinned; }));
    ui.selected = view.inRun && findRun(view.inRun) ? view.inRun : shown.length ? shown[0].stem : runs().length ? runs()[0].stem : null;
    ui.pointKey = null;
  }

  // The detail (stats now, item counts, the game's snapshots, ending photos) is asked for again when the selected run
  // or its newest backup changes.
  function askDetail() {
    var run = selRun();
    if (!run || ui.tab !== 'saves') return;
    var newest = (run.backups || [])[0];
    var key = run.stem + '|' + (newest ? newest.id : '') + '|' + (run.backups || []).length + '|' + run.turn + '|' + run.day + '|' + run.clock;
    if (key === detailKey) return;
    detailKey = key;
    post(['detail', run.stem]);
  }

  // ---------- keyboard and typing ----------

  // The game sends keys to the page only while the plugin asks it to, so a text box tells the plugin when it has
  // focus. A redraw can drop a focused box without a blur, so the check waits a tick and looks at what has focus.
  function isTextBox(node) {
    return !!node && (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA' || (node.getAttribute && node.getAttribute('data-key'))) && !!node.closest && !!node.closest('#' + ROOT_ID);
  }

  function typing(isOn) {
    if (isOn === isTyping) return;
    isTyping = isOn;
    post(['typing', isOn ? '1' : '0']);
  }

  // Esc handled by the page; the plugin's own Esc for the same key press is ignored.
  function pageEsc(e) {
    e.preventDefault();
    e.stopPropagation();
    pageEscAt = Date.now();
  }

  // A key press as Unity's KeyCode name, or '' for a key the setting does not take.
  function keyCode(e) {
    var code = e.code || '';
    var m;
    if ((m = /^F(\d{1,2})$/.exec(code)) && +m[1] <= 15) return code;
    if ((m = /^Key([A-Z])$/.exec(code))) return m[1];
    if ((m = /^Digit(\d)$/.exec(code))) return 'Alpha' + m[1];
    if ((m = /^Numpad(\d)$/.exec(code))) return 'Keypad' + m[1];
    var named = { Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown', Pause: 'Pause', ScrollLock: 'ScrollLock', Backquote: 'BackQuote' };
    return named[code] || '';
  }

  function onKey(e) {
    var node = e.target;
    if (ui.isListening && node.getAttribute('data-key')) {
      listenKey(e, node);
      return;
    }
    if (e.key === 'Escape' && isTextBox(node)) {
      pageEsc(e);
      if (node.getAttribute('data-modal')) { closeModal(); return; }
      var name = node.getAttribute('data-find');
      if (name && ui[name]) { find(name, ''); return; }
      node.blur();
      return;
    }
    if (e.key === 'Enter' && node.tagName === 'INPUT') {
      e.preventDefault();
      if (node.getAttribute('data-modal')) { ACT.savetext(); return; }
      if (node.getAttribute('data-path')) { commitPath(node.getAttribute('data-path')); return; }
      node.blur();
    }
  }

  function listenKey(e, node) {
    e.preventDefault();
    if (e.key === 'Escape') {
      pageEsc(e);
      ui.isListening = false;
      node.blur();
      draw();
      return;
    }
    var name = e.key === 'Backspace' || e.key === 'Delete' ? 'None' : keyCode(e);
    if (!name) return;
    ui.isListening = false;
    node.blur();
    step(['set', 'Controls.BackupKey', encodeURIComponent(name)]);
    draw();
  }

  // Only the list under the search box is drawn again while it is typed in.
  function find(name, text) {
    ui[name] = text;
    ui.rows.saves = ui.rows.bin = FIRST;
    if (name === 'query') { drawFind(dom.find, text); drawList(); dom.list.scrollTop = 0; }
    else { drawFind(dom.binFind, text); drawBin(); dom.bin.scrollTop = 0; }
  }

  function onInput(e) {
    var node = e.target;
    if (node.getAttribute('data-find')) { find(node.getAttribute('data-find'), node.value); return; }
    if (node.getAttribute('data-note')) { drafts['note:' + node.sbStem] = node.value; return; }
    var id = node.getAttribute('data-set') || node.getAttribute('data-path');
    if (id) drafts['set:' + id] = node.value;
  }

  // A number or a note is sent once the box loses focus or Enter is pressed; nothing is sent when it did not change.
  function onChange(e) {
    var node = e.target;
    if (node.getAttribute('data-note')) {
      var run = findRun(node.sbStem);
      delete drafts['note:' + node.sbStem];
      if (run && node.value.trim() !== (run.note || '')) {
        run.note = node.value.trim();
        post(['runnote', run.stem, encodeURIComponent(run.note)]);
      }
      return;
    }
    var id = node.getAttribute('data-set');
    if (!id) return;
    delete drafts['set:' + id];
    if (node.value.trim() !== setting(id)) step(['set', id, encodeURIComponent(node.value.trim())]);
  }

  function commitPath(id) {
    var node = dom['path_' + id];
    if (!node) return;
    delete drafts['set:' + id];
    var value = node.value.trim();
    node.blur();
    if (value !== setting(id)) step(['set', id, encodeURIComponent(value)]);
  }

  // ---------- clicks ----------

  function closeModal() {
    ui.modal = null;
    draw();
  }

  function openModal(next) {
    ui.modal = next;
    draw();
  }

  function confirmStep(heading, body, labelText, parts) {
    openModal({ kind: 'confirm', title: heading, body: body, label: labelText, parts: parts });
  }

  function sendAndClose(parts) {
    ui.modal = null;
    step(parts);
    draw();
  }

  // How long the trash keeps things, as a sentence that follows "... goes to the trash."
  function trashNote() {
    return view.binDays > 0 ? counted('trashDays', view.binDays) : t('trashKeep');
  }

  function deleteSaveBody(run) {
    var total = (run.backups || []).length;
    var name = { bold: title(run) };
    var gone = total ? boldLine(counted('deleteSave', total, '{1}'), [null, name]) : boldLine(word('deleteSaveAlone'), [name]);
    var both = word('sentences').split('{0}').join('').split('{1}').join('');

    return gone.concat([both + trashNote()]);
  }

  function pickPoint(key) {
    ui.pointKey = key;
    ui.rows.points = FIRST;
    if (dom.run) dom.run.scroller.scrollTop = 0;
  }

  // The two halves of an argument such as "stem|id".
  function pair(arg) {
    return arg.split('|');
  }

  var ACT = {
    close: function () { post(['close']); },
    backdrop: function (arg, e) { if (e.target === dom.dlg) closeModal(); },
    mclose: function () { closeModal(); },
    tab: function (key) { ui.tab = key; ui.modal = null; ui.isListening = false; draw(); },
    clear: function (name) { find(name, ''); },
    filter: function (key) { ui.filter = key; ui.rows.saves = FIRST; dom.list.scrollTop = 0; draw(); },
    sorting: function () { ui.isSorting = !ui.isSorting; draw(); },
    sort: function (key) { ui.sortBy = key; ui.isSorting = false; dom.list.scrollTop = 0; draw(); },
    run: function (stem) { ui.selected = stem; ui.sub = 'backups'; ui.bkFilter = 'all'; pickPoint(null); draw(); },
    pt: function (key) { ui.pointKey = key; draw(); },
    sub: function (key) { ui.sub = key; ui.pointKey = null; ui.rows.points = FIRST; draw(); },
    bkfilter: function (key) { ui.bkFilter = key; ui.pointKey = null; ui.rows.points = FIRST; draw(); },
    sec: function (i) { ui.setSec = Number(i); dom.setsBox.scrollTop = 0; draw(); },
    autoset: function () { ui.tab = 'settings'; ui.setSec = 0; draw(); },
    newgame: function () { step(['newgame']); },
    gamelist: function () { step(['gamelist']); },
    folder: function () { post(['folder']); },
    runfolder: function () { if (ui.selected) post(['folder', ui.selected]); },
    openexports: function () { post(['folder', 'Exports']); },
    openimport: function () { post(['folder', 'Import']); },
    load: function () { var run = selRun(); if (run && !view.inRun) step(['load', run.file]); },
    backup: function () { if (ui.selected) step(['backup', ui.selected]); },
    duplicate: function () { if (ui.selected) step(['duplicate', ui.selected]); },
    runpin: function () { var run = selRun(); if (run) step(['runpin', run.stem, run.pinned ? '0' : '1']); },
    rename: function () {
      var run = selRun();
      if (run) openModal({ kind: 'text', title: t('renameTitle'), value: title(run), max: 60, parts: ['rename', run.stem], isRename: true });
    },
    delrun: function () {
      var run = selRun();
      if (run) confirmStep(t('deleteTitle'), deleteSaveBody(run), t('del'), ['delete', run.stem]);
    },
    export: function () { openModal({ kind: 'export', all: false, extras: true }); },
    exall: function () { ui.modal.all = !ui.modal.all; draw(); },
    exextras: function () { ui.modal.extras = ui.modal.extras === false; draw(); },
    doexport: function () { sendAndClose(['exportrun', ui.selected, ui.modal.all ? '1' : '0', ui.modal.extras !== false ? '1' : '0']); },
    import: function () { imports = null; openModal({ kind: 'import', file: null }); post(['importlist']); },
    importlist: function () { imports = null; ui.modal.file = null; draw(); post(['importlist']); },
    ipick: function (file) { ui.modal.file = file; draw(); },
    doimport: function () { if (ui.modal.file) sendAndClose(['importfile', ui.modal.file]); },
    cloud: function () { openModal({ kind: 'cloud' }); },
    dismiss: function () { if (ui.selected) sendAndClose(['dismiss', ui.selected]); },
    usebackup: function () { var run = selRun(); if (run && run.behind) sendAndClose(['restore', run.stem, run.behind.id]); },
    restore: function () { var p = currentPoint(); if (p && p.backup) openModal({ kind: 'restore', asNew: true }); },
    asnew: function (value) { ui.modal.asNew = value === '1'; draw(); },
    dorestore: function () {
      var run = selRun();
      var p = currentPoint();
      if (!run || !p || !p.backup) return;
      var asNew = isPlaying(run) || ui.modal.asNew !== false;
      sendAndClose([asNew ? 'copy' : 'restore', run.stem, p.backup.id]);
    },
    compare: function () { openModal({ kind: 'compare' }); },
    keep: function () { var p = currentPoint(); if (p && p.backup) step(['pin', ui.selected, p.backup.id, p.backup.pinned ? '0' : '1']); },
    ptnote: function () {
      var p = currentPoint();
      if (p && p.backup) openModal({ kind: 'text', title: t('noteTitle'), hint: t('noteHint'), value: p.backup.note || '', max: 200, parts: ['note', ui.selected, p.backup.id] });
    },
    ptexport: function () { var p = currentPoint(); if (p && p.backup) step(['export', ui.selected, p.backup.id]); },
    delpt: function () {
      var p = currentPoint();
      if (!p || !p.backup) return;
      confirmStep(t('removeTitle'), [sentences(t('removePoint', whereAt(p), kindName(p.kind)), trashNote())], t('del'), ['remove', ui.selected, p.backup.id]);
    },
    snapnew: function () { var p = currentPoint(); if (p && p.snap) sendAndClose(['snapnew', ui.selected, p.snap.file]); },
    savetext: function () {
      if (!ui.modal || ui.modal.kind !== 'text') return;
      var value = dom.dlgText.value.trim();
      if (ui.modal.isRename && !value) return;
      sendAndClose(ui.modal.parts.concat([encodeURIComponent(value)]));
    },
    confirm: function () { if (ui.modal && ui.modal.parts) sendAndClose(ui.modal.parts); },
    tg: function (id) { step(['set', id, isOn(id) ? 'false' : 'true']); },
    setpath: function (id) { commitPath(id); },
    listen: function () { ui.isListening = true; draw(); dom.key.focus(); },
    bringback: function (arg) { step(['bringback'].concat(pair(arg))); },
    binrundel: function (stem) {
      var run = (view.deleted || []).filter(function (r) { return r.stem === stem; })[0];
      confirmStep(t('deleteTitle'), [t('deleteForGood', run ? title(run) : stem)], t('deleteNow'), ['binrundel', stem]);
    },
    binback: function (arg) { step(['binback'].concat(pair(arg))); },
    bindel: function (arg) { step(['bindel'].concat(pair(arg))); },
    emptybin: function () { confirmStep(t('emptyTitle'), [t('emptyBody', size(tally.trash))], t('emptyBin', size(tally.trash)), ['binempty']); },
    // Only the pictures of backups come in two sizes.
    zoom: function (url) { var isShot = /\/shot\.jpg$/.test(url); openModal({ kind: 'zoom', src: isShot ? largeOf(url) : url, small: isShot ? url : '' }); }
  };

  function onClick(e) {
    if (isBusy) return;

    var node = e.target.closest('[data-act]');

    if (!node || node.disabled || !ACT[node.getAttribute('data-act')]) return;
    ACT[node.getAttribute('data-act')](node.getAttribute('data-arg'), e);
  }

  // ---------- the plugin's side ----------

  function parse(json) {
    try { return JSON.parse(json); } catch (e) { return null; }
  }

  function remove() {
    if (!dom) return;
    dom.root.parentNode.removeChild(dom.root);
    ['listMore', 'binMore'].forEach(function (name) { if (dom[name]) dom[name].stop(); });
    if (dom.run) dom.run.more.stop();
    dom = null;
  }

  function take(next) {
    view = next;
    tally = count();
    isBusy = false;
  }

  window.__slsavebackups = {
    open: function (json) {
      var next = parse(json);
      if (!next) return;
      remove();
      ui = freshUi();
      take(next);
      ui.selected = view.inRun || null;
      detail = null;
      detailKey = '';
      imports = null;
      drafts = {};
      isTyping = false;
      draw();
    },
    show: function (json) {
      var next = parse(json);
      if (!next || !dom) return;
      take(next);
      draw();
    },
    detail: function (json) {
      var next = parse(json);
      if (!next || !view) return;
      detail = next;
      if (next.stem === ui.selected && ui.tab === 'saves') draw();
    },
    imports: function (json) {
      var next = parse(json);
      if (!next || !view) return;
      imports = next;
      if (ui.modal && ui.modal.kind === 'import') draw();
    },
    close: function () {
      view = null;
      ui = freshUi();
      isBusy = false;
      isTyping = false;
      remove();
    },
    escape: function () {
      // The same Esc press the page already used in a text box.
      if (isBusy || Date.now() - pageEscAt < 250) return;
      if (isTextBox(document.activeElement)) {
        document.activeElement.blur();
        return;
      }
      if (ui.modal) {
        closeModal();
        return;
      }
      post(['close']);
    },
    // The step is over and nothing changed, so a number the plugin refused goes back to what it was.
    done: function () {
      isBusy = false;
      draw();
    }
  };

  // Runs once the Toolkit's page API is there: at once when its script ran first, else when it runs.
  (window.ExiledToolkitReady = window.ExiledToolkitReady || []).push(function (api) {
    etk = api;
    post(['ready']);
  });
})();
