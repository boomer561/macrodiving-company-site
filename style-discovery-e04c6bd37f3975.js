/* Keep evidence and scores on individual guides. Group only after every filter. */
const diveDiscovery = (() => {
  'use strict';
  const data = [{"id":"lembeh","placeId":"lembeh","placeLabel":"Lembeh Strait","guidePath":"destinations/lembeh/index.html","styles":["blackwater","muck"]},{"id":"anilao","placeId":"anilao","placeLabel":"Anilao","guidePath":"destinations/guides/anilao.html","styles":["blackwater","muck"]},{"id":"blue-heron-bridge","placeId":"blue-heron-bridge","placeLabel":"Blue Heron Bridge","guidePath":"destinations/guides/blue-heron-bridge.html","styles":["muck"]},{"id":"komodo","placeId":"komodo","placeLabel":"Komodo","guidePath":"destinations/guides/komodo.html","styles":["muck"]},{"id":"monterey-bay","placeId":"monterey-bay","placeLabel":"Monterey Bay","guidePath":"destinations/guides/monterey-bay.html","styles":[]},{"id":"milne-bay","placeId":"milne-bay","placeLabel":"Milne Bay","guidePath":"destinations/guides/milne-bay.html","styles":["muck"]},{"id":"akaroa","placeId":"akaroa","placeLabel":"Akaroa Harbour","guidePath":"destinations/guides/akaroa.html","styles":[]},{"id":"alor","placeId":"alor","placeLabel":"Alor & Kalabahi Bay","guidePath":"destinations/guides/alor.html","styles":["muck"]},{"id":"ambon","placeId":"ambon","placeLabel":"Ambon Bay","guidePath":"destinations/guides/ambon.html","styles":["blackwater","muck"]},{"id":"amed","placeId":"amed","placeLabel":"Amed","guidePath":"destinations/guides/amed.html","styles":["muck"]},{"id":"anda","placeId":"anda","placeLabel":"Anda","guidePath":"destinations/guides/anda.html","styles":["muck"]},{"id":"anilao-blackwater","placeId":"anilao","placeLabel":"Anilao","guidePath":"destinations/guides/anilao-blackwater.html","styles":["blackwater"]},{"id":"anilao-sites","placeId":"anilao","placeLabel":"Anilao","guidePath":"destinations/guides/anilao-sites.html","styles":["blackwater","muck"]},{"id":"aninuan","placeId":"aninuan","placeLabel":"Aninuan / Sabang macro sites","guidePath":"destinations/guides/aninuan.html","styles":[]},{"id":"arraial-do-cabo","placeId":"arraial-do-cabo","placeLabel":"Arraial do Cabo","guidePath":"destinations/guides/arraial-do-cabo.html","styles":[]},{"id":"azores","placeId":"azores","placeLabel":"Azores","guidePath":"destinations/guides/azores.html","styles":[]},{"id":"banda-islands","placeId":"banda-islands","placeLabel":"Banda Islands","guidePath":"destinations/guides/banda-islands.html","styles":[]},{"id":"bangka","placeId":"bangka","placeLabel":"Bangka Island","guidePath":"destinations/guides/bangka.html","styles":["blackwater"]},{"id":"barbados","placeId":"barbados","placeLabel":"Barbados","guidePath":"destinations/guides/barbados.html","styles":[]},{"id":"bay-of-islands","placeId":"bay-of-islands","placeLabel":"Bay of Islands","guidePath":"destinations/guides/bay-of-islands.html","styles":[]},{"id":"bima-bay","placeId":"bima-bay","placeLabel":"Bima Bay","guidePath":"destinations/guides/bima-bay.html","styles":["muck"]},{"id":"bocas-del-toro","placeId":"bocas-del-toro","placeLabel":"Bocas del Toro","guidePath":"destinations/guides/bocas-del-toro.html","styles":[]},{"id":"bonaire","placeId":"bonaire","placeLabel":"Bonaire","guidePath":"destinations/guides/bonaire.html","styles":[]},{"id":"cabilao","placeId":"cabilao","placeLabel":"Cabilao Island","guidePath":"destinations/guides/cabilao.html","styles":["muck"]},{"id":"camiguin","placeId":"camiguin","placeLabel":"Camiguin Island, Philippines","guidePath":"destinations/guides/camiguin.html","styles":["muck"]},{"id":"cozumel-blackwater","placeId":"cozumel","placeLabel":"Cozumel","guidePath":"destinations/cozumel/index.html","styles":["blackwater"]},{"id":"curacao","placeId":"curacao","placeLabel":"Curaçao","guidePath":"destinations/guides/curacao.html","styles":[]},{"id":"dahab","placeId":"dahab","placeLabel":"Dahab","guidePath":"destinations/guides/dahab.html","styles":[]},{"id":"dauin","placeId":"dauin","placeLabel":"Dauin","guidePath":"destinations/guides/dauin.html","styles":["blackwater","muck"]},{"id":"dauin-sites","placeId":"dauin","placeLabel":"Dauin","guidePath":"destinations/guides/dauin-sites.html","styles":["blackwater","muck"]},{"id":"derawan","placeId":"derawan","placeLabel":"Derawan / Sangalaki area","guidePath":"destinations/guides/derawan.html","styles":["muck"]},{"id":"dili","placeId":"dili","placeLabel":"Dili and Tasi Tolu","guidePath":"destinations/guides/dili.html","styles":["muck"]},{"id":"dominica","placeId":"dominica","placeLabel":"Dominica","guidePath":"destinations/guides/dominica.html","styles":[]},{"id":"donsol","placeId":"donsol","placeLabel":"Donsol, Sorsogon","guidePath":"destinations/guides/donsol.html","styles":[]},{"id":"eaglehawk-neck","placeId":"eaglehawk-neck","placeLabel":"Eaglehawk Neck / Tasman Peninsula","guidePath":"destinations/guides/eaglehawk-neck.html","styles":[]},{"id":"edithburgh","placeId":"edithburgh","placeLabel":"Edithburgh","guidePath":"destinations/guides/edithburgh.html","styles":[]},{"id":"el-quseir","placeId":"el-quseir","placeLabel":"El Quseir","guidePath":"destinations/guides/el-quseir.html","styles":[]},{"id":"espiritu-santo","placeId":"espiritu-santo","placeLabel":"Espiritu Santo","guidePath":"destinations/guides/espiritu-santo.html","styles":[]},{"id":"false-bay","placeId":"false-bay","placeLabel":"False Bay","guidePath":"destinations/guides/false-bay.html","styles":[]},{"id":"fujairah-east-coast","placeId":"fujairah-east-coast","placeLabel":"Fujairah & UAE East Coast","guidePath":"destinations/guides/fujairah-east-coast.html","styles":[]},{"id":"garden-route","placeId":"garden-route","placeLabel":"Garden Route","guidePath":"garden-route/index.html","styles":[]},{"id":"gozo","placeId":"gozo","placeLabel":"Gozo","guidePath":"destinations/guides/gozo.html","styles":[]},{"id":"green-island","placeId":"green-island","placeLabel":"Green Island / Lüdao","guidePath":"destinations/guides/green-island.html","styles":[]},{"id":"grenada","placeId":"grenada","placeLabel":"Grenada island","guidePath":"destinations/guides/grenada.html","styles":[]},{"id":"guam","placeId":"guam","placeLabel":"Guam","guidePath":"destinations/guides/guam.html","styles":["blackwater","muck"]},{"id":"gulen-coast","placeId":"gulen-coast","placeLabel":"Gulen Coast","guidePath":"destinations/guides/gulen-coast.html","styles":[]},{"id":"hachijojima","placeId":"hachijojima","placeLabel":"Hachijojima","guidePath":"destinations/guides/hachijojima.html","styles":[]},{"id":"halmahera","placeId":"halmahera","placeLabel":"Halmahera","guidePath":"destinations/guides/halmahera.html","styles":["muck"]},{"id":"heron-island","placeId":"heron-island","placeLabel":"Heron Island","guidePath":"destinations/guides/heron-island.html","styles":[]},{"id":"kapalai","placeId":"kapalai","placeLabel":"Kapalai","guidePath":"destinations/guides/kapalai.html","styles":["muck"]},{"id":"kavieng","placeId":"kavieng","placeLabel":"Kavieng & Lissenung","guidePath":"destinations/guides/kavieng.html","styles":["muck"]},{"id":"killary-harbour","placeId":"killary-harbour","placeLabel":"Killary Harbour","guidePath":"destinations/guides/killary-harbour.html","styles":[]},{"id":"kimbe-bay","placeId":"kimbe-bay","placeLabel":"Kimbe Bay","guidePath":"destinations/guides/kimbe-bay.html","styles":[]},{"id":"koh-lanta","placeId":"koh-lanta","placeLabel":"Koh Lanta — Ko Haa outings","guidePath":"destinations/guides/koh-lanta.html","styles":[]},{"id":"koh-tao","placeId":"koh-tao","placeLabel":"Koh Tao","guidePath":"destinations/guides/koh-tao.html","styles":[]},{"id":"kona","placeId":"kona","placeLabel":"Kona coast","guidePath":"destinations/guides/kona.html","styles":["blackwater"]},{"id":"kushimoto","placeId":"kushimoto","placeLabel":"Kushimoto","guidePath":"destinations/guides/kushimoto.html","styles":[]},{"id":"la-paz","placeId":"la-paz","placeLabel":"La Paz","guidePath":"destinations/guides/la-paz.html","styles":[]},{"id":"lakshadweep","placeId":"lakshadweep","placeLabel":"Lakshadweep — Kavaratti focus","guidePath":"destinations/guides/lakshadweep.html","styles":[]},{"id":"lanzarote","placeId":"lanzarote","placeLabel":"Lanzarote","guidePath":"destinations/guides/lanzarote.html","styles":[]},{"id":"lembeh-sites","placeId":"lembeh-sites","placeLabel":"Lembeh named sites","guidePath":"destinations/guides/lembeh-sites.html","styles":["muck"]},{"id":"liloan","placeId":"liloan","placeLabel":"Liloan, Santander","guidePath":"destinations/guides/liloan.html","styles":[]},{"id":"little-cayman","placeId":"little-cayman","placeLabel":"Little Cayman","guidePath":"destinations/guides/little-cayman.html","styles":[]},{"id":"loch-fyne","placeId":"loch-fyne","placeLabel":"Loch Fyne","guidePath":"destinations/guides/loch-fyne.html","styles":[]},{"id":"los-molles","placeId":"los-molles","placeLabel":"Los Molles","guidePath":"destinations/guides/los-molles.html","styles":[]},{"id":"mabul","placeId":"mabul","placeLabel":"Mabul","guidePath":"destinations/guides/mabul.html","styles":["muck"]},{"id":"mactan","placeId":"mactan","placeLabel":"Mactan Island, Cebu","guidePath":"destinations/guides/mactan.html","styles":[]},{"id":"madeira","placeId":"madeira","placeLabel":"Madeira","guidePath":"destinations/guides/madeira.html","styles":[]},{"id":"mafia-island","placeId":"mafia-island","placeLabel":"Mafia Island & Chole Bay","guidePath":"destinations/guides/mafia-island.html","styles":[]},{"id":"malapascua","placeId":"malapascua","placeLabel":"Malapascua","guidePath":"destinations/guides/malapascua.html","styles":[]},{"id":"manado-bay","placeId":"manado-bay","placeLabel":"Manado Bay","guidePath":"destinations/guides/manado-bay.html","styles":["blackwater","muck"]},{"id":"maumere","placeId":"maumere","placeLabel":"Maumere Bay","guidePath":"destinations/guides/maumere.html","styles":["muck"]},{"id":"mediterranean","placeId":"mediterranean","placeLabel":"Medes Islands & Montgrí coast","guidePath":"destinations/guides/mediterranean.html","styles":[]},{"id":"moalboal","placeId":"moalboal","placeLabel":"Moalboal","guidePath":"destinations/guides/moalboal.html","styles":["blackwater"]},{"id":"mooloolaba","placeId":"mooloolaba","placeLabel":"Mooloolaba reefs","guidePath":"destinations/guides/mooloolaba.html","styles":[]},{"id":"moorea","placeId":"moorea","placeLabel":"Moorea","guidePath":"destinations/guides/moorea.html","styles":[]},{"id":"muscat-bandar-khayran","placeId":"muscat-bandar-khayran","placeLabel":"Muscat Coast & Bandar Khayran","guidePath":"destinations/guides/muscat-bandar-khayran.html","styles":[]},{"id":"nanaimo-nanoose","placeId":"nanaimo-nanoose","placeLabel":"Nanaimo & Nanoose","guidePath":"destinations/guides/nanaimo-nanoose.html","styles":[]},{"id":"new-providence","placeId":"new-providence","placeLabel":"Nassau & New Providence","guidePath":"destinations/guides/new-providence.html","styles":[]},{"id":"nelson-bay","placeId":"nelson-bay","placeLabel":"Nelson Bay / Port Stephens","guidePath":"destinations/guides/nelson-bay.html","styles":[]},{"id":"newport-oregon","placeId":"newport-oregon","placeLabel":"Newport, Oregon","guidePath":"destinations/guides/newport-oregon.html","styles":[]},{"id":"norfolk-island","placeId":"norfolk-island","placeLabel":"Norfolk Island","guidePath":"destinations/guides/norfolk-island.html","styles":[]},{"id":"north-male-atoll","placeId":"north-male-atoll","placeLabel":"North Malé Atoll","guidePath":"destinations/guides/north-male-atoll.html","styles":[]},{"id":"nosy-be","placeId":"nosy-be","placeLabel":"Nosy Be","guidePath":"destinations/guides/nosy-be.html","styles":["muck"]},{"id":"noumea","placeId":"noumea","placeLabel":"Nouméa","guidePath":"destinations/guides/noumea.html","styles":[]},{"id":"okinawa-main-island","placeId":"okinawa-main-island","placeLabel":"Okinawa main island","guidePath":"destinations/guides/okinawa-main-island.html","styles":["blackwater"]},{"id":"osezaki","placeId":"osezaki","placeLabel":"Osezaki","guidePath":"destinations/guides/osezaki.html","styles":[]},{"id":"padangbai","placeId":"padangbai","placeLabel":"Padangbai","guidePath":"destinations/guides/padangbai.html","styles":["muck"]},{"id":"palau","placeId":"palau","placeLabel":"Palau","guidePath":"destinations/guides/palau.html","styles":["blackwater","muck"]},{"id":"palm-beach-blackwater","placeId":"palm-beach","placeLabel":"Palm Beach","guidePath":"destinations/palm-beach/index.html","styles":["blackwater"]},{"id":"panglao","placeId":"panglao","placeLabel":"Panglao","guidePath":"destinations/guides/panglao.html","styles":["blackwater"]},{"id":"pemuteran","placeId":"pemuteran","placeLabel":"Pemuteran Bay","guidePath":"destinations/guides/pemuteran.html","styles":["muck"]},{"id":"perhentian","placeId":"perhentian","placeLabel":"Perhentian Islands","guidePath":"destinations/guides/perhentian.html","styles":[]},{"id":"playas-del-coco","placeId":"playas-del-coco","placeLabel":"Playas del Coco","guidePath":"destinations/guides/playas-del-coco.html","styles":[]},{"id":"pondicherry","placeId":"pondicherry","placeLabel":"Pondicherry / Puducherry","guidePath":"destinations/guides/pondicherry.html","styles":[]},{"id":"poor-knights","placeId":"poor-knights","placeLabel":"Poor Knights Islands","guidePath":"destinations/guides/poor-knights.html","styles":[]},{"id":"port-phillip","placeId":"port-phillip","placeLabel":"Port Phillip Bay","guidePath":"destinations/guides/port-phillip.html","styles":[]},{"id":"pucusana","placeId":"pucusana","placeLabel":"Pucusana","guidePath":"destinations/guides/pucusana.html","styles":[]},{"id":"puerto-galera","placeId":"puerto-galera","placeLabel":"Puerto Galera","guidePath":"destinations/guides/puerto-galera.html","styles":["blackwater","muck"]},{"id":"puerto-galera-blackwater","placeId":"puerto-galera","placeLabel":"Puerto Galera","guidePath":"destinations/guides/puerto-galera-blackwater.html","styles":["blackwater"]},{"id":"puerto-madryn","placeId":"puerto-madryn","placeLabel":"Puerto Madryn","guidePath":"destinations/guides/puerto-madryn.html","styles":[]},{"id":"puget-sound","placeId":"puget-sound","placeLabel":"Puget Sound","guidePath":"destinations/guides/puget-sound.html","styles":[]},{"id":"pulau-hantu","placeId":"pulau-hantu","placeLabel":"Pulau Hantu","guidePath":"destinations/guides/pulau-hantu.html","styles":[]},{"id":"puri-jati","placeId":"puri-jati","placeLabel":"Puri Jati","guidePath":"destinations/guides/puri-jati.html","styles":["muck"]},{"id":"raja-ampat","placeId":"raja-ampat","placeLabel":"Raja Ampat","guidePath":"destinations/guides/raja-ampat.html","styles":["blackwater"]},{"id":"rarotonga","placeId":"rarotonga","placeLabel":"Rarotonga","guidePath":"destinations/guides/rarotonga.html","styles":["blackwater"]},{"id":"richelieu-rock","placeId":"richelieu-rock","placeLabel":"Richelieu Rock","guidePath":"destinations/guides/richelieu-rock.html","styles":[]},{"id":"roatan","placeId":"roatan","placeLabel":"Roatán","guidePath":"destinations/guides/roatan.html","styles":["blackwater"]},{"id":"romblon","placeId":"romblon","placeLabel":"Romblon Island","guidePath":"destinations/guides/romblon.html","styles":["blackwater","muck"]},{"id":"saba","placeId":"saba","placeLabel":"Saba","guidePath":"destinations/guides/saba.html","styles":[]},{"id":"davao","placeId":"davao","placeLabel":"Samal / Davao Gulf","guidePath":"destinations/guides/davao.html","styles":[]},{"id":"sangeang","placeId":"sangeang","placeLabel":"Sangeang Island","guidePath":"destinations/guides/sangeang.html","styles":["muck"]},{"id":"catalina-island","placeId":"catalina-island","placeLabel":"Santa Catalina Island, California","guidePath":"destinations/guides/catalina-island.html","styles":[]},{"id":"savusavu","placeId":"savusavu","placeLabel":"Savusavu","guidePath":"destinations/guides/savusavu.html","styles":[]},{"id":"scapa-flow","placeId":"scapa-flow","placeLabel":"Scapa Flow","guidePath":"destinations/guides/scapa-flow.html","styles":[]},{"id":"secret-bay","placeId":"secret-bay","placeLabel":"Secret Bay (Gilimanuk)","guidePath":"destinations/guides/secret-bay.html","styles":["muck"]},{"id":"seraya","placeId":"seraya","placeLabel":"Seraya Secrets","guidePath":"destinations/guides/seraya.html","styles":["muck"]},{"id":"sint-eustatius","placeId":"sint-eustatius","placeLabel":"Sint Eustatius","guidePath":"destinations/guides/sint-eustatius.html","styles":[]},{"id":"sipalay","placeId":"sipalay","placeLabel":"Sipalay","guidePath":"destinations/guides/sipalay.html","styles":[]},{"id":"siquijor","placeId":"siquijor","placeLabel":"Siquijor","guidePath":"destinations/guides/siquijor.html","styles":[]},{"id":"sodwana-bay","placeId":"sodwana-bay","placeLabel":"Sodwana Bay","guidePath":"destinations/guides/sodwana-bay.html","styles":[]},{"id":"sogod-bay","placeId":"sogod-bay","placeLabel":"Sogod Bay & Padre Burgos","guidePath":"destinations/guides/sogod-bay.html","styles":["muck"]},{"id":"lombok","placeId":"lombok","placeLabel":"South Lombok","guidePath":"destinations/guides/lombok.html","styles":["muck"]},{"id":"st-vincent","placeId":"st-vincent","placeLabel":"St Vincent","guidePath":"destinations/guides/st-vincent.html","styles":["muck"]},{"id":"subic-bay","placeId":"subic-bay","placeLabel":"Subic Bay, Luzon","guidePath":"destinations/guides/subic-bay.html","styles":[]},{"id":"swanage","placeId":"swanage","placeLabel":"Swanage Bay & Pier","guidePath":"destinations/guides/swanage.html","styles":[]},{"id":"havelock","placeId":"havelock","placeLabel":"Swaraj Dweep / Havelock","guidePath":"destinations/guides/havelock.html","styles":[]},{"id":"sydney","placeId":"sydney","placeLabel":"Sydney coastal macro diving","guidePath":"destinations/guides/sydney.html","styles":["muck"]},{"id":"tahiti","placeId":"tahiti","placeLabel":"Tahiti","guidePath":"destinations/guides/tahiti.html","styles":["blackwater"]},{"id":"taketomi","placeId":"taketomi","placeLabel":"Taketomi / Potato Reef area","guidePath":"destinations/guides/taketomi.html","styles":[]},{"id":"tenerife","placeId":"tenerife","placeLabel":"Tenerife — Los Abrigos Coast","guidePath":"destinations/guides/tenerife.html","styles":[]},{"id":"tioman","placeId":"tioman","placeLabel":"Tioman Island","guidePath":"destinations/guides/tioman.html","styles":[]},{"id":"tobago","placeId":"tobago","placeLabel":"Tobago","guidePath":"destinations/guides/tobago.html","styles":[]},{"id":"tofo","placeId":"tofo","placeLabel":"Tofo","guidePath":"destinations/guides/tofo.html","styles":[]},{"id":"togean","placeId":"togean","placeLabel":"Togean Islands","guidePath":"destinations/guides/togean.html","styles":[]},{"id":"trincomalee","placeId":"trincomalee","placeLabel":"Trincomalee","guidePath":"destinations/guides/trincomalee.html","styles":[]},{"id":"triton-bay","placeId":"triton-bay","placeLabel":"Triton Bay","guidePath":"destinations/guides/triton-bay.html","styles":[]},{"id":"tufi","placeId":"tufi","placeLabel":"Tufi","guidePath":"destinations/guides/tufi.html","styles":["muck"]},{"id":"tulamben","placeId":"tulamben","placeLabel":"Tulamben","guidePath":"destinations/guides/tulamben.html","styles":["blackwater","muck"]},{"id":"upper-florida-keys","placeId":"upper-florida-keys","placeLabel":"Upper Florida Keys","guidePath":"destinations/guides/upper-florida-keys.html","styles":[]},{"id":"utila","placeId":"utila","placeLabel":"Utila","guidePath":"destinations/guides/utila.html","styles":[]},{"id":"wakatobi","placeId":"wakatobi","placeLabel":"Wakatobi","guidePath":"destinations/guides/wakatobi.html","styles":[]},{"id":"yakushima","placeId":"yakushima","placeLabel":"Yakushima","guidePath":"destinations/guides/yakushima.html","styles":[]},{"id":"etang-de-thau","placeId":"etang-de-thau","placeLabel":"Étang de Thau","guidePath":"destinations/guides/etang-de-thau.html","styles":[]},{"id":"tubbataha","placeId":"tubbataha","placeLabel":"Tubbataha","guidePath":"destinations/guides/tubbataha.html","styles":[]},{"id":"solomon-islands","placeId":"solomon-islands","placeLabel":"Solomon Islands","guidePath":"destinations/guides/solomon-islands.html","styles":[]},{"id":"fakarava","placeId":"fakarava","placeLabel":"Fakarava","guidePath":"destinations/guides/fakarava.html","styles":[]},{"id":"rangiroa","placeId":"rangiroa","placeLabel":"Rangiroa","guidePath":"destinations/guides/rangiroa.html","styles":[]}];
  const byId = new Map(data.map(row => [row.id, row]));
  const record = id => byId.get(id);
  const place = id => record(id).placeId;
  const canonical = id => id === 'palm-beach-blackwater' || id === 'cozumel-blackwater';
  const offshore = id => id.endsWith('-blackwater');
  const family = new Map();
  for (const row of data) {
    if (!family.has(row.placeId)) family.set(row.placeId, []);
    family.get(row.placeId).push(row.id);
  }
  const related = id => family.get(place(id));
  const count = ids => new Set(ids.map(place)).size;
  const scope = id => offshore(id) ? 'Offshore blackwater' :
    id.endsWith('-sites') ? 'Named sites' : 'Destination guide';
  function select(ids, dive, preferredPath) {
    const groups = new Map();
    const priority = id => !dive&&id==='anilao-blackwater'&&record(id).guidePath===preferredPath ? -1 : dive === 'blackwater' && offshore(id) ? 0 : place(id) === id ? 1 : 2;
    for (const id of ids) {
      const key = place(id);
      if (!groups.has(key) || priority(id) < priority(groups.get(key))) groups.set(key, id);
    }
    return new Set(groups.values());
  }
  const areaScores = new Map([["dauin",8.9],["anilao",8.9],["lembeh",8.9],["raja-ampat",8.5],["koh-tao",8.4],["anda",8.2],["puerto-galera",8.4],["sogod-bay",8.4],["tulamben",8.6],["ambon",8.4],["bangka",8.3],["komodo",8.4],["mediterranean",8.4],["wakatobi",8.4],["romblon",8.4],["kushimoto",8.3],["milne-bay",8.2],["port-phillip",8.3],["richelieu-rock",8.2],["siquijor",8.3],["st-vincent",8.3],["sydney",8.3],["triton-bay",8.2],["alor",8.1],["blue-heron-bridge",8.2],["bonaire",8.2],["mabul",8.2],["malapascua",8.2],["panglao",8.2],["sodwana-bay",8.2],["tufi",8.2],["dahab",8.0],["false-bay",8.0],["halmahera",8.2],["kimbe-bay",8.0],["nelson-bay",8.2],["kona",8.0],["maumere",8.0],["moalboal",7.9],["padangbai",8.0],["puget-sound",7.9],["cozumel",7.9],["dominica",7.8],["edithburgh",7.9],["gulen-coast",7.9],["hachijojima",7.9],["kavieng",7.8],["koh-lanta",7.9],["seraya",7.9],["utila",7.9],["banda-islands",7.7],["cabilao",7.7],["donsol",7.7],["guam",7.9],["mafia-island",7.8],["palau",7.7],["perhentian",7.7],["davao",7.8],["secret-bay",7.8],["subic-bay",7.7],["tioman",7.8],["amed",7.6],["camiguin",7.6],["monterey-bay",7.7],["poor-knights",7.6],["roatan",7.6],["dili",7.6],["gozo",7.4],["nanaimo-nanoose",7.6],["okinawa-main-island",7.5],["pemuteran",7.6],["sangeang",7.5],["havelock",7.6],["taketomi",7.5],["yakushima",7.6],["fujairah-east-coast",7.5],["heron-island",7.5],["kapalai",7.5],["lanzarote",7.6],["osezaki",7.5],["saba",7.4],["sint-eustatius",7.4],["barbados",7.3],["curacao",7.2],["el-quseir",7.3],["garden-route",7.4],["green-island",7.4],["manado-bay",7.4],["mooloolaba",7.4],["nosy-be",7.4],["upper-florida-keys",7.4],["derawan",7.2],["la-paz",7.1],["liloan",7.3],["north-male-atoll",7.6],["puri-jati",7.4],["azores",7.2],["bay-of-islands",7.1],["loch-fyne",7.1],["moorea",7.2],["tobago",7.1],["bima-bay",7.1],["bocas-del-toro",7.1],["little-cayman",7.1],["puerto-madryn",7.1],["togean",7.1],["espiritu-santo",7.1],["etang-de-thau",6.9],["lakshadweep",7.1],["noumea",7.3],["catalina-island",7.0],["swanage",7.0],["tenerife",6.9],["eaglehawk-neck",6.8],["grenada",6.8],["mactan",6.9],["muscat-bandar-khayran",6.9],["pulau-hantu",7.0],["tahiti",6.8],["los-molles",6.7],["madeira",6.7],["pucusana",6.8],["savusavu",6.9],["arraial-do-cabo",6.7],["rarotonga",6.9],["scapa-flow",6.7],["new-providence",6.5],["playas-del-coco",6.6],["tofo",6.8],["norfolk-island",6.3],["akaroa",5.8]]);
  function overall(rows, guideId, selected) {
    const note = document.getElementById('overall-note');
    if (!selected) {
      note.hidden = true;
      note.textContent = '';
      return;
    }
    const score = row => areaScores.get(place(guideId(row)));
    const rated = rows.filter(row => score(row) !== undefined).length;
    rows.sort((a, b) => {
      const left = score(a), right = score(b);
      if (left === undefined) return right === undefined ? 0 : 1;
      if (right === undefined) return -1;
      return right - left || record(guideId(a)).placeLabel.localeCompare(record(guideId(b)).placeLabel,'en');
    });
    const suffix = fromMap ? 'their usual map order' : 'Browse order';
    note.textContent = !rows.length ? 'No matching places. Try removing a filter.'
      : !rated ? 'No matching place has an overall score yet. All matches stay in ' + suffix + '.'
      : 'Overall score · ' + rated + ' of ' + rows.length + ' scored. Highest first.'
        + (rated < rows.length ? ' Unscored places follow in ' + suffix + '.' : '');
    note.hidden = false;
  }
  const fromMap = document.body.classList.contains('trip-map');
  const search = () => new URLSearchParams(location.search);
  function addOrigin(path, params, id) {
    const url = new URL(path, location.href);
    for (const key of ['q','country','kind','species','animal','env','dive','ocean','sort','month','area','place','members','atlas']) {
      const val = params.get(key);
      if (val) url.searchParams.set(key, val);
    }
    url.searchParams.set('from', fromMap ? 'map' : 'directory');
    if (id) url.searchParams.set('guide', id);
    return url.pathname.slice(1) + url.search + url.hash;
  }
  function page(id, params, anchor) {
    const path = record(id).guidePath.split('#')[0];
    const show = params.get('dive') === 'blackwater' || /black\s*water/i.test(params.get('q') || '');
    return addOrigin(path + (anchor ?? (show ? '#blackwater' : '')), params, id);
  }
  // Only pass controls the receiving page actually understands.
  function navigation(params) {
    const shared = new URLSearchParams();
    for (const k of ['q','species','animal','env','dive','ocean','sort']) {
      const val = params.get(k);
      if (val && !(k === 'ocean' && val === 'az')) shared.set(k, val);
    }
    const other = fromMap ? 'destinations.html' : 'trip-map.html';
    for (const a of document.querySelectorAll('header a, .oc-dive-links a')) {
      if (new URL(a.href).pathname === '/' + other) a.href = other + (shared.size ? '?' + shared : '');
    }
    for (const a of document.querySelectorAll('[data-style-reader]')) {
      a.href = addOrigin(a.dataset.styleReader, params);
    }
    const reader = document.querySelector('#underwater .uw-read');
    const selected = params.get('dive');
    reader.hidden = !selected;
    if (selected) {
      reader.textContent = selected === 'blackwater' ? 'Explore blackwater →' : 'Compare muck dives →';
      reader.href = addOrigin(selected === 'blackwater' ? 'blackwater-diving.html' :
        'muck-diving.html#compare-muck', params);
    }
  }
  const node = (tag, text, className) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (className) n.className = className;
    return n;
  };
  function appendLink(box, title, href) {
    const a = node('a',title);
    a.href = href;
    box.append(a);
  }
  // Secondary guides stay reachable with their own rank, imagery credit and context.
  function decorate(id, score, params, matched, cloneScore) {
    const siblings = related(id);
    if (!offshore(id) && siblings.length === 1) return;
    const title = record(id).placeLabel;
    if (offshore(id) || id.endsWith('-sites')) {
      const strip = node('div',null,'ds-context');
      strip.append(node('strong',score.classList.contains('pilot-place')
        ? (offshore(id) ? 'Blackwater guide' : 'Named sites guide') + ' · Score covers the wider area'
        : offshore(id) ? 'Blackwater records and scores only' : 'Named sites only'));
      if (canonical(id)) {
        const chapter = params.get('dive') === 'blackwater' || /black\s*water/i.test(params.get('q') || '');
        appendLink(strip,chapter ? 'Full guide →' : 'Blackwater chapter →',page(id,params,chapter ? '' : '#blackwater'));
      } else if (siblings.includes(place(id))) {
        appendLink(strip,'Full guide →',place(id)==='anilao'?addOrigin(record(place(id)).guidePath,params,id):record(place(id)).guidePath);
      }
      score.before(strip);
    }
    const more = siblings.filter(key => key !== id && matched.has(key));
    if (!more.length) return;
    const section = node('details',null,'ds-related');
    section.append(node('summary','More guides for ' + title));
    for (const key of more) {
      const body = node('div',null,'ds-extra');
      appendLink(body,scope(key) + ' →',key==='anilao-blackwater'||key==='anilao'?addOrigin(record(key).guidePath,params,id):record(key).guidePath);
      body.append(node('p',waterFilters.context(key)));
      if (params.get('animal')) body.append(node('p',waterFilters.animalContext(key)));
      const other = cloneScore(key);
      if (other && !other.classList.contains("pilot-place")) body.append(other);
      section.append(body);
    }
    score.after(section);
  }
  // Only carry the anonymous controls that apply to the active page. Saved stops
  // and guide notebooks never leave their original local stores.
  const pilotEntry = document.getElementById('pilot-entry');
  function shortlist(ids, params) {
    if (!pilotEntry) return;
    const list = new URL('/world-rankings.html', location.href);
    const active = params.get('ocean');
    const specialty = params.get('dive');
    const category = ['macro','scenery','overall','blackwater','muck'].includes(active) ? active :
        ['blackwater','muck'].includes(specialty) ? specialty : 'overall';
    list.searchParams.set('category',category);
    if(params.get('sort') && params.get('sort')!=='picks')list.searchParams.set('sort',params.get('sort'));
    if(params.get('q'))list.searchParams.set('q',params.get('q'));
    if (params.get('country')) list.searchParams.set('country',params.get('country'));
    pilotEntry.href = list.pathname + list.search;
  }
  if (pilotEntry) {
    pilotEntry.addEventListener('click', () => {
      history.replaceState({...history.state, pilotEntry:true}, '');
    });
    window.addEventListener('pageshow', () => {
      if (!history.state?.pilotEntry && location.hash !== '#pilot-entry') return;
      if (history.state?.card || history.state?.mapReturn) return;
      if (history.state?.pilotEntry) history.replaceState({...history.state,pilotEntry:false},'');
      requestAnimationFrame(() => {
        pilotEntry.focus({preventScroll:true});
        pilotEntry.scrollIntoView({block:'center'});
      });
    });
  }
  return {overall,shortlist,record,place,count,canonical,related,select,scope,navigation,page,decorate,search};
})();

