import type { FoodItemDef, MissionDef, MissionId } from './types';

export const FOOD_MENU: FoodItemDef[] = [
  {
    id: 'kulfi_classic',
    name: 'Royal Pistachio Kulfi',
    price: 20,
    heal: 30,
    desc: 'Signature chilled cream & pistachio bar (+30 HP)',
  },
  {
    id: 'masala_chai',
    name: 'Spiced Masala Chai',
    price: 15,
    heal: 20,
    desc: 'Hot sweet cardamom brew (+20 HP)',
  },
  {
    id: 'kulfi_burger',
    name: 'Miami Double Smash Burger',
    price: 45,
    heal: 55,
    desc: 'Grilled double patty & fries (+55 HP)',
  },
  {
    id: 'ocean_taco_platter',
    name: 'Sunset Taco Combo',
    price: 60,
    heal: 80,
    desc: 'Three mahi tacos & mango shake (+80 HP)',
  },
  {
    id: 'full_feast',
    name: 'King Kulfi Platter',
    price: 90,
    heal: 100,
    desc: 'Full feast restoring complete health (+100 HP)',
  },
];

export const REFUEL_COST = 35;
export const REPAIR_COST = 120;
export const HAIRCUT_COST = 50;
export const HOSPITAL_HEAL_COST = 40;
export const POLICE_BAIL_PER_STAR = 110;
export const MART_ROBBERY_PAYOUT = 380;
export const BANK_ROBBERY_PAYOUT = 1650;

export const MISSION_DEFS: MissionDef[] = [
  {
    id: 'kiefer_bolide',
    giver: 'Kiefer',
    title: 'One-of-One Bolide',
    summary:
      'Kiefer spotted the only Bugatti Bolide on the island near Downtown Plaza. Hijack it and deliver it hot to Kulfi Harbor.',
    reward: 1800,
    giverPos: { x: 263, z: -34 }, // Outside Rau's Villa cul-de-sac driveway in Neighborhood
    giverColor: '#f59e0b',
  },
  {
    id: 'stamo_convoy',
    giver: 'Stamo',
    title: 'Tunnel Takedown',
    summary:
      'Stamo has a score to settle with 4 rival enforcers guarding the Mount Kulfi Tunnel. Wipe them out and meet at Kulfi Palace.',
    reward: 1200,
    giverPos: { x: -42, z: -34 }, // Outside Kulfi Palace Diner
    giverColor: '#22d3ee',
  },
  {
    id: 'joy_runway',
    giver: 'Joybeansoup',
    title: 'Skyhawk Island Run',
    summary:
      'Joybeansoup lined up a Cessna 172 at Kulfi International Airport. Take off from the runway and fly through 3 sky rings.',
    reward: 1500,
    giverPos: { x: 472, z: -76 }, // At Kulfi International Airport West Apron
    giverColor: '#ec4899',
  },
  {
    id: 'heist_trio',
    giver: 'Kiefer',
    title: 'Big Island Bank Job',
    summary:
      'Roll with Kiefer & Stamo to raid the Miami Island Bank vault downtown, then shake off the police heat!',
    reward: 3200,
    giverPos: { x: 54, z: 76 }, // Financial District outside Miami Island Bank
    giverColor: '#f59e0b',
  },
  {
    id: 'joy_race',
    giver: 'Joybeansoup',
    title: 'Boulevard S-Curve Sprint',
    summary:
      'Joybeansoup challenged your wheel skills: tear down the Curved Coastal Boulevard checkpoints in under 95 seconds.',
    reward: 1000,
    giverPos: { x: -245, z: -232 }, // North end of Curved Boulevard
    giverColor: '#ec4899',
  },
  {
    id: 'stamo_fire',
    giver: 'Stamo',
    title: 'Heavy Iron Rampage',
    summary:
      'Grab the Firetruck at Station 7 South Bay and plow through or blow up 3 rival blockade vehicles around Central Park.',
    reward: 2100,
    giverPos: { x: -145, z: 266 }, // Outside Fire Station 7
    giverColor: '#22d3ee',
  },
  {
    id: 'kiefer_smuggler',
    giver: 'Kiefer',
    title: 'Offshore Boat Smuggle',
    summary:
      'Board a Scarab Speedboat at Kulfi Harbor Marina and pilot through 3 offshore sea buoys to Palma Valley Marina.',
    reward: 2400,
    giverPos: { x: 534, z: 146 }, // Kulfi Harbor Pier entry
    giverColor: '#f59e0b',
  },
  {
    id: 'joy_palma_express',
    giver: 'Joybeansoup',
    title: 'Palma Highway Blitz',
    summary:
      'Tear across the Countryside Highway north to Palma Valley Second City Plaza in under 90 seconds!',
    reward: 2600,
    giverPos: { x: 655, z: -15 }, // Highway Entrance on East Island
    giverColor: '#ec4899',
  },
];

