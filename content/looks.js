/* =====================================================================
   LOOKS: the colours, sky and light of each floor
   build: 'town' draws your real streets with houses, trees and cars.
          'maze' draws the same streets as corridors between stone walls.
   sky:   top, middle and low colours, `clouds` 0 to 1, `ring` 0 to 1 (the
          broadcast ring in the sky), `rays` 0 to 1 (poster sunbeams) in the
          colour `ink`
   light: sun colour and strength, `from` [x, height, z], sky and ground bounce
   fog:   colour, and where it starts and ends as a share of the drawn map
   ground: colours of each kind of land and road (names as in the map data)
   Guide: docs/ADD-A-FLOOR.md, "A look of its own"
   ===================================================================== */
const TOWN = {
  ground: '#cfe0a0', residential: '#c3dc92', commercial: '#e8dcc4', industrial: '#d6d2cc', institution: '#e6deb4', paved: '#dcd6c8',
  farm: '#dfd58e', sport: '#8fd48a', grass: '#a6d878', park: '#8dcc66', cemetery: '#a4c892', wood: '#74b45c', wetland: '#92ccb0',
  sand: '#f2e2ae', rock: '#c8c0b4', ice: '#f2f8fc', water: '#58c0ec', river: '#58c0ec',
  road: '#8f93a6', road_path: '#efdcb4', road_track: '#e2cda0', road_rail: '#8a7f86', road_service: '#a5a8b8', road_primary: '#868aa0', road_secondary: '#8a8ea2', road_trunk: '#7f8399', road_motorway: '#7a7e96',
  kerb: '#e9e4da', paint: '#fbf6e6',
  walls: ['#fbf1de', '#f6d9bd', '#dfe9d2', '#f3c9b4', '#cfe2ee', '#f7e6ac', '#e6d3e6', '#ffffff'], roofs: ['#d9694f', '#b9583f', '#7c8aa8', '#5f9c96', '#c98a52', '#8a6f9a'], towers: ['#c6d4e6', '#dccfc0', '#b7c8d8', '#e4dccf'], towerRoofs: ['#9aa8ba', '#b8aa9a'],
  leaf: ['#6fbf4e', '#8bcf54', '#4fa657', '#a7d65a'], pine: '#3f8f5a', trunk: '#8a5c3c', cars: ['#ff6a5a', '#4aa8e8', '#ffd04a', '#f6f2ea', '#5a5f78', '#7ad0a8'],
};
export default {
  day: {
    build: 'town', name: 'A nice day', music: 'day',
    sky: { top: '#3f9be8', middle: '#9fd8f6', low: '#fdf0d4', clouds: .8, ring: 0 },
    light: { sun: '#fff0d0', strength: 2.5, from: [26, 38, 20], sky: '#cfe6ff', bounce: '#b9c98a', fill: 1.35 },
    fog: { colour: '#cfe9f4', near: .42, far: 1 },
    ground: TOWN,
  },
  collapse: {
    build: 'town', name: 'The day everything went flat', music: 'collapse',
    sky: { top: '#0c080d', middle: '#5a1450', low: '#ff2b64', clouds: 0, ring: 1, rays: 1, ink: '#ecff2e' },
    light: { sun: '#ffe08a', strength: 2.6, from: [-22, 26, -26], sky: '#9a7ad0', bounce: '#5a3a5a', fill: 1.35 },
    fog: { colour: '#7a1c54', near: .3, far: .9 },
    ground: TOWN, ash: '#5a4570', hot: '#ff6a1c',
  },
  stone_labyrinth: {
    build: 'maze', name: 'Stone labyrinth', music: 'dungeon',
    sky: { top: '#0c080d', middle: '#2a1236', low: '#8a2a4e', clouds: 0, ring: .8, ink: '#ffb71a' },
    light: { sun: '#ffd9a0', strength: 2.5, from: [22, 30, 16], sky: '#8d74c8', bounce: '#4a2a4a', fill: 1.25 },
    fog: { colour: '#2c1238', near: .2, far: .62 },
    ground: {
      ground: '#3d2a55', residential: '#3d2a55', commercial: '#472e58', industrial: '#38284e', institution: '#442f5c', paved: '#553a68',
      farm: '#3e4c3c', sport: '#2f6a4c', grass: '#36693f', park: '#2f6b40', cemetery: '#3e5a52', wood: '#27593a', wetland: '#2a6a62', sand: '#8a6a4c', rock: '#54446e', ice: '#a8b8e0', water: '#ff2b84', river: '#ff2b84',
      road: '#eba63c', road_path: '#f2b64a', road_track: '#e3a042', road_rail: '#5a4662', kerb: '#160d1c', paint: '#ffe08a',
      wall: ['#7c55a6', '#6d4a96', '#8a60b4', '#74509c'], wallTop: '#b98be0', blocks: ['#4e3270', '#432a62', '#5a3a7e'], blockTops: ['#7a55a4', '#6b4a94'], leaf: ['#2f9a58', '#4ab86a'], pine: '#1f7048', trunk: '#3a2438',
      wallHeight: [1.05, 1.5], blockHeight: [1.6, 3.2], torch: '#ffa02a',
    },
  },
  deep_maze: {
    build: 'maze', name: 'Deep maze', music: 'deep',
    sky: { top: '#03070e', middle: '#06182a', low: '#0d3a44', clouds: .1, ring: .2 },
    light: { sun: '#9fe8ff', strength: 1.15, from: [-20, 32, 14], sky: '#3f7a9a', bounce: '#1c3a4a', fill: 1.35 },
    fog: { colour: '#0a2632', near: .1, far: .42 },
    ground: {
      ground: '#23435a', residential: '#23435a', commercial: '#2a4660', industrial: '#223c54', institution: '#2c4a62', paved: '#33526a',
      farm: '#2c5a56', sport: '#24605a', grass: '#25665c', park: '#226a5c', cemetery: '#2a5662', wood: '#1c5a52', wetland: '#1f6a70', sand: '#5a7a7a', rock: '#34526a', ice: '#7ab0d0', water: '#19d0c0', river: '#19d0c0',
      road: '#5f93a0', road_path: '#73a8b0', road_track: '#5f93a0', road_rail: '#2f4a5a', kerb: '#3a6474', paint: '#7af0e0',
      wall: ['#3a6a86', '#335f7a', '#427492'], wallTop: '#5a94ac', blocks: ['#2f5a74', '#294f68'], blockTops: ['#447a92', '#3a6c84'], leaf: ['#2a8a78', '#35a08a'], pine: '#1f6a62', trunk: '#24363e',
      wallHeight: [1.7, 2.5], blockHeight: [2.4, 4], torch: '#4affd8',
    },
  },
};
