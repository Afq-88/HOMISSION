/* KPTC design-system runtime.
   1) Replaces emoji pictographs with one consistent line-icon set (presentation only:
      no ids, handlers or data are touched; form values/options are left as data).
   2) Adds the governorate route strip to the public footer.
   3) When a page is opened on its own (outside the gateway), internal links still work. */
(function(){
  if (window.__kptcCore) return; window.__kptcCore = 1;

  var P = {
    check:'<path d="M20 6 9 17l-5-5"/>',
    x:'<path d="M18 6 6 18M6 6l12 12"/>',
    alert:'<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.3v.2"/>',
    clip:'<rect x="8" y="2.5" width="8" height="4" rx="1"/><path d="M16 4.5h2a2 2 0 0 1 2 2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2M8.5 12h7M8.5 16h5"/>',
    bus:'<rect x="4" y="3" width="16" height="14.5" rx="2.5"/><path d="M4 10.5h16M8 3v7.5M16 3v7.5M7.5 14h1M15.5 14h1M6.5 17.5V20M17.5 17.5V20"/>',
    chart:'<path d="M3.5 20.5h17M6.5 20.5V12M11 20.5V5M15.5 20.5v-6M20 20.5V9"/>',
    money:'<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
    card:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    wrench:'<path d="M14.7 6.3a4.5 4.5 0 0 0-5.6 5.6L3 18l3 3 6.1-6.1a4.5 4.5 0 0 0 5.6-5.6l-2.7 2.7-2.5-.5-.5-2.5z"/>',
    download:'<path d="M12 3v12M7 10l5 5 5-5M4 20.5h16"/>',
    upload:'<path d="M12 20V8M7 13l5-5 5 5M4 3.5h16"/>',
    phone:'<path d="M21.5 16.6v3a2 2 0 0 1-2.2 2A19.5 19.5 0 0 1 2.4 4.7 2 2 0 0 1 4.4 2.5h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.4 10.3a16 16 0 0 0 5.3 5.3l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="m20.5 20.5-4.8-4.8"/>',
    pin:'<path d="M12 21.5s-7-6.3-7-11.8a7 7 0 0 1 14 0c0 5.5-7 11.8-7 11.8z"/><circle cx="12" cy="9.6" r="2.5"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
    cal:'<rect x="3" y="4.5" width="18" height="16.5" rx="1.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>',
    map:'<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 13.8a6.5 6.5 0 0 1 3.5 6.2"/>',
    mobile:'<rect x="6.5" y="2.5" width="11" height="19" rx="2"/><path d="M11 18h2"/>',
    edit:'<path d="M4 20h4.5L19.5 9 15 4.5 4 15.5z"/><path d="m13 6.5 4.5 4.5"/>',
    building:'<path d="M4.5 21V4.5A1.5 1.5 0 0 1 6 3h8a1.5 1.5 0 0 1 1.5 1.5V21M15.5 9h3a1.5 1.5 0 0 1 1.5 1.5V21M3 21h18M8 7h4M8 11h4M8 15h4"/>',
    eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    mega:'<path d="M3.5 10v4a1 1 0 0 0 1 1H7l7 4.5v-15L7 9H4.5a1 1 0 0 0-1 1zM7 15l1 5h2.5M18 8.5a5 5 0 0 1 0 7"/>',
    doc:'<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5"/>',
    crown:'<path d="M3 7.5 7 12l5-7 5 7 4-4.5-1.8 11H4.8z"/><path d="M5 21h14"/>',
    refresh:'<path d="M20 11.5A8 8 0 0 0 5.4 7M4 3.5V8h4.5M4 12.5A8 8 0 0 0 18.6 17M20 20.5V16h-4.5"/>',
    bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z"/>',
    bolt:'<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
    mosque:'<path d="M12 2.5v2M7.5 11.5C7.5 8 12 6.5 12 4.5c0 2 4.5 3.5 4.5 7M6 11.5h12M4 21V9.5M20 21V9.5M3 21h18M6 11.5V21M18 11.5V21M10 21v-3.5a2 2 0 0 1 4 0V21"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9 2.5h6"/>',
    store:'<path d="M4 10.5V21h16V10.5M2.8 10.5 4.5 4h15l1.7 6.5zM9.5 21v-5.5h5V21"/>',
    chat:'<path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 21l1.4-4.6A8.5 8.5 0 1 1 20.5 12z"/>',
    bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15.5 6 9M10 21a2.2 2.2 0 0 0 4 0"/>',
    home:'<path d="m3 11 9-7.5 9 7.5"/><path d="M5.5 9V21h13V9M10 21v-6h4v6"/>',
    cpu:'<rect x="5.5" y="5.5" width="13" height="13" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2.5v3M15 2.5v3M9 18.5v3M15 18.5v3M2.5 9h3M2.5 15h3M18.5 9h3M18.5 15h3"/>',
    truck:'<path d="M2.5 17V6h11v11M13.5 9.5h4L21 13v4h-2"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/><path d="M8.5 17.5h6"/>',
    gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    box:'<path d="M21 7.5 12 3 3 7.5v9L12 21l9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    lock:'<rect x="4.5" y="10.5" width="15" height="10.5" rx="1.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 14.5v2.5"/>',
    unlock:'<rect x="4.5" y="10.5" width="15" height="10.5" rx="1.5"/><path d="M8 10.5V7a4 4 0 0 1 7.6-1.7M12 14.5v2.5"/>',
    star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4l-5.6 2.9 1.1-6.2L3 9.7l6.2-.9z"/>',
    save:'<path d="M5 3h11.5L20 6.5V21H5z"/><path d="M8 3v5h7M8 21v-7h8v7"/>',
    plane:'<path d="M21 3.5 3 10.5l6.5 2.5L12 20l3-6 6-10.5zM9.5 13 21 3.5"/>',
    bank:'<path d="m3 9.5 9-6 9 6zM5 9.5V18M9.5 9.5V18M14.5 9.5V18M19 9.5V18M3 21h18M4 18h16"/>',
    trash:'<path d="M4 6.5h16M9.5 6.5V3.5h5v3M6 6.5 7 21h10l1-14.5M10 11v6M14 11v6"/>',
    ticket:'<path d="M3 6h18v3.5a2.5 2.5 0 0 0 0 5V18H3v-3.5a2.5 2.5 0 0 0 0-5z"/><path d="M14.5 6v12" stroke-dasharray="2 2"/>',
    siren:'<path d="M7 18v-5.5a5 5 0 0 1 10 0V18M4.5 21h15v-3h-15zM12 2.5v2M4.5 6.5l1.5 1M19.5 6.5 18 7.5"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    seat:'<path d="M7 3.5v9.5h9.5M7 13l-1.5 7.5M16.5 13l1.5 7.5M7 17h10"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    food:'<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.2 1-3.5 4-3.5 8.5H17"/>',
    shield:'<path d="M12 3 4.5 6v5.5c0 5 3.3 8.3 7.5 9.5 4.2-1.2 7.5-4.5 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
    crane:'<path d="M5 21V5.5l10-3V21M5 5.5h15V9M18 9v4.5M3 21h14M8.5 9h3M8.5 13h3"/>',
    brush:'<path d="M14 4 20 10l-9.5 9.5H4.5v-6z"/><path d="m12 6 6 6"/>',
    car:'<path d="M4.5 16.5h15V12l-2-5.5h-11L4.5 12zM3 12h18"/><circle cx="8" cy="16.5" r="1.8"/><circle cx="16" cy="16.5" r="1.8"/>',
    book:'<path d="M3.5 4.5h6a2.5 2.5 0 0 1 2.5 2.5v13.5a2 2 0 0 0-2-2H3.5zM20.5 4.5h-6A2.5 2.5 0 0 0 12 7v13.5a2 2 0 0 1 2-2h6.5z"/>',
    hourglass:'<path d="M6 2.5h12M6 21.5h12M7 2.5c0 5 10 5.5 10 9.5s-10 4.5-10 9.5M17 2.5c0 5-10 5.5-10 9.5s10 4.5 10 9.5"/>',
    bag:'<path d="M5 8h14l-1.2 13H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    down:'<path d="M12 4v16M6 14l6 6 6-6"/>',
    up:'<path d="M12 20V4M6 10l6-6 6 6"/>',
    stop:'<path d="M12 21.5V10M7.5 2.5h9v7.5h-9zM9 21.5h6M10 5.5h4"/>',
    folder:'<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    medical:'<path d="M4.5 21V5h15v16M3 21h18M12 8.5v6M9 11.5h6"/>',
    medal:'<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 5 2-5h4l-2.5 7.5M12 12.8v4.4"/>',
    school:'<path d="M3 21V10l9-6 9 6v11M3 21h18M9.5 21v-5h5v5M12 4v3"/>',
    tire:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>',
    receipt:'<path d="M5.5 2.5h13v19l-2.6-1.8-2.2 1.8-2.2-1.8-2.2 1.8-2.2-1.8-1.6 1.8z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.8 12.2 9.7-9.7M17 6l3 3M14.5 8.5l2 2"/>',
    flag:'<path d="M5 21.5V3.5M5 4h13l-2.5 4.5L18 13H5"/>',
    camera:'<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.8"/>',
    attach:'<path d="m20.5 11.5-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>',
    coffee:'<path d="M4 8.5h13V14a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M12 2.5v3"/>',
    bed:'<path d="M3 20V5.5M3 14.5h18V20M3 10.5h6.5v4M21 14.5v-1.5a3.5 3.5 0 0 0-3.5-3.5h-8"/>',
    cart:'<circle cx="9" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/><path d="M2.5 3.5h3l2.3 11.5h11l2-8H6.3"/>',
    battery:'<rect x="2.5" y="7" width="16.5" height="10" rx="1.5"/><path d="M21.5 10.5v3M6 10v4M9.5 10v4"/>',
    moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    door:'<path d="M5.5 21V3h11v18M3 21h16.5M13 12.5v.5"/>',
    snow:'<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
    idcard:'<rect x="2.5" y="5" width="19" height="14" rx="1.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16a3 3 0 0 1 6 0M14 10h4.5M14 13.5h3"/>',
    signal:'<path d="M4.5 11.5a11 11 0 0 1 15 0M7.8 14.8a6.4 6.4 0 0 1 8.4 0M12 18.5v.3"/>',
    screen:'<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8 20.5h8M12 16.5v4"/>',
    fuel:'<path d="M4 21V4.5A1.5 1.5 0 0 1 5.5 3h6A1.5 1.5 0 0 1 13 4.5V21M3 21h11.5M4 9.5h9M13 10.5h2a2 2 0 0 1 2 2V16a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
    link:'<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1 1M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1-1"/>',
    pause:'<path d="M9 5v14M15 5v14"/>',
    glasses:'<circle cx="6.5" cy="15" r="3.5"/><circle cx="17.5" cy="15" r="3.5"/><path d="M10 15h4M3 15l1.5-7M21 15l-1.5-7"/>',
    drop:'<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9.5 9"/>',
    gift:'<rect x="3" y="8" width="18" height="4.5"/><path d="M5 12.5V21h14v-8.5M12 8v13M12 8C10 4 6.5 4 6.5 6.3S10 8 12 8c2 0 5.5 0 5.5-1.7S14 4 12 8z"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    tag:'<path d="M3 3h8.5l9.5 9.5-8.5 8.5L3 11.5z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
    diamond:'<path d="M6.5 3.5h11l3.5 5.5-9 12-9-12z"/><path d="M3 9h18M9.5 3.5 12 9l2.5-5.5M12 9v12"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 0 1 4.8.8c0 1.7-2.4 2.2-2.4 4M12 17v.3"/>',
    send:'<path d="M20.5 3.5 3.5 10.5l7 3 3 7z"/><path d="m10.5 13.5 4-4"/>',
    flagkw:'<path d="M5 21.5V3.5M5 4h14v9H5"/><path d="M5 4l3.5 4.5L5 13"/>',
    square:'<rect x="4.5" y="4.5" width="15" height="15" rx="1"/>'
  };

  // emoji → icon name ; null = decorative, removed ; "dot:x" = coloured status dot
  var E = {
    '✅':'check|ok','📠':'doc','☎':'phone','🗓':'cal','💱':'money','❌':'x|bad','⚠':'alert|warn','📋':'clip','🚌':'bus','🚍':'bus','🚐':'bus','📊':'chart','💰':'money','💵':'money','💸':'money',
    '💳':'card','🔧':'wrench','🔩':'wrench','🛠':'wrench','📥':'download','📤':'upload','📞':'phone','🔍':'search','🔎':'search','📍':'pin','📌':'pin',
    '📧':'mail','📬':'mail','📭':'mail','📅':'cal','📆':'cal','🗺':'map','👤':'user','👥':'users','🧑':'user','👔':'user','👷':'user','👶':'user','📱':'mobile','🍎':'mobile',
    '✏':'edit','📝':'doc','📄':'doc','🏢':'building','🏙':'building','🏭':'building','🏨':'building','🏬':'store','👁':'eye','📢':'mega','👑':'crown',
    '🔄':'refresh','🔁':'refresh','💡':'bulb','⚡':'bolt','🔥':'bolt','🕌':'mosque','☪':'mosque','🕐':'clock','⏰':'clock','📈':'trend','🚀':'trend','⏱':'timer',
    '🏪':'store','💬':'chat','🔔':'bell','🏠':'home','🧠':'cpu','🤖':'cpu','🚛':'truck','⚙':'gear','📦':'box','🔒':'lock','🔐':'lock','🔓':'unlock',
    '⭐':'star','🌟':'star','🆕':'star','💾':'save','✈':'plane','🏦':'bank','🏛':'bank','🗑':'trash','🎫':'ticket','🎟':'ticket','🚨':'siren',
    '🌐':'globe','🌍':'globe','💺':'seat','🪑':'seat','🎯':'target','🍽':'food','🍔':'food','🥧':'food','🥤':'food','🛡':'shield','🏗':'crane','🎨':'brush',
    '🚗':'car','🚙':'car','🛻':'car','📖':'book','📚':'book','⏳':'hourglass','⌛':'hourglass','🛍':'bag','👜':'bag','🎒':'bag','👛':'bag','⬇':'down','👇':'down',
    '⬆':'up','🔝':'up','🚉':'stop','🚏':'stop','📁':'folder','🏥':'medical','💊':'medical','🦷':'medical','🏆':'medal','🥇':'medal','🥈':'medal','🥉':'medal',
    '🏫':'school','🎓':'school','🛞':'tire','🧾':'receipt','🔑':'key','🗝':'key','🏁':'flag','📸':'camera','📷':'camera','🎥':'camera','📎':'attach',
    '☕':'coffee','🛏':'bed','🛒':'cart','🔋':'battery','🌙':'moon','☀':'sun','🏖':'sun','🚪':'door','❄':'snow','🛂':'idcard','📡':'signal','📶':'signal',
    '🖥':'screen','💻':'screen','📺':'screen','⛽':'fuel','🛢':'fuel','🔗':'link','⏸':'pause','👓':'glasses','🚿':'drop','🧭':'compass','🖼':'image',
    '🎁':'gift','➕':'plus','🏷':'tag','💎':'diamond','❓':'help','💥':'alert','📐':'square','🔲':'square','🅿':'square',
    '🔴':'dot:bad','🟥':'dot:bad','🟡':'dot:warn','🟢':'dot:ok','🟩':'dot:ok','🔵':'dot:info','🟦':'dot:info',
    '👋':null,'😊':null,'😔':null,'🤔':null,'🎉':null,'✨':null,'💛':null,'🌸':null,'💐':null,'🙏':null,'👆':null,'💪':null,'💨':null
  };
  var FLAG = /(?:\uD83C[\uDDE6-\uDDFF]){2}/;
  var RX = /(?:\uD83C[\uDDE6-\uDDFF]){2}|(?:[⌀-⏿☀-✒✔✖✘-➣➥-➿⬀-⯿]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDEFF])️?/g;
  var SKIP = {SCRIPT:1,STYLE:1,TEXTAREA:1,OPTION:1,TITLE:1,NOSCRIPT:1,svg:1,SVG:1,CODE:1,PRE:1};

  function icon(ch){
    var k = FLAG.test(ch) ? 'flagkw' : E[ch.replace('️','')];
    if (k === null) return null;
    if (k === undefined) return document.createTextNode(ch);
    if (k.indexOf('dot:') === 0){ var d=document.createElement('i'); d.className='ki-dot d-'+k.slice(4); d.setAttribute('aria-hidden','true'); return d; }
    var p = k.split('|'), i = document.createElement('i');
    i.className = 'ki' + (p[1] ? ' ki-'+p[1] : '');
    i.setAttribute('aria-hidden','true');
    i.innerHTML = '<svg viewBox="0 0 24 24">' + (P[p[0]]||P.square) + '</svg>';
    return i;
  }
  var ARD = /[\u0660-\u0669\u06F0-\u06F9]/;
  function swapText(t){
    var v = t.nodeValue;
    if (v && ARD.test(v) && window.KPTC && t.parentNode && !SKIP[t.parentNode.nodeName]) { v = KPTC.latin(v); t.nodeValue = v; }
    RX.lastIndex = 0;
    if (!v || !RX.test(v)) return;
    var par = t.parentNode; if (!par || SKIP[par.nodeName] || (par.closest && par.closest('svg,textarea,[contenteditable],.ki'))) return;
    var f = document.createDocumentFragment(), last = 0, changed = false; RX.lastIndex = 0; var m;
    while ((m = RX.exec(v))){
      if (m.index > last) f.appendChild(document.createTextNode(v.slice(last, m.index)));
      var n = icon(m[0]);
      if (n && n.nodeType === 1){ f.appendChild(n); changed = true; }
      else if (n) f.appendChild(n);                       // unmapped pictograph: left as it is
      else { changed = true; if (v.charAt(m.index + m[0].length) === ' ') RX.lastIndex++; }   // decoration removed, with its trailing space
      last = RX.lastIndex;
    }
    if (!changed) return;   // nothing to swap: never re-insert identical text (it would re-trigger the observer forever)
    if (last < v.length) f.appendChild(document.createTextNode(v.slice(last)));
    par.replaceChild(f, t);
  }
  function walk(root){
    if (root.nodeType === 3) return swapText(root);
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(swapText);
    // presentation-only attributes
    root.querySelectorAll && root.querySelectorAll('[placeholder],[title]').forEach(function(el){
      ['placeholder','title'].forEach(function(a){ var v = el.getAttribute(a); if (v){ RX.lastIndex=0; if (RX.test(v)) el.setAttribute(a, v.replace(RX,'').replace(/^\s+/,'')); } });
    });
    root.querySelectorAll && root.querySelectorAll('option').forEach(function(o){ RX.lastIndex=0; if (RX.test(o.text) && !o.hasAttribute('value')) { o.value = o.value; o.text = o.text.replace(RX,'').replace(/^\s+/,''); } });
  }

  function footerStrip(){
    var f = document.querySelector('.k2-foot .k2-w, body > footer > .wrap');
    if (!f || f.querySelector('.kp-strip')) return;
    var s = document.createElement('div'); s.className = 'kp-strip'; s.setAttribute('aria-hidden','true');
    ['العاصمة','حولي','الفروانية','مبارك الكبير','الأحمدي','الجهراء'].forEach(function(g){ var e=document.createElement('span'); e.textContent=g; s.appendChild(e); });
    f.insertBefore(s, f.firstChild);
  }

  var MAP = {"KPTC_Executive_Landing.html":"exec","KPTC_Home.html":"home","KPTC_Routes.html":"routes","KPTC_Subscriptions.html":"subs","KPTC_Umrah.html":"umrah","KPTC_VIP.html":"vip","KPTC_Winch.html":"winch","KPTC_Workshop.html":"workshop","KPTC_LostFound.html":"lost","KPTC_Advertising.html":"ads","KPTC_AI_Assistant.html":"assistant","KPTC_Admin_Dashboard_v3.html":"siteadmin","KPTC_Board.html":"board","KPTC_OrgStructure.html":"org","KPTC_Admin_AI.html":"adminai","KPTC_Portal.html":"portal","KPTC_RealEstate.html":"realestate","KPTC_RE_AI.html":"reai","KPTC_RE_Client.html":"reclient","KPTC_Client_Portal.html":"tenant","KPTC_Website_Prototype.html":"home","KPTC_Subscriptions_v2.html":"subs","KPTC_Account.html":"account","KPTC_Media.html":"media","KPTC_Tenders.html":"tenders","KPTC_Careers.html":"careers","KPTC_SiteAdmin.html":"siteadmin","KPTC_PDI.html":"pdi"};
  function standalone(){
    if (window.parent !== window){
      document.addEventListener('click', function(e){
        var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
        var h = a.getAttribute('href').split('#')[0].split('/').pop();
        if (MAP[h]){ e.preventDefault(); try { parent.postMessage({kptcNav: MAP[h]}, '*'); } catch(x){} }
      });
      return;
    }
    // inside the gateway, the page posts kptcNav to the parent; on its own, go through the gateway
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var raw = a.getAttribute('href'), h = raw.split('#')[0].split('/').pop(), hash = raw.split('#')[1];
      if (!MAP[h]) return;
      e.preventDefault();
      var own = location.pathname.split('/').pop().replace('.html','');
      if (MAP[h] === own && hash){ var t = document.getElementById(hash); if (t) t.scrollIntoView({behavior:'smooth'}); return; }
      location.href = '../index.html#/' + MAP[h];
    });
  }


  /* ---- motion & workflow helpers ---------------------------------------- */
  function countUp(){
    // only static display figures that no page script reads back
    var els = document.querySelectorAll('.fx-line b, .kp-stats .hstat-num, .kp-stats .hnum-val, .kp-stats .hstat-val');
    if (!els.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (!e.isIntersecting) return; io.unobserve(e.target); run(e.target); }); }, {threshold:.6});
    function run(el){
      var txt = el.textContent, m = txt.match(/^(\D*)([\d,]+)(.*)$/); if (!m || el.children.length) return;
      var end = parseInt(m[2].replace(/,/g,''),10); if (!(end > 9) || /^(19|20)\d\d$/.test(m[2])) return;   // never count a year
      var comma = m[2].indexOf(',') > -1, t0 = performance.now(), dur = 900;
      (function tick(t){
        var k = Math.min(1,(t - t0)/dur), v = Math.round(end * (1 - Math.pow(1-k,3)));
        el.textContent = m[1] + (comma ? v.toLocaleString('en-US') : v) + m[3];
        if (k < 1) requestAnimationFrame(tick); else el.textContent = txt;
      })(t0);
    }
    els.forEach(function(el){ io.observe(el); });
  }
  function backToTop(){
    if (!document.querySelector('.k2-foot, body > footer')) return;
    var b = document.createElement('button'); b.className = 'kp-top'; b.type = 'button'; b.setAttribute('aria-label','العودة إلى أعلى الصفحة');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
    b.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
    document.body.appendChild(b);
    var tick = false;
    window.addEventListener('scroll', function(){ if (tick) return; tick = true; requestAnimationFrame(function(){ b.classList.toggle('on', window.scrollY > 700); tick = false; }); }, {passive:true});
  }
  function lineBus(){
    document.querySelectorAll('.network .stops').forEach(function(list){
      var bus = document.createElement('i'); bus.className = 'kp-linebus'; bus.setAttribute('aria-hidden','true'); list.appendChild(bus);
      list.querySelectorAll('li').forEach(function(li){
        li.addEventListener('mouseenter', function(){ bus.style.top = (li.offsetTop - 8) + 'px'; bus.style.opacity = 1; });
      });
      list.addEventListener('mouseleave', function(){ bus.style.opacity = 0; });
    });
  }
  function gatewayKeys(){
    // inside the gateway the page has keyboard focus; hand presentation shortcuts up to it
    if (window.parent === window) return;
    document.addEventListener('keydown', function(e){
      var msg = null;
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) msg = {kptcPalette:1};
      else if (e.altKey && e.key === 'ArrowLeft') msg = {kptcStep:1};
      else if (e.altKey && e.key === 'ArrowRight') msg = {kptcStep:-1};
      if (!msg) return;
      e.preventDefault(); try { parent.postMessage(msg, '*'); } catch(x){}
    });
  }


  function homeExtras(){
    var hero = document.querySelector('main > section.hero'); if (!hero) return;
    if (!hero.hasAttribute('data-street')){ var road = document.createElement('div'); road.className = 'hero-road'; road.setAttribute('aria-hidden','true'); road.innerHTML = '<i></i>'; hero.appendChild(road); }
    var sw = document.getElementById('swap'), f = document.getElementById('finder');
    if (sw && f) sw.addEventListener('click', function(){ f.classList.remove('swapped'); void f.offsetWidth; f.classList.add('swapped'); });
  }


  function forms(){
    // forms that point at another page (the home trip finder) go through the same routing as links
    document.addEventListener('submit', function(e){
      var f = e.target, act = (f.getAttribute && f.getAttribute('action') || '').split('/').pop().split('#')[0];
      if (!MAP[act]) return;
      e.preventDefault();
      f.classList.add('kp-punched');
      setTimeout(function(){
        f.classList.remove('kp-punched');
        if (window.parent !== window) { try { parent.postMessage({kptcNav: MAP[act]}, '*'); } catch(x){} }
        else location.href = '../index.html#/' + MAP[act];
      }, 420);
    });
  }


  /* ---- site chrome: links to the new sections, account button, page visibility ---- */
  var OWN = location.pathname.split('/').pop().replace('.html','');
  function link(href, text, cls){ var a = document.createElement('a'); a.href = href; a.textContent = text; if (cls) a.className = cls; return a; }
  function chrome(){
    var K = window.KPTC; if (!K) return;
    var util = document.querySelector('.k2-util .k2-ul, .util .util-l');
    if (util && !util.querySelector('.kp-hot')){
      // rebuilt utility bar: hotline · quiet links · staff door (the language switch stays where it is)
      util.innerHTML = '<a class="kp-hot" href="tel:1880001"><i class="ki" aria-hidden="true"><svg viewBox="0 0 24 24">' + P.phone + '</svg></i><span>الخط الساخن</span><b>1880001</b></a>' +
        '<nav class="kp-ulinks" aria-label="روابط الشركة"><a class="kp-xl" href="KPTC_Media.html">المركز الإعلامي</a><a class="kp-xl" href="KPTC_Tenders.html">المناقصات</a><a class="kp-xl" href="KPTC_Careers.html">الوظائف</a></nav>';
      var staff = link('KPTC_Portal.html', 'بوابة الموظفين', 'kp-staff');
      staff.insertAdjacentHTML('afterbegin', '<i class="ki" aria-hidden="true"><svg viewBox="0 0 24 24">' + P.idcard + '</svg></i>');
      util.parentNode.insertBefore(staff, util.nextSibling);
    }
    var act = document.querySelector('.k2-act, header .h-actions');
    if (act && !act.querySelector('.kp-acct')){
      var ghost = act.querySelector('.k2-btn-ghost, .btn-ghost'), u = K.user(), w = u && K.wallet();
      var b = link('KPTC_Account.html', '', (ghost ? ghost.className : 'k2-btn k2-btn-ghost') + ' kp-acct');
      var paint = function(){ var u = K.user(), w = u && K.wallet(), h = (u && u.photo ? K.avatar('user', u.id, 'kp-av-s') : '<i class="ki" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></i>') + (u ? '<span>' + K.esc(u.name.split(' ')[0]) + '</span><b>' + K.money(w.balance) + '</b>' : '<span>حسابي</span>'); if (b.getAttribute('data-h') !== h){ b.setAttribute('data-h', h); b.innerHTML = h; } };
      paint(); K.onChange(paint);
      if (ghost && /Portal/.test(ghost.getAttribute('href')||'')) ghost.replaceWith(b); else act.insertBefore(b, act.firstChild);
    }
    var panel = document.querySelector('.k2-panel, .drawer .panel');
    if (panel && !panel.querySelector('.kp-xl')){
      [['KPTC_Account.html','حسابي ومحفظتي'],['KPTC_Board.html','مجلس الإدارة'],['KPTC_OrgStructure.html','الهيكل التنظيمي'],['KPTC_PDI.html','فحص PDI'],['KPTC_Media.html','المركز الإعلامي'],['KPTC_Tenders.html','المناقصات'],['KPTC_Careers.html','الوظائف']].forEach(function(x){ panel.appendChild(link(x[0], x[1], 'kp-xl')); });
      panel.querySelectorAll('a[href="KPTC_Portal.html"]').forEach(function(x){ x.remove(); });
      var st2 = link('KPTC_Portal.html', 'بوابة الموظفين', 'kp-staff'); panel.appendChild(st2);
    }
    var cols = document.querySelectorAll('.k2-fg > div ul, .f-grid > div ul'), last = cols[cols.length-1];
    if (last && !last.querySelector('.kp-xl')){
      [['KPTC_Board.html','مجلس الإدارة'],['KPTC_OrgStructure.html','الهيكل التنظيمي'],['KPTC_PDI.html','فحص ما قبل التسليم PDI'],['KPTC_Media.html','المركز الإعلامي'],['KPTC_Tenders.html','المناقصات'],['KPTC_Careers.html','الوظائف']].forEach(function(x){ var li = document.createElement('li'); li.appendChild(link(x[0], x[1], 'kp-xl')); last.appendChild(li); });
    }
    visibility();
    fitNav();
  }
  /* the main menu always fits: whatever does not fit the bar (and the pages that never had a slot) go under «المزيد» */
  var EXTRA_NAV = [['KPTC_LostFound.html','المفقودات','lost'],['KPTC_PDI.html','فحص PDI','pdi'],['KPTC_Board.html','مجلس الإدارة','board'],['KPTC_OrgStructure.html','الهيكل التنظيمي','org']];
  function fitNav(){
    var nav = document.querySelector('.k2-nav'); if (!nav) return;
    var K = window.KPTC, hide = function(id){ try { return K && K.pageState(id) === 'off'; } catch(x){ return false; } };
    var old = nav.querySelector('.kp-more'); if (old){ [].slice.call(old.querySelectorAll('.kp-more-p a[data-own]')).forEach(function(a){ a.removeAttribute('data-own'); nav.insertBefore(a, old); }); old.remove(); }
    if (getComputedStyle(nav).display === 'none') return;
    var here = (location.pathname.split('/').pop() || '').replace('.html', '');
    var more = document.createElement('div'); more.className = 'kp-more'; more.innerHTML = '<button type="button" class="kp-more-b" aria-haspopup="true" aria-expanded="false">المزيد <i aria-hidden="true"></i></button><div class="kp-more-p" role="menu"></div>';
    var panel = more.querySelector('.kp-more-p'), pagesIn = [].map.call(nav.querySelectorAll(':scope > a'), function(a){ return a.getAttribute('href'); });
    EXTRA_NAV.forEach(function(x){ if (hide(x[2]) || pagesIn.indexOf(x[0]) > -1) return; var a = document.createElement('a'); a.href = x[0]; a.textContent = x[1]; if (x[2] === here) a.setAttribute('aria-current', 'page'); panel.appendChild(a); });
    nav.appendChild(more);
    var items = [].slice.call(nav.querySelectorAll(':scope > a')), guard = 40;
    while (nav.scrollWidth > nav.clientWidth + 1 && items.length > 1 && guard--){ var it = items.pop(); if (it.hasAttribute('aria-current')){ if (!items.length) break; var prev = items.pop(); items.push(it); it = prev; } it.setAttribute('data-own', '1'); panel.insertBefore(it, panel.firstChild); }
    if (!panel.children.length){ more.remove(); return; }
    if (panel.querySelector('[aria-current]')) more.querySelector('.kp-more-b').classList.add('cur');
    var btn = more.querySelector('.kp-more-b');
    btn.addEventListener('click', function(e){ e.stopPropagation(); var o = more.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
    document.addEventListener('click', function(e){ if (!more.contains(e.target)){ more.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ more.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }
  var fitT = null; window.addEventListener('resize', function(){ clearTimeout(fitT); fitT = setTimeout(fitNav, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(fitNav, 50); });
  var HOME_SECTIONS = {ticker:'.kx-ticker', tasks:'.kx-tasks', facts:'.facts', services:'#services', calc:'#calc', fares:'#fares', steps:'.kx-steps-sec', umrah:'.kx-umrah', sos:'.sos', biz:'#business', app:'.block.app', close:'.kx-close', contact:'#contact'};
  var tickerDefault = null;
  function visibility(){
    var K = window.KPTC, S = K.site(), preview = /[?&]preview=1/.test(location.search);
    // links to hidden pages disappear everywhere
    document.querySelectorAll('a[href]').forEach(function(a){
      var id = MAP[a.getAttribute('href').split('#')[0].split('/').pop()]; if (!id) return;
      var off = K.pageState(id) === 'off';
      a.classList.toggle('kp-off', off);
      var li = a.parentNode && a.parentNode.tagName === 'LI' && a.parentNode.children.length === 1 ? a.parentNode : null;
      if (li) li.classList.toggle('kp-off', off);
    });
    // main navigation: order, presence, label and badge come from the studio
    var nav = document.querySelector('.k2-nav, header nav.main');
    if (nav){
      // un-fold «المزيد» first so order, labels and badges apply to every item; fitNav() folds again below
      var oldMore = nav.querySelector('.kp-more'); if (oldMore){ [].slice.call(oldMore.querySelectorAll('.kp-more-p a[data-own]')).forEach(function(x){ x.removeAttribute('data-own'); nav.insertBefore(x, oldMore); }); oldMore.remove(); }
      var items = {}; nav.querySelectorAll('a[href]').forEach(function(a){ var id = MAP[a.getAttribute('href').split('#')[0].split('/').pop()]; if (id){ items[id] = a; if (!a.hasAttribute('data-label')) a.setAttribute('data-label', a.textContent.trim()); } });
      var anchor = nav.querySelector('a[href^="#"]');
      var want = (S.navOrder || []).map(function(id){ return items[id]; }).filter(Boolean), kidsA = [].slice.call(nav.children), ix = anchor ? kidsA.indexOf(anchor) : kidsA.length, curSeq = kidsA.slice(Math.max(0, ix - want.length), ix);
      if (want.length && !(curSeq.length === want.length && curSeq.every(function(n, i){ return n === want[i]; }))) want.forEach(function(a){ if (anchor) nav.insertBefore(a, anchor); else nav.appendChild(a); });
      Object.keys(items).forEach(function(id){
        var a = items[id], p = S.pages[id] || {};
        if (p.nav === false) a.classList.add('kp-off');
        var b = a.querySelector('.kp-navb'), lab = p.label || a.getAttribute('data-label');
        if (a.firstChild.nodeValue !== lab) a.firstChild.nodeValue = lab;
        if (p.badge){ if (!b){ b = document.createElement('em'); b.className = 'kp-navb'; a.appendChild(b); } if (b.textContent !== p.badge) b.textContent = p.badge; } else if (b) b.remove();
      });      try { fitNav(); } catch(x){}
    }
    // home sections and ticker
    if (OWN === 'home'){
      Object.keys(HOME_SECTIONS).forEach(function(k){ var el = document.querySelector(HOME_SECTIONS[k]); if (el) el.classList.toggle('kp-off', S.home[k] === false); });
      var run = document.getElementById('kxRun');
      if (run){
        if (tickerDefault === null) tickerDefault = run.innerHTML;
        var want = S.ticker && S.ticker.length ? S.ticker.map(function(t){ return '<a href="#contact">' + K.esc(t) + '</a>'; }).join('') : null, html = want ? want + want : tickerDefault;
        if (run.getAttribute('data-src') !== (want || 'default')){ run.innerHTML = html; run.setAttribute('data-src', want || 'default'); }
      }
    }
    document.querySelectorAll('.kp-ask, .kp-fab').forEach(function(e){ e.classList.toggle('kp-off', S.assistant === false); });
    // notice bar
    var n = K.db().notice, bar = document.querySelector('.kp-notice'), chrome = document.querySelector('.k2-head, body > header');
    if (n && n.on && n.text && chrome){
      if (!bar){ bar = document.createElement('a'); bar.className = 'kp-notice'; document.body.insertBefore(bar, document.body.firstChild); }
      bar.textContent = n.text; bar.setAttribute('data-tone', n.tone || 'yellow');
      if (n.link) bar.setAttribute('href', n.link); else bar.removeAttribute('href');
    } else if (bar) bar.remove();
    // the page itself
    var st = K.pageState(OWN), gate = document.querySelector('.kp-closed'), p = S.pages[OWN] || {};
    if (st !== 'on' && !preview && MAP_IDS[OWN]){
      if (!gate){ gate = document.createElement('div'); gate.className = 'kp-closed'; document.body.appendChild(gate); }
      var msg = st === 'maint' ? (p.msg || S.maintenance.text || 'نعمل على تحسين هذه الصفحة. عُد إلينا قريباً، أو اتصل بالخط الساخن 1880001.') : 'أوقفتها إدارة الموقع مؤقتاً. يمكنك العودة إلى الصفحة الرئيسية.';
      gate.innerHTML = '<div><div class="kp-mark"></div><h2>' + (st === 'maint' ? 'الصفحة تحت الصيانة' : 'هذه الصفحة غير متاحة حالياً') + '</h2><p>' + K.esc(msg) + '</p>' + (OWN === 'home' ? '' : '<a href="KPTC_Home.html" class="k2-btn k2-btn-sign">الصفحة الرئيسية</a>') + '</div>';
    } else if (gate) gate.remove();
  }
  var MAP_IDS = {}; Object.keys(MAP).forEach(function(k){ MAP_IDS[MAP[k]] = 1; });

  /* ---- bookings made on service pages are saved to the visitor's account ---- */
  function capture(){
    var K = window.KPTC; if (!K) return;
    var RXID = /\b(UMR|VIP|TOW|WS|LF|AD|SUB|TKT|CL)-[A-Z0-9-]{3,}/;
    var defs = {
      subs:{fn:['confirmPayment'], type:'اشتراك', title:'اشتراك / تذاكر', pre:'SUB'},
      umrah:{fn:['processPayment'], type:'عمرة', title:'حجز رحلة عمرة', pre:'UMR'},
      vip:{fn:['confirmBooking'], type:'VIP', title:'حجز حافلة VIP', pre:'VIP'},
      winch:{fn:['submitWinch'], type:'ونش', title:'طلب ونش', pre:'TOW'},
      workshop:{fn:['submitWorkshop'], type:'ورشة', title:'حجز ورشة', pre:'WS'},
      lost:{fn:['submitReport','submitClaim'], type:'مفقودات', title:'بلاغ مفقودات', pre:'LF'},
      ads:{fn:['submitOrder'], type:'إعلان', title:'طلب حملة إعلانية', pre:'AD'}
    }, def = defs[OWN]; if (!def) return;
    function refs(){ var m = {}, t = document.body.innerText || ''; (t.match(new RegExp(RXID.source, 'g')) || []).forEach(function(x){ m[x] = 1; }); return m; }
    function successShown(){ return !!document.querySelector('.success-overlay.show, .modal-overlay.show, .modal-bg.open, .success-screen.show, .step-page.active .success, #successModal.show, .done-screen'); }
    def.fn.forEach(function(name){
      var orig = window[name]; if (typeof orig !== 'function') return;
      window[name] = function(){
        var before = refs(), hadSuccess = successShown(), r = orig.apply(this, arguments), tries = 0;
        var timer = setInterval(function(){
          tries++;
          var now = refs(), fresh = Object.keys(now).filter(function(k){ return !before[k]; })[0];
          if (fresh || (!hadSuccess && successShown())){
            clearInterval(timer);
            var h = document.querySelector('.summary-title, .order-title, .bs-title'), sum = document.querySelector('#summaryTotal, #orderTotal, .total-val, #totalPrice, #bsTotal');
            var amt = sum ? parseFloat(K.latin(sum.textContent).replace(/[^\d.]/g,'')) || 0 : 0;
            K.addBooking({id: fresh || K.id(def.pre), type: def.type, page: OWN, title: def.title, amount: amt});
            toastSaved();
          } else if (tries > 24) clearInterval(timer);
        }, 250);
        return r;
      };
    });
  }
  function toastSaved(){
    var t = document.createElement('a'); t.className = 'kp-saved'; t.href = 'KPTC_Account.html';
    t.innerHTML = '<b>حُفظ الطلب في حسابك</b><span>' + (KPTC.user() ? 'تابعه من «حسابي»' : 'سجّل الدخول لمتابعته') + '</span>';
    document.body.appendChild(t); setTimeout(function(){ t.classList.add('on'); }, 30); setTimeout(function(){ t.classList.remove('on'); setTimeout(function(){ t.remove(); }, 400); }, 6000);
  }

  /* ---- the ad preview sits on the real bus photo; keep the perspective stage scaled ---- */
  function stages(){
    var list = document.querySelectorAll('.kp-stage'); if (!list.length) return;
    function fit(){ list.forEach(function(st){ var w = st.parentNode.clientWidth; st.style.transform = 'scale(' + (w / 650) + ')'; st.parentNode.style.height = (w * 364 / 650) + 'px'; }); }
    fit(); window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(list[0].parentNode);
  }


  /* ---- routes: a real map (Leaflet + OpenStreetMap, both free) ---- */
  var GEO = {'المرقاب':[29.3698,47.9792],'الفحيحيل':[29.0825,48.1303],'دوار الأمم المتحدة':[29.3560,47.9270],'جليب الشيوخ':[29.2680,47.9130],'مطار الكويت':[29.2266,47.9689],'السليبية':[29.2990,47.7500],'أمغرة':[29.3250,47.7900],'صبحان':[29.2975,48.0600],'الكويت سيتي':[29.3759,47.9774],'الشرق':[29.3835,47.9925],'المالية':[29.3722,47.9860],'حولي':[29.3375,48.0286],'السالمية':[29.3339,48.0761],'خيطان':[29.2890,47.9790],'الجابرية':[29.3170,48.0280],'الرميثية':[29.3140,48.0780],'الفروانية':[29.2775,47.9586],'قرطبة':[29.3130,47.9870],'أسواق القرين':[29.2010,48.0700],'الفحاحيل':[29.0825,48.1303],'الشويخ':[29.3500,47.9300],'الصليبية':[29.2880,47.8200],'الجهراء':[29.3375,47.6581],'مشرف':[29.2780,48.0660],'أبو حليفة':[29.1300,48.1260],'بيان':[29.2990,48.0450],'المسيلة':[29.2440,48.0880],'حبيبة':[29.3010,47.9930],'جمعية':[29.2950,47.9720],'جروزة':[29.3200,47.7000],'دوار الإسمنت':[29.2300,47.9500]};
  function routesMap(){
    var box = document.getElementById('mapView'); if (!box || OWN !== 'routes') return;
      window.kpOfficialMap = function(){
        var lb = document.getElementById('kpNetMap');
        if (!lb){
          var T = [['المالية',.428,.066,'15 · 16 · 18 · 102A · 102X · 999'],['الشرق',.732,.058,'11 · 12 · 507'],['دوار الأمم المتحدة',.13,.05,'34 · 39 · 41'],['المرقاب',.501,.224,'13 · 21 · 23 · 51 · 59 · 103'],['السالمية',.964,.424,'77'],['جليب الشيوخ',.039,.921,'40 · 66 · 66X · 105 · 106 · 106X'],['خيطان',.478,.588,'محطة خيطان'],['صبحان',.525,.857,'محطة صبحان'],['الفحيحيل',.876,.958,'محطة الفحيحيل'],['المطار',.338,.9,'مطار الكويت']];
          lb = document.createElement('div'); lb.id = 'kpNetMap'; lb.className = 'kp-netmap';
          lb.innerHTML = '<div class="kp-nm"><header><div><b>مستكشف شبكة K-Bus</b><span>الخريطة الرسمية · اسحب للتنقل، وكبّر بالعجلة أو بإصبعين</span></div><div class="kp-nm-z"><button type="button" data-z="1.35" aria-label="تكبير">+</button><button type="button" data-z=".74" aria-label="تصغير">−</button><button type="button" data-z="0" aria-label="الخريطة كاملة">⤢</button><button type="button" data-x aria-label="إغلاق">×</button></div></header>' +
            '<div class="kp-nm-b"><aside><h4>المحطات الرئيسية</h4>' + T.map(function(t, i){ return '<button type="button" data-t="' + i + '"><b>' + t[0] + '</b><small>' + t[3] + '</small></button>'; }).join('') + '</aside><div class="kp-nm-v"><div class="kp-nm-c"><img src="../assets/kbus-network-map.jpg" alt="خريطة شبكة K-Bus الرسمية" draggable="false"><i class="kp-nm-pin"></i></div></div></div></div>';
          document.body.appendChild(lb);
          var view = lb.querySelector('.kp-nm-v'), c = lb.querySelector('.kp-nm-c'), pin = lb.querySelector('.kp-nm-pin'), img = c.querySelector('img'), sc = 1, x = 0, y = 0, min = 1, IW = 2400, IH = 1696;
          function apply(anim){ var vw = view.clientWidth, vh = view.clientHeight, w = IW * sc, h = IH * sc; x = w <= vw ? (vw - w) / 2 : Math.min(0, Math.max(vw - w, x)); y = h <= vh ? (vh - h) / 2 : Math.min(0, Math.max(vh - h, y)); c.style.transition = anim ? 'transform .7s cubic-bezier(.2,.7,.2,1)' : 'none'; c.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ')'; }
          function fitAll(anim){ min = Math.min(view.clientWidth / IW, view.clientHeight / IH); sc = min; x = y = 0; pin.style.display = 'none'; apply(anim); }
          function zoom(f, cx, cy, anim){ var n = Math.max(min, Math.min(2.2, sc * f)); cx = cx == null ? view.clientWidth / 2 : cx; cy = cy == null ? view.clientHeight / 2 : cy; x = cx - (cx - x) * (n / sc); y = cy - (cy - y) * (n / sc); sc = n; apply(anim); }
          lb.addEventListener('click', function(e){
            if (e.target === lb || e.target.closest('[data-x]')) return lb.classList.remove('on');
            var z = e.target.closest('[data-z]'); if (z){ var f = +z.getAttribute('data-z'); return f ? zoom(f, null, null, true) : fitAll(true); }
            var t = e.target.closest('[data-t]'); if (t){ var d = T[+t.getAttribute('data-t')]; sc = Math.max(min, .95); x = view.clientWidth / 2 - d[1] * IW * sc; y = view.clientHeight / 2 - d[2] * IH * sc; pin.style.display = 'block'; pin.style.left = (d[1] * IW) + 'px'; pin.style.top = (d[2] * IH) + 'px'; apply(true); lb.querySelectorAll('[data-t]').forEach(function(b){ b.classList.toggle('on', b === t); }); }
          });
          view.addEventListener('wheel', function(e){ e.preventDefault(); var r = view.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : .87, e.clientX - r.left, e.clientY - r.top); }, {passive:false});
          var pts = {}, pd = 0;
          view.addEventListener('pointerdown', function(e){ pts[e.pointerId] = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); });
          view.addEventListener('pointermove', function(e){ if (!pts[e.pointerId]) return; var ids = Object.keys(pts), p0 = pts[e.pointerId];
            if (ids.length === 1){ x += e.clientX - p0[0]; y += e.clientY - p0[1]; apply(); }
            else { var o = pts[ids[0] == e.pointerId ? ids[1] : ids[0]], d = Math.hypot(e.clientX - o[0], e.clientY - o[1]), r = view.getBoundingClientRect(); if (pd) zoom(d / pd, (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top); pd = d; }
            pts[e.pointerId] = [e.clientX, e.clientY]; });
          var end = function(e){ delete pts[e.pointerId]; pd = 0; }; view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
          window.addEventListener('resize', function(){ if (lb.classList.contains('on')) fitAll(); });
          lb._fit = fitAll;
        }
        lb.classList.add('on'); setTimeout(function(){ lb._fit(false); }, 30);
      };
    // the map, the 3D network and the timetable board live in assets/network.js
    var sc = document.createElement('script'); sc.src = '../assets/leaflet.min.js';
    var next = function(){ var n = document.createElement('script'); n.src = '../assets/network.js'; document.head.appendChild(n); };
    sc.onload = next; sc.onerror = next;
    document.head.appendChild(sc);
  }


  /* ---- umrah + vip: seat map and the PDF e-ticket (assets/booking.js) ---- */
  function bookingKit(){
    if (OWN !== 'umrah' && OWN !== 'vip' && OWN !== 'pdi') return;
    var q = document.createElement('script'); q.src = '../assets/qrcode.min.js';
    var next = function(){ var n = document.createElement('script'); n.src = '../assets/booking.js'; document.head.appendChild(n); };
    q.onload = next; q.onerror = next; document.head.appendChild(q);
  }

  /* ---- winch: tab bar + guided workshop booking (assets/winch.js) ---- */
  function adSceneKit(){ if (OWN !== 'ads') return; ['adscene', 'adreq'].forEach(function(f){ var n = document.createElement('script'); n.src = '../assets/' + f + '.js'; document.head.appendChild(n); }); }
  function winchKit(){ if (OWN !== 'workshop') return; var n = document.createElement('script'); n.src = '../assets/winch.js'; document.head.appendChild(n); }

  /* ---- studio edits: any text, placeholder or element on any page (existing or future) ---- */
  function selPath(e){ var parts = []; while (e && e !== document.body && e.nodeType === 1){ if (e.id && !/^\d/.test(e.id)){ parts.unshift('#' + (window.CSS && CSS.escape ? CSS.escape(e.id) : e.id)); break; } var i = 1, sib = e; while ((sib = sib.previousElementSibling)) if (sib.nodeName === e.nodeName) i++; parts.unshift(e.nodeName.toLowerCase() + ':nth-of-type(' + i + ')'); e = e.parentElement; } if (parts[0] && parts[0].charAt(0) !== '#') parts.unshift('body'); return parts.join('>'); }
  function siteEdits(){
    var K = window.KPTC; if (!K || !K.site) return;
    var pid = OWN || 'home', EDIT = /kpedit/.test(location.hash), browse = /browse/.test(location.hash), busy = false, st = document.createElement('style'); document.head.appendChild(st);
    function maps(){ var S = K.site(), T = S.texts || {}, H = S.hidden || {}, m = {}, k; for (k in (T['*'] || {})) m[k] = T['*'][k]; for (k in (T[pid] || {})) m[k] = T[pid][k]; return {t:m, h:(H['*'] || []).concat(H[pid] || [])}; }
    function skip(n){ var p = n.parentNode; return !p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION)$/.test(p.nodeName) || (p.closest && p.closest('.kp-ed,[contenteditable],.leaflet-container')); }
    function apply(root){
      var M = maps(); busy = true;
      try {
        st.textContent = M.h.length ? M.h.join(',') + (EDIT && !browse ? '{opacity:.35!important;outline:2px dashed #C2352E!important;outline-offset:-2px}' : '{display:none!important}') : '';
        var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
        while ((n = w.nextNode())) list.push(n);
        list.forEach(function(n){ if (skip(n)) return; if (n.__kpo != null && n.nodeValue !== n.__kpr) n.__kpo = null; var raw = n.__kpo != null ? n.__kpo : n.nodeValue, key = raw.replace(/\s+/g, ' ').trim(); if (!key) return;
          if (M.t[key] != null){ var v = raw.replace(raw.trim(), M.t[key]); if (n.nodeValue !== v){ if (n.__kpo == null) n.__kpo = raw; n.nodeValue = v; n.__kpr = v; } }
          else if (n.__kpo != null){ n.nodeValue = n.__kpo; n.__kpo = null; } });
        (root && root.querySelectorAll ? root : document).querySelectorAll('[placeholder]').forEach(function(e){ var o = e.getAttribute('data-kpo') || e.getAttribute('placeholder'), v = M.t['ph:' + o]; if (v != null){ e.setAttribute('data-kpo', o); if (e.placeholder !== v) e.placeholder = v; } else if (e.hasAttribute('data-kpo')){ e.placeholder = o; e.removeAttribute('data-kpo'); } });
        var MI = ((K.site().media || {}).imgs || {}), mi = {}, mk; for (mk in (MI['*'] || {})) mi[mk] = MI['*'][mk]; for (mk in (MI[pid] || {})) mi[mk] = MI[pid][mk];
        for (mk in mi){ var ie = null; try { ie = document.querySelector(mk); } catch(z){} if (!ie) continue; if (!ie.__kpio) ie.__kpio = {s: ie.getAttribute('src'), ss: ie.getAttribute('srcset'), b: ie.style.backgroundImage};
          if (ie.tagName === 'IMG'){ if (ie.getAttribute('src') !== mi[mk]){ ie.removeAttribute('srcset'); ie.setAttribute('src', mi[mk]); } } else { var bv = 'url("' + mi[mk] + '")'; if (ie.style.backgroundImage !== bv) ie.style.backgroundImage = bv; ie.style.backgroundSize = ie.style.backgroundSize || 'cover'; ie.style.backgroundPosition = ie.style.backgroundPosition || 'center'; } ie.setAttribute('data-kpimg', '1'); }
        [].forEach.call(document.querySelectorAll('[data-kpimg]'), function(ie){ var hit = false; for (var k2 in mi){ try { if (document.querySelector(k2) === ie) hit = true; } catch(z){} } if (hit || !ie.__kpio) return; var o = ie.__kpio; if (ie.tagName === 'IMG'){ if (o.s != null) ie.setAttribute('src', o.s); if (o.ss != null) ie.setAttribute('srcset', o.ss); } else ie.style.backgroundImage = o.b || ''; ie.removeAttribute('data-kpimg'); ie.__kpio = null; });
        var OP = K.site().options || {}, op = {}, ok; for (ok in (OP['*'] || {})) op[ok] = OP['*'][ok]; for (ok in (OP[pid] || {})) op[ok] = OP[pid][ok];
        [].forEach.call(document.querySelectorAll('select'), function(se){ var fk = null; try { fk = (window.KPReq && KPReq.key(se)) || ('p:' + selPath(se)); } catch(z){} var c = fk && op[fk];
          [].forEach.call(se.options, function(o){ if (o.hasAttribute('data-kpadd')) return; if (o.__kpot == null) o.__kpot = o.textContent; var og = o.__kpot, nv = c && c.r ? c.r[og] : null, want = nv != null ? nv : og; if (o.textContent !== want) o.textContent = want; var hd = !!(c && c.h && c.h.indexOf(og) > -1); if (o.hidden !== hd) o.hidden = hd; });
          var ad = (c && c.a) || []; [].slice.call(se.querySelectorAll('option[data-kpadd]')).forEach(function(o){ if (ad.indexOf(o.textContent) < 0) o.remove(); });
          ad.forEach(function(t){ if (![].some.call(se.options, function(o){ return o.hasAttribute('data-kpadd') && o.textContent === t; })){ var o = document.createElement('option'); o.textContent = t; o.value = t; o.setAttribute('data-kpadd', '1'); se.appendChild(o); } });
          var so = se.selectedOptions && se.selectedOptions[0]; if (so && so.hidden){ for (var oi = 0; oi < se.options.length; oi++) if (!se.options[oi].hidden){ se.selectedIndex = oi; break; } } });
      } catch(x){}
      busy = false;
    }
    apply(); var q = 0;
    new MutationObserver(function(ms){ if (busy || q) return; q = requestAnimationFrame(function(){ q = 0; apply(); }); }).observe(document.body, {childList:true, subtree:true, characterData:true});
    K.onChange(function(){ apply(); });
    if (!EDIT) return;
    /* edit mode (opened from the studio): click anything to rewrite or hide it */
    var css = document.createElement('style');
    css.textContent = '.kp-edh{outline:2px solid #FFC93C!important;outline-offset:2px;cursor:pointer!important}.kp-ed{position:fixed;z-index:99999;width:min(340px,92vw);background:#fff;border:2px solid #14133A;border-radius:8px;box-shadow:6px 6px 0 rgba(20,19,58,.25);padding:12px;display:grid;gap:8px;font:500 13px var(--f-body);direction:rtl;text-align:right}.kp-ed b{font:700 14px var(--f-display);color:#14133A}.kp-ed textarea{width:100%;min-height:64px;border:1.5px solid #cfcde6;border-radius:5px;padding:8px;font:500 14px var(--f-body);resize:vertical;box-sizing:border-box}.kp-ed .r{display:flex;flex-wrap:wrap;gap:6px}.kp-ed button{border:2px solid #14133A;background:#fff;border-radius:4px;padding:5px 10px;font:700 12px var(--f-display);cursor:pointer;color:#14133A}.kp-ed button.y{background:#FFC93C}.kp-ed button.d{border-color:#C2352E;color:#C2352E}.kp-ed label{display:flex;gap:6px;align-items:center;font-size:12px;color:#55537a}.kp-ed small{color:#77759A}.kp-edbar{position:fixed;z-index:99998;bottom:10px;left:50%;transform:translateX(-50%);background:#14133A;color:#fff;border-radius:20px;padding:6px 16px;font:600 12.5px var(--f-body);white-space:nowrap;pointer-events:none}';
    document.head.appendChild(css);
    var EMB = window.parent !== window, SKIPS = '.k2-util,.util,header,.k2-head,.k2-drawer,.drawer,nav.sub,footer,.k2-foot,.kp-ask,.kp-top,.kp-fab,.floating-call,.dlg,.toast,#toast,#toastEl,.flash,.kp-notice,.kp-closed,.kx-rail,.kp-edbar,.kp-ed,.kp-spot-chip,[data-kp-spot],[data-kp-peek],.success-overlay,.success-page,.overlay,.modal-overlay,.modal-bg,.mbg,#kpGT,.skiptranslate,script,style,link,noscript,iframe,canvas.kp-hidden', selEl = null;
    function post(m){ try { parent.postMessage(m, '*'); } catch(x){} }
    function qs(p){ try { return document.querySelector(p); } catch(x){ return null; } }
    function bgOf(e){ var b = getComputedStyle(e).backgroundImage; return /url\(/.test(b) ? b : ''; }
    function imgEl(t){ if (t.tagName === 'IMG') return t; if (tnode(t)) return null; for (var e = t, i = 0; e && e !== document.body && i < 3; e = e.parentElement, i++) if (bgOf(e)) return e; return null; }
    function curImg(e){ return e.tagName === 'IMG' ? (e.getAttribute('src') || '') : bgOf(e).replace(/^url\(["']?/, '').replace(/["']?\)[\s\S]*$/, ''); }
    function secLabel(e){ var a = e.getAttribute('aria-label') || e.getAttribute('data-label'); if (a) return a.slice(0, 40); var h = e.querySelector('h1,h2,h3,h4,.kp-tag,.sec-title,.block-title'), t = (h && h.textContent || '').replace(/\s+/g, ' ').trim(); if (!t) t = (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 34); return t || (e.id ? '#' + e.id : e.tagName.toLowerCase()); }
    function fldName(x){ var l = x.getAttribute('aria-label') || ''; if (!l && x.id){ var lf = document.querySelector('label[for="' + x.id + '"]'); if (lf) l = lf.textContent; } if (!l){ var lb = x.closest('label'); if (lb) l = lb.textContent; } if (!l){ var g = x.closest('.f-group,.field,.fld,.form-group,.f'); if (g){ var lg = g.querySelector('label,.f-label,small'); if (lg) l = lg.textContent; } } l = (l || '').replace(/[*:]/g, '').replace(/\s+/g, ' ').trim(); return l || x.placeholder || x.name || 'حقل'; }
    function describe(t, asSec){
      var S = K.site(), im = imgEl(t), el = asSec ? t : (im || t), path = selPath(el), isPh = !asSec && !im && el.hasAttribute && el.hasAttribute('placeholder'), n = (asSec || isPh || im) ? null : tnode(el);
      var orig = isPh ? (el.getAttribute('data-kpo') || el.placeholder) : n ? (n.__kpo != null ? n.__kpo : n.nodeValue).replace(/\s+/g, ' ').trim() : '';
      var isFld = !asSec && !!(window.KPReq && el.matches && el.matches('input,select,textarea') && !/^(checkbox|radio|hidden|file|range|button|submit)$/.test(el.type)), rk = isFld ? KPReq.key(el) : null;
      var d = {p: path, k: asSec ? 'section' : im ? 'image' : isFld ? 'field' : orig ? 'text' : 'other', orig: orig, key: (isPh ? 'ph:' : '') + orig, cur: isPh ? el.placeholder : n ? n.nodeValue.trim() : '', ph: isPh, hid: ((S.hidden || {})[pid] || []).indexOf(path) > -1, tag: el.tagName.toLowerCase()};
      d.label = asSec ? secLabel(el) : im ? (el.getAttribute('alt') || 'صورة') : isFld ? fldName(el) : (d.cur || 'عنصر').slice(0, 44);
      if (rk){ d.rk = rk; d.rEff = KPReq.isReq(el); d.rOv = ((S.required || {})[pid] || {})[rk]; }
      var ie = asSec ? (bgOf(el) ? el : null) : im; if (ie){ d.src = curImg(ie); d.bg = ie.tagName !== 'IMG'; d.imgMod = ie.hasAttribute('data-kpimg'); d.ip = selPath(ie); }
      if (el.tagName === 'SELECT'){ d.ok = (window.KPReq && KPReq.key(el)) || ('p:' + selPath(el)); d.opts = [].filter.call(el.options, function(o){ return !o.hasAttribute('data-kpadd'); }).map(function(o){ return {t: o.__kpot != null ? o.__kpot : o.textContent, c: o.textContent, h: o.hidden}; }); d.adds = [].filter.call(el.options, function(o){ return o.hasAttribute('data-kpadd'); }).map(function(o){ return o.textContent; }); }
      d.up = el.parentElement && el.parentElement !== document.body ? selPath(el.parentElement) : '';
      return d;
    }
    function mark(el){ if (selEl) selEl.classList.remove('kp-edsel'); selEl = el; if (el) el.classList.add('kp-edsel'); }
    function selectEl(t, asSec){ var d = describe(t, asSec), el = asSec ? t : (imgEl(t) || t); el.__kpsec = !!asSec; mark(el); post({kpSelect: d}); }
    function blocks(root, depth){ var out = []; [].slice.call(root.children).forEach(function(e){ if (e.matches(SKIPS) || e.tagName === 'ASIDE') return; var cs = getComputedStyle(e); if (cs.display === 'none' || cs.position === 'fixed') return; var h = e.getBoundingClientRect().height; if (h < 40) return; var inner = (e.tagName === 'MAIN' || (h > 700 && depth < 3)) ? blocks(e, depth + 1) : []; if (inner.length >= 2) out = out.concat(inner); else out.push(e); }); return out; }
    function outline(){
      var S = K.site(), H = (S.hidden || {})[pid] || [], req = (S.required || {})[pid] || {}, out = [];
      blocks(document.body, 0).forEach(function(e){
        var sp = selPath(e), sec = {p: sp, l: secLabel(e), h: H.indexOf(sp) > -1, bg: !!bgOf(e), items: []}, seen = {}, nT = 0, nI = 0, nF = 0, all = e.querySelectorAll('*'), i;
        for (i = 0; i < all.length && i < 700; i++){
          var x = all[i]; if (x.closest && x.closest(SKIPS.replace('footer,', '').replace('header,', ''))) continue;
          if (x.tagName === 'IMG' || (x.tagName !== 'SECTION' && bgOf(x) && !tnode(x))){ if (nI < 6 && x.getBoundingClientRect().height > 20){ nI++; sec.items.push({p: selPath(x), k: 'image', l: x.getAttribute('alt') || 'صورة', h: H.indexOf(selPath(x)) > -1, m: x.hasAttribute('data-kpimg')}); } continue; }
          if (/^(INPUT|SELECT|TEXTAREA)$/.test(x.tagName)){ if (nF < 8 && !/^(checkbox|radio|hidden|file|range|button|submit)$/.test(x.type) && x.getBoundingClientRect().height > 10){ nF++; var fp = selPath(x), fk = window.KPReq ? KPReq.key(x) : null; sec.items.push({p: fp, k: 'field', l: fldName(x), h: H.indexOf(fp) > -1, m: (fk && req[fk] !== undefined) || x.hasAttribute('data-kpo')}); } continue; }
          if (nT >= 16 || /^(SCRIPT|STYLE|SVG|PATH|OPTION|OPTGROUP)$/i.test(x.tagName)) continue;
          var n = null, c; for (c = x.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim().length > 1){ n = c; break; } if (!n || skip(n)) continue;
          var raw = n.__kpo != null ? n.__kpo : n.nodeValue, k = raw.replace(/\s+/g, ' ').trim(); if (seen[k]) continue; seen[k] = 1; nT++; var tp = selPath(x);
          sec.items.push({p: tp, k: 'text', l: n.nodeValue.replace(/\s+/g, ' ').trim().slice(0, 46), h: H.indexOf(tp) > -1, m: n.__kpo != null});
        }
        out.push(sec);
      });
      return out;
    }
    var olT = 0; function sendOutline(d){ clearTimeout(olT); olT = setTimeout(function(){ post({kpOutline: {page: pid, secs: outline()}}); }, d == null ? 400 : d); }
    if (EMB){
      var ecss = document.createElement('style'); ecss.textContent = '.wn-st .wn-body{display:grid!important}html body .kp-edbar{display:none!important}.kp-edsel{outline:3px solid #FFC93C!important;outline-offset:2px;box-shadow:0 0 0 7px rgba(255,201,60,.3)!important}'; document.head.appendChild(ecss);
      window.addEventListener('message', function(e){ var d = e.data || {};
        if (d.kpAsk === 'outline') sendOutline(0);
        if (d.kpFocus){ var el = qs(d.kpFocus); if (!el) return sendOutline(0); var r = el.getBoundingClientRect(); if (r.top < 40 || r.bottom > window.innerHeight - 40) el.scrollIntoView({behavior: 'smooth', block: d.sec ? 'start' : 'center'}); selectEl(el, !!d.sec); }
        if (d.kpClear) mark(null); });
      window.addEventListener('load', function(){ setTimeout(function(){ sendOutline(0); }, 900); });
      K.onChange(function(){ sendOutline(450); if (selEl && selEl.isConnected) setTimeout(function(){ if (selEl) post({kpSelect: describe(selEl, selEl.__kpsec)}); }, 60); });
      new MutationObserver(function(){ sendOutline(1500); }).observe(document.body, {childList: true, subtree: true});
    }
    var box = null, hov = null;
    var bar = document.createElement('div'); bar.className = 'kp-edbar'; bar.innerHTML = '<span class="kp-edhint"></span><button type="button" data-m="edit">تحرير</button><button type="button" data-m="browse">تصفّح</button>'; document.body.appendChild(bar);
    var bcss = document.createElement('style'); bcss.textContent = '.kp-edbar{display:flex!important;align-items:center;gap:6px;padding:5px 6px 5px 14px!important}.kp-edbar button{border:0;border-radius:14px;padding:3px 12px;font:700 12px "Noto Kufi Arabic",sans-serif;cursor:pointer;background:rgba(255,255,255,.14);color:#fff}.kp-edbar button.on{background:#FFC93C;color:#14133A}.kp-edhint{margin-inline-end:6px}'; document.head.appendChild(bcss);
    function setMode(m){ browse = m === 'browse'; bar.querySelector('.kp-edhint').textContent = browse ? 'وضع التصفّح: تنقّل بين الصفحات الداخلية' : 'وضع التحرير: اضغط أي نص أو عنصر'; [].forEach.call(bar.querySelectorAll('button'), function(b){ b.classList.toggle('on', b.getAttribute('data-m') === m); }); if (browse){ close(); if (hov){ hov.classList.remove('kp-edh'); hov = null; } } }
    bar.addEventListener('click', function(e){ var b = e.target.closest('[data-m]'); if (!b) return; setMode(b.getAttribute('data-m')); try { parent.postMessage({kpMode: browse ? 'browse' : 'edit'}, '*'); } catch(x){} });
    window.addEventListener('message', function(e){ if (e.data && e.data.kpMode) setMode(e.data.kpMode); });
    setMode(browse ? 'browse' : 'edit');
    function sel(e){ var parts = []; while (e && e !== document.body && e.nodeType === 1){ if (e.id && !/^\d/.test(e.id)){ parts.unshift('#' + (window.CSS && CSS.escape ? CSS.escape(e.id) : e.id)); break; } var i = 1, sib = e; while ((sib = sib.previousElementSibling)) if (sib.nodeName === e.nodeName) i++; parts.unshift(e.nodeName.toLowerCase() + ':nth-of-type(' + i + ')'); e = e.parentElement; } if (parts[0] && parts[0].charAt(0) !== '#') parts.unshift('body'); return parts.join('>'); }
    function tnode(e){ var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null), n; while ((n = w.nextNode())) if (!skip(n) && n.nodeValue.trim()) return n; return null; }
    function close(){ if (box){ box.remove(); box = null; } }
    document.addEventListener('mouseover', function(e){ if (browse || e.target.closest('.kp-ed') || e.target.closest('.kp-edbar')) return; if (hov) hov.classList.remove('kp-edh'); hov = e.target; hov.classList.add('kp-edh'); }, true);
    ['click','mousedown','mouseup','submit','pointerdown'].forEach(function(ev){ document.addEventListener(ev, function(e){
      if (browse || (e.target.closest && (e.target.closest('.kp-ed') || e.target.closest('.kp-edbar')))) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (ev !== 'click') return;
      if (EMB){ selectEl(e.target); return; }
      var t = e.target, S = K.site(), isPh = t.hasAttribute && t.hasAttribute('placeholder'), n = isPh ? null : tnode(t), orig = isPh ? (t.getAttribute('data-kpo') || t.placeholder) : n ? (n.__kpo != null ? n.__kpo : n.nodeValue).replace(/\s+/g, ' ').trim() : '', key = (isPh ? 'ph:' : '') + orig, curv = isPh ? t.placeholder : n ? n.nodeValue.trim() : '', path = sel(t), hid = ((S.hidden || {})[pid] || []).indexOf(path) > -1;
      var isFld = !!(window.KPReq && t.matches && t.matches('input,select,textarea') && !/^(checkbox|radio|hidden|file|range|button|submit)$/.test(t.type)), rk = isFld ? KPReq.key(t) : null, rEff = isFld && rk ? KPReq.isReq(t) : false, rOv = rk ? ((S.required || {})[pid] || {})[rk] : undefined;
      close(); box = document.createElement('div'); box.className = 'kp-ed';
      box.innerHTML = '<b>' + (isPh ? 'نص الحقل الإرشادي' : orig ? 'تعديل النص' : 'عنصر بلا نص') + '</b>' + (orig ? '<textarea></textarea><small>الأصل: ' + K.esc(orig.slice(0, 90)) + '</small><label><input type="checkbox" data-all> طبّق على كل الصفحات (للنصوص المشتركة كالرأس والتذييل)</label>' : '') +
        (rk ? '<div class="r"><b>هذا الحقل:</b><button data-a="rq1"' + (rOv === true ? ' class="y"' : '') + '>إلزامي</button><button data-a="rq0"' + (rOv === false ? ' class="y"' : '') + '>اختياري</button><button data-a="rqd">حسب الافتراضي</button></div><small>الآن: ' + (rEff ? 'إلزامي' : 'اختياري') + (rOv === undefined ? ' (افتراضي)' : ' (معدّل)') + '</small>' : '') + '<div class="r">' + (orig ? '<button class="y" data-a="save">حفظ النص</button><button data-a="orig">استرجاع الأصل</button>' : '') + '<button class="d" data-a="hide">' + (hid ? 'إظهار العنصر' : 'إخفاء العنصر') + '</button><button data-a="up">تحديد العنصر الأب</button><button data-a="x">إغلاق</button></div>';
      document.body.appendChild(box); var ta = box.querySelector('textarea'); if (ta){ ta.value = curv; ta.focus(); }
      var r = t.getBoundingClientRect(); box.style.top = Math.max(8, Math.min(window.innerHeight - box.offsetHeight - 8, r.bottom + 8)) + 'px'; box.style.left = Math.max(8, Math.min(window.innerWidth - box.offsetWidth - 8, r.left)) + 'px';
      box.addEventListener('click', function(ev2){ var b = ev2.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), S2 = K.site(); S2.texts = S2.texts || {}; S2.hidden = S2.hidden || {};
        if (a === 'x') return close();
        if (a === 'up'){ close(); if (t.parentElement && t.parentElement !== document.body) t.parentElement.click(); return; }
        if (a === 'save' || a === 'orig'){ var scope = box.querySelector('[data-all]').checked ? '*' : pid; ['*', pid].forEach(function(sc){ if (S2.texts[sc]) delete S2.texts[sc][key]; });
          if (a === 'save' && ta.value.trim() && ta.value.trim() !== orig){ (S2.texts[scope] = S2.texts[scope] || {})[key] = ta.value.trim(); K.log('تعديل نص في ' + pid); } }
        if (a === 'rq1' || a === 'rq0' || a === 'rqd'){ S2.required = S2.required || {}; var RQ = S2.required[pid] = S2.required[pid] || {}; if (a === 'rqd') delete RQ[rk]; else RQ[rk] = a === 'rq1'; K.log('تعديل إلزامية حقل في ' + pid, pid); K.save(); try { KPReq.mark(); } catch(z){} return close(); }
        if (a === 'hide'){ var L = S2.hidden[pid] = S2.hidden[pid] || [], i = L.indexOf(path); if (i > -1) L.splice(i, 1); else { L.push(path); K.log('إخفاء عنصر في ' + pid); } }
        K.save(); close(); });
    }, true); });
  }

  /* ---- staff portal: real sign-in, permissions, offers, colleagues' occasions (assets/portal.js) ---- */
  function portalKit(){ if (OWN !== 'portal') return; var n = document.createElement('script'); n.src = '../assets/portal.js'; n.onload = function(){ var m = document.createElement('script'); m.src = '../assets/intranet.js'; m.onload = function(){ var f = document.createElement('script'); f.src = '../assets/forms.js'; document.head.appendChild(f); }; document.head.appendChild(m); }; document.head.appendChild(n); }

  /* ---- languages: the whole page through the free Google website translator, with a built-in
          dictionary for the menus when the translator cannot be reached ---- */
  function i18n(){
    var LANGS = [['ar','العربية'],['en','English'],['hi','हिन्दी'],['bn','বাংলা'],['ur','اردو'],['tl','Filipino']], RTL = {ar:1, ur:1}, KEY = 'kptc.lang';
    var cur = 'ar'; try { cur = localStorage.getItem(KEY) || 'ar'; } catch(x){}
    var D = {
      'الخطوط':['Routes','रूट','রুট','روٹس','Mga Ruta'], 'الاشتراكات':['Passes','पास','পাস','پاس','Mga Pass'], 'العمرة':['Umrah','उमरा','উমরাহ','عمرہ','Umrah'], 'الونش':['Towing','टोइंग','টোয়িং','ٹوئنگ','Towing'],
      'أعلن معنا':['Advertise','विज्ञापन दें','বিজ্ঞাপন দিন','اشتہار دیں','Mag-advertise'], 'العقارات':['Properties','संपत्तियाँ','সম্পত্তি','جائیدادیں','Mga Ari-arian'], 'حسابي':['My account','मेरा खाता','আমার অ্যাকাউন্ট','میرا اکاؤنٹ','Aking account'],
      'اشترك الآن':['Subscribe now','अभी सदस्यता लें','এখনই সাবস্ক্রাইব করুন','ابھی سبسکرائب کریں','Mag-subscribe'], 'الخط الساخن':['Hotline','हॉटलाइन','হটলাইন','ہاٹ لائن','Hotline'], 'المركز الإعلامي':['Media centre','मीडिया केंद्र','মিডিয়া সেন্টার','میڈیا سینٹر','Media center'],
      'المناقصات':['Tenders','निविदाएँ','টেন্ডার','ٹینڈرز','Mga Tender'], 'الوظائف':['Careers','नौकरियाँ','চাকরি','ملازمتیں','Trabaho'], 'بوابة الموظفين':['Staff portal','कर्मचारी पोर्टल','কর্মী পোর্টাল','اسٹاف پورٹل','Staff portal'],
      'اسأل كابتن K':['Ask Captain-K','कैप्टन-K से पूछें','ক্যাপ্টেন-K কে জিজ্ঞাসা করুন','کیپٹن-K سے پوچھیں','Tanungin si Captain-K'], 'كابتن K':['Captain-K','कैप्टन-K','ক্যাপ্টেন-K','کیپٹن-K','Captain-K'],
      'خدماتنا':['Our services','हमारी सेवाएँ','আমাদের সেবা','ہماری خدمات','Mga serbisyo'], 'خدمة العملاء':['Customer care','ग्राहक सेवा','গ্রাহক সেবা','کسٹمر کیئر','Customer care'], 'الشركة':['Company','कंपनी','কোম্পানি','کمپنی','Kumpanya'],
      'الخطوط والمسارات':['Routes and lines','रूट और लाइनें','রুট ও লাইন','روٹس اور لائنیں','Mga ruta at linya'], 'رحلات العمرة':['Umrah trips','उमरा यात्राएँ','উমরাহ সফর','عمرہ کے سفر','Biyaheng Umrah'], 'باصات VIP':['VIP coaches','VIP बसें','VIP বাস','VIP بسیں','Mga VIP bus'],
      'المفقودات':['Lost and found','खोया-पाया','হারানো ও প্রাপ্তি','گمشدہ اشیاء','Lost and found'], 'الشكاوى':['Complaints','शिकायतें','অভিযোগ','شکایات','Mga reklamo'], 'تواصل معنا':['Contact us','संपर्क करें','যোগাযোগ করুন','رابطہ کریں','Makipag-ugnayan'],
      'عن KPTC':['About KPTC','KPTC के बारे में','KPTC সম্পর্কে','KPTC کے بارے میں','Tungkol sa KPTC'], 'مساحات للإيجار':['Spaces for rent','किराये की जगहें','ভাড়ার জায়গা','کرائے کی جگہیں','Mga paupahan'], 'فحص ما قبل التسليم PDI':['Pre-delivery inspection (PDI)','डिलीवरी-पूर्व जाँच (PDI)','ডেলিভারি-পূর্ব পরিদর্শন (PDI)','ڈیلیوری سے پہلے معائنہ (PDI)','Pre-delivery inspection (PDI)'],
      'فحص PDI':['PDI inspection','PDI जाँच','PDI পরিদর্শন','PDI معائنہ','PDI inspection'], 'حسابي ومحفظتي':['My account and wallet','मेरा खाता और वॉलेट','আমার অ্যাকাউন্ট ও ওয়ালেট','میرا اکاؤنٹ اور والیٹ','Account at wallet'],
      'شركة النقل':['Kuwait Public','कुवैत पब्लिक','কুয়েত পাবলিক','کویت پبلک','Kuwait Public'], 'العام الكويتية':['Transport Company','ट्रांसपोर्ट कंपनी','ট্রান্সপোর্ট কোম্পানি','ٹرانسپورٹ کمپنی','Transport Company'],
      'العاصمة':['Capital','कैपिटल','ক্যাপিটাল','دارالحکومت','Capital'], 'حولي':['Hawalli','हवल्ली','হাওয়াল্লি','حولی','Hawalli'], 'الفروانية':['Farwaniya','फरवानिया','ফারওয়ানিয়া','فروانیہ','Farwaniya'], 'مبارك الكبير':['Mubarak Al-Kabeer','मुबारक अल-कबीर','মুবারক আল-কাবীর','مبارک الکبیر','Mubarak Al-Kabeer'], 'الأحمدي':['Ahmadi','अहमदी','আহমাদি','احمدی','Ahmadi'], 'الجهراء':['Jahra','जहरा','জাহরা','جہراء','Jahra'],
      'السلة':['Cart','कार्ट','কার্ট','ٹوکری','Cart'], 'ابحث':['Search','खोजें','খুঁজুন','تلاش','Maghanap'], 'إغلاق':['Close','बंद करें','বন্ধ করুন','بند کریں','Isara'], 'التالي':['Next','आगे','পরবর্তী','اگلا','Susunod']
    };
    var sels = [].slice.call(document.querySelectorAll('select.lang, select.k2-lang'));
    sels.forEach(function(s){ s.innerHTML = LANGS.map(function(l){ return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join(''); s.value = cur; s.classList.add('notranslate'); s.setAttribute('translate', 'no');
      s.addEventListener('change', function(){ try { localStorage.setItem(KEY, s.value); } catch(x){} set(s.value, true); }); });
    document.querySelectorAll('.num, .rc-num, .nw-chip, .cs-s, .kp-hot b, [dir="ltr"]').forEach(function(e){ e.classList.add('notranslate'); });
    var css = document.createElement('style'); css.textContent = '.goog-te-banner-frame,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf{display:none!important}body{top:0!important;position:static!important}#kpGT{position:absolute;left:-9999px;top:-9999px}.goog-text-highlight{background:none!important;box-shadow:none!important}html[data-kplang] body{font-family:"IBM Plex Sans Arabic","Noto Sans",system-ui,sans-serif}'; document.head.appendChild(css);
    function cookie(v){ var h = location.hostname, exp = v ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT'; ['', ';domain=' + h, ';domain=.' + h.split('.').slice(-2).join('.')].forEach(function(dm){ try { document.cookie = 'googtrans=' + (v || '') + exp + ';path=/' + dm; } catch(x){} }); }
    function local(code){ // menus only, from the built-in dictionary
      var i = ['en','hi','bn','ur','tl'].indexOf(code); if (i < 0) return;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = []; while ((n = w.nextNode())) list.push(n);
      list.forEach(function(n){ var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|OPTION|TEXTAREA)$/.test(p.nodeName)) return; var k = n.nodeValue.replace(/\s+/g, ' ').trim(); if (D[k]){ n.__kpar = n.__kpar || n.nodeValue; n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), D[k][i]); } });
    }
    function combo(code, tries){ var c = document.querySelector('select.goog-te-combo'); if (c && c.options.length > 1){ document.documentElement.dir = RTL[code] ? 'rtl' : 'ltr'; c.value = code; c.dispatchEvent(new Event('change')); return; } if (tries > 0) setTimeout(function(){ combo(code, tries - 1); }, 250); else fallback(code); }
    var failed = false;
    function fallback(code){ if (failed) return; failed = true; local(code); document.documentElement.dir = 'rtl'; if (window.self === window.top || OWN === 'home'){ var t = document.getElementById('toast'); try { showToast('تُرجمت القوائم. الترجمة الكاملة للصفحة تعمل عند الاتصال بخدمة الترجمة.'); } catch(x){} } }
    function set(code, user){
      var h = document.documentElement;
      if (code === 'ar'){ cookie(''); h.lang = 'ar'; h.dir = 'rtl'; h.removeAttribute('data-kplang'); if (user) location.reload(); return; }
      h.setAttribute('data-kplang', code); cookie('/ar/' + code); local(code);
      if (window.google && google.translate && document.querySelector('select.goog-te-combo')) return combo(code, 20);
      if (document.getElementById('kpGTs')){ if (failed) { location.reload(); } return; }
      var box = document.createElement('div'); box.id = 'kpGT'; document.body.appendChild(box);
      window.kpGTinit = function(){ try { new google.translate.TranslateElement({pageLanguage:'ar', includedLanguages:'en,hi,bn,ur,tl', autoDisplay:false}, 'kpGT'); combo(code, 40); } catch(x){ fallback(code); } };
      var sc = document.createElement('script'); sc.id = 'kpGTs'; sc.src = 'https://translate.google.com/translate_a/element.js?cb=kpGTinit'; sc.onerror = function(){ fallback(code); }; document.head.appendChild(sc);
      setTimeout(function(){ if (!document.querySelector('select.goog-te-combo')) fallback(code); }, 6000);
    }
    window.addEventListener('storage', function(e){ if (e.key === KEY && e.newValue !== cur) location.reload(); });
    if (cur !== 'ar') set(cur, false);
  }

  /* ---- studio preview: show exactly what a change touched ---- */
  function spotlight(){
    if (location.hash !== '#kpprev' || window.parent === window || !window.KPTC) return;
    var armed = 0, armT = null, tm = null, buf = new Map(), W = {hide:'أُخفي', show:'ظهر', text:'نص جديد', change:'تغيّر'}, RANK = {hide:4, show:4, text:3, change:1};
    var st = document.createElement('style');
    st.textContent = '[data-kp-spot]{position:absolute;z-index:2147483000;pointer-events:none;border:3px solid #FFC93C;border-radius:8px;box-shadow:0 0 0 4px rgba(46,44,120,.6),0 0 26px 6px rgba(255,201,60,.55);animation:kpspot 3s ease-out forwards}[data-kp-spot] b{position:absolute;top:-15px;inset-inline-start:8px;background:#2E2C78;color:#FFC93C;font:700 12px "Noto Kufi Arabic",sans-serif;padding:2px 10px;border-radius:10px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.3)}[data-kp-spot].k-hide b{background:#C2352E;color:#fff}[data-kp-spot].k-show b{background:#16A36A;color:#fff}@keyframes kpspot{0%{opacity:0;transform:scale(1.04)}8%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0}}.kp-spot-chip{position:fixed;top:10px;inset-inline:0;margin-inline:auto;width:max-content;max-width:90vw;z-index:2147483001;pointer-events:none;background:#14133A;color:#fff;border:2px solid #FFC93C;border-radius:20px;padding:6px 16px;font:700 13px "Noto Kufi Arabic",sans-serif;animation:kpspot 3.2s ease-out forwards}';
    document.head.appendChild(st);
    function own(n){ var e = n.nodeType === 1 ? n : n.parentElement; return !e || e.closest('[data-kp-spot],.kp-spot-chip,script,style,svg title'); }
    function note(el, kind){ if (el && /^(INPUT|SELECT|TEXTAREA|LABEL|OPTION)$/.test(el.tagName) && kind === 'change') return; if (!el || el === document.body || el === document.documentElement || own(el)) return; var o = buf.get(el); if (!o || RANK[kind] > RANK[o]) buf.set(el, kind); }
    new MutationObserver(function(list){
      if (!armed) return;
      list.forEach(function(m){
        var t = m.target;
        if (m.type === 'attributes'){
          var cur = t.getAttribute(m.attributeName) || '', old = m.oldValue || ''; if (cur === old) return;
          if (m.attributeName === 'class'){ var a = old.split(/\s+/), b = cur.split(/\s+/), add = b.filter(function(x){ return x && a.indexOf(x) < 0; }), rem = a.filter(function(x){ return x && b.indexOf(x) < 0; }); if (!add.length && !rem.length) return;
            if (add.indexOf('kp-off') > -1) note(t, 'hide'); else if (rem.indexOf('kp-off') > -1) note(t, 'show'); else if (add.concat(rem).every(function(x){ return /^(on|sel|selected|active|open|bump|tilt)$/.test(x); })) return; else note(t, 'change'); }
          else note(t, 'change');
        } else if (m.type === 'characterData'){ if (t.nodeValue !== m.oldValue) note(t.parentElement, 'text'); }
        else { var real = [].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes)).filter(function(n){ return n.nodeType === 1 || (n.nodeValue || '').trim(); }); if (real.length) note(t, 'text'); }
      });
      clearTimeout(tm); tm = setTimeout(flush, 180);
    }).observe(document.body, {subtree:true, childList:true, characterData:true, characterDataOldValue:true, attributes:true, attributeOldValue:true, attributeFilter:['class','style','hidden','href','src']});
    function nameOf(el){ var a = el.getAttribute('aria-label') || el.getAttribute('data-label'); if (a) return a; var h = el.querySelector && el.querySelector('h1,h2,h3,h4'); var t = ((h && h.textContent) || el.textContent || '').replace(/\s+/g, ' ').trim(); return t ? t.slice(0, 28) : '<' + el.tagName.toLowerCase() + '>'; }
    function flush(){
      var items = []; buf.forEach(function(kind, el){ items.push({el: el, kind: kind}); }); buf.clear(); if (!items.length) return;
      items.forEach(function(it){ var e = it.el, g = 0; if (it.kind !== 'hide'){ while (e.parentElement && g < 4){ var r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.width >= 60 && r.height >= 18 && cs.display !== 'inline') break; e = e.parentElement; g++; } } it.el = e; });
      items = items.filter(function(it, i){ return !items.some(function(o, j){ return j !== i && o.el !== it.el && it.el.contains(o.el) && it.kind !== 'hide' && it.kind !== 'show'; }); });
      var seen = new Set(); items = items.filter(function(it){ if (seen.has(it.el)) return false; seen.add(it.el); return true; }).slice(0, 8);
      var out = [], first = null, sx = window.scrollX, sy = window.scrollY;
      document.querySelectorAll('[data-kp-spot],.kp-spot-chip').forEach(function(n){ n.remove(); });
      items.forEach(function(it){
        var name = nameOf(it.el); out.push({k: it.kind, n: name});
        var r = it.el.getBoundingClientRect(), shown = r.width > 2 && r.height > 2 && getComputedStyle(it.el).display !== 'none';
        if (it.kind === 'hide' || !shown){ var c = document.createElement('div'); c.className = 'kp-spot-chip'; c.style.top = (10 + document.querySelectorAll('.kp-spot-chip').length * 38) + 'px'; c.textContent = (it.kind === 'hide' || !shown ? 'أُخفي: ' : '') + name; document.body.appendChild(c); setTimeout(function(){ c.remove(); }, 3300); return; }
        var d = document.createElement('div'); d.setAttribute('data-kp-spot', ''); d.className = 'k-' + it.kind; d.style.cssText = 'left:' + (r.left + sx - 4) + 'px;top:' + (r.top + sy - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px'; d.innerHTML = '<b>' + W[it.kind] + '</b>'; document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 3100);
        if (!first) first = it.el;
      });
      if (first){ var fr = first.getBoundingClientRect(); if (fr.top < 60 || fr.bottom > window.innerHeight - 20) first.scrollIntoView({behavior:'smooth', block:'center'}); }
      try { parent.postMessage({kpSpot: out}, '*'); } catch(x){}
    }
    KPTC.onChange(function(){ armed = 1; clearTimeout(armT); armT = setTimeout(function(){ armed = 0; }, 1000); });
  }

  /* ---- studio link: lets the studio list a page's sections, point at one, and follow which page is open ---- */
  function studioLink(){
    if (window.parent === window || !/kpprev|kpedit/.test(location.hash) || !window.KPTC) return;
    var pid = OWN || 'home', SKIP = '.k2-util,.util,header,.k2-head,.k2-drawer,.drawer,nav.sub,footer,.k2-foot,.kp-ask,.kp-top,.kp-fab,.floating-call,.dlg,.toast,#toast,#toastEl,.flash,.kp-notice,.kp-closed,.kx-rail,.kp-edbar,.kp-ed,.kp-spot-chip,[data-kp-spot],[data-kp-peek],.success-overlay,.success-page,.overlay,.modal-overlay,.modal-bg,.mbg,#kpGT,.skiptranslate,script,style,link,noscript,iframe,canvas.kp-hidden';
    function blocks(root, depth){
      var out = [];
      [].slice.call(root.children).forEach(function(e){
        if (e.matches(SKIP) || /^(ASIDE)$/.test(e.tagName)) return;
        var cs = getComputedStyle(e); if (cs.display === 'none' || cs.position === 'fixed') return;
        var h = e.getBoundingClientRect().height; if (h < 40) return;
        var inner = (e.tagName === 'MAIN' || (h > 700 && depth < 3)) ? blocks(e, depth + 1) : [];
        if (inner.length >= 2) out = out.concat(inner); else out.push(e);
      });
      return out;
    }
    function labelOf(e){
      var a = e.getAttribute('aria-label') || e.getAttribute('data-label'); if (a) return a.slice(0, 40);
      var h = e.querySelector('h1,h2,h3,h4,.kp-tag,.sec-title,.block-title'); var t = (h && h.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t){ var tx = (e.innerText || '').replace(/\s+/g, ' ').trim(); t = tx.slice(0, 34); }
      return t || (e.id ? '#' + e.id : e.tagName.toLowerCase());
    }
    function list(){
      var S = KPTC.site(), H = (S.hidden || {})[pid] || [], lab = (S.hiddenLabels || {})[pid] || {}, L = blocks(document.body, 0).map(function(e, i){ return {sel: selPath(e), label: labelOf(e), on: true, h: Math.round(e.getBoundingClientRect().height)}; });
      H.forEach(function(sel){ if (L.some(function(x){ return x.sel === sel; })) return; var m = lab[sel] || {}; L.splice(Math.min(m.i == null ? L.length : m.i, L.length), 0, {sel: sel, label: m.l || 'قسم مخفي', on: false}); });
      return L;
    }
    function post(){ try { parent.postMessage({kpSec: {page: pid, list: list()}}, '*'); } catch(x){} }
    var st = document.createElement('style'); st.textContent = '[data-kp-peek]{position:absolute;z-index:2147483000;pointer-events:none;border:3px solid #FFC93C;background:rgba(255,201,60,.14);border-radius:6px;box-shadow:0 0 0 4px rgba(46,44,120,.65)}[data-kp-peek] b{position:absolute;top:8px;inset-inline-start:8px;background:#2E2C78;color:#FFC93C;font:700 12px "Noto Kufi Arabic",sans-serif;padding:3px 11px;border-radius:10px}'; document.head.appendChild(st);
    function peek(sel, label){
      document.querySelectorAll('[data-kp-peek]').forEach(function(n){ n.remove(); }); if (!sel) return;
      var el; try { el = document.querySelector(sel); } catch(x){} if (!el) return;
      var r = el.getBoundingClientRect(); if (r.height < 4) return;
      if (r.top < 0 || r.top > window.innerHeight * .6) el.scrollIntoView({behavior: 'smooth', block: 'start'});
      setTimeout(function(){ var r2 = el.getBoundingClientRect(), d = document.createElement('div'); d.setAttribute('data-kp-peek', ''); d.style.cssText = 'left:' + (r2.left + scrollX) + 'px;top:' + (r2.top + scrollY) + 'px;width:' + r2.width + 'px;height:' + r2.height + 'px'; d.innerHTML = '<b>' + (label ? K2.esc(label) : 'هذا القسم') + '</b>'; document.body.appendChild(d); }, 380);
    }
    var K2 = KPTC;
    window.addEventListener('message', function(e){ var d = e.data || {}; if (d.kpAsk === 'sections') post(); if ('kpPeek' in d) peek(d.kpPeek, d.label); });
    var t = null; KPTC.onChange(function(){ clearTimeout(t); t = setTimeout(post, 500); });
    window.addEventListener('load', function(){ setTimeout(post, 700); try { parent.postMessage({kpPage: pid}, '*'); } catch(x){} });
  }

  /* ---- required fields: one engine for every page; the studio decides which fields are mandatory ---- */
  var REQ_DEFAULT = {
    umrah:['fn-ar','ln-ar','fn-en','ln-en','passport','passport-exp','l:رقم الجوال','l:الجنسية','l:رقم البطاقة','cardName','l:تاريخ الانتهاء','l:رمز الحماية CVV'],
    vip:['d-from','d-to','d-date','d-time','d-pax','l:الاسم','l:رقم الجوال','l:تاريخ المغادرة','l:عدد الركاب','l:ليلة الديوانية','l:موقع الديوانية','l:عدد الضيوف','intl-dest'],
    workshop:['l:الاسم','l:رقم الجوال','l:رقم اللوحة'],
    winch:['winchName','winchPhone','winchPlate','govSelect','l:الاسم','l:رقم الجوال','l:رقم اللوحة','l:الموديل والسنة','trackInput'],
    ads:['brandName','adMessage','adContact','startDate','endDate'],
    subs:['tk-from','tk-to','tk-date','tk-time'],
    lost:['lfDesc','lfDate','lfName','lfPhone','lfcProof','lfcName','lfcPhone']
  };
  function reqEngine(){
    var K = window.KPTC; if (!K || !K.site) return; var pid = OWN || 'home';
    function labelOf(el){
      var w = el.closest('.f,.ff,.field,.pax-field,.mf,.s-field,.cf-field,.date-field,.field-row>div') || el.parentNode, lb = w && w.querySelector('label,.pax-label,.f-label,.date-label'); if (!lb) return '';
      return lb.textContent.replace(/\(\s*اختياري\s*\)/g, '').replace(/[*✱]/g, '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s+/g, ' ').trim();
    }
    function keyOf(el){ if (el.id) return el.id; if (el.name) return 'n:' + el.name; var l = labelOf(el); return l ? 'l:' + l : null; }
    function over(){ var S = K.site(); return (S.required || {})[pid] || {}; }
    function isReq(el){ var k = keyOf(el); if (!k) return false; var o = over(); if (k in o) return !!o[k]; if (el.getAttribute('data-req') === '0') return false; if (el.getAttribute('data-req') === '1') return true; return (REQ_DEFAULT[pid] || []).indexOf(k) > -1; }
    function empty(el){
      var v = (el.value || '').trim(); if (el.tagName === 'SELECT'){ var o0 = el.options[0]; return !v || (el.selectedIndex === 0 && o0 && o0.value === ''); }
      if (/tel/.test(el.type) || /phone|tel|جوال|هاتف/i.test(keyOf(el) || '')) return K.latin(v).replace(/\D/g, '').length < 8;
      if (el.type === 'email' && v) return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      return !v;
    }
    function fields(root){ return [].filter.call(root.querySelectorAll('input,select,textarea'), function(e){ return !/^(checkbox|radio|hidden|file|range|button|submit)$/.test(e.type) && !e.disabled && !e.readOnly && e.offsetParent !== null; }); }
    var css = document.createElement('style');
    css.textContent = '.kp-bad{border-color:#C2352E!important;box-shadow:0 0 0 3px rgba(194,53,46,.18)!important;animation:kp-shake .35s}@keyframes kp-shake{25%{translate:5px 0}75%{translate:-5px 0}}.kp-reqm::after{content:" *";color:#C2352E;font-weight:700}.kp-errt{display:block;color:#C2352E;font:600 12px var(--f-body);margin-top:4px}';
    document.head.appendChild(css);
    function clear(e){ e.classList.remove('kp-bad'); e.removeAttribute('aria-invalid'); var n = e.nextElementSibling; if (n && n.classList && n.classList.contains('kp-errt')) n.remove(); }
    /* returns true when every required field inside root is filled; otherwise marks them, scrolls to the first and says why */
    function check(root){
      if (typeof root === 'string') root = document.querySelector(root); if (!root) return true;
      var bad = [], names = []; fields(root).forEach(function(e){ clear(e); if (isReq(e) && empty(e)){ bad.push(e); var n = labelOf(e) || e.placeholder || ''; if (n && names.indexOf(n) < 0) names.push(n); } });
      if (!bad.length) return true;
      bad.forEach(function(e){ e.classList.add('kp-bad'); e.setAttribute('aria-invalid', 'true'); e.addEventListener('input', function f(){ clear(e); e.removeEventListener('input', f); }); e.addEventListener('change', function f2(){ clear(e); e.removeEventListener('change', f2); }); });
      try { bad[0].scrollIntoView({behavior:'smooth', block:'center'}); bad[0].focus({preventScroll:true}); } catch(x){}
      try { showToast('أكمل الحقول الإلزامية: ' + names.slice(0, 3).join('، ') + (names.length > 3 ? ' …' : '')); } catch(x){}
      return false;
    }
    /* a red star on every mandatory field's label, kept current when the studio changes the rule */
    function mark(){ document.querySelectorAll('input,select,textarea').forEach(function(e){ if (/^(checkbox|radio|hidden|file|range|button|submit)$/.test(e.type)) return; var w = e.closest('.f,.ff,.field,.pax-field,.mf,.s-field,.cf-field,.date-field'), lb = w && w.querySelector('label,.pax-label,.f-label,.date-label'); if (lb) lb.classList.toggle('kp-reqm', isReq(e)); }); }
    window.KPReq = {key:keyOf, label:labelOf, isReq:isReq, check:check, mark:mark, over:over};
    var G = {
      umrah:[['nextStep', function(){ try { return '#step' + currentStep; } catch(x){ return null; } }], ['processPayment', function(){ return '#step5'; }]],
      vip:[['confirmBooking', function(){ return '#tab-domestic'; }], ['showSuccess', function(t){ return t === 'international' ? '#tab-international' : t === 'diwaniya' ? '#tab-diwaniya' : null; }]],
      winch:[['submitWinch', function(){ return '#pane-winch'; }], ['doTrack', function(){ return '#pane-track'; }]],
      workshop:[['submitWorkshop', function(){ return '#pane-workshop'; }]],
      ads:[['submitOrder', function(){ return '.page-body'; }]],
      subs:[['addTicketToCart', function(){ return '.route-sel-box'; }]]
    };
    (G[pid] || []).forEach(function(g){ var o = window[g[0]]; if (typeof o !== 'function') return; window[g[0]] = function(){ var sc = g[1].apply(this, arguments); if (sc && !check(sc)) return; return o.apply(this, arguments); }; });
    // umrah: every passenger needs a seat before moving on
    if (pid === 'umrah' && typeof window.canAdvance === 'function'){ var ca = window.canAdvance; window.canAdvance = function(){ try { if (currentStep === 3) return selectedSeats.length === paxCounts.adult + paxCounts.child; } catch(x){} return ca.apply(this, arguments); }; }
    mark(); K.onChange(mark); new MutationObserver(function(){ clearTimeout(mark.t); mark.t = setTimeout(mark, 200); }).observe(document.body, {childList:true, subtree:true});
  }

  /* ---- small page fill-ins: Captain-K topics ---- */
  function polish(){
    if (OWN === 'assistant'){
      var host = document.querySelector('.demo-content'); if (!host || host.querySelector('.ck-topics')) return;
      var T = [['الخطوط والمحطات','من أي محطة ينطلق خط 15؟','route'],['بطاقة التوفير','كم سعر بطاقة التوفير؟','card'],['رحلات العمرة','ما أسعار رحلات العمرة؟','star'],['تأجير الحافلات','كم سعر تأجير حافلة VIP؟','bus'],['الونش والورشة','كم سعر الونش؟','wrench'],['المفقودات','أريد أن أبلّغ عن مفقودات','search'],['الإعلان على الحافلات','كيف أعلن على الحافلات؟','megaphone'],['التواصل','ما رقم الخط الساخن؟','phone']];
      var box = document.createElement('div'); box.className = 'ck-topics';
      box.innerHTML = '<div class="ck-h"><h2>بماذا يساعدك كابتن K؟</h2><p>اختر موضوعاً فيفتح المحادثة ويجيبك فوراً، أو اكتب سؤالك بكلماتك.</p></div><div class="ck-g">' + T.map(function(t, i){ return '<button type="button" data-q="' + t[1] + '" style="--i:' + i + '"><i class="ki" aria-hidden="true"><svg viewBox="0 0 24 24">' + (P[t[2]] || P.chat) + '</svg></i><b>' + t[0] + '</b><span>«' + t[1] + '»</span></button>'; }).join('') + '</div>';
      host.insertBefore(box, host.firstChild);
      box.addEventListener('click', function(e){ var b = e.target.closest('[data-q]'); if (!b) return; try { openChat(); setTimeout(function(){ quickAsk(b.getAttribute('data-q')); }, 350); } catch(x){} });
    }
  }

  /* ---- lost and found: the radar page (assets/lost.js) ---- */
  function lostKit(){
    if (OWN !== 'lost') return;
    var q = document.createElement('script'); q.src = '../assets/qrcode.min.js';
    var next = function(){ var n = document.createElement('script'); n.src = '../assets/lost.js'; document.head.appendChild(n); };
    q.onload = next; q.onerror = next; document.head.appendChild(q);
  }

  /* ---- subs: the ticket's QR code is a real, scannable code (it opens the site on the subscriptions page) ---- */
  function ticketQR(){
    if (OWN !== 'subs') return;
    var q = document.createElement('script'); q.src = '../assets/qrcode.min.js';
    q.onload = function(){
      window.generateQR = function(){
        var box = document.getElementById('qrCode'); if (!box || !window.qrcode) return;
        var num = (document.getElementById('tkNum') || {}).textContent || 'KPTC', base = new URL('../index.html', location.href).href.split('#')[0].split('?')[0];
        try { var qr = window.qrcode(0, 'M'); qr.addData(base + '?ticket=' + encodeURIComponent(num.trim()) + '#/subs'); qr.make(); box.innerHTML = qr.createSvgTag({cellSize:4, margin:0, scalable:true}); box.classList.add('real'); box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'رمز QR للتذكرة ' + num.trim()); } catch(e){}
      };
      try { window.generateQR(); } catch(e){}
    };
    document.head.appendChild(q);
  }

  /* ---- ads: a 3D K-Bus the visitor can spin, with the campaign on the faces they picked ---- */
  function bus3d(fallback){
    var host = document.getElementById('lpBus'); if (!host) return;
    function val(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
    function state(){
      var sel = []; try { sel = selectedPositions.map(function(p){ return p.id; }); } catch(x){}
      var col = '#2E2C78'; try { col = adColor; } catch(x){}
      var has = function(k){ return sel.indexOf(k) > -1; }, wrap = has('wrap'), side = wrap || has('side-full') || has('side-half');
      var faces = {right: side, left: side, rear: wrap || has('rear'), front: wrap || has('front'), roof: wrap || has('roof')};
      var IMG = window.kpAdImages || {}; Object.keys(IMG).forEach(function(k){ if (IMG[k]) faces[k] = true; });   // a picture is always shown on its own face
      var any = faces.right || faces.rear || faces.front || faces.roof, demo = !any;
      if (demo) faces.right = faces.left = true;                      // nothing chosen yet: show a sample on the sides
      return {color: col, brand: val('brandName') || 'علامتك التجارية', message: val('adMessage') || 'رسالتك الإعلانية هنا', contact: val('adContact'), faces: faces,
              mode: wrap ? 'wrap' : has('side-full') ? 'full' : has('side-half') ? 'half' : (IMG.right || IMG.left) ? 'full' : 'half', demo: demo, inside: has('interior') || has('digital'), images: IMG};
    }
    function load(src, cb){ var sc = document.createElement('script'); sc.src = src; sc.onload = cb; sc.onerror = fallback; document.head.appendChild(sc); }
    function begin(M){
      var wrap = document.createElement('div'); wrap.className = 'kp-3d';
      wrap.innerHTML = '<div class="kp-3d-view"></div><div class="kp-3d-bar"><span class="kp-3d-hint"><i class="ki" aria-hidden="true"><svg viewBox="0 0 24 24">' + P.refresh + '</svg></i>اسحب لتدوير الحافلة</span><div class="kp-3d-views" role="group" aria-label="زاوية العرض">' +
        [['right','الجانب الأيمن'],['left','الجانب الأيسر'],['rear','الخلف'],['front','المقدمة'],['roof','السقف']].map(function(v){ return '<button type="button" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div></div><p class="kp-3d-note" aria-live="polite"></p>';
      host.parentNode.insertBefore(wrap, host);
      var api = M.mount(wrap.querySelector('.kp-3d-view'), state);
      if (!api){ wrap.remove(); return fallback(); }
      host.style.display = 'none'; window.__kpGLM = M.gl ? M : null;
      if (window.__kpHero3d){ var hf = window.__kpHero3d; window.__kpHero3d = null; hf(true); }
      var note = wrap.querySelector('.kp-3d-note');
      function sync(){ api.refresh(); var s = state(); note.textContent = s.demo ? 'معاينة تجريبية على الجانبين. اختر مواضع الإعلان من البطاقات أعلاه لتراها على الحافلة.' : (s.inside ? 'المواضع الداخلية والشاشات الرقمية لا تظهر على هيكل الحافلة الخارجي.' : 'هذا شكل إعلانك على المواضع التي اخترتها.'); }
      wrap.querySelector('.kp-3d-views').addEventListener('click', function(e){ var b = e.target.closest('[data-v]'); if (!b) return; api.look(b.getAttribute('data-v')); wrap.querySelectorAll('[data-v]').forEach(function(x){ x.classList.toggle('on', x === b); }); });
      var up = window.updatePreview; if (typeof up === 'function') window.updatePreview = function(){ var r = up.apply(this, arguments); try { sync(); } catch(x){} return r; };
      var tg = window.togglePosition; if (typeof tg === 'function') window.togglePosition = function(el, id){ var r = tg.apply(this, arguments); var v = {'side-full':'right','side-half':'right','rear':'rear','front':'front','roof':'roof','wrap':'hero'}[id]; if (v && el.classList.contains('selected')) api.look(v); return r; };
      /* ---- real pictures on any face of the bus, at their true size ---- */
      var IM = window.kpAdImages = {}, FACES = [['right','الجانب الأيمن'],['left','الجانب الأيسر'],['rear','الخلف'],['front','المقدمة'],['roof','السقف']];
      var upBox = document.createElement('div'); upBox.className = 'kp-up'; wrap.appendChild(upBox);
      var sym = true;
      function cm(v){ return Math.round(v * 100); }
      function pos(id){ return document.querySelector('[onclick*="togglePosition(this,\'' + id + '\'"]'); }
      function ensure(face){
        var want = {right:'side-full', left:'side-full', rear:'rear', front:'front', roof:'roof'}[face], el, sel = [];
        try { sel = selectedPositions.map(function(p){ return p.id; }); } catch(x){}
        if ((face === 'right' || face === 'left') && (sel.indexOf('side-full') > -1 || sel.indexOf('side-half') > -1 || sel.indexOf('wrap') > -1)) return;
        if (sel.indexOf(want) > -1 || sel.indexOf('wrap') > -1) return; el = pos(want); if (el && !el.classList.contains('selected')) el.click();
      }

      /* ---- long-press the picture, then drag to choose which part of it shows ---- */
      function cropGeo(c){
        var f = c.closest('[data-f]').getAttribute('data-f'), im = IM[f]; if (!im) return null;
        var z = M.zones(state().mode)[f], ratio = z.w / z.h, ir = im.el.width / im.el.height;
        return {f:f, im:im, fw: ir > ratio ? ratio / ir : 1, fh: ir > ratio ? 1 : ir / ratio};
      }
      function drawCrop(c){
        var g = cropGeo(c), cv = c.querySelector('canvas'); if (!g || !cv) return;
        var w = c.clientWidth || 280, h = c.clientHeight || Math.round(w / 2), d = window.devicePixelRatio || 1, x = cv.getContext('2d');
        cv.width = Math.round(w * d); cv.height = Math.round(h * d);
        x.drawImage(g.im.el, 0, 0, cv.width, cv.height);
        var l = (1 - g.fw) * (g.im.ox == null ? .5 : g.im.ox) * cv.width, t = (1 - g.fh) * (g.im.oy == null ? .5 : g.im.oy) * cv.height, ww = g.fw * cv.width, hh = g.fh * cv.height;
        x.fillStyle = 'rgba(20,19,58,.62)'; x.fillRect(0, 0, cv.width, t); x.fillRect(0, t + hh, cv.width, cv.height - t - hh); x.fillRect(0, t, l, hh); x.fillRect(l + ww, t, cv.width - l - ww, hh);
        x.strokeStyle = '#FFC93C'; x.lineWidth = 3 * d; x.strokeRect(l + 1.5 * d, t + 1.5 * d, ww - 3 * d, hh - 3 * d);
      }
      function moveCrop(c, dx, dy){
        var g = cropGeo(c); if (!g) return; var im = g.im, f = g.f, w = c.clientWidth, h = c.clientHeight, twin = sym && (f === 'right' || f === 'left') ? IM[f === 'right' ? 'left' : 'right'] : null;
        var cl = function(v){ return Math.max(0, Math.min(1, v)); };
        if (g.fw < .999){ im.ox = cl((im.ox == null ? .5 : im.ox) + dx / ((1 - g.fw) * w)); if (twin) twin.ox = im.ox; }
        if (g.fh < .999){ im.oy = cl((im.oy == null ? .5 : im.oy) + dy / ((1 - g.fh) * h)); if (twin) twin.oy = im.oy; }
        drawCrop(c); if (!moveCrop.q){ moveCrop.q = requestAnimationFrame(function(){ moveCrop.q = 0; api.refresh(); }); }
      }
      function drawCrops(){
        [].forEach.call(upBox.querySelectorAll('.kp-crop'), function(c){
          drawCrop(c);
          var t = 0, on = false, sx = 0, sy = 0, lx = 0, ly = 0;
          function off(){ clearTimeout(t); on = false; c.classList.remove('on'); }
          c.addEventListener('pointerdown', function(e){ if (e.button) return; sx = lx = e.clientX; sy = ly = e.clientY; clearTimeout(t);
            t = setTimeout(function(){ on = true; c.classList.add('on'); try { if (navigator.vibrate) navigator.vibrate(15); } catch(x){} try { c.setPointerCapture(e.pointerId); } catch(x){} }, 320); });
          c.addEventListener('pointermove', function(e){
            if (!on){ if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) clearTimeout(t); lx = e.clientX; ly = e.clientY; return; }
            e.preventDefault(); moveCrop(c, e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; });
          c.addEventListener('touchmove', function(e){ if (on) e.preventDefault(); }, {passive:false});
          c.addEventListener('contextmenu', function(e){ e.preventDefault(); });
          ['pointerup','pointercancel','pointerleave'].forEach(function(n){ c.addEventListener(n, off); });
          c.addEventListener('keydown', function(e){ var k = {ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[e.key]; if (!k) return; e.preventDefault(); moveCrop(c, k[0], k[1]); });
        });
      }
      function paintUp(){
        var z = M.zones(state().mode);
        upBox.innerHTML = '<div class="kp-up-h"><b>ارفع تصميم إعلانك</b><small>اختر الجهة وارفع الصورة، وتظهر على الحافلة بمقاسها الحقيقي. تُختار المواضع والأسعار من البطاقات أعلاه.</small></div><div class="kp-up-g">' + FACES.map(function(f){
          var k = f[0], im = IM[k], zz = z[k], ratio = zz.w / zz.h, warn = '', ctl = '';
          if (im){ var ir = im.el.width / im.el.height, off = Math.abs(Math.log(ir / ratio));
            if (off > .15) warn = '<em>نسبة صورتك ' + ir.toFixed(1) + ':1 غير نسبة المساحة ' + ratio.toFixed(1) + ':1. ' + (im.fit === 'contain' ? 'تظهر كاملة بهوامش من لون الحملة.' : 'تُقصّ الأطراف الزائدة، حرّك موضع القص أو اختر «احتواء».') + '</em>';
            ctl = '<div class="ac"><button type="button" data-a="fit">' + (im.fit === 'contain' ? 'ملء المساحة' : 'احتواء كامل') + '</button><button type="button" class="rmv" data-a="rm" aria-label="إزالة الصورة" title="إزالة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' + (im.fit !== 'contain' && off > .02 ? '<div class="kp-crop" data-a="crop" tabindex="0" role="group" aria-label="موضع الصورة داخل المساحة، اضغط مطولاً ثم اسحب، أو استخدم الأسهم" style="aspect-ratio:' + ir.toFixed(3) + ';width:min(100%,' + Math.round(170 * ir) + 'px)"><canvas></canvas></div><small class="kp-crop-h">اضغط مطولاً على الصورة ثم اسحب لتحريك موضع القص</small>' : ''); }
          return '<div class="kp-up-c' + (im ? ' has' : '') + '" data-f="' + k + '"><button type="button" class="th" data-a="up" aria-label="رفع صورة ' + f[1] + '">' + (im ? '<img src="' + im.thumb + '" alt="">' : '<span>+</span>') + '</button><b>' + f[1] + '</b><small>' + cm(zz.w) + '×' + cm(zz.h) + ' سم · ' + ratio.toFixed(1) + ':1<br>الأفضل ' + Math.round(zz.w * 250) + '×' + Math.round(zz.h * 250) + ' بكسل</small>' + warn + (im ? '' : '<button type="button" class="up" data-a="up">'+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>'+'<span>رفع صورة</span></button>') + ctl + '</div>'; }).join('') + '</div>' +
          '<label class="kp-up-s"><input type="checkbox" id="kpSym"' + (sym ? ' checked' : '') + '> الجانبان بالصورة نفسها (الأيمن والأيسر)</label>';
        drawCrops();
      }
      upBox.addEventListener('click', function(e){
        var b = e.target.closest('[data-a]'); if (!b) return; var f = b.closest('[data-f]').getAttribute('data-f'), a = b.getAttribute('data-a');
        if (a === 'up'){ var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none'; document.body.appendChild(inp);
          inp.onchange = function(){ var file = inp.files && inp.files[0]; inp.remove(); if (!file) return; if (!/^image\//.test(file.type)) return toast('الملف ليس صورة');
            var r = new FileReader(); r.onload = function(){ var im = new Image(); im.onload = function(){
              var k = Math.min(1, 2600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
              var t = document.createElement('canvas'), tk = 120 / Math.max(c.width, c.height); t.width = Math.round(c.width * tk); t.height = Math.round(c.height * tk); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
              var rec = {el:c, fit:'cover', ox:.5, oy:.5, name:file.name, thumb:t.toDataURL('image/jpeg', .7)};
              IM[f] = rec; var twin = f === 'right' ? 'left' : f === 'left' ? 'right' : null; if (twin && sym) IM[twin] = Object.assign({}, rec);
              ensure(f); if (twin && sym) ensure(twin); sync(); api.look(f); toast('رُفعت الصورة على ' + FACES.filter(function(x){ return x[0] === f; })[0][1]); };
              im.onerror = function(){ toast('تعذّرت قراءة الصورة'); }; im.src = r.result; };
            r.readAsDataURL(file); };
          inp.click(); }
        else if (a === 'rm'){ delete IM[f]; if (sym && (f === 'right' || f === 'left')) delete IM[f === 'right' ? 'left' : 'right']; sync(); }
        else if (a === 'fit'){ var cur = IM[f].fit === 'contain' ? 'cover' : 'contain'; IM[f].fit = cur; if (sym && IM[f === 'right' ? 'left' : f === 'left' ? 'right' : '']) IM[f === 'right' ? 'left' : 'right'].fit = cur; sync(); }
      });
      upBox.addEventListener('input', function(e){ var b = e.target.closest('[data-a="pos"]'); if (!b) return; var f = b.closest('[data-f]').getAttribute('data-f'), v = b.value / 100, key = b.getAttribute('data-h') === '1' ? 'ox' : 'oy'; IM[f][key] = v; if (sym && (f === 'right' || f === 'left') && IM[f === 'right' ? 'left' : 'right']) IM[f === 'right' ? 'left' : 'right'][key] = v; api.refresh(); });
      upBox.addEventListener('change', function(e){ if (e.target.id === 'kpSym') sym = e.target.checked; });
      var syncBase = sync; sync = function(){ syncBase(); if (!upBox.contains(document.activeElement) || !document.activeElement.matches('input[type=range]')) paintUp(); };
      function toast(t){ try { showToast(t); } catch(x){} }
      sync();
    }
    /* the real 3D K-Bus model (glTF) when the browser can do WebGL2/ES modules; otherwise the lighter built-in one */
    function classic(){ load('../assets/three.min.js', function(){ load('../assets/bus3d.js', function(){ begin(window.KPBus3D); }); }); }
    try {
      var dyn = new Function('u', 'return import(u)');
      dyn('../assets/busgl.js').then(function(M){ return M.ready().then(function(g){ if (g) begin({mount: M.mount, zones: M.zones, gl: true}); else classic(); }); }).catch(classic);
    } catch(e){ classic(); }
  }

  /* ---- ads: the campaign preview is painted onto a real K-Bus photo ---- */
  function adsStage(){
    if (OWN !== 'ads') return;
    function stage(host, ad, cls){
      if (!host || !ad) return;
      var box = document.createElement('div'); box.className = 'kp-stagebox ' + cls;
      var st = document.createElement('div'); st.className = 'kp-stage'; st.style.backgroundImage = 'url(../assets/kbus-side.jpg)';
      st.appendChild(ad); ad.classList.add('kp-onbus'); box.appendChild(st);
      var cap = document.createElement('span'); cap.className = 'kp-stagecap'; cap.textContent = 'حافلة K-Bus الرسمية — صورة حقيقية'; box.appendChild(cap);
      host.parentNode.insertBefore(box, host); host.style.display = 'none';
      return st;
    }
    bus3d(function(){   // no WebGL: fall back to the photo stage
      if (window.__kpHero3d){ var hf = window.__kpHero3d; window.__kpHero3d = null; hf(false); }
      var st = stage(document.getElementById('lpBus'), document.getElementById('lpSideAd'), 'kp-live');
      var rear = document.getElementById('lpRearAd'); if (st && rear){ st.appendChild(rear); rear.classList.add('kp-rearflag'); }
    });
    // hero: the same 3D K-Bus, turning slowly and trying on sample campaigns
    var hero = document.querySelector('.bus-svg-wrap');
    if (hero){
      var SAMPLES = [{n:'أصفر جريء', color:'#FFC93C', brand:'علامتك التجارية', message:'إعلانك يجوب الكويت كل يوم'}, {n:'أخضر هادئ', color:'#1E7F55', brand:'افتتاح قريباً', message:'يراك الركاب والمارة في كل شارع'}, {n:'أحمر لافت', color:'#DC2626', brand:'عرض الموسم', message:'أكثر من 400 حافلة · 26 مساراً'}], si = 0, api = null, timer = null;
      var h3 = document.createElement('div'); h3.className = 'kp-hero3d';
      h3.innerHTML = '<div class="kp-hero3d-v"></div><div class="kp-hero3d-b"><span>اسحب الحافلة لتدويرها</span><div>' + SAMPLES.map(function(x, i){ return '<button type="button" data-s="' + i + '" class="' + (i ? '' : 'on') + '" title="' + x.n + '" aria-label="' + x.n + '" style="--c:' + (x.color.match(/#[0-9a-f]{6}/i) || ['#FFC93C'])[0] + '"></button>'; }).join('') + '</div><a href="#livePreview" class="kp-hero3d-go">جرّب تصميمك</a></div>';
      hero.parentNode.insertBefore(h3, hero); hero.style.display = 'none';
      var pick = function(i){ si = i; h3.querySelectorAll('[data-s]').forEach(function(x, k){ x.classList.toggle('on', k === i); }); if (api) api.refresh(); };
      // the sample the visitor likes becomes the real campaign in the builder, and the page scrolls to the live preview
      function tryDesign(i){
        var x = SAMPLES[i], set = function(id, v){ var e = document.getElementById(id); if (e){ e.value = v; e.dispatchEvent(new Event('input', {bubbles:true})); } };
        try { adColor = x.color; } catch(z){}
        document.querySelectorAll('.color-opt').forEach(function(c){ c.classList.toggle('selected', (c.getAttribute('style') || '').toLowerCase().indexOf(x.color.toLowerCase()) > -1); });
        set('brandName', x.brand); set('adMessage', x.message);
        try { var sel = selectedPositions.map(function(p){ return p.id; }); if (!sel.length){ var card = document.querySelector('[onclick*="togglePosition(this,\'side-full\'"]'); if (card) card.click(); } } catch(z){}
        try { updatePreview(); } catch(z){}
        var t = document.querySelector('.kp-3d') || document.querySelector('.builder-card'); if (t) t.scrollIntoView({behavior:'smooth', block:'center'});
        try { showToast('نمط «' + x.n + '» جاهز. عدّل النصوص وارفع صورتك وشاهد النتيجة على الحافلة.'); } catch(z){}
      }
      h3.addEventListener('click', function(e){ var b2 = e.target.closest('[data-s]'); if (b2){ clearInterval(timer); pick(+b2.getAttribute('data-s')); try { showToast('نمط «' + SAMPLES[si].n + '» — اضغط «جرّب تصميمك» لتطبيقه على حملتك'); } catch(z){} } var g = e.target.closest('.kp-hero3d-go'); if (g){ e.preventDefault(); clearInterval(timer); tryDesign(si); } });
      window.__kpHero3d = function(ok){
        if (ok && (window.__kpGLM || window.KPBus3D)) api = (window.__kpGLM || KPBus3D).mount(h3.querySelector('.kp-hero3d-v'), function(){ var x = SAMPLES[si]; return {color:x.color, brand:x.brand, message:x.message, contact:'1880001', faces:{right:true, left:true, rear:true}, mode:'full'}; });
        if (api){ window.__kpHeroApi = api; timer = setInterval(function(){ if (!document.hidden) pick((si + 1) % SAMPLES.length); }, 4500); h3.querySelector('.kp-hero3d-v').addEventListener('pointerdown', function(){ clearInterval(timer); }); }
        else { h3.remove(); hero.style.display = ''; stage(hero, document.getElementById('heroBusAd'), 'kp-herobus'); }   // no WebGL: the official photo
      };
    }
  }

  /* ---- VIP: see the coach before you book ---- */
  function vipGallery(){
    if (OWN !== 'vip') return;
    var hero = document.querySelector('.hero.kp-hero'); if (!hero) return;
    var shots = [['coach-2.jpg','الخلف والجانب','حافلة VIP بهوية KPTC'],['coach-1.jpg','المنظر الجانبي','نوافذ بانورامية على طول الحافلة'],['coach-door.jpg','باب الصعود','درجات واسعة ومدخل مريح'],['coach-interior.jpg','المقصورة','مقاعد وثيرة مع طاولة للجلسات'],['coach-3.jpg','الواجهة الأمامية','زجاج أمامي بانورامي']];
    /* the photos can be replaced from the studio (Site > VIP photos); the files in /assets are the fallback */
    function gi(i){ var m = null; try { m = window.KPTC.site().media.vip; } catch(x){} return (m && m['gal.' + i]) || ('../assets/' + shots[i][0]); }
    var sec = document.createElement('section'); sec.className = 'kp-vipg';
    sec.innerHTML = '<div class="kp-vipg-in"><div class="kp-vipg-view"><img id="kpVipImg" src="' + gi(0) + '" alt="' + shots[0][2] + '"><span id="kpVipCap">' + shots[0][2] + '</span><em>حرّك المؤشر للتكبير</em></div>' +
      '<div class="kp-vipg-side"><small>صور حقيقية من أسطول KPTC</small><h2>شاهد حافلتك قبل أن تحجز</h2><p>هذه هي الحافلة التي ستصل إلى باب ضيوفك: حافلة VIP تتسع حتى <b>45</b> راكباً، بمقصورة هادئة وسائق معتمد.</p>' +
      '<ul><li><b>45</b><span>راكباً في حافلة VIP</span></li><li><b>1962</b><span>خبرة في النقل منذ</span></li><li><b>6</b><span>محافظات ورحلات إقليمية</span></li></ul>' +
      '<div class="kp-vipg-th">' + shots.map(function(s, i){ return '<button type="button" class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="' + s[1] + '"><img src="' + gi(i) + '" alt=""><span>' + s[1] + '</span></button>'; }).join('') + '</div>' +
      '<div class="kp-vipg-cta"><button type="button" class="k2-btn k2-btn-sign" id="kpVipGo">احجز هذه الحافلة</button><span>أو اتصل <b dir="ltr">1880001</b></span></div></div></div>';
    var mc = document.querySelector('.main-content'); if (mc) mc.parentNode.insertBefore(sec, mc.nextSibling); else hero.parentNode.insertBefore(sec, hero.nextSibling);
    try { window.KPTC.onChange(function(){ sec.querySelectorAll('.kp-vipg-th img').forEach(function(t, k){ t.src = gi(k); }); var im = sec.querySelector('#kpVipImg'); if (im) im.src = gi(+(sec.querySelector('.kp-vipg-th .on') || {dataset:{i:0}}).dataset.i); }); } catch(x){}
    var img = sec.querySelector('#kpVipImg'), view = sec.querySelector('.kp-vipg-view'), cur = 0, auto;
    function show(i){ cur = i; img.classList.add('out'); setTimeout(function(){ img.src = gi(i); img.alt = shots[i][2]; sec.querySelector('#kpVipCap').textContent = shots[i][2]; img.classList.remove('out'); }, 180); sec.querySelectorAll('.kp-vipg-th button').forEach(function(b, k){ b.classList.toggle('on', k === i); }); }
    sec.querySelector('.kp-vipg-th').addEventListener('click', function(e){ var b = e.target.closest('[data-i]'); if (b){ clearInterval(auto); show(+b.getAttribute('data-i')); } });
    view.addEventListener('mousemove', function(e){ var r = view.getBoundingClientRect(); img.style.transformOrigin = ((e.clientX - r.left)/r.width*100) + '% ' + ((e.clientY - r.top)/r.height*100) + '%'; view.classList.add('zoom'); clearInterval(auto); });
    view.addEventListener('mouseleave', function(){ view.classList.remove('zoom'); });
    sec.querySelector('#kpVipGo').addEventListener('click', function(){ var t = document.querySelector('.vb-hero .service-tabs') || hero; window.scrollTo({top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - 90), behavior:'smooth'}); });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) auto = setInterval(function(){ show((cur + 1) % shots.length); }, 4200);
  }


  /* ---- the assistant is always one obvious tap away ---- */
  function assistantEntry(){
    var fab = document.querySelector('.kp-fab');
    if (fab && !fab.querySelector('.kp-fab-t')){ var t = document.createElement('span'); t.className = 'kp-fab-t'; t.textContent = OWN === 'assistant' || OWN === 'reclient' ? 'كابتن K' : 'كابتن K'; fab.appendChild(t); }
    if (OWN === 'assistant'){ try { if (sessionStorage.getItem('kptc.chat')){ sessionStorage.removeItem('kptc.chat'); setTimeout(function(){ if (typeof openChat === 'function') openChat(); }, 500); } } catch(x){} return; }
    if (fab || !document.querySelector('.k2-head, body > header') || document.querySelector('.floating-call')) return;
    var a = link('KPTC_AI_Assistant.html', '', 'kp-ask'); a.setAttribute('aria-label', 'اسأل كابتن K');
    a.innerHTML = '<i class="ki" aria-hidden="true"><svg viewBox="0 0 24 24">' + P.chat + '</svg></i><span>اسأل كابتن K</span><i class="kp-on" aria-hidden="true"></i>';
    a.addEventListener('click', function(){ try { sessionStorage.setItem('kptc.chat', '1'); } catch(x){} });
    document.body.appendChild(a);
  }

  function init(){
    chrome(); assistantEntry(); capture(); routesMap(); adsStage(); vipGallery(); bookingKit(); winchKit(); adSceneKit(); portalKit(); polish(); ticketQR(); lostKit(); reqEngine(); siteEdits(); spotlight(); studioLink(); i18n();
    walk(document.body);
    stages();
    if (window.KPTC) KPTC.onChange(function(){ visibility(); });
    forms();
    homeExtras();
    footerStrip();
    standalone();
    countUp(); backToTop(); lineBus(); gatewayKeys();
    new MutationObserver(function(ms){
      ms.forEach(function(m){
        if (m.type === 'characterData') return swapText(m.target);
        m.addedNodes.forEach(function(n){ if (!(n.nodeType===1 && n.classList && (n.classList.contains('ki')||n.classList.contains('ki-dot')))) walk(n); });
      });
    }).observe(document.body, {childList:true, subtree:true, characterData:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
