import React, { useState, useEffect, useRef } from 'react';
import {
  Shield, Droplets, Wheat, Trees, Wrench, Sparkles, Compass,
  Users, Backpack, BookOpen, Image as ImageIcon, Trophy,
  Volume2, VolumeX, Play, Upload, Download, Save, FolderOpen, ZoomIn, ZoomOut, RotateCcw, Grid
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
  getNewlyUnlockedAchievements,
  isSentinelUnlocked,
} from './achievements.js';
import {
  readAchievementSave,
  readRunSave,
  writeAchievementSave,
  writeRunSave,
} from './runStorage.js';

const GRID_W = 44;
const GRID_H = 34;
const TILE_PX = 30;

const WARDEN_ARCHETYPES = [
  {
    id: 'watchman',
    name: 'Ember-Eyed Watchman',
    passiveName: 'Threshold Sight',
    passiveDesc: 'Lantern light never dims below 65% radius & +15% night watch damage.',
    accent: '#f59e0b',
    desc: 'High-collared duster and amber gaze tuned to threshold shadows.',
    defaultStats: { grit: 6, wits: 6, craft: 5, spirit: 5 },
  },
  {
    id: 'keeper',
    name: 'Brass-Clasp Keeper',
    passiveName: 'Consecrated Ward',
    passiveDesc: 'Starts with +2 Rock Salt & reduces Wraith barricade damage by 35%.',
    accent: '#eab308',
    desc: 'Steadfast threshold guardian carrying blessed salt and iron.',
    defaultStats: { grit: 7, wits: 5, craft: 5, spirit: 5 },
  },
  {
    id: 'stalker',
    name: 'Twin-Lantern Stalker',
    passiveName: 'Twin-Flame Stride',
    passiveDesc: 'Moves 25% faster across the map & restores +2 Sanity on world hauls.',
    accent: '#38bdf8',
    desc: 'Dual-flame scout who reads trails and fog patterns effortlessly.',
    defaultStats: { grit: 5, wits: 7, craft: 6, spirit: 4 },
  },
  {
    id: 'outrider',
    name: 'Ash-Coat Outrider',
    passiveName: 'Frontier Runner',
    passiveDesc: 'Starts with +4 Scrap & reduces clicker foraging requirements by 1 click.',
    accent: '#fb7185',
    desc: 'Swift frontier runner hardened against night raids.',
    defaultStats: { grit: 6, wits: 6, craft: 6, spirit: 4 },
  },
];

const WARDEN_PERKS = [
  { id: 'perk_scavenger', name: "Scavenger's Eye", desc: 'Finds +25% extra loot & reduces Scrap/Salt clicker clicks by 2.' },
  { id: 'perk_timberwright', name: 'Timberwright', desc: 'Chops +1 extra Wood per haul & reduces Woods clicker clicks by 2.' },
  { id: 'perk_lantern_bearer', name: 'Lantern Bearer', desc: 'Lantern oil burns 30% slower and widens night visibility.' },
  { id: 'perk_iron_nerve', name: 'Iron Nerve', desc: 'Reduces night Sanity drain by 35% during whispers and raids.' },
  { id: 'perk_field_medic', name: 'Field Apothecary', desc: 'Tonics and rest heal +30% more HP and Sanity.' },
  { id: 'perk_deadeye', name: 'Threshold Marksman', desc: 'Increases ranged & watchtower defense damage by +25%.' },
];

const INITIAL_COMPANIONS = [
  {
    id: 'dog',
    name: 'Bramble',
    role: 'Homestead Hound',
    passive: 'Early Warning: Alerts the homestead before night raids strike.',
    hp: 95, maxHp: 95, sanity: 90, maxSanity: 90,
    gx: 24.5, gy: 17.5, targetX: 24.5, targetY: 17.5, homeX: 24.5, homeY: 17.5,
    facing: 'front',
    recruited: true,
    duty: 'patrol',
  },
  {
    id: 'raven',
    name: 'Cinder',
    role: 'Scout Raven',
    passive: 'Keen Glint: +25% rare loot discovery on expeditions.',
    hp: 60, maxHp: 60, sanity: 95, maxSanity: 95,
    gx: 27.5, gy: 14.5, targetX: 27.5, targetY: 14.5, homeX: 27.5, homeY: 14.5,
    facing: 'front',
    recruited: true,
    duty: 'forage',
  },
  {
    id: 'cat',
    name: 'Mallow',
    role: 'Barn Mouser',
    passive: 'Night Hunter: Catches +1 Food every 6 in-game hours.',
    hp: 65, maxHp: 65, sanity: 100, maxSanity: 100,
    gx: 25.5, gy: 18.5, targetX: 25.5, targetY: 18.5, homeX: 25.5, homeY: 18.5,
    facing: 'front',
    recruited: true,
    duty: 'tend',
  },
  {
    id: 'clara',
    name: 'Sister Clara',
    role: 'Chapel Herbalist',
    passive: 'Soothing Vespers: Restores +2.5 Sanity/hr to the squad.',
    hp: 85, maxHp: 85, sanity: 100, maxSanity: 100,
    gx: 23.5, gy: 16.5, targetX: 23.5, targetY: 16.5, homeX: 23.5, homeY: 16.5,
    facing: 'front',
    recruited: false,
    recruitCost: { food: 6, salt: 2 },
    duty: 'tend',
  },
  {
    id: 'vance',
    name: 'Sgt. Vance',
    role: 'Outpost Marksman',
    passive: 'Overwatch: +40% Watchtower & ranged volley damage.',
    hp: 110, maxHp: 110, sanity: 85, maxSanity: 85,
    gx: 28.5, gy: 17.5, targetX: 28.5, targetY: 17.5, homeX: 28.5, homeY: 17.5,
    facing: 'front',
    recruited: false,
    recruitCost: { food: 8, scrap: 5 },
    duty: 'patrol',
  },
  {
    id: 'tessa',
    name: 'Tessa',
    role: 'Salvage Engineer',
    passive: 'Field Welder: Auto-repairs +2 HP/hr on damaged doors & turrets.',
    hp: 90, maxHp: 90, sanity: 92, maxSanity: 92,
    gx: 26.5, gy: 19.5, targetX: 26.5, targetY: 19.5, homeX: 26.5, homeY: 19.5,
    facing: 'front',
    recruited: false,
    recruitCost: { wood: 8, scrap: 6 },
    duty: 'tend',
  },
  {
    id: 'sentinel',
    name: 'Rusted Sentinel',
    role: 'Relic Construct',
    passive: 'Aegis Plate: Absorbs heavy boss & wraith blows.',
    hp: 180, maxHp: 180, sanity: 100, maxSanity: 100,
    gx: 29.5, gy: 16.5, targetX: 29.5, targetY: 16.5, homeX: 29.5, homeY: 16.5,
    facing: 'front',
    recruited: false,
    recruitCost: { scrap: 15, salt: 6 },
    duty: 'patrol',
  },
];

const INITIAL_NODES = [
  { id: 'node_hearth', name: 'Stone Hearth', zone: 'interior', gx: 25.5, gy: 14.0, gw: 2, gh: 2, level: 1, maxLevel: 3, movable: true, desc: 'Warm stone hearth that restores Sanity and lantern oil.', actionLabel: 'Stoke Hearth (-2 Wood, +10 Sanity, +25% Oil)' },
  { id: 'node_bed', name: 'Warden Cot', zone: 'interior', gx: 22.5, gy: 14.0, gw: 2, gh: 2, level: 1, maxLevel: 3, movable: true, desc: 'Rough wool cot for resting and tending wounds.', actionLabel: 'Rest on Cot (+20 HP, +10 Sanity)' },
  { id: 'node_workbench', name: 'Workbench', zone: 'interior', gx: 28.5, gy: 14.0, gw: 2, gh: 2, level: 1, maxLevel: 3, movable: true, desc: 'Salvage & carpentry bench. Click rapidly to sort Scrap!', actionLabel: 'Reinforce Doors (-3 Wood, -2 Scrap, +25 Door HP)' },
  { id: 'node_radio', name: 'Signal Beacon', zone: 'interior', gx: 22.5, gy: 16.5, gw: 2, gh: 2, level: 1, maxLevel: 3, movable: true, desc: 'Shortwave transceiver picking up distant frontier broadcasts.', actionLabel: 'Tune Shortwave (-1 Scrap, +6 Sanity)' },
  { id: 'node_garden', name: 'Kitchen Garden', zone: 'yard', gx: 21.0, gy: 21.0, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: true, desc: 'Fenced garden plot. Click repeatedly to hand-harvest crops!', actionLabel: 'Irrigate Beds (-2 Water, +4 Food)' },
  { id: 'node_well', name: 'Stone Cistern', zone: 'yard', gx: 28.5, gy: 21.0, gw: 2, gh: 2, level: 1, maxLevel: 3, movable: true, desc: 'Covered stone well. Click repeatedly to crank up fresh water!', actionLabel: 'Draw Cistern Water (+3 Water)' },
  { id: 'node_woods', name: 'Pine Woods', zone: 'world', gx: 2.0, gy: 14.5, gw: 3, gh: 3, level: 1, maxLevel: 3, movable: false, desc: 'Dense pine timberline in the western fog. Click repeatedly to chop fallen limbs!', actionLabel: 'Haul Timber (+5 Wood, +1 Food)' },
  { id: 'node_library', name: 'Parish Archive', zone: 'world', gx: 38.5, gy: 2.5, gw: 3, gh: 3, level: 1, maxLevel: 3, movable: false, desc: 'Sunken stone chapel archive beyond the northern fog. Click repeatedly to scrape Rock Salt!', actionLabel: 'Search Archive (+2 Rock Salt)' },
  { id: 'node_town', name: 'Rusted Rail Depot', zone: 'world', gx: 38.5, gy: 15.5, gw: 3, gh: 3, level: 1, maxLevel: 3, movable: false, desc: 'Derelict rail spur in the eastern mist rich in salvaged iron.', actionLabel: 'Salvage Depot (+5 Scrap)' },
  { id: 'node_carriage', name: 'Wrecked Carriage', zone: 'world', gx: 38.5, gy: 28.5, gw: 3, gh: 3, level: 1, maxLevel: 3, movable: false, desc: 'Overturned pioneer wagon along the southern fog border.', actionLabel: 'Search Wagon (+3 Wood, +2 Scrap)' },
];

const SPECIALTY_NODES = {
  player: { id: 'spec_warden_beacon', name: 'Sunken Watchtower Keep', zone: 'world', gx: 20.5, gy: 1.5, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'Ancient stone signal tower unlocked by the Warden Chronicle.', actionLabel: 'Claim Watchtower Cache (+4 Scrap, +2 Salt)' },
  dog: { id: 'spec_dog_den', name: 'Old Hunter’s Briar Hollow', zone: 'world', gx: 12.5, gy: 1.5, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'Hidden thicket den uncovered by Bramble.', actionLabel: 'Forage Briar Hollow (+5 Food, +2 Wood)' },
  raven: { id: 'spec_raven_spire', name: 'Shattered Belfry Roost', zone: 'world', gx: 28.5, gy: 1.5, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'High belltower roost scouted by Cinder.', actionLabel: 'Collect Shiny Cache (+3 Salt, +3 Scrap)' },
  clara: { id: 'spec_clara_cloister', name: 'Overgrown Apothecary Cloister', zone: 'world', gx: 2.0, gy: 24.0, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'Sanctified herb garden restored by Sister Clara.', actionLabel: 'Harvest Sacred Herbs (+4 Food, +15 Sanity)' },
  vance: { id: 'spec_vance_bunker', name: 'Milepost Nine Ordnance Bunker', zone: 'world', gx: 38.5, gy: 9.0, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'Buried militia armory unlocked by Sgt. Vance.', actionLabel: 'Raid Ordnance Locker (+6 Scrap)' },
  tessa: { id: 'spec_tessa_yard', name: 'Derelict Foundry Switchyard', zone: 'world', gx: 12.5, gy: 30.0, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'Salvage rail spur wired up by Tessa.', actionLabel: 'Strip Foundry Parts (+7 Scrap, +2 Wood)' },
  cat: { id: 'spec_cat_cellar', name: 'Smuggler’s Root Tunnel', zone: 'world', gx: 28.5, gy: 30.0, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'Secret cellar passage discovered by Mallow.', actionLabel: 'Raid Smuggler Stores (+5 Food, +3 Water)' },
  sentinel: { id: 'spec_sentinel_crypt', name: 'Sunken Iron Reliquary', zone: 'world', gx: 20.5, gy: 30.0, gw: 3, gh: 2, level: 1, maxLevel: 3, movable: false, desc: 'Forgotten vault opened by the Rusted Sentinel.', actionLabel: 'Draw Relic Essence (+4 Salt, +5 Scrap)' },
};

const GEAR_CATALOG = [
  { id: 'wpn_rifle', name: "Warden's Relic Rifle", slot: 'Weapon', atkBonus: 6, bonus: '+6 Ranged Watch DMG', craftCost: { wood: 4, scrap: 5 } },
  { id: 'wpn_shotgun', name: 'Trench Pump Shotgun', slot: 'Weapon', atkBonus: 12, bonus: '+12 Melee Strike DMG', craftCost: { wood: 3, scrap: 7 } },
  { id: 'wpn_crossbow', name: 'Compound Crossbow', slot: 'Weapon', atkBonus: 9, bonus: '+9 Silent Piercing DMG', craftCost: { wood: 6, scrap: 3 } },
  { id: 'relic_cross', name: 'Black Iron Cross Sigil', slot: 'Ward', bonus: '-30% Wraith Barricade DMG', craftCost: { scrap: 4, salt: 3 } },
  { id: 'relic_medallion', name: 'Saint Reliquary Medallion', slot: 'Trinket', bonus: '+15 Max Sanity & Slower Drain', craftCost: { scrap: 3, salt: 4 } },
  { id: 'med_tonic', name: 'Consecrated Apothecary Tonic', slot: 'Consumable', bonus: 'Heals +35 HP & +15 Sanity', craftCost: { food: 3, salt: 1 } },
];

