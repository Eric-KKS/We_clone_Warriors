"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, BadgeInfo, BookOpen, Check, ChevronRight,
  CalendarDays, Copy, Crosshair, Crown, Fingerprint, Hammer, Heart,
  Home, KeyRound, LockKeyhole, Mountain, PackageCheck, Shield, ShoppingBag,
  Sparkles, Star, Swords, Target, Trophy, UserRound, Waves,
  X,
} from "lucide-react";
import { enemyCount, UNITS, WAVE_NAMES, type GameState, type UnitId } from "@/lib/game";

type Screen = "home" | "dungeon" | "upgrade" | "battle" | "stats" | "account" | "collection" | "shop";
type CollectionTab = "Cards" | "Skills" | "Runes" | "Hero";
type DungeonId = "zombies" | "legends" | "bosses";

const emptyGame: GameState = {
  username: "", accountUuid: "", createdAt: "", coins: 300, emeralds: 12, baseHealthLevel: 0, foodProductionLevel: 0, stage: 1, wave: 1, food: 300,
  unlockedUnits: ["trooper"], unitLevels: { trooper: 1, ranger: 1, tank: 1 },
  relics: { trooper: "Ember", ranger: "None", tank: "None" },
  totalKills: 0, battlesWon: 0, dungeonsCompleted: 0,
};

const LOCAL_PROFILE_KEY = "we-are-warriors-profile";

function createDefaultLocalProfile(): GameState {
  const accountUuid = typeof window !== "undefined" && typeof window.crypto?.randomUUID === "function"
    ? window.crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

  return {
    ...emptyGame,
    username: "Warrior",
    accountUuid,
    createdAt: new Date().toISOString(),
  };
}

const navItems: { id: Screen; label: string; icon: typeof Home }[] = [
  { id: "dungeon", label: "Dungeon", icon: Mountain },
  { id: "upgrade", label: "Upgrade", icon: Hammer },
  { id: "battle", label: "Battle", icon: Swords },
  { id: "collection", label: "Collection", icon: Star },
  { id: "shop", label: "Shop", icon: ShoppingBag },
];

const collectionTabs: CollectionTab[] = ["Cards", "Skills", "Runes", "Hero"];

const dungeons: { id: DungeonId; name: string; subtitle: string; difficulty: string; reward: string; key: string; color: string }[] = [
  { id: "zombies", name: "Zombie Rush", subtitle: "The restless are gathering", difficulty: "I · UNDEAD", reward: "Bone Charm", key: "Zombie Key", color: "#879654" },
  { id: "legends", name: "Legends", subtitle: "Trials of the old guard", difficulty: "II · ELITE", reward: "War Banner", key: "Legend Key", color: "#b6874e" },
  { id: "bosses", name: "Bosses", subtitle: "A challenger awaits", difficulty: "III · BOSS", reward: "Giant's Heart", key: "Boss Key", color: "#a45f4d" },
];

