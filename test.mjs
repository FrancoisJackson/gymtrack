// node test.mjs : vérifie le moteur de calcul contenu dans index.html
import assert from "node:assert/strict"; import fs from "node:fs";
const src = fs.readFileSync(new URL("index.html", import.meta.url), "utf8").match(/<script id="core">([\s\S]*?)<\/script>\s*<script id="schemas">([\s\S]*?)<\/script>/).slice(1).join("");
const c = new Function(src + ";return {BASE,PRI,M,G,analyse,advise,load,sides,monday,addDays,groupsOf,frame,patOf,PAT,thumb,varOf,gripSvg,CYCLES,nextUp,weekSay}")();
const X = Object.fromEntries(c.BASE.map(e => [e.id, e])), bench = "developpe-couche-barre";
assert(c.BASE.length > 250); for (const l of Object.values(c.PRI)) for (const id of l) assert(X[id], id);
for (const e of c.BASE) for (const k in e.m) assert(c.G[c.M[k][1]]);
const mk = (id, date, kg, r, rir, n = 4, ex = bench) => ({ id, date, done: true, items: [{ ex, sets: Array.from({ length: n }, () => ({ kg, r, rir, ok: true })) }] });
let a = c.analyse(mk("a", "2026-01-05", 80, 8, "2"), X);
assert.equal(a.ton, 2560); assert.equal(a.g.pec.sets, 4); assert.equal(a.g.tri.sets, 2); assert.equal(a.mode.h, 4);
// échauffement et séries non validées exclus ; série facile = une demie
const w = mk("w", "2026-01-05", 80, 8, "w"); assert.equal(c.analyse(w, X).sets, 0);
assert.equal(c.analyse(mk("e", "2026-01-05", 80, 8, "4"), X).g.pec.sets, 2);
// progression et records
const h = [mk("a", "2026-01-05", 80, 8, "2")]; const up = c.analyse(mk("b", "2026-01-12", 82.5, 8, "2"), X, h), dn = c.analyse(mk("b", "2026-01-12", 70, 8, "2"), X, h);
assert.equal(up.records.length, 1); assert.equal(dn.records.length, 0);
assert.equal(c.analyse(mk("z", "2026-01-01", 90, 8, "2"), X, h).records.length, 0); // l'historique futur ne compte pas
// effort : échelle RPE, moyenne des seules séries notées
assert.equal(c.analyse(mk("i", "2026-01-05", 80, 8, "2"), X).effort, 8); assert.equal(c.analyse(mk("i", "2026-01-05", 80, 8, "0"), X).effort, 10); assert.equal(c.analyse(mk("i", "2026-01-05", 80, 8, ""), X).effort, null);
// note : part des 11 séries utiles, sans pénalité au-delà ; 5 à 30 répétitions se valent
const sc = (n, r, rir = "1") => c.analyse(mk("i", "2026-01-05", 80, r, rir, n, "elevations-laterales-halteres"), X).score;
assert.equal(sc(4, 10), 36); assert.equal(sc(11, 10), 100); assert.equal(sc(18, 10), 100); assert.equal(sc(6, 5), sc(6, 30)); assert(sc(6, 3) < sc(6, 5)); assert(sc(6, 35) < sc(6, 30)); assert(sc(6, 10, "4") < sc(6, 10, "3"));
// développé incliné haltères : les triceps comptent en secondaire
const inc = c.analyse(mk("n", "2026-01-05", 20, 10, "2", 4, "developpe-incline-halteres"), X);
assert.equal(inc.g.tri.sets, 2); assert.equal(inc.parts.pech, 4); assert.equal(inc.parts.pec, 2);
// un seul exercice, même bien fait, n'est ni intense ni bénéfique ; une séance complète l'est
const one = { id: "o", date: "2026-01-05", done: true, items: [{ ex: "developpe-incline-halteres", sets: ["2", "2", "1", "0"].map(rir => ({ kg: 20, r: 10, rir, ok: true })) }] }, ro = c.analyse(one, X);
assert.equal(ro.score, 36);
const fullS = { ...one, items: ["developpe-couche-barre", "developpe-incline-halteres", "elevations-laterales-halteres", "barre-au-front-skull-crusher"].map(ex => ({ ex, sets: Array.from({ length: 4 }, () => ({ kg: 20, r: 10, rir: "1", ok: true })) })) }, rf = c.analyse(fullS, X);
assert(rf.score > 60);
console.log("1 exercice :", ro.effort, ro.score, "| séance complète :", rf.effort, rf.score);
// la teinte suit le travail en zone d'hypertrophie
assert(c.analyse(mk("a", "2026-01-05", 80, 8, "2"), X).g.pec.stim > c.analyse(mk("a", "2026-01-05", 100, 2, "2"), X).g.pec.stim);
// toute poussée ou tirage polyarticulaire compte les bras
for (const e of c.BASE) if (/^(développé|chest|pompes|dips|tirage|tractions|floor press|squeeze press|rowing (?!menton))/i.test(e.n)) { const g = c.groupsOf(e); assert(g.tri || g.bic, e.n); }
const lt = c.analyse(mk("l", "2026-01-05", 10, 12, "2", 3, "elevations-laterales-halteres"), X); assert.deepEqual(lt.light, ["trap"]);
// charges
assert.equal(c.load(X["tractions-pronation"], 10, 70), 80); assert.equal(c.load(X["tractions-assistees-machine"], 20, 70), 50);
assert.equal(c.sides(X["developpe-incline-halteres"]), 2); assert.equal(c.sides(X["squat-goblet"]), 1);
// double progression
const st = (kg, ...r) => r.map(x => ({ kg, r: x, ok: true }));
assert.deepEqual([82.5, 6], (o => [o.kg, o.r])(c.advise(X[bench], st(80, 10, 10, 10))));
assert.deepEqual([80, 9], (o => [o.kg, o.r])(c.advise(X[bench], st(80, 10, 9, 8))));
assert(c.advise(X[bench], st(80, 4, 3)).kg < 80);
// dates
assert.equal(c.monday("2027-01-03"), "2026-12-28");
// chaque exercice a un schéma, valide et atteignable du début à la fin
for (const e of c.BASE) for (const u of [0, .5, 1]) { const f = c.frame(e, u); assert(f, e.n); assert(!/NaN|undefined/.test(f.svg), e.n); assert(f.miss < 5, `${e.n} ${f.miss}`); }
const pats = { "Rowing T-bar": "tbar", "Squat barre (barre haute)": "squat", "Hip thrust barre": "thrust", "Fentes latérales": "latl", "Dragon flag": "dragon", "Nordic curl": "nordic", "Leg curl assis": "scurl", "Dips assistés machine": "adips" };
for (const [n, k] of Object.entries(pats)) assert.equal(c.patOf({ n, eq: "" }), k);
// aucun exercice ne partage exactement le même dessin et la même explication
const vus = {}; for (const e of c.BASE) { const v = c.varOf(e), k = c.thumb(e) + (v ? c.gripSvg(v.g) + v.t : ""); assert(!/undefined|NaN/.test(k), e.n); assert(!vus[k], `${e.n} = ${vus[k]}`); vus[k] = e.n; }
assert(c.varOf({ n: "Tractions pronation" }).g !== c.varOf({ n: "Tractions supination (chin-up)" }).g);
// repères hebdomadaires : bornes de Pelland 2026
assert.deepEqual([3.5, 4, 10, 10.5, 18, 18.5].map(n => c.weekSay(n).slice(0, 8)), ["Il en fa", "Tu es da", "Tu es da", "Le gain ", "Le gain ", "Au-delà "]);
// cycle : la prochaine séance suit les muscles de la dernière, pas son nom
const it = (...ids) => ids.map(ex => ({ ex, sets: Array(3).fill({ kg: 20, r: 10, ok: true, rir: "2" }) })), P1 = { name: "Pecs triceps", items: it(bench, "barre-au-front-skull-crusher") }, P2 = { name: "Poussée", items: it(bench, "elevations-laterales-halteres", "extension-triceps-poulie-haute-corde") };
const D = { name: "Dos, Biceps", items: it("tractions-pronation", "rowing-barre-buste-penche", "curl-barre-ez") }, J = { name: "Jambes", items: it("squat-barre-barre-haute", "souleve-de-terre-roumain-barre", "mollets-debout-machine") }, F = { name: "Tout", items: it(bench, "rowing-barre-buste-penche", "squat-barre-barre-haute") };
const suite = (cyc, tpls, ...past) => { const n = c.nextUp(tpls, past, cyc, X); return n.t?.name || "créer " + n.step?.[0]; }, tous = [P1, P2, D, J];
assert.equal(suite("libre", [P1, P2, D], P2), "Dos, Biceps"); assert.equal(suite("libre", [P1, P2, D], P2, D), "Pecs triceps"); assert.equal(suite("libre", tous, P1, D), "Jambes");
assert.equal(suite("ppl", tous), "Pecs triceps"); assert.equal(suite("ppl", tous, P1), "Dos, Biceps"); assert.equal(suite("ppl", tous, P1, D), "Jambes"); assert.equal(suite("ppl", tous, P1, D, J), "Poussée"); assert.equal(suite("ppl", [P1, D], P1, D), "créer Jambes");
assert.equal(suite("half", tous, P1), "Jambes"); assert.equal(suite("half", tous, J), "Pecs triceps"); assert.equal(suite("full", [P1, F], F), "Tout"); assert.equal(suite("full", [P1], P1), "créer Corps entier");
assert.equal(suite("libre", []), "créer undefined");
// une séance sans série validée ne fait pas avancer le cycle ; une séance renommée est quand même reconnue
assert.equal(suite("ppl", tous, P1, { name: "Dos, Biceps", items: [{ ex: "curl-barre-ez", sets: [{ r: 10, ok: false }] }] }), "Dos, Biceps"); assert.equal(suite("ppl", tous, { ...P1, name: "Mardi" }), "Dos, Biceps");
console.log("OK,", c.BASE.length, "exercices");