const STORY_CHRONICLES = {
  player: {
    title: 'The Last Lamp of Blackwood Threshold',
    chapters: [
      {
        title: 'Chapter I: Ash on the Sill',
        text: 'You arrived at the border homestead with three matches, a dented brass lantern, and a ledger whose final pages were torn out in a hurry. Outside the fence, the pines lean inward as if listening.',
        goalText: 'Reach Day 2 or gather at least 20 Wood.',
        check: (g) => g.day >= 2 || g.resources.wood >= 20,
      },
      {
        title: 'Chapter II: Frequencies in the Fog',
        text: 'At 02:14 the shortwave crackled with a voice repeating your own badge number from a watchtower twelve miles north—a tower marked burned on every parish map since 1924.',
        goalText: 'Have at least 3 recruited squad members and 6 Scrap.',
        check: (g) => g.companions.filter((c) => c.recruited).length >= 3 && g.resources.scrap >= 6,
      },
      {
        title: 'Chapter III: The Unburned Stair',
        text: 'Beneath the floorboards you found a brass key stamped with the Watchtower crest. The road north is open if you dare claim what the previous Warden left behind.',
        goalText: 'Survive to Day 4 with Sanity above 50.',
        check: (g) => g.day >= 4 && g.warden.sanity >= 50,
      },
    ],
  },
  dog: {
    title: 'Bramble’s Collar & The Briar Trail',
    chapters: [
      {
        title: 'Chapter I: Scent of Iron & Pine',
        text: 'Bramble refuses to sleep near the eastern window. Every dusk he presses his scarred muzzle to the threshold and lets out a low, rumbling warning.',
        goalText: 'Maintain at least 12 Food in the larder.',
        check: (g) => g.resources.food >= 12,
      },
      {
        title: 'Chapter II: The Brass Tag',
        text: 'Scratched onto the underside of Bramble’s studded collar are three notches and the initials of an old frontier huntsman who vanished into the briars.',
        goalText: 'Reach Day 3 with Bramble above 70 HP.',
        check: (g) => g.day >= 3 && (g.companions.find((c) => c.id === 'dog')?.hp || 0) >= 70,
      },
      {
        title: 'Chapter III: The Hunter’s Hollow',
        text: 'Following Bramble’s lead along a hidden game trail reveals an overgrown briar hollow stocked with cured provisions.',
        goalText: 'Hold 16 Food and 12 Wood.',
        check: (g) => g.resources.food >= 16 && g.resources.wood >= 12,
      },
    ],
  },
  raven: {
    title: 'Cinder & The Silver Leg-Band',
    chapters: [
      {
        title: 'Chapter I: Three Taps on Glass',
        text: 'Cinder drops tarnished brass buttons onto the windowsill each morning—payment, it seems, for shelter beneath the eaves.',
        goalText: 'Accumulate 8 Scrap.',
        check: (g) => g.resources.scrap >= 8,
      },
      {
        title: 'Chapter II: Bells Without Rope',
        text: 'Whenever fog rolls in from the ridge, Cinder circles a collapsed stone belfry to the northeast, cawing in sharp three-note bursts.',
        goalText: 'Gather 3 Rock Salt.',
        check: (g) => g.resources.salt >= 3,
      },
      {
        title: 'Chapter III: The Belfry Roost',
        text: 'Cinder leads you straight to a hollow beam in the Shattered Belfry where generations of ravens hoarded relics.',
        goalText: 'Reach Day 3 and hold 10 Scrap.',
        check: (g) => g.day >= 3 && g.resources.scrap >= 10,
      },
    ],
  },
  clara: {
    title: 'Sister Clara’s Pressed Psalter',
    chapters: [
      {
        title: 'Chapter I: Salt & Yarrow',
        text: 'Sister Clara keeps dried yarrow tucked inside her indigo habit, murmuring vespers whenever the hearth embers dip low.',
        goalText: 'Recruit Sister Clara to the homestead.',
        check: (g) => Boolean(g.companions.find((c) => c.id === 'clara')?.recruited),
      },
      {
        title: 'Chapter II: The Cloister Well',
        text: 'Between the pages of her water-stained psalter lies a map to a walled apothecary cloister hidden in the western mist.',
        goalText: 'Maintain 12 Water and 4 Rock Salt.',
        check: (g) => g.resources.water >= 12 && g.resources.salt >= 4,
      },
      {
        title: 'Chapter III: Sanctuary in Bloom',
        text: 'Together you clear the brambles from the cloister gate, unlocking a quiet sanctuary of medicinal herbs.',
        goalText: 'Keep Warden Sanity above 75.',
        check: (g) => g.warden.sanity >= 75,
      },
    ],
  },
  vance: {
    title: 'Sgt. Vance’s Milepost Ledger',
    chapters: [
      {
        title: 'Chapter I: Brass & Ballistics',
        text: 'Vance cleans his bolt-action rifle by feel in the dark, counting spent casings like rosary beads.',
        goalText: 'Recruit Sgt. Vance to the homestead.',
        check: (g) => Boolean(g.companions.find((c) => c.id === 'vance')?.recruited),
      },
      {
        title: 'Chapter II: The Missing Platoon',
        text: 'A dented tin rangefinder in Vance’s coat bears coordinates for Milepost Nine—where an ordnance cache was sealed before the evacuation.',
        goalText: 'Accumulate 12 Scrap.',
        check: (g) => g.resources.scrap >= 12,
      },
      {
        title: 'Chapter III: Bunker Nine Unsealed',
        text: 'With heavy crowbars and Vance’s cipher key, the buried steel hatch at Milepost Nine finally gives way.',
        goalText: 'Reach Day 4 with Vance recruited.',
        check: (g) => g.day >= 4 && Boolean(g.companions.find((c) => c.id === 'vance')?.recruited),
      },
    ],
  },
  tessa: {
    title: 'Tessa’s Clockwork Blueprint',
    chapters: [
      {
        title: 'Chapter I: Copper & Grease',
        text: 'Tessa never stops tinkering—every loose hinge and cracked lantern casing becomes part of a perimeter alarm.',
        goalText: 'Recruit Tessa to the homestead.',
        check: (g) => Boolean(g.companions.find((c) => c.id === 'tessa')?.recruited),
      },
      {
        title: 'Chapter II: Switching Yard Signal',
        text: 'Using salvaged relays, Tessa triangulates an automated foundry switchyard still humming on residual batteries.',
        goalText: 'Upgrade any homestead node to Level 2.',
        check: (g) => g.nodes.some((n) => n.level >= 2),
      },
      {
        title: 'Chapter III: The Foundry Spur',
        text: 'Tessa throws the main breaker at the Derelict Foundry Switchyard, opening a rich vein of salvage.',
        goalText: 'Hold 15 Scrap and 15 Wood.',
        check: (g) => g.resources.scrap >= 15 && g.resources.wood >= 15,
      },
    ],
  },
  cat: {
    title: 'Mallow & The Keyhole Bell',
    chapters: [
      {
        title: 'Chapter I: Behind the Wainscoting',
        text: 'The tiny brass bell on Mallow’s twine collar isn’t a bell at all—it’s a hollow ward-lock with a miniature keyhole.',
        goalText: 'Keep at least 10 Food and 8 Water.',
        check: (g) => g.resources.food >= 10 && g.resources.water >= 8,
      },
      {
        title: 'Chapter II: Cold Draft Under the Larder',
        text: 'Mallow sits staring at a loose flagstone in the root cellar for hours, tail twitching toward an unseen draft.',
        goalText: 'Reach Day 3.',
        check: (g) => g.day >= 3,
      },
      {
        title: 'Chapter III: The Smuggler’s Tunnel',
        text: 'Prying up the flagstone reveals a dry brick tunnel stocked with preserved rations and clean casks.',
        goalText: 'Hold 18 Food.',
        check: (g) => g.resources.food >= 18,
      },
    ],
  },
  sentinel: {
    title: 'The Rusted Sentinel’s Oath',
    chapters: [
      {
        title: 'Chapter I: Embers Beneath Plate',
        text: 'Awakened by consecrated salt, the towering suit of rusted plate stands motionless by the gate, amber runes pulsing faintly along its greaves.',
        goalText: 'Awaken and recruit the Rusted Sentinel.',
        check: (g) => Boolean(g.companions.find((c) => c.id === 'sentinel')?.recruited),
      },
      {
        title: 'Chapter II: Chains of the Threshold',
        text: 'Each link bound across the Sentinel’s breastplate bears the name of a boundary stone sunken in the southern marsh.',
        goalText: 'Gather 8 Rock Salt.',
        check: (g) => g.resources.salt >= 8,
      },
      {
        title: 'Chapter III: The Sunken Reliquary',
        text: 'The Sentinel kneels before a flooded stone vault, parting the iron doors to reveal the Sunken Iron Reliquary.',
        goalText: 'Survive to Day 5.',
        check: (g) => g.day >= 5,
      },
    ],
  },
};

const CLICKER_NODES = {
  node_garden: { label: 'Tend & Harvest Crops', clicksNeeded: 6, resource: 'food', resourceLabel: 'Food', baseYield: 1, color: '#86efac' },
  node_well: { label: 'Crank Cistern Winch', clicksNeeded: 5, resource: 'water', resourceLabel: 'Water', baseYield: 1, color: '#7dd3fc' },
  node_woods: { label: 'Chop Fallen Timber', clicksNeeded: 7, resource: 'wood', resourceLabel: 'Wood', baseYield: 1, color: '#fdba74' },
  node_workbench: { label: 'Sort Salvage Bins', clicksNeeded: 6, resource: 'scrap', resourceLabel: 'Scrap', baseYield: 1, color: '#cbd5e1' },
  node_library: { label: 'Scrape Salt & Relics', clicksNeeded: 8, resource: 'salt', resourceLabel: 'Rock Salt', baseYield: 1, color: '#f5d0fe' },
};

const ART_SLOTS = [
  { key: 'map_background', label: 'Tactical Map Background (Top-Down Clearing & Road)', category: 'Menu & Terrain' },
  { key: 'bg_farmhouse', label: 'Main Menu: Gothic Farmhouse Backdrop', category: 'Menu & Terrain' },
  { key: 'floor_interior', label: 'Interior Wood & Stone Floor Tile', category: 'Menu & Terrain' },
  { key: 'stamp_cabin', label: 'Stamp: Starting Cabin / House Overlay', category: 'Map Stamps & Stickers' },
  { key: 'stamp_fence', label: 'Stamp: Wrought Iron Fence Section', category: 'Map Stamps & Stickers' },
  { key: 'stamp_pond', label: 'Stamp: Mossy Forest Pond', category: 'Map Stamps & Stickers' },
  { key: 'stamp_shed', label: 'Stamp: Timber Shed / Root Cellar', category: 'Map Stamps & Stickers' },
  { key: 'stamp_barricade', label: 'Stamp: Timber Spike Barricade', category: 'Map Stamps & Stickers' },
  { key: 'player_front', label: 'Warden (Player Front Standee)', category: 'Characters' },
  { key: 'player_back', label: 'Warden (Player Back Standee)', category: 'Characters' },
  { key: 'dog_front', label: 'Bramble (Hound Front)', category: 'Characters' },
  { key: 'dog_back', label: 'Bramble (Hound Back)', category: 'Characters' },
  { key: 'raven_front', label: 'Cinder (Raven Front)', category: 'Characters' },
  { key: 'raven_back', label: 'Cinder (Raven Back)', category: 'Characters' },
  { key: 'cat_front', label: 'Mallow (Cat Front)', category: 'Characters' },
  { key: 'cat_back', label: 'Mallow (Cat Back)', category: 'Characters' },
  { key: 'clara_front', label: 'Sister Clara (Front)', category: 'Characters' },
  { key: 'clara_back', label: 'Sister Clara (Back)', category: 'Characters' },
  { key: 'vance_front', label: 'Sgt. Vance (Front)', category: 'Characters' },
  { key: 'vance_back', label: 'Sgt. Vance (Back)', category: 'Characters' },
  { key: 'tessa_front', label: 'Tessa (Front)', category: 'Characters' },
  { key: 'tessa_back', label: 'Tessa (Back)', category: 'Characters' },
  { key: 'sentinel_front', label: 'Rusted Sentinel (Front)', category: 'Characters' },
  { key: 'enemy_wraith', label: 'Monster: Supernatural Wraith', category: 'Threats' },
  { key: 'enemy_raider', label: 'Monster: Border / Scrap Raider', category: 'Threats' },
  { key: 'node_hearth', label: 'Node: Hearth & Cookstove', category: 'Structures & Nodes' },
  { key: 'node_bed', label: 'Node: Warden Bunk & Cot', category: 'Structures & Nodes' },
  { key: 'node_workbench', label: 'Node: Crafting Workbench', category: 'Structures & Nodes' },
  { key: 'node_garden', label: 'Node: Kitchen Garden Plot', category: 'Structures & Nodes' },
  { key: 'node_well', label: 'Node: Stone Cistern Well', category: 'Structures & Nodes' },
  { key: 'node_radio', label: 'Node: Shortwave Signal Beacon', category: 'Structures & Nodes' },
  { key: 'node_woods', label: 'Landmark: Whispering Pine Woods', category: 'Structures & Nodes' },
  { key: 'node_library', label: 'Landmark: Sunken Parish Archive', category: 'Structures & Nodes' },
  { key: 'node_town', label: 'Landmark: Rusted Rail Depot', category: 'Structures & Nodes' },
  { key: 'node_carriage', label: 'Landmark: Wrecked Horse Carriage', category: 'Structures & Nodes' },
  { key: 'spec_warden_beacon', label: 'Specialty: Sunken Watchtower Keep', category: 'Chronicle Landmarks' },
  { key: 'spec_dog_den', label: 'Specialty: Old Hunter’s Briar Hollow', category: 'Chronicle Landmarks' },
  { key: 'spec_raven_spire', label: 'Specialty: Shattered Belfry Roost', category: 'Chronicle Landmarks' },
  { key: 'spec_clara_cloister', label: 'Specialty: Overgrown Apothecary Cloister', category: 'Chronicle Landmarks' },
  { key: 'spec_vance_bunker', label: 'Specialty: Milepost Nine Ordnance Bunker', category: 'Chronicle Landmarks' },
  { key: 'spec_tessa_yard', label: 'Specialty: Derelict Foundry Switchyard', category: 'Chronicle Landmarks' },
  { key: 'spec_cat_cellar', label: 'Specialty: Smuggler’s Root Tunnel', category: 'Chronicle Landmarks' },
  { key: 'spec_sentinel_crypt', label: 'Specialty: Sunken Iron Reliquary', category: 'Chronicle Landmarks' },
];