export default function WarriorsGame() {
  const [game, setGame] = useState<GameState>(createDefaultLocalProfile);
  const [screen, setScreen] = useState<Screen>("battle");
  const [collectionTab, setCollectionTab] = useState<CollectionTab>("Cards");
  const [profileName, setProfileName] = useState("");
  const [authError, setAuthError] = useState("");
  const [saveStatus, setSaveStatus] = useState("Saved locally");
  const [fight, setFight] = useState(false);
  const [enemyLeft, setEnemyLeft] = useState(0);
  const [health, setHealth] = useState(100);
  const [deployed, setDeployed] = useState<Record<UnitId, number>>({ trooper: 0, ranger: 0, tank: 0 });
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState<"stats" | "boosts" | "dungeon" | null>(null);
  const [selectedDungeon, setSelectedDungeon] = useState<DungeonId>("zombies");

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(LOCAL_PROFILE_KEY);
      if (savedProfile) {
        const savedGame = JSON.parse(savedProfile) as GameState;
        if (savedGame.username) {
          setGame(savedGame);
        } else {
          setGame(createDefaultLocalProfile());
        }
      } else {
        setGame(createDefaultLocalProfile());
      }
    } catch {
      setGame(createDefaultLocalProfile());
      setSaveStatus("Local save unavailable");
    }
  }, []);

  useEffect(() => {
    if (!game.username) return;
    setSaveStatus("Saving…");
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(game));
        setSaveStatus("Saved locally");
      } catch {
        setSaveStatus("Local save unavailable");
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [game]);

  useEffect(() => {
    if (!fight) return;
    const timer = window.setInterval(() => {
      setHealth((currentHealth) => {
        if (currentHealth <= 9) {
          setFight(false);
          setNotice("The line broke. Regroup and try again.");
          return 0;
        }
        return currentHealth - Math.max(2, 8 - deployed.tank * 2 - deployed.trooper);
      });
      setEnemyLeft((remaining) => {
        const damage = Math.max(1, deployed.trooper * 2 + deployed.ranger * 4 + deployed.tank * 6);
        if (remaining > damage) return remaining - damage;
        if (game.wave < 4) {
          setGame((current) => ({ ...current, wave: current.wave + 1, food: current.food + 45 }));
          return enemyCount(game.stage, game.wave + 1);
        }
        setFight(false);
        setNotice(`Stage ${game.stage} held. Your army stands victorious.`);
        setGame((current) => ({ ...current, stage: current.stage + 1, wave: 1, coins: current.coins + 75, food: current.food + 90, battlesWon: current.battlesWon + 1, totalKills: current.totalKills + enemyCount(game.stage, 4) }));
        return 0;
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [deployed, fight, game.stage, game.wave]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    const username = profileName.trim();
    if (!/^[\p{L}\p{N}_]{3,18}$/u.test(username)) {
      setAuthError("Use a name with 3–18 letters, numbers, or underscores.");
      return;
    }
    setGame({ ...emptyGame, username, accountUuid: window.crypto.randomUUID(), createdAt: new Date().toISOString() });
  }

  function resetLocalProfile() {
    if (!window.confirm("Delete this profile and all saved progress from this browser?")) return;
    window.localStorage.removeItem(LOCAL_PROFILE_KEY);
    setGame(createDefaultLocalProfile());
    navigateToScreen("battle");
  }

  function navigateToScreen(nextScreen: Screen) {
    if (nextScreen !== screen) window.scrollTo(0, 0);
    setScreen(nextScreen);
    setModal(null);
  }

  function deploy(id: UnitId) {
    const unit = UNITS[id];
    if (!game.unlockedUnits.includes(id)) return setNotice(`${unit.name} is still locked.`);
    if (game.food < unit.cost) return setNotice("Not enough food to deploy.");
    setGame((current) => ({ ...current, food: current.food - unit.cost }));
    setDeployed((current) => ({ ...current, [id]: current[id] + 1 }));
  }

  function beginBattle() {
    if (game.food < 50) return setNotice("Gather more food before the battle.");
    setFight(true);
    setHealth(100);
    setDeployed({ trooper: 1, ranger: 0, tank: 0 });
    setGame((current) => ({ ...current, food: current.food - 50, wave: 1 }));
    setEnemyLeft(enemyCount(game.stage, 1));
    setNotice("The horns sound. Hold the line!");
  }

  function unlockUnit(id: UnitId) {
    const unit = UNITS[id];
    if (game.unlockedUnits.includes(id)) return;
    if (game.coins < unit.unlock) return setNotice("You need more coins to recruit this unit.");
    setGame((current) => ({ ...current, coins: current.coins - unit.unlock, unlockedUnits: [...current.unlockedUnits, id] }));
    setNotice(`${unit.name} joined your army.`);
  }

  function upgradeUnit(id: UnitId) {
    const price = 100 * game.unitLevels[id];
    if (game.coins < price) return setNotice("Not enough coins for this upgrade.");
    setGame((current) => ({ ...current, coins: current.coins - price, unitLevels: { ...current.unitLevels, [id]: current.unitLevels[id] + 1 } }));
    setNotice(`${UNITS[id].name} upgraded to level ${game.unitLevels[id] + 1}.`);
  }

  function enterDungeon(id: DungeonId) {
    setSelectedDungeon(id);
    setModal("dungeon");
  }

  function completeDungeon() {
    const rewards: Record<DungeonId, number> = { zombies: 20, legends: 35, bosses: 50 };
    setGame((current) => ({ ...current, emeralds: current.emeralds + rewards[selectedDungeon], dungeonsCompleted: current.dungeonsCompleted + 1 }));
    setModal(null);
    setNotice(`${rewards[selectedDungeon]} emeralds claimed.`);
  }

  function purchaseOffer(currency: "coins" | "emeralds", price: number, rewards: Partial<Pick<GameState, "coins" | "food">>, message: string) {
    const balance = currency === "coins" ? game.coins : game.emeralds;
    if (balance < price) return setNotice(`Not enough ${currency} for this offer.`);

    setGame((current) => ({
      ...current,
      coins: current.coins - (currency === "coins" ? price : 0) + (rewards.coins ?? 0),
      emeralds: current.emeralds - (currency === "emeralds" ? price : 0),
      food: current.food + (rewards.food ?? 0),
    }));
    setNotice(message);
  }

  if (!game.username) return (
    <main className="auth-screen">
      <div className="auth-art"><BattlefieldArt /></div>
      <section className="auth-panel">
        <div className="brand-mark"><Swords size={19} /><span>THE FRONTIER</span></div>
        <p className="eyebrow">A KINGDOM AT THE EDGE</p>
        <h1>We are<br /><em>Warriors.</em></h1>
        <p className="auth-copy">One line to hold. One more wave to face. Your story starts here.</p>
        <div className="auth-rule"><span /><span>YOUR CAMPAIGN</span><span /></div>
        <form className="auth-form" onSubmit={submitAuth}>
          <label>WARRIOR NAME<input autoComplete="nickname" maxLength={18} placeholder="e.g. Rowan" value={profileName} onChange={(event) => setProfileName(event.target.value)} required /></label>
          {authError && <p className="form-error">{authError}</p>}
          <button className="primary-button auth-submit">Begin your campaign<ArrowRight size={17} /></button>
        </form>
        <p className="auth-foot"><LockKeyhole size={12} /> Your progress is saved in this browser</p>
      </section>
      <p className="auth-version">EST. IN THE OLD KINGDOM · 01</p>
    </main>
  );

  const chosenDungeon = dungeons.find((item) => item.id === selectedDungeon)!;
  const currentWave = Math.max(1, Math.min(4, game.wave));
  const topTitle = screen === "collection" ? collectionTab : screen === "battle" ? "Campaign" : screen === "account" ? "Account" : screen === "stats" ? "Stats" : navItems.find((item) => item.id === screen)?.label ?? "Campaign";
  const topKicker = screen === "collection" ? "YOUR COLLECTION" : "THE FRONTIER";

  return (
    <main className="game-shell">
      <header className="top-ribbon">
        <div className="brand-mark compact"><Swords size={18} /><span>WE ARE WARRIORS</span></div>
        <div className="resource-strip">
          <div className="resource"><CoinIcon size={20} /><strong>{game.coins.toLocaleString()}</strong><span>COINS</span></div>
          <div className="screen-title"><span className="title-kicker">{topKicker}</span><strong>{topTitle}</strong></div>
          <div className="resource emerald-resource"><EmeraldIcon size={20} /><strong>{game.emeralds.toLocaleString()}</strong><span>EMERALDS</span></div>
        </div>
        <button className="profile-button" title="Open account" onClick={() => navigateToScreen("account")}><UserRound size={17} /><span>{game.username}</span><ChevronRight size={14} /></button>
      </header>

      {screen === "battle" && <section className="battle-screen">
        <div className="battle-heading"><div><p className="eyebrow">CAMPAIGN · STAGE {String(game.stage).padStart(2, "0")}</p><h1>{fight ? WAVE_NAMES[currentWave - 1] : "The Long March"}</h1></div><div className="food-counter"><FoodIcon size={27} /><div><strong>{game.food}</strong><small>FOOD</small></div><button title="Gather food" onClick={() => setGame((current) => ({ ...current, food: current.food + 35 }))}><ArrowDown size={15} /></button></div></div>
        <div className={`battlefield ${fight ? "in-combat" : ""}`}>
          <BattlefieldArt />
          <div className="battle-scene-top"><span><Waves size={14} /> WAVE {String(fight ? currentWave : game.wave).padStart(2, "0")} <i>/ 04</i></span><span className="enemy-count"><Target size={14} /> {fight ? enemyLeft : enemyCount(game.stage, currentWave)} ENEMIES</span></div>
          <div className="stage-flag"><small>THE FRONTIER</small><strong>STAGE {String(game.stage).padStart(2, "0")}</strong><span>{fight ? WAVE_NAMES[currentWave - 1] : "THE OLD ROAD"}</span></div>
          <div className="battle-units" aria-label="Your deployed units">
            {(["trooper", "ranger", "tank"] as UnitId[]).map((id) => Array.from({ length: deployed[id] }).map((_, index) => <span key={`${id}-${index}`} className={`field-unit ${id}`} title={UNITS[id].name}>{UNITS[id].icon}</span>))}
          </div>
          {fight && <div className="health-bar"><Heart size={14} /><div><span style={{ width: `${health}%` }} /></div><b>{health}%</b></div>}
          <div className="wave-track">{WAVE_NAMES.map((name, index) => <span key={name} className={index + 1 < game.wave ? "done" : index + 1 === currentWave ? "current" : ""}><i>{index + 1 < game.wave ? <Check size={10} /> : index + 1}</i>{name}</span>)}</div>
        </div>
        <div className="battle-controls"><div className="deployment-row"><div className="deployment-label"><span>YOUR FORMATION</span><small>{fight ? "DEPLOY INTO THE FIGHT" : "CHOOSE YOUR FRONT LINE"}</small></div>{(["trooper", "ranger", "tank"] as UnitId[]).map((id) => <button key={id} className={`deploy-card ${!game.unlockedUnits.includes(id) ? "locked" : ""}`} onClick={() => deploy(id)} disabled={!fight || !game.unlockedUnits.includes(id)}><span className={`unit-glyph ${id}`}>{UNITS[id].icon}</span><span className="deploy-name">{UNITS[id].name}<small>{deployed[id]} IN FIELD</small></span><span className="unit-cost"><FoodIcon size={14} />{UNITS[id].cost}</span>{!game.unlockedUnits.includes(id) && <LockKeyhole className="deploy-lock" size={13} />}</button>)}</div>
          <div className="battle-action">{fight ? <><div className="battle-status"><span className="pulse-dot" /> ENGAGED <small> · {enemyLeft} REMAINING</small></div><button className="primary-button retreat-button" onClick={() => { setFight(false); setNotice("You withdrew from the battle."); }}>Withdraw <ArrowLeft size={16} /></button></> : <><div className="battle-status"><Shield size={15} /> FOUR WAVES. ONE CHANCE.</div><button className="primary-button battle-button" onClick={beginBattle}><Swords size={17} /> BATTLE <ArrowRight size={17} /></button></>}</div>
        </div>
      </section>}

      {screen === "home" && <section className="home-screen page-screen">
        <div className="home-hero"><BattlefieldArt /><div className="home-hero-copy"><p className="eyebrow">YOUR KINGDOM · STAGE {String(game.stage).padStart(2, "0")}</p><h1>Every legend<br />starts <em>somewhere.</em></h1><p>The old road is calling. Gather your troops and hold the line.</p><button className="primary-button" onClick={() => navigateToScreen("battle")}><Swords size={16} /> Return to battle <ArrowRight size={16} /></button></div><div className="home-hero-stats"><span><small>CAMPAIGNS WON</small><strong>{String(game.battlesWon).padStart(2, "0")}</strong></span><span><small>WARRIORS LOST</small><strong>{String(Math.max(0, game.totalKills - game.battlesWon * 3)).padStart(2, "0")}</strong></span></div></div>
        <div className="section-heading"><div><p className="eyebrow">BUILD YOUR ARMY</p><h2>Call the banners</h2></div><span>RECRUITMENT · {game.unlockedUnits.length}/3</span></div>
        <div className="recruit-grid">{(["trooper", "ranger", "tank"] as UnitId[]).map((id) => <RecruitCard key={id} id={id} game={game} onUnlock={() => unlockUnit(id)} />)}</div>
        <div className="home-lower"><div className="home-note"><BookOpen size={18} /><div><strong>A note from the scouts</strong><span>Four waves stand between you and the next frontier.</span></div><ChevronRight size={17} /></div><div className="home-note" onClick={() => navigateToScreen("dungeon")}><KeyRound size={18} /><div><strong>Uncharted depths</strong><span>Seek out trials for emerald relics.</span></div><ChevronRight size={17} /></div></div>
      </section>}

      {screen === "dungeon" && <section className="page-screen dungeon-screen"><div className="section-heading dungeon-heading"><div><p className="eyebrow">SIDE QUESTS · CLAIM RARE RELICS</p><h1>Into the unknown</h1></div><div className="key-inventory"><KeyRound size={16} /><strong>{game.dungeonsCompleted}</strong><span>TRIALS CLEARED</span></div></div><div className="dungeon-list">{dungeons.map((item, index) => <article className="dungeon-row" key={item.id} style={{ "--dungeon-color": item.color } as React.CSSProperties}><div className="dungeon-number">0{index + 1}</div><div className="dungeon-icon-wrap"><DungeonIcon kind={item.id} /></div><div className="dungeon-copy"><span className="eyebrow">{item.difficulty}</span><h2>{item.name}</h2><p>{item.subtitle}</p></div><div className="dungeon-reward"><span>FIRST CLEAR</span><strong><EmeraldIcon size={17} /> {index === 0 ? 20 : index === 1 ? 35 : 50} emeralds</strong><small>+ {item.reward}</small></div><button className="secondary-button" onClick={() => enterDungeon(item.id)}>Enter <ArrowRight size={15} /></button></article>)}</div><div className="dungeon-footer"><Sparkles size={16} /><span>Each trial rewards emeralds used to unlock ancient strength.</span></div></section>}

      {screen === "upgrade" && <section className="page-screen upgrade-screen"><button className="boost-ribbon" onClick={() => setModal("boosts")}><span className="boost-icon"><Sparkles size={17} /></span><span><small>ACTIVE RELIC AURA</small><strong>All damage <b>+5%</b><i> · </i> All health <b>+8%</b></strong></span><BadgeInfo size={17} /></button><div className="upgrade-title"><div><p className="eyebrow">THE ARMORY · RANK {Math.max(...Object.values(game.unitLevels))}</p><h1>Sharpen your edge</h1></div><span>SELECT A UNIT TO INVEST IN</span></div><div className="upgrade-grid"><div className="upgrade-column-label"><span>RELIC SLOT</span><span>WARRIOR</span><span>BASE STATS</span></div>{(["trooper", "ranger", "tank"] as UnitId[]).map((id) => <article className={`upgrade-unit ${!game.unlockedUnits.includes(id) ? "unit-locked" : ""}`} key={id}><button className="relic-slot" title="Change relic" onClick={() => setNotice("Relic discoveries are earned in Dungeons.")}><EmeraldIcon size={21} /><span>{game.relics[id]}</span><ChevronRight size={13} /></button><div className={`upgrade-unit-art ${id}`}><span>{UNITS[id].icon}</span><button aria-label={`Compare ${UNITS[id].name} stats`} onClick={() => setModal("stats")}><BadgeInfo size={16} /></button><small>LVL {game.unitLevels[id]}</small></div><div className="upgrade-stats"><strong>{UNITS[id].name}</strong><span><Swords size={13} /> DAMAGE <b>{UNITS[id].damage * game.unitLevels[id]}</b></span><span><Heart size={13} /> HEALTH <b>{UNITS[id].health * game.unitLevels[id]}</b></span><button className="upgrade-button" onClick={() => upgradeUnit(id)} disabled={!game.unlockedUnits.includes(id)}>{game.unlockedUnits.includes(id) ? <>UPGRADE <CoinIcon size={15} /> {100 * game.unitLevels[id]}</> : <><LockKeyhole size={12} /> LOCKED</>}</button></div></article>)}</div></section>}

      {screen === "collection" && <CollectionScreen tab={collectionTab} game={game} />}

      {screen === "shop" && <section className="page-screen shop-screen"><div className="section-heading"><div><p className="eyebrow">SUPPLIES FOR THE FRONTIER</p><h1>Quartermaster</h1></div><span>LOCAL TRADING POST</span></div><div className="shop-grid"><ShopOffer icon={<FoodIcon size={30} />} title="Field rations" detail="A fresh supply for the next march." price="50 coins" onBuy={() => purchaseOffer("coins", 50, { food: 150 }, "150 food added to your stores.")} /><ShopOffer icon={<CoinIcon size={30} />} title="Campaign purse" detail="Trade emeralds for spendable coin." price="8 emeralds" onBuy={() => purchaseOffer("emeralds", 8, { coins: 250 }, "250 coins added to your purse.")} /><ShopOffer icon={<Sparkles size={28} />} title="Siege provisions" detail="A full wagon of battle-ready food." price="14 emeralds" onBuy={() => purchaseOffer("emeralds", 14, { food: 600 }, "600 food added to your stores.")} /></div></section>}

      {screen === "stats" && <section className="page-screen stats-screen"><div className="stats-banner"><div><p className="eyebrow">CAMPAIGN RECORD · {game.username.toUpperCase()}</p><h1>The story so far</h1><span>Every stand begins with a single warrior.</span></div><div className="stats-crest"><Swords size={30} /><small>THE FRONTIER</small></div></div><div className="stats-grid"><StatBlock icon={Crown} label="HIGHEST STAGE" value={String(game.stage).padStart(2, "0")} detail="The frontier marches on" /><StatBlock icon={Trophy} label="BATTLES WON" value={game.battlesWon.toLocaleString()} detail="Victories on the old road" /><StatBlock icon={Crosshair} label="ENEMIES DEFEATED" value={game.totalKills.toLocaleString()} detail="One less foe to face" /><StatBlock icon={Mountain} label="DUNGEONS CLEARED" value={game.dungeonsCompleted.toLocaleString()} detail="Trials braved for treasure" /></div><div className="record-footer"><span className="save-indicator"><span className="pulse-dot" /> {saveStatus.toUpperCase()}</span></div></section>}

      {screen === "account" && <AccountScreen game={game} saveStatus={saveStatus} onReset={resetLocalProfile} onNotice={setNotice} />}

      <footer className={`bottom-ribbon ${screen === "collection" ? "collection-open" : ""}`}>
        {screen === "collection" && <nav className="subnav-pills" aria-label="Collection sections">{collectionTabs.map((tab) => <button key={tab} type="button" className={`subnav-pill ${collectionTab === tab ? "selected" : ""}`} aria-pressed={collectionTab === tab} onClick={() => setCollectionTab(tab)}>{tab}</button>)}</nav>}
        <FanButtonBar items={navItems} activeId={screen === "account" || screen === "stats" ? "battle" : screen} onSelect={navigateToScreen} />
      </footer>

      {notice && <div role="status" className="toast"><span className="toast-mark"><Check size={14} /></span>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14} /></button></div>}

      {modal && <div className="modal-backdrop" onClick={() => setModal(null)}><section className="modal-panel" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setModal(null)} aria-label="Close"><X size={18} /></button>{modal === "stats" ? <><p className="eyebrow">FIELD INTELLIGENCE</p><h2>Warrior comparison</h2><p className="modal-intro">A clear eye wins half the battle. Your current unit ranks:</p><div className="comparison-table"><div><span>UNIT</span><span>DAMAGE</span><span>HEALTH</span><span>FOOD</span></div>{(["trooper", "ranger", "tank"] as UnitId[]).map((id) => <div key={id}><strong>{UNITS[id].icon} {UNITS[id].name}</strong><span>{UNITS[id].damage * game.unitLevels[id]}</span><span>{UNITS[id].health * game.unitLevels[id]}</span><span>{UNITS[id].cost}</span></div>)}</div></> : modal === "boosts" ? <><p className="eyebrow">RELIC COLLECTION</p><h2>Strength of the old world</h2><p className="modal-intro">Your equipped Ember relic inspires the army. Find more relics by clearing dungeon trials.</p><div className="boost-list"><div><Swords size={17} /><span>All unit damage</span><strong>+5%</strong></div><div><Heart size={17} /><span>All unit health</span><strong>+8%</strong></div><div><EmeraldIcon size={19} /><span>Relics discovered</span><strong>{game.dungeonsCompleted}/3</strong></div></div></> : <><p className="eyebrow">{chosenDungeon.difficulty} · TRIAL</p><h2>{chosenDungeon.name}</h2><p className="modal-intro">{chosenDungeon.subtitle}. Face the challenge to claim an emerald reward and a piece of the old world's power.</p><div className="trial-card"><DungeonIcon kind={chosenDungeon.id} /><div><span>FIRST CLEAR REWARD</span><strong><EmeraldIcon size={18} /> {chosenDungeon.id === "zombies" ? 20 : chosenDungeon.id === "legends" ? 35 : 50} emeralds</strong><small>{chosenDungeon.reward}</small></div></div><button className="primary-button modal-action" onClick={completeDungeon}>Enter trial <ArrowRight size={16} /></button></>}</section></div>}
    </main>
  );
}

function CollectionScreen({ tab, game }: { tab: CollectionTab; game: GameState }) {
  const unlockedUnits = (Object.keys(UNITS) as UnitId[]).filter((id) => game.unlockedUnits.includes(id));

  return <section className="page-screen collection-screen">
    <div className="section-heading">
      <div><p className="eyebrow">YOUR COLLECTION · {tab.toUpperCase()}</p><h1>{tab === "Hero" ? game.username : `Collected ${tab.toLowerCase()}`}</h1></div>
      <span>{tab === "Cards" ? `${unlockedUnits.length}/3 WARRIORS` : `STAGE ${String(game.stage).padStart(2, "0")}`}</span>
    </div>
    {tab === "Cards" && <div className="recruit-grid">{unlockedUnits.map((id) => <RecruitCard key={id} id={id} game={game} onUnlock={() => undefined} />)}</div>}
    {tab === "Skills" && <div className="shop-grid">{unlockedUnits.map((id) => <article className="recruit-card" key={id}><span className={`unit-glyph ${id}`}>{UNITS[id].icon}</span><h3>{UNITS[id].name}</h3><div className="recruit-stats"><span><Swords size={12} /> {UNITS[id].damage * game.unitLevels[id]} DAMAGE</span><span><Heart size={12} /> {UNITS[id].health * game.unitLevels[id]} HEALTH</span></div></article>)}</div>}
    {tab === "Runes" && <div className="shop-grid">{unlockedUnits.map((id) => <article className="recruit-card" key={id}><EmeraldIcon size={28} /><h3>{UNITS[id].name}</h3><p>{game.relics[id] === "None" ? "No rune equipped" : game.relics[id]}</p></article>)}</div>}
    {tab === "Hero" && <div className="stats-grid"><StatBlock icon={Swords} label="HIGHEST STAGE" value={String(game.stage).padStart(2, "0")} detail="Campaign progress" /><StatBlock icon={Trophy} label="BATTLES WON" value={game.battlesWon.toLocaleString()} detail="Victories on the frontier" /><StatBlock icon={Crosshair} label="ENEMIES DEFEATED" value={game.totalKills.toLocaleString()} detail="Total campaign kills" /><StatBlock icon={Shield} label="WARRIORS RECRUITED" value={`${unlockedUnits.length}/3`} detail="Units in your army" /></div>}
  </section>;
}

function CoinIcon({ size = 18 }: { size?: number }) {
  return <svg className="game-resource-icon" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#ffc72c" stroke="#11131a" strokeWidth="2.5" /><circle cx="16" cy="16" r="10.2" fill="none" stroke="#ffe98b" strokeWidth="1.4" /><path d="m8.7 12.5 4.2 3.1 3.1-5.3 3.1 5.3 4.2-3.1-1.9 8H10.6z" fill="#fff0a8" stroke="#11131a" strokeWidth="1.8" strokeLinejoin="round" /><path d="M10.5 23.2h11" stroke="#11131a" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

function EmeraldIcon({ size = 18 }: { size?: number }) {
  return <svg className="game-resource-icon" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><path d="M10 2.5h12l7 7.3L16 29.5 3 9.8z" fill="#29d44f" stroke="#11131a" strokeWidth="2.5" strokeLinejoin="round" /><path d="m10 3 1.6 8.2L16 28M22 3l-1.5 8.2L16 28M3.5 9.7h25" fill="#75f082" stroke="#11131a" strokeWidth="1.6" strokeLinejoin="round" /><path d="m10 3 6 6.7L22 3z" fill="#c1ffc4" stroke="#11131a" strokeWidth="1.2" strokeLinejoin="round" /></svg>;
}

function FoodIcon({ size = 20 }: { size?: number }) {
  return <svg className="game-resource-icon" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><path d="M6.5 10.7c1.2-4.6 6-6.4 10-4.4 3.3-3.1 9.4-1.5 10.2 3.1 4.2 2.5 3.7 8.6-.4 10.8-2.6 5.3-9 7.5-13.2 4.4-5.4 1.2-9.2-3.1-7.7-7.4-2-2-.9-5.2 1.1-6.5Z" fill="#ff5e70" stroke="#11131a" strokeWidth="2.5" strokeLinejoin="round" /><path d="M8.7 12c2.6-2 4.2-1.2 5.5.1 1.7 1.6 3.2 1.6 4.7.1 1.9-1.9 4.1-1.8 6-.4" fill="none" stroke="#ffadb4" strokeWidth="2.1" strokeLinecap="round" /><circle cx="11" cy="20" r="1.4" fill="#ffd2d4" /><circle cx="20.5" cy="17" r="1.1" fill="#ffd2d4" /></svg>;
}

type FanButtonItem<Id extends string> = { id: Id; label: string; icon: typeof Home };

function FanButtonBar<Id extends string>({ items, activeId, onSelect }: { items: FanButtonItem<Id>[]; activeId: Id; onSelect: (id: Id) => void }) {
  return <nav className="fan-buttons" aria-label="Main navigation">
    {items.map(({ id, label, icon: Icon }, index) => <button type="button" className="fan-button" key={id} style={{ "--fan-angle": `${(index - (items.length - 1) / 2) * 1.5}deg` } as React.CSSProperties} aria-current={activeId === id ? "page" : undefined} onClick={() => onSelect(id)}>
      <span className="nav-icon"><Icon size={18} strokeWidth={1.8} /></span><span>{label}</span>
    </button>)}
  </nav>;
}

function RecruitCard({ id, game, onUnlock }: { id: UnitId; game: GameState; onUnlock: () => void }) {
  const unit = UNITS[id];
  const unlocked = game.unlockedUnits.includes(id);
  return <article className={`recruit-card ${id} ${unlocked ? "recruited" : ""}`}><div className="recruit-top"><span className={`unit-glyph ${id}`}>{unit.icon}</span><span className="recruit-rank">{unlocked ? `LEVEL ${game.unitLevels[id]}` : id === "ranger" ? "RANGED" : "HEAVY"}</span>{!unlocked && <LockKeyhole size={14} />}</div><h3>{unit.name}</h3><div className="recruit-stats"><span><Swords size={12} /> {unit.damage * game.unitLevels[id]} DMG</span><span><Heart size={12} /> {unit.health * game.unitLevels[id]} HP</span></div>{unlocked ? <span className="recruited-button" role="status"><Check size={14} /> In your army</span> : <button className="primary-button" onClick={onUnlock}><CoinIcon size={16} /> Recruit · {unit.unlock}</button>}</article>;
}

function ShopOffer({ icon, title, detail, price, onBuy }: { icon: React.ReactNode; title: string; detail: string; price: string; onBuy: () => void }) {
  return <article className="recruit-card shop-offer">
    <span className="stat-icon">{icon}</span>
    <h3>{title}</h3>
    <p>{detail}</p>
    <button className="primary-button" onClick={onBuy}>Buy · {price}</button>
  </article>;
}

function DungeonIcon({ kind }: { kind: DungeonId }) {
  return <div className={`dungeon-emblem ${kind}`}>{kind === "zombies" ? <Waves size={31} /> : kind === "legends" ? <Crown size={31} /> : <Target size={31} />}</div>;
}

function StatBlock({ icon: Icon, label, value, detail }: { icon: typeof Trophy; label: string; value: string; detail: string }) {
  return <article className="stat-block"><span className="stat-icon"><Icon size={18} /></span><small>{label}</small><strong>{value}</strong><span>{detail}</span></article>;
}

function AccountScreen({ game, saveStatus, onReset, onNotice }: { game: GameState; saveStatus: string; onReset: () => void; onNotice: (message: string) => void }) {
  const createdAt = new Date(`${game.createdAt.replace(" ", "T")}Z`);
  const hasCreatedAt = !Number.isNaN(createdAt.getTime());
  const ageDays = hasCreatedAt ? Math.max(0, Math.floor((Date.now() - createdAt.getTime()) / 86400000)) : 0;
  const accountAge = ageDays === 0 ? "Joined today" : ageDays < 365 ? `${ageDays} days` : `${Math.floor(ageDays / 365)} years, ${Math.floor((ageDays % 365) / 30)} months`;
  const joinedDate = hasCreatedAt ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(createdAt) : "Unknown";
  const recruitedCount = game.unlockedUnits.length;
  const relicCount = game.unlockedUnits.filter((id) => game.relics[id] !== "None").length;

  async function copySupportId() {
    try {
      await navigator.clipboard.writeText(game.accountUuid);
      onNotice("Support ID copied.");
    } catch {
      onNotice("Clipboard unavailable. Select the Support ID to copy it.");
    }
  }

  return <section className="page-screen account-screen">
    <div className="account-heading"><div><p className="eyebrow">BROWSER PROFILE · WARRIOR DOSSIER</p><h1>{game.username}</h1><p>Your local profile, campaign record, and collected gear.</p></div><div className="account-membership"><Shield size={17} /><span>LOCAL PROFILE</span></div></div>
    <div className="account-grid">
      <article className="account-panel">
        <div className="account-panel-heading"><Fingerprint size={18} /><div><h2>Support identity</h2><p>Share this ID when contacting support.</p></div></div>
        <div className="account-support-id"><code>{game.accountUuid || "ID unavailable"}</code><button type="button" title="Copy support ID" aria-label="Copy support ID" onClick={copySupportId}><Copy size={16} /></button></div>
        <div className="account-facts"><div><CalendarDays size={15} /><span>MEMBER SINCE</span><strong>{joinedDate}</strong></div><div><UserRound size={15} /><span>ACCOUNT AGE</span><strong>{accountAge}</strong></div><div><Shield size={15} /><span>SAVE STATUS</span><strong>{saveStatus}</strong></div></div>
      </article>

      <article className="account-panel">
        <div className="account-panel-heading"><Swords size={18} /><div><h2>Campaign record</h2><p>Your current standing on the frontier.</p></div></div>
        <div className="account-record-grid"><div><span>STAGE</span><strong>{String(game.stage).padStart(2, "0")}</strong></div><div><span>WAVE</span><strong>{String(game.wave).padStart(2, "0")} / 04</strong></div><div><span>BATTLES WON</span><strong>{game.battlesWon.toLocaleString()}</strong></div><div><span>FOES DEFEATED</span><strong>{game.totalKills.toLocaleString()}</strong></div><div><span>TRIALS CLEARED</span><strong>{game.dungeonsCompleted.toLocaleString()}</strong></div></div>
        <div className="account-resources"><span><CoinIcon size={18} /> {game.coins.toLocaleString()} coins</span><span><EmeraldIcon size={18} /> {game.emeralds.toLocaleString()} emeralds</span><span><FoodIcon size={18} /> {game.food.toLocaleString()} food</span></div>
      </article>

      <article className="account-panel account-collection-panel">
        <div className="account-panel-heading"><PackageCheck size={18} /><div><h2>Collected items</h2><p>{recruitedCount} of 3 warriors recruited · {relicCount} relics equipped</p></div></div>
        <div className="account-unit-grid">{(["trooper", "ranger", "tank"] as UnitId[]).map((id) => {
          const unlocked = game.unlockedUnits.includes(id);
          return <div className={`account-unit ${unlocked ? "collected" : "uncollected"}`} key={id}><span className={`unit-glyph ${id}`}>{UNITS[id].icon}</span><div><strong>{UNITS[id].name}</strong><small>{unlocked ? `Level ${game.unitLevels[id]}` : "Not recruited"}</small></div><span className="account-unit-relic">{unlocked && game.relics[id] !== "None" ? <><EmeraldIcon size={16} /> {game.relics[id]}</> : "No relic"}</span></div>;
        })}</div>
      </article>

      <article className="account-panel account-security-panel">
        <div className="account-panel-heading"><LockKeyhole size={18} /><div><h2>Browser save</h2><p>This profile is stored only in this browser.</p></div></div>
        <div className="account-logout"><span>Delete this profile and its saved progress?</span><button className="secondary-button" onClick={onReset}><X size={14} /> Delete profile</button></div>
      </article>
    </div>
  </section>;
}

function BattlefieldArt() {
  return <svg className="landscape-art" viewBox="0 0 1200 480" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A painted frontier valley beneath distant mountains">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#b9c9c1" /><stop offset="1" stopColor="#e4c49b" /></linearGradient>
      <linearGradient id="land" x2="0" y2="1"><stop stopColor="#82916b" /><stop offset="1" stopColor="#394c3c" /></linearGradient>
      <linearGradient id="road" x2="0" y2="1"><stop stopColor="#bd9b72" /><stop offset="1" stopColor="#8b7058" /></linearGradient>
      <pattern id="grain" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".65" fill="#fff" opacity=".28" /><circle cx="12" cy="12" r=".5" fill="#202d25" opacity=".2" /></pattern>
    </defs>
    <rect width="1200" height="480" fill="url(#sky)" />
    <circle cx="935" cy="107" r="46" fill="#e9d8b2" opacity=".74" />
    <path d="M0 247 103 165l70 40 122-111 109 118 92-58 103 91 119-140 102 121 106-77 108 95 94-55 96 81v117H0Z" fill="#758783" />
    <path d="m94 173 79 32 122-111 73 79-47-21-26 8-29-24-30 27-35-11-28 33-38-13-41 30Z" fill="#d3d3c3" opacity=".7" />
    <path d="m499 246 119-141 101 121 49-41 52 64Z" fill="#d4d4c2" opacity=".64" />
    <path d="M0 276q160-45 281 2t263-4q137-54 273 9t383-8v205H0Z" fill="#a49e78" />
    <path d="M0 310q168-72 299-9 128 63 285-2t292 10q144 39 324-18v189H0Z" fill="url(#land)" />
    <path d="M0 366q168-88 363 1t411-8q178-50 426 0v121H0Z" fill="#526747" />
    <path d="M487 480q105-96 132-158 24-55 78-91 35-23 76-37-23 33-48 54-57 48-54 83 4 43 84 149Z" fill="url(#road)" />
    <path d="M531 480q94-87 121-152 19-43 70-79" fill="none" stroke="#d5b68b" strokeWidth="3" opacity=".65" />
    <g fill="#304239"><path d="m84 365 22-97 22 97z"/><path d="m72 335 34-77 36 77z"/><path d="m111 371 24-81 24 81z"/><path d="m1020 358 25-113 26 113z"/><path d="m1005 319 40-87 42 87z"/><path d="m1073 363 23-91 27 91z"/><path d="m883 351 18-68 19 68z"/><path d="m874 323 27-57 29 57z"/></g>
    <g fill="#3d4d3e" opacity=".84"><path d="m198 386 17-70 20 70z"/><path d="m182 359 33-71 36 71z"/><path d="m1130 388 22-88 24 88z"/><path d="m1117 349 35-75 38 75z"/><path d="m770 361 16-62 19 62z"/><path d="m759 336 28-63 30 63z"/></g>
    <g fill="#d4c09b" opacity=".5"><path d="M0 304q74-16 118-4t92 0" fill="none" stroke="#d4c09b" strokeWidth="2"/><path d="M883 287q83 15 137 2t123 8" fill="none" stroke="#d4c09b" strokeWidth="2"/></g>
    <rect width="1200" height="480" fill="url(#grain)" />
  </svg>;
}