// version téléphone : garde tout sur l'appareil, envoie au retour du réseau, ne perd ni n'écrase rien
{
  const html = fs.readFileSync(new URL("index.html", import.meta.url), "utf8"), carnet = new Function(html.match(/<script id="web">([\s\S]*?)<\/script>/)[1] + ";return carnet")();
  const mem = {}, store = { getItem: k => mem[k] ?? null, setItem: (k, v) => mem[k] = v, removeItem: k => delete mem[k] }, db = new Map([["sessions/old", { n: 1 }]]);
  let net = true, dead = false, asked = 0, renewed = 0, sent = ""; const ok = (b, s = 200) => ({ ok: s < 400, status: s, json: async () => b });
  const http = async (u, o) => {
    if (!net) throw Error("réseau"); const p = new URL(u);
    if (p.pathname.endsWith("/user")) return o.headers.Authorization !== "Bearer lien" ? ok({}, 403) : JSON.parse(o.body).password === "ancien12" ? ok({ error_code: "same_password" }, 422) : ok({ id: "u1" });
    if (p.pathname.endsWith("/recover")) { sent = p.searchParams.get("redirect_to"); return ok({}); }
    if (p.pathname.startsWith("/auth")) { const b = JSON.parse(o.body); if (b.refresh_token) renewed++; if (dead || b.password === "faux") return ok({}, 400); return ok({ access_token: "a", refresh_token: "r", expires_in: 30, user: { id: "u1" } }); }
    if (o.method === "POST") { const b = JSON.parse(o.body); db.set(b.coll + "/" + b.id, b.data); return ok(null); }
    if (o.method === "DELETE") { db.delete(p.searchParams.get("coll").slice(3) + "/" + p.searchParams.get("id").slice(3)); return ok(null); }
    return ok([...db].map(([k, data]) => ({ coll: k.split("/")[0], id: k.split("/")[1], data })).slice(+p.searchParams.get("offset")));
  };
  const mkC = () => carnet({ url: "http://x", key: "k" }, store, http, () => asked++); let w = mkC(), seen; const see = s => seen = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
  assert(!w.ready()); assert.match(await w.login("e", "faux"), /incorrect/); assert.equal(await w.login("e", "bon"), ""); assert(w.ready());
  w.collection("sessions").onSnapshot(see); await w.sync(); assert.deepEqual(seen, { old: { n: 1 } }); assert(renewed > 0);
  net = false; await w.collection("sessions").doc("a").set({ n: 2 }); await w.collection("sessions").doc("old").delete(); await w.sync(); assert.equal(w.waiting(), 2); assert(db.has("sessions/old"));
  w = mkC(); w.collection("sessions").onSnapshot(see); assert.deepEqual(seen, { a: { n: 2 } }); // relancée sans réseau
  net = true; await w.sync(); assert.equal(w.waiting(), 0); assert.deepEqual([...db], [["sessions/a", { n: 2 }]]); assert.deepEqual(seen, { a: { n: 2 } });
  net = false; await w.collection("sessions").doc("b").set({ n: 3 }); net = true; dead = true; await w.sync(); assert.equal(asked, 1); assert(!w.ready()); assert.equal(w.waiting(), 1); // session expirée : rien n'est perdu
  dead = false; await w.login("e", "bon"); await w.sync(); assert.equal(db.get("sessions/b").n, 3);
  // mot de passe oublié : le compte ne s'ouvre qu'avec un lien valable et un mot de passe accepté
  w.logout(); w = mkC(); const k = { access_token: "lien", refresh_token: "r", expires_in: "3600" };
  assert.equal(await w.forgot("e", "https://a.b/gym/"), ""); assert.equal(sent, "https://a.b/gym/");
  assert.match(await w.renewPass({ access_token: "vieux" }, "nouveau12"), /expiré/); assert.match(await w.renewPass(k, "ancien12"), /déjà/); assert(!w.ready());
  assert.equal(await w.renewPass(k, "nouveau12"), ""); assert(w.ready()); w.collection("sessions").onSnapshot(see); assert.equal(seen.b.n, 3);
  console.log("OK, version téléphone");
}