const makeStandeeFallback = (label, accent, silhouetteType = 'human') => {
  const bodySvg =
    silhouetteType === 'hound'
      ? `<ellipse cx="44" cy="64" rx="22" ry="12" fill="#3f2e21" stroke="#1c1917" stroke-width="2.5"/>
         <circle cx="62" cy="52" r="10" fill="#4a3728" stroke="#1c1917" stroke-width="2.5"/>
         <path d="M24 58 L14 48" stroke="#292524" stroke-width="4" stroke-linecap="round"/>
         <rect x="28" y="72" width="6" height="14" rx="2" fill="#292524"/>
         <rect x="52" y="72" width="6" height="14" rx="2" fill="#292524"/>`
      : silhouetteType === 'raven'
      ? `<path d="M36 74 C32 52, 40 34, 52 36 C60 38, 62 50, 56 64 L62 76 Z" fill="#18181b" stroke="#52525b" stroke-width="2"/>
         <polygon points="58,42 72,45 58,50" fill="#a1a1aa"/>
         <line x1="44" y1="74" x2="40" y2="85" stroke="#d6d3d1" stroke-width="2.5"/>
         <line x1="52" y1="74" x2="56" y2="85" stroke="#d6d3d1" stroke-width="2.5"/>`
      : silhouetteType === 'cat'
      ? `<ellipse cx="44" cy="65" rx="14" ry="18" fill="#52525b" stroke="#18181b" stroke-width="2.5"/>
         <circle cx="44" cy="42" r="11" fill="#71717a" stroke="#18181b" stroke-width="2.5"/>
         <polygon points="35,35 33,23 42,32" fill="#52525b" stroke="#18181b" stroke-width="2"/>
         <polygon points="53,35 55,23 46,32" fill="#52525b" stroke="#18181b" stroke-width="2"/>
         <path d="M30 74 C16 74, 14 56, 22 50" fill="none" stroke="#52525b" stroke-width="4" stroke-linecap="round"/>`
      : silhouetteType === 'wraith'
      ? `<path d="M26 78 C24 46, 32 22, 44 22 C56 22, 64 46, 62 78 L54 70 L44 80 L34 70 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="2" opacity="0.92"/>
         <circle cx="38" cy="40" r="3" fill="#e2e8f0"/>
         <circle cx="50" cy="40" r="3" fill="#e2e8f0"/>`
      : `<path d="M26 82 L31 44 C32 37, 37 34, 44 34 C51 34, 56 37, 57 44 L62 82 Z" fill="#292524" stroke="#0c0a09" stroke-width="2.5"/>
         <circle cx="44" cy="24" r="9" fill="#44403c" stroke="#0c0a09" stroke-width="2.5"/>
         <ellipse cx="44" cy="19" rx="18" ry="4" fill="#1c1917" stroke="${accent}" stroke-width="1.5"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 104">
    <ellipse cx="44" cy="92" rx="28" ry="8" fill="#1c1917" stroke="${accent}" stroke-width="2.5"/>
    <ellipse cx="44" cy="91" rx="22" ry="5" fill="#451a03" opacity="0.8"/>
    ${bodySvg}
    <text x="44" y="95" text-anchor="middle" font-family="sans-serif" font-size="7.5" font-weight="bold" fill="#fef3c7">${label.slice(0, 10)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Tip for GitHub + Copilot: Replace these fallback entries with '/art/your_filename.png'
const DEFAULT_ART_OVERLAYS = {
  map_background: new URL('../SurvivalBase Game/C_topdown_video_game_map._Green_grass_with_a_dirt_road_on_the_86e5a6ed-e5ff-489b-8bcb-ebfd7596f99d_2.png', import.meta.url).href,
  bg_farmhouse: new URL('../SurvivalBase Game/C_MAIN_MENU_GOTHIC_FARMHOUSE_A_weathered_gothic_timber_farmho_b7845331-646a-42b6-88ba-f04fb5bcc5b9_2.png', import.meta.url).href,
  floor_interior: new URL('../SurvivalBase Game/C_INTERIOR_WOOD_PLANK__STONE_FLOOR_TILE_Top-down_2D_architect_a26f09d1-881b-4fde-bdf4-6b46f7f46de0_0.png', import.meta.url).href,
  stamp_cabin: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_TIMBER_CABIN_LODGE_TOP-DOWN_EXTERIOR_Top-down_2D_architectu_289709dd-c7a1-4c3b-a8ba-413e1f79762c_3.png', import.meta.url).href,
  stamp_fence: new URL('../SurvivalBase Game/C_GOTHIC_SPEAR_FENCE_WALL_TILE_Top-down_2D_game_wall_tile_bla_b07248e1-9626-4b3d-afe2-d2da00d10563_0.png', import.meta.url).href,
  stamp_pond: null,
  stamp_shed: new URL('../SurvivalBase Game/C_OUTDOOR_MATERIAL_SHED_3x2_Top-down_2D_game_structure_sprite_cc18d40d-80ab-4a4e-af2e-b41e7e7dcd7d_0.png', import.meta.url).href,
  stamp_barricade: new URL('../SurvivalBase Game/C_WARD_TIMBER_BARRICADE_Centered_2D_game_inventory_icon_naile_c9a2e1eb-dbdd-412c-9f30-4e748fce5e6c_0.png', import.meta.url).href,
  player_front: new URL('../SurvivalBase Game/C_1._Warden_Player_Character_Front_Standee_Portrait_full_body_51e9df8e-6f02-45e9-9bc1-08527c1eec21_1.png', import.meta.url).href,
  player_back: makeStandeeFallback('Warden', '#d97706', 'human'),
  dog_front: new URL('../SurvivalBase Game/C_Front_Standee_Portrait_full_body_animal_concept_art_loyal_s_c1527597-cfd0-4ec4-b591-a8305f8668f7_1.png', import.meta.url).href,
  dog_back: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Optional_Back_View_full_body_animal_concept_art_from_behind_5851b799-6083-4f4e-9dd8-4836f28ffb91_2.png', import.meta.url).href,
  raven_front: new URL('../SurvivalBase Game/C_Cinder_Scout_Raven_Front_Standee_Portrait_full_body_creatur_189776a1-92d9-4a1c-a672-52f8af1e25bf_0.png', import.meta.url).href,
  raven_back: new URL('../SurvivalBase Game/SurvivalBase Game 2/Cinder Back.png', import.meta.url).href,
  cat_front: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Mallow_Barn_Mouser_Cat_Front_Standee_Portrait_full_body_ani_641e9f29-cceb-4758-827d-fe611347496f_0.png', import.meta.url).href,
  cat_back: new URL('../SurvivalBase Game/Mallow Back.png', import.meta.url).href,
  clara_front: new URL('../SurvivalBase Game/C_4._Sister_Clara_Chapel_Herbalist__Healer_Front_Standee_Port_4cf12f0b-0f20-47b7-9fde-2d57080fa022_0.png', import.meta.url).href,
  clara_back: new URL('../SurvivalBase Game/SurvivalBase Game 2/Sister Clara (Chapel Herbalist & Healer) (Back).png', import.meta.url).href,
  vance_front: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Sgt._Vance_Outpost_Marksman__Watchtower_Sentry_Front_Stande_54e78c71-7a99-4976-b843-53d64419e161_2.png', import.meta.url).href,
  vance_back: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Sgt._Vance_Outpost_Marksman__Watchtower_Sentry_full_body_ch_da5b1957-1f37-4dba-a383-d22a4384a465_0.png', import.meta.url).href,
  tessa_front: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Tessa_Tinker__Salvage_Engineer_Front_Standee_Portrait_full__66d46bc4-51a7-43e7-8d37-1bc1d4944764_3.png', import.meta.url).href,
  tessa_back: new URL('../SurvivalBase Game/SurvivalBase Game 2/TessaOptional Back View.png', import.meta.url).href,
  sentinel_front: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Rusted_Sentinel_50-Achievement_Endgame_Reward_Front_Standee_dc5b7207-cefa-4607-941e-722ac15c6949_3.png', import.meta.url).href,
  enemy_wraith: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Supernatural_Wraith_Top-Down__Tabletop_steep_top-down_65-de_9279fa42-ca84-4a60-9b0f-a3db73e989e3_2.png', import.meta.url).href,
  enemy_raider: new URL('../SurvivalBase Game/C_Border_Raider_Top-Down__Tabletop_steep_top-down_65-degree_2_244d33e8-6c97-4e0b-8750-3d0d9fd32406_2.png', import.meta.url).href,
  node_hearth: new URL('../SurvivalBase Game/C_HEARTH__COOKSTOVE_2x1_Top-down_2D_game_furniture_sprite_bla_00dd7ee6-1943-44f4-bdc4-1971a522d1cf_0.png', import.meta.url).href,
  node_bed: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Warden_Bunk__Cot_Top-Down_steep_top-down_65-degree_2D_game__aa528d79-bc19-43ef-b2c8-75aa537edbe1_2.png', import.meta.url).href,
  node_workbench: new URL('../SurvivalBase Game/C_Field_Crafting_Workbench_Top-Down_steep_top-down_65-degree__285c9328-6135-43b0-95ae-ba8e3fc7a376_1.png', import.meta.url).href,
  node_garden: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_KITCHEN_GARDEN_PLOT_3x2_Top-down_2D_game_terrain_sprite_fen_769c5f7c-2628-44fb-8aa7-ef47ac1f9977_0.png', import.meta.url).href,
  node_well: new URL('../SurvivalBase Game/C_Covered_Stone_Cistern__Well_Top-Down_steep_top-down_65-degr_48f1e80a-6396-4e20-ae85-c42837517dfc_0.png', import.meta.url).href,
  node_radio: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Shortwave_Signal_Beacon__Radio_Top-Down_steep_top-down_65-d_903f646f-05aa-430a-8604-83303621be83_2.png', import.meta.url).href,
  node_woods: new URL('../SurvivalBase Game/C_DEEP_TIMBER_WOODS_CANOPY_TILE_Top-down_2D_game_map_texture__600457cb-0f1d-4862-9a54-6d2b4ac292ff_0.png', import.meta.url).href,
  node_library: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Parish_Archive__Sunken_Library_Top-Down_steep_top-down_65-d_00c13587-e904-4e0b-bdba-0ba53c6259ae_3.png', import.meta.url).href,
  node_town: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Rusted_Rail_Depot_Top-Down_steep_top-down_65-degree_2D_game_3cf4b6b2-bca7-4a0d-bbfa-4ab011b3cc88_2.png', import.meta.url).href,
  node_carriage: new URL('../SurvivalBase Game/SurvivalBase Game 2/C_Wrecked_Horse_Carriage_Top-Down_steep_top-down_65-degree_2D_b4696f3f-3297-45a0-88cb-87f9bedd4444_3.png', import.meta.url).href,
};

const createInitialGame = (archetypeId, startPerkId, stats) => {
  const maxHp = 80 + (stats?.grit || 5) * 6;
  const maxSanity = 75 + (stats?.spirit || 5) * 5;
  return {
    day: 1,
    hour: 7,
    minute: 0,
    wardenArchetype: archetypeId,
    playerPerks: startPerkId ? [startPerkId] : ['perk_scavenger'],
    pendingDay7PerkChoice: false,
    barricadeHp: 100,
    maxBarricadeHp: 100,
    resources: {
      wood: 14,
      food: 12,
      water: 12,
      scrap: archetypeId === 'outrider' ? 12 : 8,
      salt: archetypeId === 'keeper' ? 5 : 3,
    },
    warden: {
      name: 'Warden',
      hp: maxHp,
      maxHp,
      sanity: maxSanity,
      maxSanity,
      lanternOil: 100,
      gx: 25.5,
      gy: 16.5,
      targetX: 25.5,
      targetY: 16.5,
      facing: 'front',
      stats: { ...stats },
    },
    companions: INITIAL_COMPANIONS.map((c) => ({ ...c })),
    nodes: INITIAL_NODES.map((n) => ({ ...n })),
    enemies: [],
    enemiesDefeated: 0,
    inventory: [],
    equippedWeapon: null,
    equippedWard: null,
    equippedTrinket: null,
    storyProgress: {
      player: 0,
      dog: 0,
      raven: 0,
      clara: 0,
      vance: 0,
      tessa: 0,
      cat: 0,
      sentinel: 0,
    },
    log: [
      'Day 1, 07:00 — Morning mist settles over Blackwood Threshold. Scroll/zoom the map, walk the tan road, or click Garden/Well/Woods repeatedly to forage!',
    ],
  };
};

const loadInitialStorage = () => {
  const result = { run: null, achievementIds: [], errors: [] };
  if (typeof window === 'undefined') return result;

  try {
    result.run = readRunSave();
  } catch (error) {
    console.error('Unable to read the saved run:', error);
    result.errors.push('The saved run could not be loaded.');
  }

  try {
    result.achievementIds = readAchievementSave(ACHIEVEMENTS.map((achievement) => achievement.id));
  } catch (error) {
    console.error('Unable to read saved achievements:', error);
    result.errors.push('The achievement profile could not be loaded.');
  }

  return result;
};

export default function App() {
  const [initialStorage] = useState(loadInitialStorage);
  const [screen, setScreen] = useState(() => (initialStorage.run ? 'play' : 'menu'));
  const [selectedArchetype, setSelectedArchetype] = useState('watchman');
  const [selectedStartPerk, setSelectedStartPerk] = useState('perk_scavenger');
  const [customStats, setCustomStats] = useState({ grit: 6, wits: 6, craft: 5, spirit: 5 });

  const [game, setGame] = useState(() =>
    initialStorage.run
      ? { ...initialStorage.run.game, enemiesDefeated: initialStorage.run.game.enemiesDefeated || 0 }
      : createInitialGame('watchman', 'perk_scavenger', { grit: 6, wits: 6, craft: 5, spirit: 5 })
  );
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [rightTab, setRightTab] = useState('inspector');
  const [selection, setSelection] = useState({ type: 'unit', id: 'player' });
  const [selectedStoryChar, setSelectedStoryChar] = useState('player');
  const [customUnitArt, setCustomUnitArt] = useState(() => ({
    ...DEFAULT_ART_OVERLAYS,
    ...initialStorage.run?.customUnitArt,
  }));
  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState(initialStorage.achievementIds);
  const [clickCounters, setClickCounters] = useState({});
  const [floatingPopups, setFloatingPopups] = useState([]);
  const [lanternSwing, setLanternSwing] = useState(0);
  const [draggingNodeId, setDraggingNodeId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ dx: 0, dy: 0 });
  const [toastMsg, setToastMsg] = useState(null);

  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ clientX: 0, clientY: 0, panX: 0, panY: 0, moved: false });

  const [placedStamps, setPlacedStamps] = useState(() => initialStorage.run?.placedStamps || []);
  const [activeStampKey, setActiveStampKey] = useState(null);
  const [stampSquaresW, setStampSquaresW] = useState(3);
  const [stampSquaresH, setStampSquaresH] = useState(3);
  const [showGridLines, setShowGridLines] = useState(true);
  const [knockoutWhiteBg, setKnockoutWhiteBg] = useState(true);

  const svgRef = useRef(null);
  const fileImportRef = useRef(null);
  const runSnapshotRef = useRef(null);
  const autoSaveFailedRef = useRef(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3200);
  };

  runSnapshotRef.current = { game, placedStamps, customUnitArt };

  const saveCurrentRun = (notify = false) => {
    try {
      writeRunSave(runSnapshotRef.current);
      autoSaveFailedRef.current = false;
      if (notify) showToast('Run saved locally.');
      return true;
    } catch (error) {
      if (notify || !autoSaveFailedRef.current) {
        console.error('Unable to save the run:', error);
        showToast('Could not save this run. Check browser storage space and permissions.');
      }
      autoSaveFailedRef.current = true;
      return false;
    }
  };

  const handleLoadRun = () => {
    try {
      const savedRun = readRunSave();
      if (!savedRun) {
        showToast('No saved run was found in this browser.');
        return;
      }
      setGame({ ...savedRun.game, enemiesDefeated: savedRun.game.enemiesDefeated || 0 });
      setPlacedStamps(savedRun.placedStamps);
      setCustomUnitArt({ ...DEFAULT_ART_OVERLAYS, ...savedRun.customUnitArt });
      setPaused(true);
      setScreen('play');
      showToast('Saved run loaded.');
    } catch (error) {
      console.error('Unable to load the saved run:', error);
      showToast('Could not load the saved run. It may be damaged or from an unsupported version.');
    }
  };

  useEffect(() => {
    if (initialStorage.errors.length > 0) showToast(initialStorage.errors.join(' '));
  }, []);

  useEffect(() => {
    if (screen !== 'play') return;
    const newlyUnlocked = getNewlyUnlockedAchievements(game, unlockedAchievementIds);
    if (newlyUnlocked.length === 0) return;
    setUnlockedAchievementIds((previous) => [
      ...new Set([...previous, ...newlyUnlocked.map((achievement) => achievement.id)]),
    ]);
    showToast(`Achievement unlocked: ${newlyUnlocked[0].name}`);
  }, [game, unlockedAchievementIds, screen]);

  useEffect(() => {
    try {
      writeAchievementSave(unlockedAchievementIds);
    } catch (error) {
      console.error('Unable to save achievements:', error);
      showToast('Could not save achievements in browser storage.');
    }
  }, [unlockedAchievementIds]);

  useEffect(() => {
    if (screen !== 'play') return undefined;
    saveCurrentRun();
    const intervalId = setInterval(() => saveCurrentRun(), 2000);
    return () => clearInterval(intervalId);
  }, [screen]);

  useEffect(() => {
    const saveBeforeExit = () => saveCurrentRun();
    window.addEventListener('beforeunload', saveBeforeExit);
    return () => window.removeEventListener('beforeunload', saveBeforeExit);
  }, []);

  const hasWardenPerk = (perkId) => game.playerPerks?.includes(perkId);
  const currentArchetype = WARDEN_ARCHETYPES.find((a) => a.id === game.wardenArchetype) || WARDEN_ARCHETYPES[0];

  const getEffectiveClicksNeeded = (nodeId) => {
    const cfg = CLICKER_NODES[nodeId];
    if (!cfg) return 0;
    const hasTimberwright = hasWardenPerk('perk_timberwright');
    const hasScavenger = hasWardenPerk('perk_scavenger');
    const isOutrider = game.wardenArchetype === 'outrider';
    return Math.max(
      2,
      cfg.clicksNeeded -
        (isOutrider ? 1 : 0) -
        (nodeId === 'node_woods' && hasTimberwright ? 2 : 0) -
        ((nodeId === 'node_workbench' || nodeId === 'node_library') && hasScavenger ? 2 : 0)
    );
  };

  const playFoley = (kind) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (kind === 'build') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.14);
      } else if (kind === 'click_tick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.06);
      } else if (kind === 'click_reward') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.15);
      } else if (kind === 'combat') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + 0.18);
      } else {
        osc.type = 'sine';
        osc.frequency.value = 340;
      }
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch {
      // Ignore Web Audio restrictions
    }
  };

  const spawnFloatingPopup = (gx, gy, text, color = '#fcd34d') => {
    const id = `${Date.now()}_${Math.random()}`;
    setFloatingPopups((prev) => [...prev.slice(-14), { id, gx, gy, text, color }]);
    setTimeout(() => {
      setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  };

  const handleNodeForageClick = (node) => {
    const cfg = CLICKER_NODES[node.id];
    if (!cfg) return;
    const effectiveNeeded = getEffectiveClicksNeeded(node.id);
    const nextCount = (clickCounters[node.id] || 0) + 1;
    const centerX = node.gx + node.gw / 2;
    const centerY = node.gy + node.gh / 2;

    if (nextCount >= effectiveNeeded) {
      const levelBonus = Math.max(0, Math.floor(((node.level || 1) - 1) / 2));
      const amount = cfg.baseYield + levelBonus;
      setClickCounters((prev) => ({ ...prev, [node.id]: 0 }));
      setGame((prev) => ({
        ...prev,
        resources: {
          ...prev.resources,
          [cfg.resource]: (prev.resources[cfg.resource] || 0) + amount,
        },
      }));
      playFoley('click_reward');
      spawnFloatingPopup(centerX, centerY - 0.3, `+${amount} ${cfg.resourceLabel}!`, cfg.color);
    } else {
      setClickCounters((prev) => ({ ...prev, [node.id]: nextCount }));
      playFoley('click_tick');
      spawnFloatingPopup(centerX, centerY - 0.15, `${nextCount}/${effectiveNeeded}`, '#e7e5e4');
    }
  };

  useEffect(() => {
    if (screen !== 'play' || paused) return;
    const interval = setInterval(() => {
      setLanternSwing((prev) => (prev + 0.45) % (Math.PI * 2));

      setGame((prev) => {
        let { day, hour, minute, barricadeHp, maxBarricadeHp } = prev;
        const warden = { ...prev.warden };
        const resources = { ...prev.resources };
        const companions = prev.companions.map((c) => ({ ...c }));
        let enemies = prev.enemies.map((e) => ({ ...e }));
        let enemiesDefeated = prev.enemiesDefeated || 0;
        const log = [...prev.log];
        let pendingDay7PerkChoice = prev.pendingDay7PerkChoice;

        const isStalker = prev.wardenArchetype === 'stalker';
        const isKeeper = prev.wardenArchetype === 'keeper';
        const isWatchman = prev.wardenArchetype === 'watchman';
        const wits = warden.stats?.wits || 5;
        const spirit = warden.stats?.spirit || 5;
        const isPanicked = warden.sanity <= 0;

        const dx = warden.targetX - warden.gx;
        const dy = warden.targetY - warden.gy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.08) {
          const baseSpeed = (isStalker ? 0.28 : 0.22) + (wits - 5) * 0.01;
          const moveSpeed = isPanicked ? baseSpeed * 0.6 : baseSpeed;
          const step = Math.min(dist, moveSpeed);
          warden.gx += (dx / dist) * step;
          warden.gy += (dy / dist) * step;
          warden.facing = dy < -0.15 ? 'back' : 'front';
        }

        companions.forEach((comp) => {
          if (!comp.recruited) return;
          const cdx = comp.targetX - comp.gx;
          const cdy = comp.targetY - comp.gy;
          const cdist = Math.hypot(cdx, cdy);
          if (cdist > 0.08) {
            const cstep = Math.min(cdist, 0.14);
            comp.gx += (cdx / cdist) * cstep;
            comp.gy += (cdy / cdist) * cstep;
            comp.facing = cdy < -0.15 ? 'back' : 'front';
          } else if (Math.random() < 0.08) {
            const patrolRadius = comp.duty === 'patrol' ? 3.5 : 1.5;
            const anchorX = comp.duty === 'patrol' ? 25.5 : comp.homeX;
            const anchorY = comp.duty === 'patrol' ? 16.5 : comp.homeY;
            const angle = Math.random() * Math.PI * 2;
            comp.targetX = Math.max(16.0, Math.min(33.5, anchorX + Math.cos(angle) * patrolRadius));
            comp.targetY = Math.max(10.5, Math.min(23.5, anchorY + Math.sin(angle) * patrolRadius));
          }
        });

        const hasSentinel = companions.find((c) => c.id === 'sentinel' && c.recruited);
        const hasCrossWard = prev.equippedWard === 'relic_cross';
        const hasMedallion = prev.equippedTrinket === 'relic_medallion';

        const isNight = hour >= 20 || hour < 6;
        enemies.forEach((en) => {
          const edx = 25.5 - en.gx;
          const edy = 16.5 - en.gy;
          const edist = Math.hypot(edx, edy);
          if (edist > 3.2) {
            en.gx += (edx / edist) * 0.11;
            en.gy += (edy / edist) * 0.11;
          } else if (barricadeHp > 0) {
            let siegeDmg = 0.6;
            if (en.kind === 'wraith') {
              if (isKeeper) siegeDmg *= 0.65;
              if (hasCrossWard) siegeDmg *= 0.7;
            }
            if (hasSentinel) siegeDmg *= 0.75;
            barricadeHp = Math.max(0, barricadeHp - siegeDmg);
            if (barricadeHp === 0) {
              log.unshift(`Day ${day}, ${String(hour).padStart(2, '0')}:00 — BREACH! The perimeter doors gave way!`);
            }
          } else {
            warden.hp = Math.max(0, warden.hp - 0.85);
            if (Math.random() < 0.15) {
              log.unshift(`Day ${day}, ${String(hour).padStart(2, '0')}:00 — ${en.name} strikes through the breached door!`);
            }
          }
        });

        if (warden.hp <= 0) {
          warden.hp = Math.round(warden.maxHp * 0.45);
          warden.sanity = Math.max(15, warden.sanity - 15);
          warden.gx = 23.5;
          warden.gy = 15.5;
          warden.targetX = 23.5;
          warden.targetY = 15.5;
          resources.food = Math.max(0, resources.food - 2);
          enemies = [];
          hour = 7;
          minute = 0;
          day += 1;
          log.unshift(`Day ${day}, 07:00 — Knocked out! Your squad dragged you to the cot and tended your wounds (-2 Food).`);
        }

        minute += 5;
        if (minute >= 60) {
          minute = 0;
          hour += 1;

          const hasClara = companions.find((c) => c.id === 'clara' && c.recruited);
          const hasTessa = companions.find((c) => c.id === 'tessa' && c.recruited);
          const hasMallow = companions.find((c) => c.id === 'cat' && c.recruited);
          const hasBramble = companions.find((c) => c.id === 'dog' && c.recruited);
          const hasVance = companions.find((c) => c.id === 'vance' && c.recruited);

          if (hasClara) {
            warden.sanity = Math.min(warden.maxSanity, warden.sanity + 2.5);
          }
          if (hasTessa && barricadeHp < maxBarricadeHp) {
            barricadeHp = Math.min(maxBarricadeHp, barricadeHp + 2);
          }
          if (hasMallow && hour % 6 === 0) {
            resources.food += 1;
            log.unshift(`Day ${day}, ${String(hour).padStart(2, '0')}:00 — Mallow caught a cellar rat (+1 Food).`);
          }

          companions.forEach((comp) => {
            if (!comp.recruited) return;
            if (comp.duty === 'tend' && barricadeHp < maxBarricadeHp) {
              barricadeHp = Math.min(maxBarricadeHp, barricadeHp + 1);
            } else if (comp.duty === 'forage' && hour % 4 === 0) {
              if (Math.random() < 0.5) resources.wood += 1;
              else resources.scrap += 1;
            }
          });

          const oilDrain = prev.playerPerks.includes('perk_lantern_bearer') ? 1.4 : 2.0;
          warden.lanternOil = Math.max(0, warden.lanternOil - (isNight ? oilDrain : 0.6));

          if (isNight) {
            let sanityLoss = prev.playerPerks.includes('perk_iron_nerve') ? 1.1 : 1.8;
            if (hasMedallion) sanityLoss *= 0.8;
            sanityLoss = Math.max(0.4, sanityLoss - Math.max(0, spirit - 5) * 0.12);
            const prevSanity = warden.sanity;
            warden.sanity = Math.max(0, warden.sanity - sanityLoss);
            if (prevSanity > 0 && warden.sanity === 0) {
              log.unshift(`Day ${day}, ${String(hour).padStart(2, '0')}:00 — THRESHOLD PANIC! Your nerves fray—rest at the Hearth or Cot!`);
            } else if (warden.sanity < 45 && Math.random() < 0.35) {
              log.unshift(`Day ${day}, ${String(hour).padStart(2, '0')}:00 — Three slow knocks echo on the cellar door...`);
            }
          }

          if ((hour === 21 || hour === 1) && enemies.length < 3 && Math.random() < 0.65) {
            const side = Math.random() < 0.5 ? 0.5 : GRID_W - 1.5;
            const spawnY = 2 + Math.random() * (GRID_H - 4);
            const isWraith = Math.random() < 0.5;
            enemies.push({
              id: `en_${Date.now()}_${Math.random()}`,
              name: isWraith ? 'Supernatural Wraith' : 'Border Raider',
              kind: isWraith ? 'wraith' : 'raider',
              hp: isWraith ? 55 : 65,
              maxHp: isWraith ? 55 : 65,
              gx: side,
              gy: spawnY,
            });
            if (hasBramble) {
              log.unshift(`Day ${day}, ${String(hour).padStart(2, '0')}:00 — Bramble barks furiously! Threat approaching the perimeter!`);
            }
          }

          const patrolCount = companions.filter((c) => c.recruited && c.duty === 'patrol').length;
          if (enemies.length > 0 && (hasVance || prev.equippedWeapon || patrolCount > 0)) {
            const wpnObj = GEAR_CATALOG.find((g) => g.id === prev.equippedWeapon);
            const wpnBonus = wpnObj ? Math.round((wpnObj.atkBonus || 6) * 0.5) : 0;
            const baseDmg =
              ((hasVance ? 14 : 7) + patrolCount * 3 + wpnBonus + Math.max(0, wits - 5)) *
              (prev.playerPerks.includes('perk_deadeye') ? 1.25 : 1) *
              (isWatchman ? 1.15 : 1);
            enemies[0].hp -= baseDmg;
            if (enemies[0].hp <= 0) {
              log.unshift(`Day ${day}, ${String(hour).padStart(2, '0')}:00 — Perimeter watch drove back ${enemies[0].name}!`);
              resources.scrap += 1;
              enemies = enemies.slice(1);
              enemiesDefeated += 1;
            }
          }

          if (hour >= 24) {
            hour = 0;
            day += 1;
            const squadSize = 1 + companions.filter((c) => c.recruited).length;
            const foodNeed = Math.max(2, Math.ceil(squadSize * 0.8));
            const waterNeed = Math.max(2, Math.ceil(squadSize * 0.7));
            resources.food = Math.max(0, resources.food - foodNeed);
            resources.water = Math.max(0, resources.water - waterNeed);
            log.unshift(`Day ${day} dawns — Consumed ${foodNeed} Food & ${waterNeed} Water for daily rations.`);

            if (day >= 7 && prev.playerPerks.length < 2) {
              pendingDay7PerkChoice = true;
              log.unshift(`Day ${day} Milestone — You have earned a 2nd Warden Trait! Open Squad to claim it.`);
            }
          }
        }

        return {
          ...prev,
          day,
          hour,
          minute,
          warden,
          resources,
          barricadeHp,
          companions,
          enemies,
          enemiesDefeated,
          pendingDay7PerkChoice,
          log: log.slice(0, 28),
        };
      });
    }, Math.max(120, Math.round(420 / speed)));

    return () => clearInterval(interval);
  }, [screen, paused, speed]);

  const screenToGrid = (clientX, clientY) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { gx: 25.5, gy: 16.5 };
    const viewW = (GRID_W * TILE_PX) / mapZoom;
    const viewH = (GRID_H * TILE_PX) / mapZoom;
    const svgX = mapPan.x + ((clientX - rect.left) / rect.width) * viewW;
    const svgY = mapPan.y + ((clientY - rect.top) / rect.height) * viewH;
    return {
      gx: svgX / TILE_PX,
      gy: svgY / TILE_PX,
    };
  };

  const clampPan = (px, py, z) => {
    const maxPanX = Math.max(0, GRID_W * TILE_PX * (1 - 1 / z));
    const maxPanY = Math.max(0, GRID_H * TILE_PX * (1 - 1 / z));
    return {
      x: Math.max(-40, Math.min(maxPanX + 40, px)),
      y: Math.max(-40, Math.min(maxPanY + 40, py)),
    };
  };

  const handleWheelZoom = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    setMapZoom((prevZ) => {
      const nextZ = Math.max(0.85, Math.min(2.4, Number((prevZ * factor).toFixed(2))));
      setMapPan((p) => clampPan(p.x, p.y, nextZ));
      return nextZ;
    });
  };

  const handleMapMouseDown = (e) => {
    if (draggingNodeId) return;
    setIsPanning(true);
    panStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: mapPan.x,
      panY: mapPan.y,
      moved: false,
    };
  };

  const handleMapMouseMove = (e) => {
    if (draggingNodeId) {
      const { gx, gy } = screenToGrid(e.clientX, e.clientY);
      setGame((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) => {
          if (n.id !== draggingNodeId) return n;
          const clampedX = Math.max(1, Math.min(GRID_W - n.gw - 1, Math.round((gx - dragOffset.dx) * 2) / 2));
          const clampedY = Math.max(1, Math.min(GRID_H - n.gh - 1, Math.round((gy - dragOffset.dy) * 2) / 2));
          return { ...n, gx: clampedX, gy: clampedY };
        }),
      }));
      return;
    }

    if (isPanning) {
      const dxPx = e.clientX - panStartRef.current.clientX;
      const dyPx = e.clientY - panStartRef.current.clientY;
      if (Math.hypot(dxPx, dyPx) > 5) {
        panStartRef.current.moved = true;
      }
      const rect = svgRef.current?.getBoundingClientRect();
      if (rect) {
        const scaleX = ((GRID_W * TILE_PX) / mapZoom) / rect.width;
        const scaleY = ((GRID_H * TILE_PX) / mapZoom) / rect.height;
        setMapPan(
          clampPan(
            panStartRef.current.panX - dxPx * scaleX,
            panStartRef.current.panY - dyPx * scaleY,
            mapZoom
          )
        );
      }
    }
  };

  const handleMapMouseUp = (e) => {
    if (draggingNodeId) {
      setDraggingNodeId(null);
      return;
    }
    if (isPanning) {
      setIsPanning(false);
      if (!panStartRef.current.moved) {
        const { gx: rawX, gy: rawY } = screenToGrid(e.clientX, e.clientY);
        const gx = Math.max(0.8, Math.min(GRID_W - 0.8, rawX));
        const gy = Math.max(0.8, Math.min(GRID_H - 0.8, rawY));

        if (activeStampKey && customUnitArt[activeStampKey]) {
          const snapGx = Math.max(0, Math.min(GRID_W - stampSquaresW, Math.floor(rawX)));
          const snapGy = Math.max(0, Math.min(GRID_H - stampSquaresH, Math.floor(rawY)));
          setPlacedStamps((prev) => [
            ...prev,
            {
              id: `stamp_${Date.now()}_${Math.random()}`,
              slotKey: activeStampKey,
              gx: snapGx,
              gy: snapGy,
              gw: stampSquaresW,
              gh: stampSquaresH,
            },
          ]);
          playFoley('build');
          return;
        }

        setGame((prev) => ({
          ...prev,
          warden: {
            ...prev.warden,
            targetX: gx,
            targetY: gy,
            facing: gy < prev.warden.gy - 0.15 ? 'back' : 'front',
          },
        }));
      }
    }
  };

  const handleNodeAction = (node) => {
    setGame((prev) => {
      const res = { ...prev.resources };
      const warden = { ...prev.warden };
      let barricadeHp = prev.barricadeHp;
      const log = [...prev.log];
      const witsBonus = Math.max(0, ((warden.stats?.wits || 5) - 5) * 0.05);
      const craftBonus = Math.max(0, ((warden.stats?.craft || 5) - 5) * 3);
      const scavMult = (prev.playerPerks.includes('perk_scavenger') ? 1.25 : 1) + witsBonus;
      const hasCinder = prev.companions.find((c) => c.id === 'raven' && c.recruited);
      const totalLootMult = scavMult * (hasCinder ? 1.25 : 1);
      const isStalker = prev.wardenArchetype === 'stalker';

      if (node.id === 'node_hearth') {
        if (res.wood < 2) { showToast('Need 2 Wood to stoke the hearth.'); return prev; }
        res.wood -= 2;
        const sanityGain = 10 + (node.level - 1) * 3;
        warden.sanity = Math.min(warden.maxSanity, warden.sanity + sanityGain);
        warden.lanternOil = Math.min(100, warden.lanternOil + 25);
        log.unshift(`Stoked the stone hearth (+${sanityGain} Sanity, +25% Lantern Oil).`);
      } else if (node.id === 'node_bed') {
        const healBoost = prev.playerPerks.includes('perk_field_medic') ? 1.3 : 1;
        const lvBonus = (node.level - 1) * 5;
        warden.hp = Math.min(warden.maxHp, Math.round(warden.hp + (20 + lvBonus) * healBoost));
        warden.sanity = Math.min(warden.maxSanity, Math.round(warden.sanity + (10 + lvBonus) * healBoost));
        log.unshift('Rested on the Warden cot (+HP & +Sanity).');
      } else if (node.id === 'node_workbench') {
        if (res.wood < 3 || res.scrap < 2) { showToast('Need 3 Wood & 2 Scrap to reinforce barricades.'); return prev; }
        res.wood -= 3;
        res.scrap -= 2;
        const repairAmt = 25 + craftBonus + (node.level - 1) * 5;
        barricadeHp = Math.min(prev.maxBarricadeHp, barricadeHp + repairAmt);
        log.unshift(`Reinforced doors and shutters (+${repairAmt} Barricade HP).`);
      } else if (node.id === 'node_garden') {
        if (res.water < 2) { showToast('Need 2 Water to irrigate garden beds.'); return prev; }
        res.water -= 2;
        const gain = 4 + (node.level - 1);
        res.food += gain;
        log.unshift(`Irrigated kitchen garden (+${gain} Food).`);
      } else if (node.id === 'node_well') {
        const gain = 3 + (node.level - 1);
        res.water += gain;
        log.unshift(`Cranked stone cistern bucket (+${gain} Water).`);
      } else if (node.id === 'node_radio') {
        if (res.scrap < 1) { showToast('Need 1 Scrap to tune the shortwave beacon.'); return prev; }
        res.scrap -= 1;
        const sanityGain = 6 + (node.level - 1) * 2;
        warden.sanity = Math.min(warden.maxSanity, warden.sanity + sanityGain);
        log.unshift(`Shortwave frequency locked: distant watchtower pulse recorded (+${sanityGain} Sanity).`);
      } else if (node.id === 'node_woods') {
        const woodGain = Math.round((5 + (prev.playerPerks.includes('perk_timberwright') ? 2 : 0)) * totalLootMult);
        res.wood += woodGain;
        res.food += 1;
        if (isStalker) warden.sanity = Math.min(warden.maxSanity, warden.sanity + 2);
        log.unshift(`Timber haul returned from Whispering Pine Woods (+${woodGain} Wood, +1 Food).`);
      } else if (node.id === 'node_library') {
        const saltGain = Math.max(2, Math.round(2 * totalLootMult));
        res.salt += saltGain;
        if (isStalker) warden.sanity = Math.min(warden.maxSanity, warden.sanity + 2);
        log.unshift(`Searched Sunken Parish Archive (+${saltGain} Rock Salt).`);
      } else if (node.id === 'node_town') {
        const scrapGain = Math.round(5 * totalLootMult);
        res.scrap += scrapGain;
        if (isStalker) warden.sanity = Math.min(warden.maxSanity, warden.sanity + 2);
        log.unshift(`Salvaged Rusted Rail Depot (+${scrapGain} Scrap).`);
      } else if (node.id === 'node_carriage') {
        res.wood += 3;
        res.scrap += 2;
        if (isStalker) warden.sanity = Math.min(warden.maxSanity, warden.sanity + 2);
        log.unshift('Searched Wrecked Horse Carriage (+3 Wood, +2 Scrap).');
      } else if (node.id.startsWith('spec_')) {
        if (node.id === 'spec_warden_beacon') {
          res.scrap += 4;
          res.salt += 2;
          log.unshift('Claimed Sunken Watchtower Keep cache (+4 Scrap, +2 Salt)!');
        } else if (node.id === 'spec_dog_den') {
          res.food += 5;
          res.wood += 2;
          log.unshift('Foraged Old Hunter’s Briar Hollow (+5 Food, +2 Wood)!');
        } else if (node.id === 'spec_raven_spire') {
          res.salt += 3;
          res.scrap += 3;
          log.unshift('Collected Shattered Belfry Roost cache (+3 Salt, +3 Scrap)!');
        } else if (node.id === 'spec_clara_cloister') {
          res.food += 4;
          warden.sanity = Math.min(warden.maxSanity, warden.sanity + 15);
          log.unshift('Harvested Overgrown Apothecary Cloister (+4 Food, +15 Sanity)!');
        } else if (node.id === 'spec_vance_bunker') {
          res.scrap += 6;
          log.unshift('Raided Milepost Nine Ordnance Locker (+6 Scrap)!');
        } else if (node.id === 'spec_tessa_yard') {
          res.scrap += 7;
          res.wood += 2;
          log.unshift('Stripped Derelict Foundry Switchyard (+7 Scrap, +2 Wood)!');
        } else if (node.id === 'spec_cat_cellar') {
          res.food += 5;
          res.water += 3;
          log.unshift('Raided Smuggler’s Root Tunnel (+5 Food, +3 Water)!');
        } else if (node.id === 'spec_sentinel_crypt') {
          res.salt += 4;
          res.scrap += 5;
          log.unshift('Drew Relic Essence from Sunken Iron Reliquary (+4 Salt, +5 Scrap)!');
        }
        if (isStalker) warden.sanity = Math.min(warden.maxSanity, warden.sanity + 2);
      }

      playFoley('build');
      return { ...prev, resources: res, warden, barricadeHp, log: log.slice(0, 28) };
    });
  };

  const handleUpgradeNode = (nodeId) => {
    setGame((prev) => {
      const target = prev.nodes.find((n) => n.id === nodeId);
      if (!target || target.level >= target.maxLevel) return prev;
      const woodCost = target.level * 4;
      const scrapCost = target.level * 3;
      if (prev.resources.wood < woodCost || prev.resources.scrap < scrapCost) {
        showToast(`Need ${woodCost} Wood & ${scrapCost} Scrap to upgrade.`);
        return prev;
      }
      playFoley('build');
      return {
        ...prev,
        resources: {
          ...prev.resources,
          wood: prev.resources.wood - woodCost,
          scrap: prev.resources.scrap - scrapCost,
        },
        nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, level: n.level + 1 } : n)),
        log: [`Upgraded ${target.name} to Lv.${target.level + 1}!`, ...prev.log.slice(0, 27)],
      };
    });
  };

  const handleRecruitCompanion = (comp) => {
    if (comp.id === 'sentinel' && !isSentinelUnlocked(unlockedAchievementIds)) {
      showToast(`Unlock the Rusted Sentinel by earning all ${ACHIEVEMENTS.length} achievements.`);
      return;
    }

    setGame((prev) => {
      const res = { ...prev.resources };
      for (const [k, v] of Object.entries(comp.recruitCost || {})) {
        if ((res[k] || 0) < v) {
          showToast(`Insufficient resources to recruit ${comp.name}.`);
          return prev;
        }
      }
      for (const [k, v] of Object.entries(comp.recruitCost || {})) {
        res[k] -= v;
      }
      playFoley('click_reward');
      showToast(`${comp.name} joined your homestead!`);
      return {
        ...prev,
        resources: res,
        companions: prev.companions.map((c) => (c.id === comp.id ? { ...c, recruited: true } : c)),
        log: [`${comp.name} (${comp.role}) joined the homestead!`, ...prev.log.slice(0, 27)],
      };
    });
  };

  const handleCraftGear = (item) => {
    setGame((prev) => {
      const res = { ...prev.resources };
      for (const [k, v] of Object.entries(item.craftCost)) {
        if ((res[k] || 0) < v) {
          showToast(`Missing materials for ${item.name}.`);
          return prev;
        }
      }
      for (const [k, v] of Object.entries(item.craftCost)) {
        res[k] -= v;
      }
      playFoley('build');
      if (item.slot === 'Consumable') {
        const healBoost = prev.playerPerks.includes('perk_field_medic') ? 1.3 : 1;
        return {
          ...prev,
          resources: res,
          warden: {
            ...prev.warden,
            hp: Math.min(prev.warden.maxHp, Math.round(prev.warden.hp + 35 * healBoost)),
            sanity: Math.min(prev.warden.maxSanity, Math.round(prev.warden.sanity + 15 * healBoost)),
          },
          log: [`Used ${item.name} (+HP & +Sanity).`, ...prev.log.slice(0, 27)],
        };
      }
      const gainsMedallionBonus = item.id === 'relic_medallion' && prev.equippedTrinket !== 'relic_medallion';
      const nextMaxSanity = prev.warden.maxSanity + (gainsMedallionBonus ? 15 : 0);
      return {
        ...prev,
        resources: res,
        inventory: Array.from(new Set([...prev.inventory, item.id])),
        equippedWeapon: item.slot === 'Weapon' ? item.id : prev.equippedWeapon,
        equippedWard: item.slot === 'Ward' ? item.id : prev.equippedWard,
        equippedTrinket: item.slot === 'Trinket' ? item.id : prev.equippedTrinket,
        warden: {
          ...prev.warden,
          maxSanity: nextMaxSanity,
          sanity: gainsMedallionBonus ? Math.min(nextMaxSanity, prev.warden.sanity + 15) : prev.warden.sanity,
        },
        log: [`Crafted & equipped ${item.name}!`, ...prev.log.slice(0, 27)],
      };
    });
  };

  const handleAdvanceStoryChapter = (charId) => {
    const chronicle = STORY_CHRONICLES[charId];
    if (!chronicle) return;
    const currentIdx = game.storyProgress[charId] || 0;
    const chapter = chronicle.chapters[currentIdx];
    if (!chapter || !chapter.check(game)) {
      showToast('Chapter task requirements not met yet.');
      return;
    }

    playFoley('click_reward');
    setGame((prev) => {
      const nextIdx = currentIdx + 1;
      const isComplete = nextIdx >= chronicle.chapters.length;
      const specNode = SPECIALTY_NODES[charId];
      const alreadyHasSpec = specNode && prev.nodes.some((n) => n.id === specNode.id);

      return {
        ...prev,
        storyProgress: { ...prev.storyProgress, [charId]: nextIdx },
        nodes: isComplete && specNode && !alreadyHasSpec ? [...prev.nodes, specNode] : prev.nodes,
        log: [
          isComplete
            ? `Chronicle Complete! Unlocked specialty expedition zone: ${specNode?.name}!`
            : `Unlocked next page in "${chronicle.title}".`,
          ...prev.log.slice(0, 27),
        ],
      };
    });
  };

  const handleUploadArt = (slotKey, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomUnitArt((prev) => ({ ...prev, [slotKey]: reader.result }));
      showToast(`Assigned custom artwork to ${slotKey}`);
    };
    reader.readAsDataURL(file);
  };

  const handleExportArtPack = () => {
    const blob = new Blob([JSON.stringify(customUnitArt, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ash_and_threshold_art_pack.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportArtPack = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setCustomUnitArt((prev) => ({ ...prev, ...parsed }));
        showToast('Imported custom Art Pack JSON!');
      } catch {
        showToast('Invalid Art Pack JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const statPointsUsed = Object.values(customStats).reduce((a, b) => a + b, 0);
  const statPointsRemaining = 22 - statPointsUsed;

  if (screen === 'menu') {
    const bgImg = customUnitArt.bg_farmhouse;
    return (
      <div
        className="min-h-screen bg-[#0c0e0d] text-stone-100 flex flex-col items-center justify-center p-6 relative overflow-hidden"
        style={
          bgImg
            ? { backgroundImage: `linear-gradient(rgba(10,12,11,0.72), rgba(10,12,11,0.88)), url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : undefined
        }
      >
        <div className="max-w-4xl w-full bg-[#131715]/95 border border-stone-800 rounded-2xl p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-5">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-amber-400 font-bold">Gothic Homestead Survival</div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight text-stone-100 mt-1">ASH &amp; THRESHOLD</h1>
              <p className="text-sm text-stone-400 mt-1">
                Tend the hearth, fortify the threshold, click-forage the wilds, and uncover each survivor’s chronicle.
              </p>
            </div>
            <button
              onClick={() => {
                setGame(createInitialGame(selectedArchetype, selectedStartPerk, customStats));
                setScreen('play');
              }}
              className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition"
            >
              <Play className="w-4 h-4 fill-current" /> Enter Homestead
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-xs uppercase tracking-wider text-amber-300 font-bold">1. Choose Warden Silhouette</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {WARDEN_ARCHETYPES.map((arch) => (
                  <button
                    key={arch.id}
                    onClick={() => {
                      setSelectedArchetype(arch.id);
                      setCustomStats({ ...arch.defaultStats });
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      selectedArchetype === arch.id
                        ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                        : 'bg-[#0d100f] border-stone-800 text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: arch.accent }} />
                      <span>{arch.name}</span>
                    </div>
                    <div className="text-[10px] font-bold text-emerald-300 mt-1">{arch.passiveName}: {arch.passiveDesc}</div>
                    <div className="text-[11px] text-stone-400 mt-1 leading-snug">{arch.desc}</div>
                  </button>
                ))}
              </div>

              <div className="bg-[#0d100f] border border-stone-800 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-200">2. Allocate Attributes</span>
                  <span className="text-amber-300 font-mono">Points Left: {statPointsRemaining}</span>
                </div>
                {['grit', 'wits', 'craft', 'spirit'].map((statKey) => (
                  <div key={statKey} className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-wider text-stone-400 font-semibold">{statKey}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setCustomStats((s) => ({ ...s, [statKey]: Math.max(3, s[statKey] - 1) }))
                        }
                        className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-mono font-bold text-amber-300">{customStats[statKey]}</span>
                      <button
                        onClick={() => {
                          if (statPointsRemaining <= 0) return;
                          setCustomStats((s) => ({ ...s, [statKey]: Math.min(10, s[statKey] + 1) }));
                        }}
                        className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-wider text-amber-300 font-bold">3. Pick Starting Warden Trait</h2>
                <span className="text-[11px] text-emerald-400">2nd Trait unlocks at Day 7!</span>
              </div>
              <div className="space-y-2">
                {WARDEN_PERKS.map((pk) => (
                  <button
                    key={pk.id}
                    onClick={() => setSelectedStartPerk(pk.id)}
                    className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      selectedStartPerk === pk.id
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                        : 'bg-[#0d100f] border-stone-800 text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <div className="font-bold text-xs">{pk.name}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{pk.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isNight = game.hour >= 20 || game.hour < 6;
  const selectedNode = selection?.type === 'node' ? game.nodes.find((n) => n.id === selection.id) : null;
  const selectedUnit =
    selection?.type === 'unit'
      ? selection.id === 'player'
        ? {
            id: 'player',
            name: `${game.warden.name} (${currentArchetype.name})`,
            role: 'Homestead Warden',
            hp: game.warden.hp,
            maxHp: game.warden.maxHp,
            sanity: game.warden.sanity,
            maxSanity: game.warden.maxSanity,
            passive: `${currentArchetype.passiveName} — ${currentArchetype.passiveDesc}`,
          }
        : game.companions.find((c) => c.id === selection.id)
      : null;

  const oilFactor =
    game.wardenArchetype === 'watchman'
      ? Math.max(0.65, 0.45 + 0.55 * (game.warden.lanternOil / 100))
      : 0.45 + 0.55 * (game.warden.lanternOil / 100);
  const lanternRadius = (isNight ? 135 : 220) * (hasWardenPerk('perk_lantern_bearer') ? 1.25 : 1) * oilFactor;
  const lanternFlickerOffset = Math.sin(lanternSwing) * 4;
  const viewBoxW = (GRID_W * TILE_PX) / mapZoom;
  const viewBoxH = (GRID_H * TILE_PX) / mapZoom;
  const sentinelUnlocked = isSentinelUnlocked(unlockedAchievementIds);

  return (
    <div className="min-h-screen bg-[#0a0c0b] text-stone-100 flex flex-col">
      <header className="bg-[#121514] border-b border-stone-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              saveCurrentRun();
              setScreen('menu');
            }}
            className="text-xs font-black tracking-wider uppercase text-amber-400 hover:text-amber-300 cursor-pointer"
          >
            Ash &amp; Threshold
          </button>
          <span className="text-xs px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-800 font-mono">
            Day {game.day} • {String(game.hour).padStart(2, '0')}:{String(game.minute).padStart(2, '0')} {isNight ? '🌙 Night' : '☀️ Day'}
          </span>
          <button
            onClick={() => setPaused((p) => !p)}
            className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-bold cursor-pointer"
          >
            {paused ? '▶ Resume' : '⏸ Pause'}
          </button>
          <button
            onClick={() => saveCurrentRun(true)}
            className="px-2.5 py-1 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 text-xs font-bold text-emerald-100 flex items-center gap-1 cursor-pointer"
            title="Save this run in this browser"
          >
            <Save className="w-3.5 h-3.5" /> Save Run
          </button>
          <button
            onClick={handleLoadRun}
            className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
            title="Load the last saved run from this browser"
          >
            <FolderOpen className="w-3.5 h-3.5" /> Load Run
          </button>
          <button
            onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
            className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-mono cursor-pointer"
          >
            {speed}x
          </button>
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer"
            title="Toggle Web Audio Foley"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-amber-950/50 border border-amber-800/50 text-amber-300 flex items-center gap-1">
            <Trees className="w-3.5 h-3.5" /> {game.resources.wood}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 flex items-center gap-1">
            <Wheat className="w-3.5 h-3.5" /> {game.resources.food}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-sky-950/50 border border-sky-800/50 text-sky-300 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5" /> {game.resources.water}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-stone-800 border border-stone-700 text-stone-200 flex items-center gap-1">
            <Wrench className="w-3.5 h-3.5" /> {game.resources.scrap}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-fuchsia-950/50 border border-fuchsia-800/50 text-fuchsia-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> {game.resources.salt}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-red-950/50 border border-red-800/50 text-red-300 flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" /> Door {Math.round(game.barricadeHp)}%
          </span>
        </div>
      </header>

      {toastMsg && (
        <div className="bg-amber-950/90 border-b border-amber-500/40 px-4 py-1.5 text-xs text-amber-200 font-semibold text-center">
          {toastMsg}
        </div>
      )}

      <div className="flex-1 grid lg:grid-cols-[1fr_360px] gap-3 p-3 overflow-hidden">
        <div className="flex flex-col gap-2.5 min-h-0">
          <div className="bg-[#121514] border border-stone-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-amber-300 mr-1">Blueprint Stamps:</span>
              {ART_SLOTS.filter(
                (s) =>
                  customUnitArt[s.key] &&
                  !DEFAULT_ART_OVERLAYS[s.key] &&
                  s.key !== 'map_background' &&
                  s.key !== 'bg_farmhouse'
              ).map((slot) => (
                <button
                  key={slot.key}
                  onClick={() => setActiveStampKey((prev) => (prev === slot.key ? null : slot.key))}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 cursor-pointer border transition ${
                    activeStampKey === slot.key
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-stone-900 border-stone-700 text-stone-300 hover:border-stone-500'
                  }`}
                  title={`Click grid squares to stamp ${slot.label}`}
                >
                  <img src={customUnitArt[slot.key]} alt={slot.label} className="w-4 h-4 rounded object-cover" />
                  <span className="max-w-[95px] truncate">{slot.label.replace(/^(Stamp|Node|Landmark|Specialty):\s*/i, '')}</span>
                </button>
              ))}
              {ART_SLOTS.filter(
                (s) =>
                  customUnitArt[s.key] &&
                  !DEFAULT_ART_OVERLAYS[s.key] &&
                  s.key !== 'map_background' &&
                  s.key !== 'bg_farmhouse'
              ).length === 0 && (
                <button
                  onClick={() => setRightTab('art')}
                  className="text-[11px] text-amber-300 underline hover:text-amber-200 cursor-pointer"
                >
                  Upload your cabin, fence, pond &amp; node images in the Art tab to stamp them onto squares!
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              {activeStampKey && (
                <div className="flex items-center gap-1 bg-stone-900 border border-stone-700 rounded-lg px-2 py-0.5">
                  <span className="text-stone-400">Squares:</span>
                  {[
                    { w: 1, h: 1, label: '1×1' },
                    { w: 2, h: 2, label: '2×2' },
                    { w: 3, h: 3, label: '3×3' },
                    { w: 4, h: 4, label: '4×4' },
                    { w: 8, h: 6, label: '8×6' },
                  ].map((sz) => (
                    <button
                      key={sz.label}
                      onClick={() => {
                        setStampSquaresW(sz.w);
                        setStampSquaresH(sz.h);
                      }}
                      className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold cursor-pointer ${
                        stampSquaresW === sz.w && stampSquaresH === sz.h
                          ? 'bg-amber-500 text-stone-950'
                          : 'text-stone-300 hover:bg-stone-800'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              )}
              <button
                onClick={() => setShowGridLines((v) => !v)}
                className={`px-2 py-1 rounded font-bold cursor-pointer border flex items-center gap-1 ${
                  showGridLines
                    ? 'bg-stone-800 border-stone-600 text-stone-200'
                    : 'bg-stone-900 border-stone-800 text-stone-500'
                }`}
                title="Toggle 44x34 Blueprint Grid Squares"
              >
                <Grid className="w-3 h-3" /> Grid
              </button>
              {placedStamps.length > 0 && (
                <button
                  onClick={() => setPlacedStamps((prev) => prev.slice(0, -1))}
                  className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold cursor-pointer"
                >
                  Undo ({placedStamps.length})
                </button>
              )}
              <button
                onClick={() => setKnockoutWhiteBg((v) => !v)}
                className={`px-2 py-1 rounded font-bold cursor-pointer border ${
                  knockoutWhiteBg
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                    : 'bg-stone-900 border-stone-700 text-stone-400'
                }`}
                title="Blends white backgrounds cleanly on standee portraits"
              >
                {knockoutWhiteBg ? 'Cutout Blend: ON' : 'Cutout Blend: OFF'}
              </button>
            </div>
          </div>

          <div className="bg-[#111413] border border-stone-800 rounded-2xl p-2 overflow-hidden shadow-xl relative">
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-[#121514]/90 border border-stone-700 rounded-xl p-1 shadow-lg">
              <button
                onClick={() =>
                  setMapZoom((z) => {
                    const nz = Math.min(2.4, Number((z + 0.25).toFixed(2)));
                    setMapPan((p) => clampPan(p.x, p.y, nz));
                    return nz;
                  })
                }
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-200 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono px-1.5 text-amber-300 font-bold">{Math.round(mapZoom * 100)}%</span>
              <button
                onClick={() =>
                  setMapZoom((z) => {
                    const nz = Math.max(0.85, Number((z - 0.25).toFixed(2)));
                    setMapPan((p) => clampPan(p.x, p.y, nz));
                    return nz;
                  })
                }
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-200 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setMapZoom(1);
                  setMapPan({ x: 0, y: 0 });
                }}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-300 cursor-pointer"
                title="Reset View"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <svg
              ref={svgRef}
              viewBox={`${mapPan.x} ${mapPan.y} ${viewBoxW} ${viewBoxH}`}
              onWheel={handleWheelZoom}
              onMouseDown={handleMapMouseDown}
              onMouseMove={handleMapMouseMove}
              onMouseUp={handleMapMouseUp}
              onMouseLeave={() => {
                setDraggingNodeId(null);
                setIsPanning(false);
              }}
              className="w-full h-auto rounded-xl bg-[#161c16] select-none cursor-crosshair"
            >
              <defs>
                {customUnitArt.floor_interior && (
                  <pattern id="interiorFloorPattern" width={TILE_PX * 2} height={TILE_PX * 2} patternUnits="userSpaceOnUse">
                    <image href={customUnitArt.floor_interior} width={TILE_PX * 2} height={TILE_PX * 2} preserveAspectRatio="xMidYMid slice" />
                  </pattern>
                )}
                <radialGradient id="lanternGlow">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.28" />
                  <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="fogBorderGrad" cx="50%" cy="50%" r="54%">
                  <stop offset="58%" stopColor="#070908" stopOpacity="0" />
                  <stop offset="82%" stopColor="#070908" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#050706" stopOpacity="0.96" />
                </radialGradient>
              </defs>

              <rect x={0} y={0} width={GRID_W * TILE_PX} height={GRID_H * TILE_PX} fill="#0b100b" />

              {customUnitArt.map_background ? (
                <image
                  href={customUnitArt.map_background}
                  x={6 * TILE_PX}
                  y={5 * TILE_PX}
                  width={32 * TILE_PX}
                  height={24 * TILE_PX}
                  preserveAspectRatio="xMidYMid slice"
                />
              ) : (
                <g>
                  <rect x={6 * TILE_PX} y={5 * TILE_PX} width={32 * TILE_PX} height={24 * TILE_PX} fill="#1f2b1b" />
                  <ellipse cx={26 * TILE_PX} cy={17 * TILE_PX} rx={11 * TILE_PX} ry={8 * TILE_PX} fill="#364726" opacity={0.55} />
                  <rect x={6 * TILE_PX} y={5 * TILE_PX} width={6.2 * TILE_PX} height={24 * TILE_PX} fill="#111a10" />
                  <path
                    d={`M ${14.2 * TILE_PX} ${5 * TILE_PX} L ${14.2 * TILE_PX} ${29 * TILE_PX}`}
                    stroke="#6e563a"
                    strokeWidth={38}
                    fill="none"
                  />
                  <path
                    d={`M ${14.2 * TILE_PX} ${5 * TILE_PX} L ${14.2 * TILE_PX} ${29 * TILE_PX}`}
                    stroke="#a38259"
                    strokeWidth={18}
                    strokeDasharray="18 10"
                    fill="none"
                    opacity={0.65}
                  />
                  <path
                    d={`M ${14.4 * TILE_PX} ${21.5 * TILE_PX} Q ${18.2 * TILE_PX} ${21.2 * TILE_PX}, ${21.6 * TILE_PX} ${17.5 * TILE_PX}`}
                    stroke="#9c7b52"
                    strokeWidth={20}
                    strokeLinecap="round"
                    fill="none"
                    opacity={0.85}
                  />
                  <rect
                    x={21.5 * TILE_PX}
                    y={13.2 * TILE_PX}
                    width={9.5 * TILE_PX}
                    height={6.2 * TILE_PX}
                    fill={customUnitArt.floor_interior ? 'url(#interiorFloorPattern)' : '#2b3322'}
                    stroke="#78716c"
                    strokeWidth={6}
                  />
                  <line
                    x1={25.0 * TILE_PX}
                    y1={13.2 * TILE_PX}
                    x2={25.0 * TILE_PX}
                    y2={17.6 * TILE_PX}
                    stroke="#78716c"
                    strokeWidth={5}
                  />
                </g>
              )}

              <rect
                x={0}
                y={0}
                width={GRID_W * TILE_PX}
                height={GRID_H * TILE_PX}
                fill="url(#fogBorderGrad)"
                pointerEvents="none"
              />

              {showGridLines && (
                <g pointerEvents="none" opacity={0.22}>
                  {Array.from({ length: GRID_W + 1 }).map((_, gx) => (
                    <line
                      key={`gx_${gx}`}
                      x1={gx * TILE_PX}
                      y1={0}
                      x2={gx * TILE_PX}
                      y2={GRID_H * TILE_PX}
                      stroke="#d6d3d1"
                      strokeWidth={0.6}
                    />
                  ))}
                  {Array.from({ length: GRID_H + 1 }).map((_, gy) => (
                    <line
                      key={`gy_${gy}`}
                      x1={0}
                      y1={gy * TILE_PX}
                      x2={GRID_W * TILE_PX}
                      y2={gy * TILE_PX}
                      stroke="#d6d3d1"
                      strokeWidth={0.6}
                    />
                  ))}
                </g>
              )}

              {placedStamps.map((st) => {
                const imgUrl = customUnitArt[st.slotKey];
                if (!imgUrl) return null;
                const wPx = (st.gw || 2) * TILE_PX;
                const hPx = (st.gh || 2) * TILE_PX;
                return (
                  <g
                    key={st.id}
                    transform={`translate(${st.gx * TILE_PX}, ${st.gy * TILE_PX})`}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlacedStamps((prev) => prev.filter((item) => item.id !== st.id));
                      showToast('Removed blueprint stamp.');
                    }}
                    className="cursor-pointer"
                  >
                    <image
                      href={imgUrl}
                      x={0}
                      y={0}
                      width={wPx}
                      height={hPx}
                      preserveAspectRatio="xMidYMid meet"
                      style={knockoutWhiteBg ? { mixBlendMode: 'multiply' } : undefined}
                    />
                  </g>
                );
              })}

              {game.nodes.map((node) => {
                const isSelected = selection?.type === 'node' && selection.id === node.id;
                const nodeSprite = customUnitArt[node.id];
                const clickerCfg = CLICKER_NODES[node.id];
                const clickProg = clickCounters[node.id] || 0;
                const effectiveClicksNeeded = clickerCfg ? getEffectiveClicksNeeded(node.id) : 0;

                return (
                  <g
                    key={node.id}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setSelection({ type: 'node', id: node.id });
                      if (clickerCfg) {
                        handleNodeForageClick(node);
                      }
                      if (node.movable) {
                        const { gx, gy } = screenToGrid(e.clientX, e.clientY);
                        setDraggingNodeId(node.id);
                        setDragOffset({ dx: gx - node.gx, dy: gy - node.gy });
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={node.gx * TILE_PX + 2}
                      y={node.gy * TILE_PX + 2}
                      width={node.gw * TILE_PX - 4}
                      height={node.gh * TILE_PX - 4}
                      rx={8}
                      fill={node.zone === 'world' ? '#1c261f' : '#2c231c'}
                      stroke={isSelected ? '#fbbf24' : node.zone === 'world' ? '#588b68' : '#8c7d70'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    {nodeSprite && (
                      <image
                        href={nodeSprite}
                        x={node.gx * TILE_PX + 4}
                        y={node.gy * TILE_PX + 4}
                        width={node.gw * TILE_PX - 8}
                        height={node.gh * TILE_PX - 8}
                        preserveAspectRatio="xMidYMid slice"
                      />
                    )}
                    <text
                      x={(node.gx + node.gw / 2) * TILE_PX}
                      y={(node.gy + node.gh / 2) * TILE_PX + (nodeSprite ? node.gh * TILE_PX * 0.34 : 3)}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#f5f5f4"
                      style={{ paintOrder: 'stroke', stroke: '#0c0a09', strokeWidth: 3 }}
                    >
                      {node.name}
                    </text>
                    {clickerCfg && (
                      <g pointerEvents="none">
                        <rect
                          x={node.gx * TILE_PX + 8}
                          y={(node.gy + node.gh) * TILE_PX - 9}
                          width={node.gw * TILE_PX - 16}
                          height={4.5}
                          rx={2}
                          fill="#0c0a09"
                          opacity={0.85}
                        />
                        <rect
                          x={node.gx * TILE_PX + 8}
                          y={(node.gy + node.gh) * TILE_PX - 9}
                          width={Math.max(
                            0,
                            ((node.gw * TILE_PX - 16) * Math.min(1, clickProg / Math.max(1, effectiveClicksNeeded)))
                          )}
                          height={4.5}
                          rx={2}
                          fill={clickerCfg.color}
                        />
                      </g>
                    )}
                  </g>
                );
              })}

              {floatingPopups.map((p) => (
                <text
                  key={p.id}
                  x={p.gx * TILE_PX}
                  y={p.gy * TILE_PX}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="900"
                  fill={p.color}
                  pointerEvents="none"
                  style={{ paintOrder: 'stroke', stroke: '#0c0a09', strokeWidth: 3 }}
                >
                  {p.text}
                </text>
              ))}

              {game.enemies.map((en) => {
                const sprite = en.kind === 'wraith' ? customUnitArt.enemy_wraith : customUnitArt.enemy_raider;
                const isCustom = sprite && !Object.values(DEFAULT_ART_OVERLAYS).includes(sprite);
                return (
                  <g
                    key={en.id}
                    transform={`translate(${en.gx * TILE_PX}, ${en.gy * TILE_PX})`}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      playFoley('combat');
                      setGame((prev) => {
                        const wpnObj = GEAR_CATALOG.find((g) => g.id === prev.equippedWeapon);
                        const wpnDmg = wpnObj?.atkBonus || 0;
                        const dmg = 14 + (prev.warden.stats?.grit || 5) * 2 + wpnDmg;
                        const updated = prev.enemies
                          .map((item) => (item.id === en.id ? { ...item, hp: item.hp - dmg } : item))
                          .filter((item) => item.hp > 0);
                        const killed = updated.length < prev.enemies.length;
                        return {
                          ...prev,
                          enemies: updated,
                          enemiesDefeated: (prev.enemiesDefeated || 0) + Number(killed),
                          resources: killed ? { ...prev.resources, scrap: prev.resources.scrap + 2 } : prev.resources,
                          log: [
                            killed ? `Warden struck down ${en.name} (+2 Scrap)!` : `Warden attacked ${en.name} for ${dmg} DMG!`,
                            ...prev.log.slice(0, 27),
                          ],
                        };
                      });
                    }}
                    className="cursor-pointer"
                  >
                    <ellipse cx={0} cy={17} rx={16} ry={6.5} fill="#450a0a" stroke="#ef4444" strokeWidth={2} />
                    <ellipse cx={0} cy={15.5} rx={12} ry={4} fill="#7f1d1d" />
                    {sprite && (
                      <image
                        href={sprite}
                        x={-24}
                        y={-46}
                        width={48}
                        height={62}
                        preserveAspectRatio="xMidYMax meet"
                        style={isCustom && knockoutWhiteBg ? { mixBlendMode: 'multiply' } : undefined}
                      />
                    )}
                    <text
                      y={-49}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="800"
                      fill="#fca5a5"
                      style={{ paintOrder: 'stroke', stroke: '#0c0a09', strokeWidth: 2.5 }}
                    >
                      {en.name} ({Math.ceil(en.hp)})
                    </text>
                  </g>
                );
              })}

              {game.companions
                .filter((c) => c.recruited)
                .map((comp) => {
                  const sprite =
                    comp.facing === 'back' && customUnitArt[`${comp.id}_back`]
                      ? customUnitArt[`${comp.id}_back`]
                      : customUnitArt[`${comp.id}_front`];
                  const isCustom = sprite && !Object.values(DEFAULT_ART_OVERLAYS).includes(sprite);
                  const isSel = selection?.type === 'unit' && selection.id === comp.id;
                  return (
                    <g
                      key={comp.id}
                      transform={`translate(${comp.gx * TILE_PX}, ${comp.gy * TILE_PX})`}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelection({ type: 'unit', id: comp.id });
                      }}
                      className="cursor-pointer"
                    >
                      <ellipse
                        cx={0}
                        cy={17}
                        rx={16}
                        ry={6.5}
                        fill="#1c1917"
                        stroke={isSel ? '#fbbf24' : '#d6d3d1'}
                        strokeWidth={isSel ? 2.5 : 1.6}
                      />
                      <ellipse cx={0} cy={15.5} rx={12} ry={3.8} fill="#44403c" />
                      {sprite && (
                        <image
                          href={sprite}
                          x={-24}
                          y={-48}
                          width={48}
                          height={64}
                          preserveAspectRatio="xMidYMax meet"
                          style={isCustom && knockoutWhiteBg ? { mixBlendMode: 'multiply' } : undefined}
                        />
                      )}
                      <text
                        y={28}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="800"
                        fill="#f5f5f4"
                        style={{ paintOrder: 'stroke', stroke: '#0c0a09', strokeWidth: 2.8 }}
                      >
                        {comp.name}
                      </text>
                    </g>
                  );
                })}

              {(() => {
                const wSprite =
                  game.warden.facing === 'back' && customUnitArt.player_back
                    ? customUnitArt.player_back
                    : customUnitArt.player_front;
                const isCustom = wSprite && !Object.values(DEFAULT_ART_OVERLAYS).includes(wSprite);
                const isSel = selection?.type === 'unit' && selection.id === 'player';
                return (
                  <g
                    transform={`translate(${game.warden.gx * TILE_PX}, ${game.warden.gy * TILE_PX})`}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelection({ type: 'unit', id: 'player' });
                    }}
                    className="cursor-pointer"
                  >
                    <circle cx={lanternFlickerOffset} cy={0} r={lanternRadius} fill="url(#lanternGlow)" pointerEvents="none" />
                    <ellipse
                      cx={0}
                      cy={18}
                      rx={18}
                      ry={7.5}
                      fill="#291505"
                      stroke={isSel ? '#fbbf24' : currentArchetype.accent}
                      strokeWidth={2.8}
                    />
                    <ellipse cx={0} cy={16.5} rx={13.5} ry={4.2} fill="#78350f" />
                    {wSprite && (
                      <image
                        href={wSprite}
                        x={-26}
                        y={-54}
                        width={52}
                        height={70}
                        preserveAspectRatio="xMidYMax meet"
                        style={isCustom && knockoutWhiteBg ? { mixBlendMode: 'multiply' } : undefined}
                      />
                    )}
                    <circle
                      cx={15 + lanternFlickerOffset * 0.6}
                      cy={-8 + Math.abs(Math.cos(lanternSwing)) * 2}
                      r={3.5}
                      fill="#fbbf24"
                      opacity={0.9}
                    />
                    <text
                      y={30}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="900"
                      fill="#fcd34d"
                      style={{ paintOrder: 'stroke', stroke: '#0c0a09', strokeWidth: 3 }}
                    >
                      Warden
                    </text>
                  </g>
                );
              })()}

              {isNight && (
                <rect
                  x={0}
                  y={0}
                  width={GRID_W * TILE_PX}
                  height={GRID_H * TILE_PX}
                  fill="#050814"
                  opacity={0.32}
                  pointerEvents="none"
                />
              )}
            </svg>
          </div>

          <div className="bg-[#121514] border border-stone-800 rounded-2xl p-3">
            <div className="text-[11px] uppercase tracking-wider text-amber-400 font-bold mb-1.5">Homestead Chronicle Log</div>
            <div className="max-h-28 overflow-y-auto space-y-1 text-xs text-stone-300 font-mono">
              {game.log.map((entry, i) => (
                <div key={i} className="border-b border-stone-900 pb-1">
                  {entry}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="bg-[#121514] border border-stone-800 rounded-2xl p-3.5 flex flex-col gap-3">
          <div className="grid grid-cols-6 gap-1 bg-[#0b0d0c] p-1 rounded-xl border border-stone-800 text-[11px] font-bold">
            {[
              { id: 'inspector', label: 'Inspect', icon: Compass },
              { id: 'squad', label: 'Squad', icon: Users },
              { id: 'locker', label: 'Locker', icon: Backpack },
              { id: 'story', label: 'Story', icon: BookOpen },
              { id: 'awards', label: 'Awards', icon: Trophy },
              { id: 'art', label: 'Art', icon: ImageIcon },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setRightTab(t.id)}
                  className={`py-2 px-1 rounded-lg flex flex-col items-center gap-0.5 cursor-pointer transition relative ${
                    rightTab === t.id ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                  {t.id === 'squad' && game.pendingDay7PerkChoice && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 absolute top-1 right-1" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto pr-1 text-xs space-y-3">
            {rightTab === 'inspector' && (
              <>
                {selectedNode ? (
                  <div className="space-y-3">
                    <div className="bg-[#0d100f] border border-stone-800 rounded-xl p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-sm text-amber-300">{selectedNode.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-stone-300">
                          Lv.{selectedNode.level}/{selectedNode.maxLevel}
                        </span>
                      </div>
                      <p className="text-stone-400">{selectedNode.desc}</p>
                      {selectedNode.movable && (
                        <p className="text-[10px] text-cyan-300">Tip: Drag this node on the map to rearrange your floorplan.</p>
                      )}
                    </div>

                    {CLICKER_NODES[selectedNode.id] && (() => {
                      const cfg = CLICKER_NODES[selectedNode.id];
                      const cur = clickCounters[selectedNode.id] || 0;
                      const req = getEffectiveClicksNeeded(selectedNode.id);
                      return (
                        <div className="bg-[#0d100f] border border-emerald-500/40 rounded-xl p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-emerald-300">Quick Forage ({cfg.resourceLabel})</span>
                            <span className="text-[10px] font-mono text-stone-300">
                              {cur} / {req} clicks
                            </span>
                          </div>
                          <div className="w-full h-2 bg-stone-900 rounded-full overflow-hidden">
                            <div
                              className="h-full transition-all duration-100"
                              style={{ width: `${(cur / req) * 100}%`, backgroundColor: cfg.color }}
                            />
                          </div>
                          <button
                            onClick={() => handleNodeForageClick(selectedNode)}
                            className="w-full py-2 px-3 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/30 font-bold text-xs active:scale-[0.98] transition cursor-pointer"
                          >
                            {cfg.label} (+{cfg.baseYield + Math.max(0, Math.floor(((selectedNode.level || 1) - 1) / 2))} {cfg.resourceLabel})
                          </button>
                        </div>
                      );
                    })()}

                    {selectedNode.actionLabel && (
                      <button
                        onClick={() => handleNodeAction(selectedNode)}
                        className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer transition"
                      >
                        {selectedNode.actionLabel}
                      </button>
                    )}

                    {selectedNode.level < selectedNode.maxLevel && (
                      <button
                        onClick={() => handleUpgradeNode(selectedNode.id)}
                        className="w-full py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs cursor-pointer transition"
                      >
                        Upgrade to Lv.{selectedNode.level + 1} ({selectedNode.level * 4} Wood, {selectedNode.level * 3} Scrap)
                      </button>
                    )}
                  </div>
                ) : selectedUnit ? (
                  <div className="bg-[#0d100f] border border-stone-800 rounded-xl p-3 space-y-2.5">
                    <div className="font-black text-sm text-amber-300">{selectedUnit.name}</div>
                    <div className="text-[11px] text-stone-400">{selectedUnit.role}</div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-stone-900 p-2 rounded-lg">
                        <div className="text-[10px] text-stone-400">Vitality</div>
                        <div className="font-bold text-emerald-300">
                          {Math.round(selectedUnit.hp)} / {selectedUnit.maxHp} HP
                        </div>
                      </div>
                      <div className="bg-stone-900 p-2 rounded-lg">
                        <div className="text-[10px] text-stone-400">Sanity</div>
                        <div className="font-bold text-sky-300">
                          {Math.round(selectedUnit.sanity)} / {selectedUnit.maxSanity}
                        </div>
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px]">
                      <strong>Signature Trait:</strong> {selectedUnit.passive}
                    </div>
                    {selectedUnit.id === 'player' && (
                      <div className="p-2 rounded-lg bg-stone-900 text-[11px] text-stone-300">
                        Lantern Oil: <strong>{Math.round(game.warden.lanternOil)}%</strong>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-stone-400 p-4 text-center">Click any standee or map node to inspect it.</div>
                )}
              </>
            )}

            {rightTab === 'squad' && (
              <div className="space-y-3">
                {game.pendingDay7PerkChoice && (
                  <div className="bg-emerald-950/50 border border-emerald-500 rounded-xl p-3 space-y-2">
                    <div className="font-black text-emerald-300">Day 7 Milestone: Pick Your 2nd Warden Trait!</div>
                    <div className="space-y-1.5">
                      {WARDEN_PERKS.filter((p) => !game.playerPerks.includes(p.id)).map((pk) => (
                        <button
                          key={pk.id}
                          onClick={() => {
                            setGame((prev) => ({
                              ...prev,
                              playerPerks: [...prev.playerPerks, pk.id],
                              pendingDay7PerkChoice: false,
                              log: [`Unlocked 2nd Warden Trait: ${pk.name}!`, ...prev.log],
                            }));
                            showToast(`Unlocked ${pk.name}!`);
                          }}
                          className="w-full p-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-left cursor-pointer"
                        >
                          <div className="font-bold text-emerald-200">{pk.name}</div>
                          <div className="text-[10px] text-stone-300">{pk.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-[#0d100f] border border-stone-800 rounded-xl p-3 space-y-1.5">
                  <div className="font-bold text-amber-300">Active Warden Traits</div>
                  {game.playerPerks.map((pid) => {
                    const pk = WARDEN_PERKS.find((x) => x.id === pid);
                    return pk ? (
                      <div key={pid} className="text-[11px] text-stone-300">
                        • <strong>{pk.name}:</strong> {pk.desc}
                      </div>
                    ) : null;
                  })}
                </div>

                {game.companions.map((comp) => (
                  <div key={comp.id} className="bg-[#0d100f] border border-stone-800 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-stone-100">{comp.name}</span>
                        <span className="text-[10px] text-stone-400 ml-2">{comp.role}</span>
                      </div>
                      {comp.recruited ? (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">Active</span>
                      ) : comp.id === 'sentinel' && !sentinelUnlocked ? (
                        <button
                          disabled
                          title="Earn all 50 achievements to unlock the Rusted Sentinel."
                          className="px-2.5 py-1 rounded-lg bg-stone-800 border border-stone-700 text-stone-500 font-bold text-[11px] cursor-not-allowed"
                        >
                          Locked ({unlockedAchievementIds.length}/50)
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRecruitCompanion(comp)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-[11px] cursor-pointer"
                        >
                          Recruit ({Object.entries(comp.recruitCost || {}).map(([k, v]) => `${v} ${k}`).join(', ')})
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-400">{comp.passive}</p>
                    {comp.id === 'sentinel' && !sentinelUnlocked && (
                      <div className="text-[10px] text-amber-300">
                        Earn all 50 achievements to awaken the Rusted Sentinel.
                      </div>
                    )}
                    {comp.recruited && (
                      <div className="grid grid-cols-3 gap-1 pt-1">
                        {[
                          { id: 'patrol', label: 'Patrol (+DMG)' },
                          { id: 'forage', label: 'Forage (+Loot)' },
                          { id: 'tend', label: 'Tend (+Door)' },
                        ].map((d) => (
                          <button
                            key={d.id}
                            onClick={() =>
                              setGame((prev) => ({
                                ...prev,
                                companions: prev.companions.map((c) => (c.id === comp.id ? { ...c, duty: d.id } : c)),
                              }))
                            }
                            className={`py-1 px-1.5 rounded text-[10px] font-bold cursor-pointer border ${
                              comp.duty === d.id
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                            }`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {rightTab === 'locker' && (
              <div className="space-y-2.5">
                <div className="bg-[#0d100f] border border-stone-800 rounded-xl p-2.5 space-y-1 text-[11px] text-stone-300">
                  <div>
                    Weapon: <strong className="text-amber-300">{GEAR_CATALOG.find((g) => g.id === game.equippedWeapon)?.name || 'None'}</strong>
                  </div>
                  <div>
                    Ward: <strong className="text-fuchsia-300">{GEAR_CATALOG.find((g) => g.id === game.equippedWard)?.name || 'None'}</strong>
                  </div>
                  <div>
                    Trinket: <strong className="text-sky-300">{GEAR_CATALOG.find((g) => g.id === game.equippedTrinket)?.name || 'None'}</strong>
                  </div>
                </div>
                {GEAR_CATALOG.map((item) => {
                  const owned = game.inventory.includes(item.id);
                  const isEquipped =
                    game.equippedWeapon === item.id ||
                    game.equippedWard === item.id ||
                    game.equippedTrinket === item.id;
                  return (
                    <div key={item.id} className="bg-[#0d100f] border border-stone-800 rounded-xl p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-stone-100">{item.name}</div>
                        <div className="text-[10px] text-amber-300">{item.slot} • {item.bonus}</div>
                        <div className="text-[10px] text-stone-400">
                          Cost: {Object.entries(item.craftCost).map(([k, v]) => `${v} ${k}`).join(', ')}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 shrink-0">
                        {owned && item.slot !== 'Consumable' && (
                          <button
                            onClick={() =>
                              setGame((prev) => ({
                                ...prev,
                                equippedWeapon: item.slot === 'Weapon' ? item.id : prev.equippedWeapon,
                                equippedWard: item.slot === 'Ward' ? item.id : prev.equippedWard,
                                equippedTrinket: item.slot === 'Trinket' ? item.id : prev.equippedTrinket,
                              }))
                            }
                            className={`px-3 py-1 rounded-lg font-bold text-[10px] cursor-pointer ${
                              isEquipped
                                ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-200'
                                : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                            }`}
                          >
                            {isEquipped ? 'Equipped' : 'Equip'}
                          </button>
                        )}
                        <button
                          onClick={() => handleCraftGear(item)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-[11px] cursor-pointer"
                        >
                          {owned && item.slot !== 'Consumable' ? 'Re-Craft' : 'Craft'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {rightTab === 'story' && (() => {
              const chronicle = STORY_CHRONICLES[selectedStoryChar];
              const prog = game.storyProgress[selectedStoryChar] || 0;
              const currentChapter = chronicle?.chapters[prog];
              const isFinished = prog >= (chronicle?.chapters.length || 0);

              return (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1">
                    {Object.keys(STORY_CHRONICLES).map((cid) => (
                      <button
                        key={cid}
                        onClick={() => setSelectedStoryChar(cid)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                          selectedStoryChar === cid ? 'bg-amber-500 text-stone-950' : 'bg-stone-900 text-stone-300'
                        }`}
                      >
                        {cid === 'player' ? 'Warden' : cid}
                      </button>
                    ))}
                  </div>

                  {chronicle && (
                    <div className="bg-[#0d100f] border border-stone-800 rounded-xl p-3 space-y-2.5">
                      <div className="font-black text-sm text-amber-300">{chronicle.title}</div>
                      <div className="text-[10px] text-stone-400">
                        Progress: Chapter {Math.min(prog + 1, chronicle.chapters.length)} of {chronicle.chapters.length}
                      </div>

                      {chronicle.chapters.slice(0, prog + 1).map((ch, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-stone-900/90 border border-stone-800 space-y-1">
                          <div className="font-bold text-stone-200">{ch.title}</div>
                          <p className="text-stone-400 leading-relaxed">{ch.text}</p>
                        </div>
                      ))}

                      {!isFinished && currentChapter ? (
                        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-2">
                          <div className="text-[11px] text-amber-200">
                            <strong>Clue / Task:</strong> {currentChapter.goalText}
                          </div>
                          <button
                            onClick={() => handleAdvanceStoryChapter(selectedStoryChar)}
                            className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer"
                          >
                            Complete Chapter &amp; Turn Page
                          </button>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold">
                          ✓ Chronicle Complete! Specialty zone "{SPECIALTY_NODES[selectedStoryChar]?.name}" is unlocked on the map.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {rightTab === 'awards' && (
              <div className="space-y-3">
                <div className="bg-[#0d100f] border border-amber-500/40 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-black text-amber-300">Achievement Tracker</div>
                    <div className="font-mono font-bold text-stone-200">
                      {unlockedAchievementIds.length} / {ACHIEVEMENTS.length}
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-stone-900 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all"
                      style={{ width: `${(unlockedAchievementIds.length / ACHIEVEMENTS.length) * 100}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {sentinelUnlocked
                      ? 'The Rusted Sentinel is unlocked. Recruit it from the Squad tab.'
                      : `${ACHIEVEMENTS.length - unlockedAchievementIds.length} more to unlock the Rusted Sentinel.`}
                  </div>
                </div>
                <div className="space-y-1.5">
                  {ACHIEVEMENTS.map((achievement) => {
                    const isUnlocked = unlockedAchievementIds.includes(achievement.id);
                    const progress = getAchievementProgress(game, achievement);
                    return (
                      <div
                        key={achievement.id}
                        className={`rounded-lg border p-2 ${
                          isUnlocked
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-[#0d100f] border-stone-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-bold ${isUnlocked ? 'text-amber-200' : 'text-stone-400'}`}>
                            {isUnlocked ? '✓ ' : '◇ '}{achievement.name}
                          </span>
                          <span className="text-[9px] uppercase tracking-wide text-stone-500">
                            {achievement.category}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2 text-[10px] text-stone-500 mt-0.5">
                          <span>{achievement.description}</span>
                          {!isUnlocked && <span className="font-mono shrink-0">{progress}/{achievement.target}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {rightTab === 'art' && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <button
                    onClick={handleExportArtPack}
                    className="flex-1 py-2 px-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Art JSON
                  </button>
                  <button
                    onClick={() => fileImportRef.current?.click()}
                    className="flex-1 py-2 px-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Import Art JSON
                  </button>
                  <input
                    ref={fileImportRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportArtPack}
                    className="hidden"
                  />
                </div>

                <div className="space-y-2">
                  {ART_SLOTS.map((slot) => (
                    <label
                      key={slot.key}
                      className="block bg-[#0d100f] border border-stone-800 hover:border-stone-700 rounded-xl p-2.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-stone-200">{slot.label}</div>
                          <div className="text-[10px] text-stone-500">{slot.category}</div>
                        </div>
                        {customUnitArt[slot.key] ? (
                          <img src={customUnitArt[slot.key]} alt={slot.label} className="w-9 h-9 rounded object-cover border border-amber-400" />
                        ) : (
                          <span className="text-[10px] px-2 py-1 rounded bg-stone-900 text-stone-400">Upload</span>
                        )}
                      </div>
                      {customUnitArt[slot.key] && (
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-amber-300/90">
                          <span>{DEFAULT_ART_OVERLAYS[slot.key] === customUnitArt[slot.key] ? 'Standee Overlay Active' : 'Custom Image Active'}</span>
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.preventDefault();
                              ev.stopPropagation();
                              setCustomUnitArt((prev) => {
                                const next = { ...prev };
                                if (DEFAULT_ART_OVERLAYS[slot.key]) next[slot.key] = DEFAULT_ART_OVERLAYS[slot.key];
                                else delete next[slot.key];
                                return next;
                              });
                            }}
                            className="underline text-stone-400 hover:text-stone-200 cursor-pointer"
                          >
                            Reset Slot
                          </button>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadArt(slot.key, e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