export function getMissionDef(id: MissionId): MissionDef {
  return MISSION_DEFS.find((m) => m.id === id)!;
}

export interface SkyRingTarget {
  x: number;
  y: number;
  z: number;
  label: string;
}

export const SKY_RING_TARGETS: SkyRingTarget[] = [
  { x: 640, y: 28, z: -100, label: 'Ring 1 · East Runway Climb' },
  { x: 380, y: 42, z: 10, label: 'Ring 2 · Harbor Channel Crossing' },
  { x: 10, y: 46, z: 10, label: 'Ring 3 · Downtown Skyline Spire' },
];

export const RACE_CHECKPOINTS: Array<{ x: number; z: number; label: string }> = [
  { x: -282, z: -100, label: 'West Bend Entry' },
  { x: -255, z: 40, label: 'Palm Chicane' },
  { x: -275, z: 165, label: 'Harbor Curve' },
  { x: -165, z: 268, label: 'South Bay Apex' },
  { x: 25, z: 278, label: 'Ocean Strip Finish' },
];

export const BOAT_SMUGGLE_GATES: Array<{ x: number; z: number; label: string }> = [
  { x: 645, z: 215, label: 'Buoy 1 · Outer Channel' },
  { x: 860, z: 80, label: 'Buoy 2 · Palma Reef' },
  { x: 1020, z: -70, label: 'Palma Valley Marina Dock' },
];

export const PALMA_HIGHWAY_CHECKPOINTS: Array<{ x: number; z: number; label: string }> = [
  { x: 760, z: -65, label: 'Countryside Overlook' },
  { x: 910, z: -165, label: 'Kulfi Valley Ridge' },
  { x: 1080, z: -260, label: 'Palma Valley Downtown Plaza' },
];

export const TUNNEL_RIVAL_SPAWNS: Array<{ x: number; z: number }> = [
  { x: -190, z: -158 },
  { x: -168, z: -152 },
  { x: -142, z: -158 },
  { x: -118, z: -153 },
];

export const PARK_RIVAL_VEHICLES: Array<{ x: number; z: number; yaw: number }> = [
  { x: 65, z: -130, yaw: 0.4 },
  { x: 92, z: -155, yaw: -1.1 },
  { x: 38, z: -162, yaw: 1.2 },
];

export const TAXI_LOCATIONS: Array<{ x: number; z: number; label: string }> = [
  { x: 65, z: -15, label: 'Downtown Plaza' },
  { x: -45, z: -30, label: 'Kulfi Palace Diner' },
  { x: 65, z: -118, label: 'Kulfi Central Park' },
  { x: -45, z: -135, label: 'Kulfi General Hospital' },
  { x: 260, z: 160, label: 'Miami PD Precinct' },
  { x: 175, z: 80, label: 'Ocean Tacos & Grill' },
  { x: 495, z: -75, label: 'Kulfi International Airport' },
  { x: 540, z: 105, label: 'Kulfi Harbor Marina' },
  { x: 1080, z: -245, label: 'Palma Valley Second City' },
  { x: 256, z: -45, label: "Rau's Neighborhood" },
];
