// ===== GAME CONFIGURATION =====
const TILE_SIZE = 16;
const SCALE = 3;
const SCALED_TILE = TILE_SIZE * SCALE;
const MAP_WIDTH = 15;
const MAP_HEIGHT = 25;
const CANVAS_WIDTH = MAP_WIDTH * SCALED_TILE; // 720
const CANVAS_HEIGHT = 576;
const PLAYER_SPEED = 2.5;

// ===== GAME STATE =====
let gameState = {
    playerName: '',
    stars: 0,
    currentLevel: 0,
    npcsHelped: [],
    gameComplete: false,
    playerX: 0,
    playerY: 0,
    playerDirection: 'down',
    playerFrame: 0,
    isWalking: false,
    inSecretWoods: false, // Track if in secret area
    hasCrown: false, // Secret reward from Alena
    isAlenaMode: false, // Cheat mode when name is Alena
    // Character customization
    skinColor: '#ffdbac',
    hairColor: '#8b4513',
    hairStyle: 'short',
    shirtColor: '#3b82f6',
    pantsColor: '#1e40af'
};

// ===== CUSTOMIZATION OPTIONS =====
const skinColors = ['#ffdbac', '#deb887', '#d4a574', '#a67c52', '#8b5a3c', '#5c3d2e'];
const hairColors = ['#1a1a1a', '#4a3728', '#8b4513', '#ffd700', '#ff6b35', '#ef4444', '#ec4899', '#9333ea', '#3b82f6', '#22c55e'];
const shirtColors = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff', '#1a1a1a'];
const pantsColors = ['#1e40af', '#3b82f6', '#1a1a1a', '#6b7280', '#8b4513', '#166534'];
const hairStyles = ['short', 'medium', 'long', 'spiky', 'curly', 'ponytail', 'pigtails', 'mohawk'];

// Animation timing
let lastFrameTime = 0;
let animationTimer = 0;
const FRAME_DURATION = 150;

// ===== COLOR PALETTE =====
const PALETTE = {
    // Forest colors
    grass1: '#5da130',
    grass2: '#4a8a28',
    grass3: '#6db83a',
    dirt1: '#c9a66b',
    dirt2: '#b8956a',
    water1: '#4a90d9',
    water2: '#3a7bc8',
    waterLight: '#6ab0f0',
    treeTrunk: '#6b4423',
    treeLeaves1: '#228b22',
    treeLeaves2: '#2d7a2d',
    treeLeaves3: '#1a6b1a',
    flowerRed: '#e74c3c',
    flowerPink: '#ff69b4',
    flowerYellow: '#f1c40f',
    wood: '#8b5a2b',
    woodDark: '#5c3317',
    stone: '#808080',
    fence: '#8b5a2b',
    // Desert colors
    sand1: '#f4d03f',
    sand2: '#e6c22a',
    sandDark: '#d4a520',
    cactus1: '#228b22',
    cactus2: '#1a6b1a',
    palmTrunk: '#8b5a2b',
    palmLeaves: '#2e8b57',
    lava1: '#ff4500',
    lava2: '#ff6347',
    lavaGlow: '#ff8c00',
    volcanoRock: '#4a4a4a',
    desertRock: '#a0522d',
    oasis: '#40e0d0',
    // Snow colors
    snow1: '#ffffff',
    snow2: '#f0f8ff',
    snowDeep: '#e8e8e8',
    ice1: '#b0e0e6',
    ice2: '#87ceeb',
    iceShine: '#e0ffff',
    pineGreen: '#0d5d3d',
    pineDark: '#0a4a30',
    mountainRock: '#696969',
    frozen: '#add8e6',
    // Underwater colors
    sandOcean: '#f5deb3',
    coralPink: '#ff69b4',
    coralOrange: '#ff7f50',
    seaweed: '#2e8b57',
    seaweedDark: '#1a6b1a',
    deepWater1: '#1e3a5f',
    deepWater2: '#0f2647',
    shellPink: '#ffb6c1',
    shellWhite: '#fff5ee',
    bubble: '#b0e0e6',
    shipwreck: '#5c4033'
};

// ===== TILE TYPES =====
const TILES = {
    // Forest tiles (0-13)
    GRASS: 0,
    GRASS_TALL: 1,
    DIRT: 2,
    WATER: 3,
    TREE: 4,
    FLOWER_RED: 5,
    FLOWER_YELLOW: 6,
    FLOWER_PINK: 7,
    ROCK: 8,
    FENCE: 9,
    BRIDGE: 10,
    GATE_CLOSED: 11,
    GATE_OPEN: 12,
    BUSH: 13,
    // Desert tiles (14-21)
    SAND: 14,
    SAND_DARK: 15,
    CACTUS: 16,
    PALM_TREE: 17,
    OASIS: 18,
    LAVA: 19,
    VOLCANO_ROCK: 20,
    DESERT_ROCK: 21,
    // Snow tiles (22-29)
    SNOW: 22,
    SNOW_DEEP: 23,
    ICE: 24,
    PINE_TREE: 25,
    SNOWMAN: 26,
    FROZEN_WATER: 27,
    MOUNTAIN_ROCK: 28,
    ICE_BRIDGE: 29,
    // Underwater tiles (30-37)
    SAND_OCEAN: 30,
    CORAL_PINK: 31,
    CORAL_ORANGE: 32,
    SEAWEED: 33,
    SHELL: 34,
    DEEP_WATER: 35,
    BUBBLE: 36,
    SHIPWRECK: 37
};

// ===== LEVELS (Linear progression) =====
const levels = [
    {
        name: 'The Clearing',
        npc: { id: 'deer', x: 4, y: 10, name: 'Daisy' }, // Moved off the path
        gateY: 3, // Y position of gate to next level
        hasSecretExit: true, // Secret exit at bottom
        generate: function(tiles) {
            // Grass base
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = ((x + y) % 3 === 0) ? TILES.GRASS_TALL : TILES.GRASS;
                }
            }
            // Trees on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.TREE;
                tiles[y][1] = (y % 4 === 0) ? TILES.BUSH : TILES.GRASS;
                tiles[y][MAP_WIDTH-1] = TILES.TREE;
                tiles[y][MAP_WIDTH-2] = (y % 4 === 2) ? TILES.BUSH : TILES.GRASS;
            }
            // Path up the middle
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Flowers near Daisy
            tiles[9][3] = TILES.FLOWER_RED;
            tiles[11][5] = TILES.FLOWER_YELLOW;
            tiles[12][3] = TILES.FLOWER_PINK;
            // More flowers
            tiles[15][10] = TILES.FLOWER_YELLOW;
            tiles[18][11] = TILES.FLOWER_PINK;
            // Rocks
            tiles[10][11] = TILES.ROCK;
            tiles[16][3] = TILES.ROCK;
            // Gate at top (closed until NPC helped) with fence extending to edges
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) { // Leave gap for gate
                    tiles[3][fx] = TILES.FENCE;
                }
            }
            // Secret path hint at bottom - gap in trees
            tiles[MAP_HEIGHT-1][7] = TILES.DIRT;
        }
    },
    {
        name: 'Lily Pond',
        npc: { id: 'frog', x: 4, y: 18, name: 'Freddy' }, // Off the path, near pond
        gateY: 3,
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.GRASS;
                }
            }
            // Trees on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.TREE;
                tiles[y][MAP_WIDTH-1] = TILES.TREE;
            }
            // Pond
            for (let y = 8; y < 17; y++) {
                for (let x = 3; x < 12; x++) {
                    if (x > 3 && x < 11 && y > 8 && y < 16) {
                        tiles[y][x] = TILES.WATER;
                    }
                }
            }
            // Bridge across pond (north to south through the middle)
            for (let y = 9; y < 16; y++) {
                tiles[y][7] = TILES.BRIDGE;
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                if (tiles[y][7] !== TILES.WATER && tiles[y][7] !== TILES.BRIDGE) {
                    tiles[y][7] = TILES.DIRT;
                }
            }
            // Flowers
            tiles[6][4] = TILES.FLOWER_PINK;
            tiles[19][10] = TILES.FLOWER_YELLOW;
            // Gate with fence extending to edges
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Swan Lake',
        npc: { id: 'swan', x: 11, y: 18, name: 'Sophie' }, // Off the path, by lake
        gateY: -1, // No fence gate - uses bridge instead
        bridgeY: 8, // Y position where bridge appears
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.GRASS;
                }
            }
            // Trees on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.TREE;
                tiles[y][MAP_WIDTH-1] = TILES.TREE;
            }
            // Large lake that spans the entire width (no way around)
            for (let y = 4; y < 14; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.WATER;
                }
            }
            // Path on south side
            for (let y = 14; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Path on north side
            for (let y = 0; y < 4; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Flowers on south side
            tiles[16][4] = TILES.FLOWER_RED;
            tiles[18][10] = TILES.FLOWER_PINK;
            tiles[20][3] = TILES.FLOWER_YELLOW;
            // No bridge initially - Sophie creates it when helped
        }
    },
    {
        name: 'Deep Forest',
        npc: { id: 'hedgehog', x: 5, y: 14, name: 'Henry' }, // Off the path, in forest
        gateY: 3,
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = ((x * y) % 3 === 0) ? TILES.GRASS_TALL : TILES.GRASS;
                }
            }
            // Dense trees
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.TREE;
                tiles[y][1] = TILES.TREE;
                tiles[y][MAP_WIDTH-1] = TILES.TREE;
                tiles[y][MAP_WIDTH-2] = TILES.TREE;
            }
            // Scattered trees
            const treePosns = [[3,6],[4,10],[5,16],[10,8],[11,14],[10,20],[4,22]];
            treePosns.forEach(([x,y]) => { if(y < MAP_HEIGHT) tiles[y][x] = TILES.TREE; });
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Flowers (mushrooms in forest)
            tiles[9][5] = TILES.FLOWER_RED;
            tiles[15][9] = TILES.FLOWER_YELLOW;
            // Gate with fence extending to edges
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Enchanted Garden',
        npc: null, // Multiple NPCs handled specially
        gateY: -1, // No gate
        isParty: true, // Special party level
        partyNPCs: [
            { id: 'deer', x: 4, y: 8, name: 'Daisy' },
            { id: 'frog', x: 10, y: 8, name: 'Freddy' },
            { id: 'swan', x: 4, y: 14, name: 'Sophie' },
            { id: 'hedgehog', x: 10, y: 14, name: 'Henry' }
        ],
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.GRASS;
                }
            }
            // Fence border
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.FENCE;
                tiles[y][MAP_WIDTH-1] = TILES.FENCE;
            }
            for (let x = 0; x < MAP_WIDTH; x++) {
                tiles[0][x] = TILES.FENCE;
            }
            // Lots of flowers in patterns - party decorations!
            for (let y = 2; y < MAP_HEIGHT - 2; y++) {
                for (let x = 2; x < MAP_WIDTH - 2; x++) {
                    if ((x + y) % 3 === 0) {
                        const flowers = [TILES.FLOWER_RED, TILES.FLOWER_YELLOW, TILES.FLOWER_PINK];
                        tiles[y][x] = flowers[(x + y) % 3];
                    }
                }
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Center fountain / party area
            for (let y = 10; y < 13; y++) {
                for (let x = 6; x < 9; x++) {
                    tiles[y][x] = TILES.WATER;
                }
            }
            // Bridge over fountain
            tiles[11][7] = TILES.BRIDGE;
            // Clear spaces for party NPCs
            tiles[8][4] = TILES.GRASS;
            tiles[8][10] = TILES.GRASS;
            tiles[14][4] = TILES.GRASS;
            tiles[14][10] = TILES.GRASS;
        }
    },
    // ===== DESERT STAGE (Levels 5-9) =====
    {
        name: 'Sandy Dunes',
        npc: { id: 'snake', x: 4, y: 10, name: 'Sebastian' },
        gateY: 3,
        stage: 'desert',
        generate: function(tiles) {
            // Sand base
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = ((x + y) % 3 === 0) ? TILES.SAND_DARK : TILES.SAND;
                }
            }
            // Desert rocks on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.DESERT_ROCK;
                tiles[y][MAP_WIDTH-1] = TILES.DESERT_ROCK;
            }
            // Path up the middle
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Cacti scattered
            tiles[8][3] = TILES.CACTUS;
            tiles[12][11] = TILES.CACTUS;
            tiles[16][4] = TILES.CACTUS;
            tiles[20][10] = TILES.CACTUS;
            // Palm trees
            tiles[10][2] = TILES.PALM_TREE;
            tiles[18][12] = TILES.PALM_TREE;
            // Rocks
            tiles[14][10] = TILES.DESERT_ROCK;
            // Gate with fence extending to edges
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Cactus Canyon',
        npc: { id: 'scorpion', x: 11, y: 14, name: 'Sasha' },
        gateY: 3,
        stage: 'desert',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.SAND;
                }
            }
            // Canyon walls (rocks on both sides)
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.VOLCANO_ROCK;
                tiles[y][1] = TILES.DESERT_ROCK;
                tiles[y][MAP_WIDTH-1] = TILES.VOLCANO_ROCK;
                tiles[y][MAP_WIDTH-2] = TILES.DESERT_ROCK;
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Many cacti in canyon
            const cactiPos = [[3,6],[4,12],[5,18],[10,8],[10,16],[11,22]];
            cactiPos.forEach(([x,y]) => { if(y < MAP_HEIGHT) tiles[y][x] = TILES.CACTUS; });
            // Gate
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Oasis',
        npc: { id: 'lizard', x: 4, y: 18, name: 'Lenny' },
        gateY: 3,
        stage: 'desert',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.SAND;
                }
            }
            // Desert rocks on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.DESERT_ROCK;
                tiles[y][MAP_WIDTH-1] = TILES.DESERT_ROCK;
            }
            // Oasis (water with palm trees)
            for (let y = 10; y < 16; y++) {
                for (let x = 3; x < 12; x++) {
                    if (x > 3 && x < 11 && y > 10 && y < 15) {
                        tiles[y][x] = TILES.OASIS;
                    }
                }
            }
            // Bridge across oasis
            for (let y = 11; y < 15; y++) {
                tiles[y][7] = TILES.BRIDGE;
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                if (tiles[y][7] !== TILES.OASIS && tiles[y][7] !== TILES.BRIDGE) {
                    tiles[y][7] = TILES.DIRT;
                }
            }
            // Palm trees around oasis
            tiles[9][4] = TILES.PALM_TREE;
            tiles[9][10] = TILES.PALM_TREE;
            tiles[16][5] = TILES.PALM_TREE;
            tiles[16][9] = TILES.PALM_TREE;
            // Gate
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Lava Fields',
        npc: { id: 'phoenix', x: 11, y: 18, name: 'Fiona' },
        gateY: -1,
        bridgeY: 8,
        stage: 'desert',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.VOLCANO_ROCK;
                }
            }
            // Lava river across (like Swan Lake pattern)
            for (let y = 4; y < 14; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.LAVA;
                }
            }
            // Path on south side
            for (let y = 14; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Path on north side
            for (let y = 0; y < 4; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Volcanic rocks scattered
            tiles[16][3] = TILES.VOLCANO_ROCK;
            tiles[18][11] = TILES.VOLCANO_ROCK;
            tiles[20][4] = TILES.VOLCANO_ROCK;
        }
    },
    {
        name: 'Volcano Peak',
        npc: null,
        gateY: -1,
        isParty: true,
        stage: 'desert',
        partyNPCs: [
            { id: 'snake', x: 4, y: 8, name: 'Sebastian' },
            { id: 'scorpion', x: 10, y: 8, name: 'Sasha' },
            { id: 'lizard', x: 4, y: 14, name: 'Lenny' },
            { id: 'phoenix', x: 10, y: 14, name: 'Fiona' }
        ],
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.VOLCANO_ROCK;
                }
            }
            // Volcano rim/fence border
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.LAVA;
                tiles[y][MAP_WIDTH-1] = TILES.LAVA;
            }
            for (let x = 0; x < MAP_WIDTH; x++) {
                tiles[0][x] = TILES.LAVA;
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.DIRT;
            }
            // Center lava pit (party decoration)
            for (let y = 10; y < 13; y++) {
                for (let x = 6; x < 9; x++) {
                    tiles[y][x] = TILES.LAVA;
                }
            }
            // Bridge over lava
            tiles[11][7] = TILES.BRIDGE;
            // Clear spaces for party NPCs
            tiles[8][4] = TILES.VOLCANO_ROCK;
            tiles[8][10] = TILES.VOLCANO_ROCK;
            tiles[14][4] = TILES.VOLCANO_ROCK;
            tiles[14][10] = TILES.VOLCANO_ROCK;
        }
    },
    // ===== SNOW STAGE (Levels 10-14) =====
    {
        name: 'Frosty Fields',
        npc: { id: 'penguin', x: 4, y: 10, name: 'Penny' },
        gateY: 3,
        stage: 'snow',
        generate: function(tiles) {
            // Snow base
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = ((x + y) % 3 === 0) ? TILES.SNOW_DEEP : TILES.SNOW;
                }
            }
            // Pine trees on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.PINE_TREE;
                tiles[y][MAP_WIDTH-1] = TILES.PINE_TREE;
            }
            // Path up the middle
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.ICE;
            }
            // Scattered pine trees
            tiles[8][3] = TILES.PINE_TREE;
            tiles[14][11] = TILES.PINE_TREE;
            tiles[18][4] = TILES.PINE_TREE;
            // Snowman
            tiles[12][10] = TILES.SNOWMAN;
            tiles[20][3] = TILES.SNOWMAN;
            // Gate
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Icy Caves',
        npc: { id: 'polarbear', x: 11, y: 14, name: 'Polly' },
        gateY: 3,
        stage: 'snow',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.ICE;
                }
            }
            // Cave walls (mountain rocks)
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.MOUNTAIN_ROCK;
                tiles[y][1] = TILES.MOUNTAIN_ROCK;
                tiles[y][MAP_WIDTH-1] = TILES.MOUNTAIN_ROCK;
                tiles[y][MAP_WIDTH-2] = TILES.MOUNTAIN_ROCK;
            }
            // Snowy path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.SNOW;
            }
            // Ice formations
            tiles[8][4] = TILES.FROZEN_WATER;
            tiles[12][10] = TILES.FROZEN_WATER;
            tiles[16][3] = TILES.FROZEN_WATER;
            tiles[20][11] = TILES.FROZEN_WATER;
            // Gate
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Frozen Lake',
        npc: { id: 'seal', x: 4, y: 18, name: 'Sammy' },
        gateY: 3,
        stage: 'snow',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.SNOW;
                }
            }
            // Pine trees on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.PINE_TREE;
                tiles[y][MAP_WIDTH-1] = TILES.PINE_TREE;
            }
            // Frozen lake
            for (let y = 10; y < 16; y++) {
                for (let x = 3; x < 12; x++) {
                    tiles[y][x] = TILES.FROZEN_WATER;
                }
            }
            // Ice bridge (can walk on frozen lake)
            for (let y = 10; y < 16; y++) {
                tiles[y][7] = TILES.ICE_BRIDGE;
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                if (tiles[y][7] !== TILES.FROZEN_WATER && tiles[y][7] !== TILES.ICE_BRIDGE) {
                    tiles[y][7] = TILES.SNOW;
                }
            }
            // Snowmen
            tiles[8][4] = TILES.SNOWMAN;
            tiles[18][10] = TILES.SNOWMAN;
            // Gate
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.FENCE;
                }
            }
        }
    },
    {
        name: 'Blizzard Pass',
        npc: { id: 'yeti', x: 11, y: 18, name: 'Yuki' },
        gateY: -1,
        bridgeY: 8,
        stage: 'snow',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.SNOW_DEEP;
                }
            }
            // Mountain walls
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.MOUNTAIN_ROCK;
                tiles[y][MAP_WIDTH-1] = TILES.MOUNTAIN_ROCK;
            }
            // Dangerous icy chasm
            for (let y = 4; y < 14; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.FROZEN_WATER;
                }
            }
            // Path on south side
            for (let y = 14; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.SNOW;
            }
            // Path on north side
            for (let y = 0; y < 4; y++) {
                tiles[y][7] = TILES.SNOW;
            }
            // Snowmen
            tiles[16][4] = TILES.SNOWMAN;
            tiles[18][10] = TILES.SNOWMAN;
        }
    },
    {
        name: 'Mountain Top',
        npc: null,
        gateY: -1,
        isParty: true,
        stage: 'snow',
        partyNPCs: [
            { id: 'penguin', x: 4, y: 8, name: 'Penny' },
            { id: 'polarbear', x: 10, y: 8, name: 'Polly' },
            { id: 'seal', x: 4, y: 14, name: 'Sammy' },
            { id: 'yeti', x: 10, y: 14, name: 'Yuki' }
        ],
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.SNOW;
                }
            }
            // Mountain edge
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.MOUNTAIN_ROCK;
                tiles[y][MAP_WIDTH-1] = TILES.MOUNTAIN_ROCK;
            }
            for (let x = 0; x < MAP_WIDTH; x++) {
                tiles[0][x] = TILES.MOUNTAIN_ROCK;
            }
            // Ice path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.ICE;
            }
            // Center frozen fountain
            for (let y = 10; y < 13; y++) {
                for (let x = 6; x < 9; x++) {
                    tiles[y][x] = TILES.FROZEN_WATER;
                }
            }
            // Ice bridge
            tiles[11][7] = TILES.ICE_BRIDGE;
            // Snowmen decorations
            tiles[6][4] = TILES.SNOWMAN;
            tiles[6][10] = TILES.SNOWMAN;
            tiles[16][4] = TILES.SNOWMAN;
            tiles[16][10] = TILES.SNOWMAN;
        }
    },
    // ===== UNDERWATER STAGE (Levels 15-19) =====
    {
        name: 'Shallow Shores',
        npc: { id: 'octopus', x: 4, y: 10, name: 'Oscar' },
        gateY: 3,
        stage: 'underwater',
        generate: function(tiles) {
            // Ocean floor base
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = ((x + y) % 3 === 0) ? TILES.SAND_OCEAN : TILES.DEEP_WATER;
                }
            }
            // Coral on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = (y % 2 === 0) ? TILES.CORAL_PINK : TILES.CORAL_ORANGE;
                tiles[y][MAP_WIDTH-1] = (y % 2 === 0) ? TILES.CORAL_ORANGE : TILES.CORAL_PINK;
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.SAND_OCEAN;
            }
            // Seaweed scattered
            tiles[8][3] = TILES.SEAWEED;
            tiles[12][11] = TILES.SEAWEED;
            tiles[16][4] = TILES.SEAWEED;
            tiles[20][10] = TILES.SEAWEED;
            // Shells
            tiles[10][10] = TILES.SHELL;
            tiles[18][3] = TILES.SHELL;
            // Gate
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.CORAL_PINK;
                }
            }
        }
    },
    {
        name: 'Kelp Forest',
        npc: { id: 'turtle', x: 11, y: 14, name: 'Shelly' },
        gateY: 3,
        stage: 'underwater',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.DEEP_WATER;
                }
            }
            // Dense seaweed on sides
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.SEAWEED;
                tiles[y][1] = TILES.SEAWEED;
                tiles[y][MAP_WIDTH-1] = TILES.SEAWEED;
                tiles[y][MAP_WIDTH-2] = TILES.SEAWEED;
            }
            // Path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.SAND_OCEAN;
            }
            // Scattered seaweed
            const seaweedPos = [[3,6],[4,12],[5,18],[10,8],[10,16],[11,22]];
            seaweedPos.forEach(([x,y]) => { if(y < MAP_HEIGHT) tiles[y][x] = TILES.SEAWEED; });
            // Coral
            tiles[10][4] = TILES.CORAL_PINK;
            tiles[14][10] = TILES.CORAL_ORANGE;
            // Gate (coral)
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.CORAL_ORANGE;
                }
            }
        }
    },
    {
        name: 'Deep Trench',
        npc: { id: 'dolphin', x: 4, y: 18, name: 'Danny' },
        gateY: 3,
        stage: 'underwater',
        generate: function(tiles) {
            // Very deep water
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.DEEP_WATER;
                }
            }
            // Trench walls
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.CORAL_ORANGE;
                tiles[y][MAP_WIDTH-1] = TILES.CORAL_ORANGE;
            }
            // Sandy path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.SAND_OCEAN;
            }
            // Bubbles (decorative)
            tiles[8][4] = TILES.BUBBLE;
            tiles[14][10] = TILES.BUBBLE;
            tiles[20][5] = TILES.BUBBLE;
            // Shells
            tiles[12][3] = TILES.SHELL;
            tiles[16][11] = TILES.SHELL;
            // Gate
            for (let fx = 0; fx < MAP_WIDTH; fx++) {
                if (fx !== 7) {
                    tiles[3][fx] = TILES.CORAL_PINK;
                }
            }
        }
    },
    {
        name: 'Sunken Ship',
        npc: { id: 'mermaid', x: 11, y: 18, name: 'Marina' },
        gateY: -1,
        bridgeY: 8,
        stage: 'underwater',
        generate: function(tiles) {
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.DEEP_WATER;
                }
            }
            // Shipwreck debris
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = TILES.SHIPWRECK;
                tiles[y][MAP_WIDTH-1] = TILES.SHIPWRECK;
            }
            // Deep water chasm (like lava/ice pattern)
            for (let y = 4; y < 14; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    if (tiles[y][x] !== TILES.SHIPWRECK) {
                        tiles[y][x] = TILES.DEEP_WATER;
                    }
                }
            }
            // Path on south side
            for (let y = 14; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.SAND_OCEAN;
            }
            // Path on north side
            for (let y = 0; y < 4; y++) {
                tiles[y][7] = TILES.SAND_OCEAN;
            }
            // Shells and coral
            tiles[16][4] = TILES.SHELL;
            tiles[18][10] = TILES.CORAL_PINK;
            tiles[20][3] = TILES.SEAWEED;
        }
    },
    {
        name: 'Coral Reef',
        npc: null,
        gateY: -1,
        isParty: true,
        stage: 'underwater',
        partyNPCs: [
            { id: 'octopus', x: 4, y: 8, name: 'Oscar' },
            { id: 'turtle', x: 10, y: 8, name: 'Shelly' },
            { id: 'dolphin', x: 4, y: 14, name: 'Danny' },
            { id: 'mermaid', x: 10, y: 14, name: 'Marina' }
        ],
        generate: function(tiles) {
            // Beautiful coral reef base
            for (let y = 0; y < MAP_HEIGHT; y++) {
                for (let x = 0; x < MAP_WIDTH; x++) {
                    tiles[y][x] = TILES.SAND_OCEAN;
                }
            }
            // Colorful coral border
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][0] = (y % 2 === 0) ? TILES.CORAL_PINK : TILES.CORAL_ORANGE;
                tiles[y][MAP_WIDTH-1] = (y % 2 === 0) ? TILES.CORAL_ORANGE : TILES.CORAL_PINK;
            }
            for (let x = 0; x < MAP_WIDTH; x++) {
                tiles[0][x] = (x % 2 === 0) ? TILES.CORAL_PINK : TILES.CORAL_ORANGE;
            }
            // Sandy path
            for (let y = 0; y < MAP_HEIGHT; y++) {
                tiles[y][7] = TILES.SAND_OCEAN;
            }
            // Center treasure area
            for (let y = 10; y < 13; y++) {
                for (let x = 6; x < 9; x++) {
                    tiles[y][x] = TILES.SHELL;
                }
            }
            // Bridge over treasure
            tiles[11][7] = TILES.BRIDGE;
            // Decorative seaweed and coral
            tiles[6][4] = TILES.SEAWEED;
            tiles[6][10] = TILES.CORAL_PINK;
            tiles[16][4] = TILES.CORAL_ORANGE;
            tiles[16][10] = TILES.SEAWEED;
        }
    }
];

// Secret Woods - accessed by going down at spawn in The Clearing
const secretWoods = {
    name: 'Secret Woods',
    npc: { id: 'alena', x: 10, y: 10, name: 'Alena' }, // Off the path
    generate: function(tiles) {
        // Dark mysterious forest
        for (let y = 0; y < MAP_HEIGHT; y++) {
            for (let x = 0; x < MAP_WIDTH; x++) {
                tiles[y][x] = TILES.GRASS_TALL;
            }
        }
        // Dense trees everywhere
        for (let y = 0; y < MAP_HEIGHT; y++) {
            tiles[y][0] = TILES.TREE;
            tiles[y][1] = TILES.TREE;
            tiles[y][MAP_WIDTH-1] = TILES.TREE;
            tiles[y][MAP_WIDTH-2] = TILES.TREE;
        }
        // Scattered trees creating maze-like paths
        const treePosns = [
            [3,4],[4,6],[5,10],[10,4],[11,6],[10,10],
            [4,14],[5,18],[10,14],[11,18],
            [3,22],[10,22]
        ];
        treePosns.forEach(([x,y]) => { if(y < MAP_HEIGHT) tiles[y][x] = TILES.TREE; });
        // Winding path
        for (let y = 0; y < MAP_HEIGHT; y++) {
            tiles[y][7] = TILES.DIRT;
        }
        // Mushrooms (flowers as mushrooms)
        tiles[6][5] = TILES.FLOWER_RED;
        tiles[10][9] = TILES.FLOWER_RED;
        tiles[14][4] = TILES.FLOWER_YELLOW;
        tiles[18][10] = TILES.FLOWER_PINK;
        // Mysterious rocks
        tiles[12][4] = TILES.ROCK;
        tiles[16][10] = TILES.ROCK;
        // Small pond
        tiles[20][5] = TILES.WATER;
        tiles[20][6] = TILES.WATER;
        tiles[21][5] = TILES.WATER;
        tiles[21][6] = TILES.WATER;
        // Exit at top back to clearing
        tiles[0][7] = TILES.DIRT;
    }
};

// ===== NPC DATA (Progressively harder) =====
const npcData = {
    deer: {
        name: 'Daisy the Deer',
        color: '#c4a574',
        bodyColor: '#deb887',
        dialogueNotHelped: [
            "Hello, young adventurer!",
            "I'm Daisy. The gate ahead is locked.",
            "Help me with these words to open it!"
        ],
        dialogueHelped: [
            "Great job! The gate is now open!",
            "Continue north to the Lily Pond."
        ],
        dialogueParty: [
            "Congratulations, champion!",
            "You made it to the party!",
            "I'm so proud of you!"
        ],
        dialoguePartyCrown: [
            "Wow, what a beautiful crown!",
            "You found Alena's secret!",
            "You truly are royalty!"
        ],
        challenges: [
            { question: "Which word means 'happy'?", options: ["Sad", "Glad", "Mad", "Bad"], correct: 1 },
            { question: "Which word means 'big'?", options: ["Tiny", "Small", "Large", "Little"], correct: 2 },
            { question: "Which word means 'fast'?", options: ["Slow", "Quick", "Stop", "Wait"], correct: 1 }
        ]
    },
    frog: {
        name: 'Freddy the Frog',
        color: '#4ade80',
        bodyColor: '#22c55e',
        dialogueNotHelped: [
            "Ribbit! Welcome to my pond!",
            "The path ahead needs a reader's magic.",
            "Can you help me with these words?"
        ],
        dialogueHelped: [
            "Ribbit! You're getting smarter!",
            "The way to Swan Lake is open!"
        ],
        dialogueParty: [
            "Ribbit ribbit! You did it!",
            "This party is for YOU!",
            "You're the best reader ever!"
        ],
        dialoguePartyCrown: [
            "Ribbit! Is that a CROWN?!",
            "You met Alena in the Secret Woods!",
            "You're the coolest reader ever!"
        ],
        challenges: [
            { question: "Which word means 'pretty'?", options: ["Ugly", "Beautiful", "Plain", "Dull"], correct: 1 },
            { question: "Which word means 'scared'?", options: ["Brave", "Afraid", "Strong", "Bold"], correct: 1 },
            { question: "Which word means 'to start'?", options: ["End", "Begin", "Stop", "Finish"], correct: 1 }
        ]
    },
    swan: {
        name: 'Sophie the Swan',
        color: '#ffffff',
        bodyColor: '#f0f0f0',
        dialogueNotHelped: [
            "Welcome, dear reader.",
            "The lake blocks the path to the Deep Forest.",
            "Help me and I'll build a bridge for you!"
        ],
        dialogueHelped: [
            "Wonderful! I've built a bridge for you!",
            "Cross the lake to reach the forest."
        ],
        dialogueParty: [
            "How elegant you are!",
            "Congratulations, dear friend!",
            "We're all so happy for you!"
        ],
        dialoguePartyCrown: [
            "My my, what a stunning crown!",
            "Alena has excellent taste!",
            "You look absolutely royal!"
        ],
        challenges: [
            { question: "Which word means 'nice'?", options: ["Mean", "Kind", "Rude", "Angry"], correct: 1 },
            { question: "Which word means 'little'?", options: ["Huge", "Giant", "Small", "Big"], correct: 2 },
            { question: "Which word means 'smart'?", options: ["Silly", "Clever", "Foolish", "Slow"], correct: 1 }
        ]
    },
    hedgehog: {
        name: 'Henry the Hedgehog',
        color: '#8b7355',
        bodyColor: '#6b5344',
        dialogueNotHelped: [
            "Oh! A visitor!",
            "I protect the Enchanted Garden.",
            "Answer these to enter!"
        ],
        dialogueHelped: [
            "Amazing! You're a true reader!",
            "Welcome to the Enchanted Garden!"
        ],
        dialogueParty: [
            "You're finally here!",
            "Congratulations, reading star!",
            "This party is all for you!"
        ],
        dialoguePartyCrown: [
            "Whoa, nice crown!",
            "You discovered the Secret Woods!",
            "You're a true adventurer AND reader!"
        ],
        challenges: [
            { question: "Which word means 'old'?", options: ["New", "Ancient", "Young", "Fresh"], correct: 1 },
            { question: "Which word means 'to hide'?", options: ["Show", "Conceal", "Reveal", "Display"], correct: 1 },
            { question: "Which word means 'wonderful'?", options: ["Awful", "Terrible", "Amazing", "Boring"], correct: 2 }
        ]
    },
    alena: {
        name: 'Alena',
        color: '#8b4513',
        bodyColor: '#ffdbac',
        dialogueNotHelped: [
            "Oh! Hello there!",
            "I guess you found my secret, huh?",
            "Answer this and I'll give you something special!"
        ],
        dialogueHelped: [
            "Here's your reward - a crown!",
            "Enjoy it, you're a true explorer!"
        ],
        challenges: [
            { question: "What do you call a sleeping dinosaur?", options: ["A dino-snore!", "A tired-rex", "A nap-asaurus", "A sleepy-dactyl"], correct: -1 }
        ]
    },
    // ===== DESERT STAGE NPCs =====
    snake: {
        name: 'Sebastian the Snake',
        color: '#228b22',
        bodyColor: '#32cd32',
        dialogueNotHelped: [
            "Sssalutations, traveler!",
            "The sssand dunes stretch far ahead.",
            "Help me with these words to continue!"
        ],
        dialogueHelped: [
            "Exsssellent! The path is clear!",
            "Onward through the desert!"
        ],
        dialogueParty: [
            "Welcome to the Volcano Peak!",
            "You ssssurvived the desert heat!",
            "Congratulationsss, brave traveler!"
        ],
        dialoguePartyCrown: [
            "A crown in the desert heat!",
            "You truly are royalty!",
            "The volcano celebratesss you!"
        ],
        challenges: [
            { question: "Which word means 'very hot'?", options: ["Cool", "Scorching", "Freezing", "Warm"], correct: 1 },
            { question: "What does 'arid' mean?", options: ["Wet", "Dry", "Cold", "Green"], correct: 1 },
            { question: "Which word means 'sandy hills'?", options: ["Mountains", "Valleys", "Dunes", "Rivers"], correct: 2 }
        ]
    },
    scorpion: {
        name: 'Sasha the Scorpion',
        color: '#8b0000',
        bodyColor: '#a52a2a',
        dialogueNotHelped: [
            "Click click! A visitor!",
            "The cactus canyon is treacherous.",
            "Show me your reading skills!"
        ],
        dialogueHelped: [
            "Click click! Impressive!",
            "The canyon path opens for you!"
        ],
        dialogueParty: [
            "Click click! You made it!",
            "The volcano party is hot!",
            "You're an amazing reader!"
        ],
        dialoguePartyCrown: [
            "Click! That crown is stunning!",
            "Alena's friend is here!",
            "Royalty in the desert!"
        ],
        challenges: [
            { question: "Which word means 'prickly plant'?", options: ["Tree", "Flower", "Cactus", "Grass"], correct: 2 },
            { question: "What does 'harsh' mean?", options: ["Gentle", "Rough", "Soft", "Kind"], correct: 1 },
            { question: "Which word means 'to survive'?", options: ["Fail", "Endure", "Quit", "Leave"], correct: 1 }
        ]
    },
    lizard: {
        name: 'Lenny the Lizard',
        color: '#228b22',
        bodyColor: '#32cd32',
        dialogueNotHelped: [
            "Sssalutations, friend!",
            "The oasis awaits beyond!",
            "Answer these to proceed!"
        ],
        dialogueHelped: [
            "Sssplendid work!",
            "The oasis refreshes your path!"
        ],
        dialogueParty: [
            "Sssuperb! You're here!",
            "The volcano party sssizzles!",
            "Congratulationsss!"
        ],
        dialoguePartyCrown: [
            "Sssuch a beautiful crown!",
            "You found Alena's sssecret!",
            "A royal lizard friend!"
        ],
        challenges: [
            { question: "Which word means 'water in the desert'?", options: ["Mirage", "Oasis", "Canyon", "Dune"], correct: 1 },
            { question: "What does 'parched' mean?", options: ["Very thirsty", "Very full", "Very cold", "Very happy"], correct: 0 },
            { question: "Which word means 'something that looks real but isn't'?", options: ["Reality", "Mirage", "Truth", "Fact"], correct: 1 }
        ]
    },
    phoenix: {
        name: 'Fiona the Phoenix',
        color: '#ff4500',
        bodyColor: '#ff6347',
        dialogueNotHelped: [
            "Greetings, brave soul!",
            "The lava fields test the worthy.",
            "Prove your reading power!"
        ],
        dialogueHelped: [
            "Magnificent! You've earned entry!",
            "Welcome to the Volcano Peak!"
        ],
        dialogueParty: [
            "Rise from the ashes, champion!",
            "You've conquered the desert!",
            "The phoenix celebrates you!"
        ],
        dialoguePartyCrown: [
            "A crown fit for a phoenix friend!",
            "Alena chose wisely!",
            "Burn bright, royal reader!"
        ],
        challenges: [
            { question: "What does 'erupt' mean?", options: ["Calm down", "Explode out", "Stay still", "Freeze up"], correct: 1 },
            { question: "Which word means 'melted rock'?", options: ["Ice", "Water", "Lava", "Steam"], correct: 2 },
            { question: "What does 'resilient' mean?", options: ["Weak", "Strong and recovers quickly", "Slow", "Tired"], correct: 1 }
        ]
    },
    // ===== SNOW STAGE NPCs =====
    penguin: {
        name: 'Penny the Penguin',
        color: '#1a1a1a',
        bodyColor: '#ffffff',
        dialogueNotHelped: [
            "Waddle waddle! Hello there!",
            "The frosty fields are ahead!",
            "Help me with these chilly words!"
        ],
        dialogueHelped: [
            "Waddle waddle! Great job!",
            "Slide on through to the caves!"
        ],
        dialogueParty: [
            "Waddle waddle! You made it!",
            "The mountain top party rocks!",
            "You're the coolest reader!"
        ],
        dialoguePartyCrown: [
            "Waddle! That crown is beautiful!",
            "Alena's secret found!",
            "Penguin royalty approves!"
        ],
        challenges: [
            { question: "Which word means 'very cold'?", options: ["Warm", "Frigid", "Hot", "Mild"], correct: 1 },
            { question: "What does 'glacial' mean?", options: ["Fast", "Slow like ice", "Warm", "Friendly"], correct: 1 },
            { question: "Which word means 'a large mass of ice'?", options: ["Pond", "Lake", "Glacier", "Stream"], correct: 2 }
        ]
    },
    polarbear: {
        name: 'Polly the Polar Bear',
        color: '#f0f0f0',
        bodyColor: '#ffffff',
        dialogueNotHelped: [
            "Brrrr! Welcome to the ice caves!",
            "It's cold but cozy here.",
            "Show me your word power!"
        ],
        dialogueHelped: [
            "Brrrr-illiant! Well done!",
            "The frozen lake awaits!"
        ],
        dialogueParty: [
            "Brrrr-avo! You're here!",
            "The summit party is amazing!",
            "You're a reading champion!"
        ],
        dialoguePartyCrown: [
            "Brrrr! What a stunning crown!",
            "Alena's gift shines bright!",
            "Bear hugs for royalty!"
        ],
        challenges: [
            { question: "Which word means 'extremely cold'?", options: ["Tropical", "Arctic", "Warm", "Balmy"], correct: 1 },
            { question: "What does 'hibernate' mean?", options: ["Wake up", "Sleep through winter", "Run fast", "Eat lots"], correct: 1 },
            { question: "Which word means 'a hole for shelter'?", options: ["Tree", "Den", "Sky", "River"], correct: 1 }
        ]
    },
    seal: {
        name: 'Sammy the Seal',
        color: '#4a5568',
        bodyColor: '#718096',
        dialogueNotHelped: [
            "Arf arf! A visitor!",
            "The frozen lake can be crossed!",
            "Help me with these icy words!"
        ],
        dialogueHelped: [
            "Arf arf! Wonderful!",
            "Slide across to the blizzard pass!"
        ],
        dialogueParty: [
            "Arf arf! You conquered the snow!",
            "The mountain celebrates you!",
            "Best reader in the arctic!"
        ],
        dialoguePartyCrown: [
            "Arf! A crown of gold!",
            "Alena's friend is here!",
            "Seal of approval for royalty!"
        ],
        challenges: [
            { question: "Which word means 'frozen water you can walk on'?", options: ["Snow", "Rain", "Ice", "Steam"], correct: 2 },
            { question: "What does 'treacherous' mean?", options: ["Safe", "Dangerous", "Easy", "Fun"], correct: 1 },
            { question: "Which word means 'a strong snowstorm'?", options: ["Sunshine", "Blizzard", "Rainbow", "Breeze"], correct: 1 }
        ]
    },
    yeti: {
        name: 'Yuki the Yeti',
        color: '#e2e8f0',
        bodyColor: '#cbd5e0',
        dialogueNotHelped: [
            "ROAR... I mean, hello friend!",
            "The blizzard pass is harsh.",
            "Only smart readers get through!"
        ],
        dialogueHelped: [
            "ROAR! You did it!",
            "Welcome to the Mountain Top!"
        ],
        dialogueParty: [
            "ROAR! The champion arrives!",
            "You've conquered the snow!",
            "The yeti celebrates you!"
        ],
        dialoguePartyCrown: [
            "ROAR! Such a magnificent crown!",
            "Alena blessed you well!",
            "Yeti bows to royalty!"
        ],
        challenges: [
            { question: "Which word means 'the highest point'?", options: ["Bottom", "Middle", "Summit", "Base"], correct: 2 },
            { question: "What does 'expedition' mean?", options: ["Stay home", "A journey to explore", "Sleep", "Eat dinner"], correct: 1 },
            { question: "Which word means 'very brave'?", options: ["Scared", "Courageous", "Tired", "Lazy"], correct: 1 }
        ]
    },
    // ===== UNDERWATER STAGE NPCs =====
    octopus: {
        name: 'Oscar the Octopus',
        color: '#9333ea',
        bodyColor: '#a855f7',
        dialogueNotHelped: [
            "Bubble bubble! Welcome below!",
            "The ocean depths await!",
            "Help me with these watery words!"
        ],
        dialogueHelped: [
            "Bubble bubble! Amazing!",
            "Swim on to the kelp forest!"
        ],
        dialogueParty: [
            "Bubble bubble! You made it!",
            "The coral reef party splashes!",
            "Eight arms of applause for you!"
        ],
        dialoguePartyCrown: [
            "Bubble! That crown sparkles!",
            "Alena's treasure found!",
            "Ocean royalty indeed!"
        ],
        challenges: [
            { question: "Which word means 'under the water'?", options: ["Above", "Submerged", "Over", "Outside"], correct: 1 },
            { question: "What does 'aquatic' mean?", options: ["Related to land", "Related to water", "Related to air", "Related to fire"], correct: 1 },
            { question: "Which word means 'sea animals with eight arms'?", options: ["Fish", "Whale", "Octopus", "Shark"], correct: 2 }
        ]
    },
    turtle: {
        name: 'Shelly the Sea Turtle',
        color: '#22c55e',
        bodyColor: '#166534',
        dialogueNotHelped: [
            "Slow and steady, little one!",
            "The kelp forest is thick ahead.",
            "Answer wisely to pass through!"
        ],
        dialogueHelped: [
            "Wise choice, young reader!",
            "The deep trench awaits!"
        ],
        dialogueParty: [
            "Slow and steady wins!",
            "You reached the coral reef!",
            "Ancient turtle approves!"
        ],
        dialoguePartyCrown: [
            "That crown is timeless!",
            "Alena's wisdom shines!",
            "Sea turtle royalty salutes!"
        ],
        challenges: [
            { question: "Which word means 'see-through'?", options: ["Opaque", "Transparent", "Dark", "Cloudy"], correct: 1 },
            { question: "What does 'current' mean in the ocean?", options: ["Old", "A flow of water", "Still", "Dry"], correct: 1 },
            { question: "Which word means 'to swim smoothly'?", options: ["Sink", "Glide", "Fall", "Jump"], correct: 1 }
        ]
    },
    dolphin: {
        name: 'Danny the Dolphin',
        color: '#60a5fa',
        bodyColor: '#93c5fd',
        dialogueNotHelped: [
            "Click click! Hello friend!",
            "The deep trench is mysterious.",
            "Smart readers can explore it!"
        ],
        dialogueHelped: [
            "Click click! Brilliant!",
            "Dive to the sunken ship!"
        ],
        dialogueParty: [
            "Click click! Champion diver!",
            "The coral reef welcomes you!",
            "Dolphin flips for you!"
        ],
        dialoguePartyCrown: [
            "Click! A golden crown!",
            "Alena's friend swims free!",
            "Dolphin royalty approved!"
        ],
        challenges: [
            { question: "Which word means 'very deep'?", options: ["Shallow", "Profound", "Surface", "Top"], correct: 1 },
            { question: "What does 'navigate' mean?", options: ["Get lost", "Find your way", "Stand still", "Sleep"], correct: 1 },
            { question: "Which word means 'something valuable found'?", options: ["Trash", "Garbage", "Treasure", "Waste"], correct: 2 }
        ]
    },
    mermaid: {
        name: 'Marina the Mermaid',
        color: '#06b6d4',
        bodyColor: '#22d3ee',
        dialogueNotHelped: [
            "Greetings, surface dweller!",
            "The sunken ship holds secrets.",
            "Prove worthy with your words!"
        ],
        dialogueHelped: [
            "Splendid! You've earned passage!",
            "Welcome to the Coral Reef!"
        ],
        dialogueParty: [
            "Welcome to the coral kingdom!",
            "You've conquered all the oceans!",
            "The seas celebrate you!"
        ],
        dialoguePartyCrown: [
            "A crown beneath the waves!",
            "Alena's blessing crosses realms!",
            "True ocean royalty at last!"
        ],
        challenges: [
            { question: "Which word means 'a ship that sank'?", options: ["Sailboat", "Shipwreck", "Canoe", "Raft"], correct: 1 },
            { question: "What does 'magnificent' mean?", options: ["Ugly", "Small", "Beautiful and grand", "Boring"], correct: 2 },
            { question: "Which word means 'the end of a journey'?", options: ["Start", "Middle", "Beginning", "Destination"], correct: 3 }
        ]
    }
};

// ===== CANVAS & STATE =====
let canvas, ctx;
let tiles = [];
let currentNPC = null;
let partyNPCs = []; // Multiple NPCs for party level

// ===== INPUT =====
const keys = { up: false, down: false, left: false, right: false };

// ===== DIALOGUE STATE =====
let dialogueActive = false;
let currentDialogue = [];
let dialogueIndex = 0;
let activeNPC = null;
let challengeActive = false;
let currentChallengeIndex = 0;
let feedbackActive = false;
let secondChanceUsed = false; // Track if player already got a second chance for this question

// ===== DOM ELEMENTS =====
let elements = {};

// ===== INITIALIZATION =====
function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    ctx.imageSmoothingEnabled = false;

    elements = {
        startScreen: document.getElementById('start-screen'),
        gameScreen: document.getElementById('game-screen'),
        completeScreen: document.getElementById('complete-screen'),
        newGameBtn: document.getElementById('new-game-btn'),
        continueBtn: document.getElementById('continue-btn'),
        nameContainer: document.getElementById('name-container'),
        playerNameInput: document.getElementById('player-name'),
        customizeBtn: document.getElementById('customize-btn'),
        customizeContainer: document.getElementById('customize-container'),
        startAdventureBtn: document.getElementById('start-adventure-btn'),
        previewCanvas: document.getElementById('preview-canvas'),
        skinOptions: document.getElementById('skin-options'),
        hairOptions: document.getElementById('hair-options'),
        hairstyleOptions: document.getElementById('hairstyle-options'),
        shirtOptions: document.getElementById('shirt-options'),
        pantsOptions: document.getElementById('pants-options'),
        hudPortrait: document.getElementById('hud-portrait'),
        playerNameDisplay: document.getElementById('player-name-display'),
        starCount: document.getElementById('star-count'),
        currentAreaDisplay: document.getElementById('current-area'),
        timeDisplay: document.getElementById('time-display'),
        dayDisplay: document.getElementById('day-display'),
        dialogueBox: document.getElementById('dialogue-box'),
        dialoguePortrait: document.getElementById('dialogue-portrait'),
        dialogueSpeaker: document.getElementById('dialogue-speaker'),
        dialogueText: document.getElementById('dialogue-text'),
        challengeBox: document.getElementById('challenge-box'),
        challengePortrait: document.getElementById('challenge-portrait'),
        challengeSpeaker: document.getElementById('challenge-speaker'),
        challengeQuestion: document.getElementById('challenge-question'),
        challengeTarget: document.getElementById('challenge-target'),
        challengeOptions: document.getElementById('challenge-options'),
        feedbackBox: document.getElementById('feedback-box'),
        feedbackIcon: document.getElementById('feedback-icon'),
        feedbackMessage: document.getElementById('feedback-message'),
        feedbackReward: document.getElementById('feedback-reward'),
        areaTransition: document.getElementById('area-transition'),
        areaName: document.getElementById('area-name'),
        winnerName: document.getElementById('winner-name'),
        finalStars: document.getElementById('final-stars'),
        certificateName: document.getElementById('certificate-name'),
        playAgainBtn: document.getElementById('play-again-btn')
    };

    if (loadGame()) {
        elements.continueBtn.style.display = 'block';
    }

    // Event listeners
    elements.newGameBtn.addEventListener('click', startNewGame);
    elements.continueBtn.addEventListener('click', continueGame);
    elements.customizeBtn.addEventListener('click', showCustomization);
    if (elements.startAdventureBtn) {
        elements.startAdventureBtn.addEventListener('click', beginAdventure);
    }
    elements.playAgainBtn.addEventListener('click', resetGame);
    elements.playerNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') showCustomization();
    });
    elements.playerNameInput.style.borderColor = '';

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    initCustomization();
}

// ===== SAVE/LOAD =====
function saveGame() {
    localStorage.setItem('magicForestSave', JSON.stringify(gameState));
}

function loadGame() {
    const saved = localStorage.getItem('magicForestSave');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            // Only allow continue if there's a valid player name, game isn't complete,
            // and the player has actually started playing (has a position)
            if (data.playerName && !data.gameComplete && data.playerX !== undefined) {
                gameState = data;
                return true;
            }
        } catch (e) {
            // Invalid save data, ignore it
            localStorage.removeItem('magicForestSave');
        }
    }
    return false;
}

function resetGame() {
    localStorage.removeItem('magicForestSave');
    gameState = {
        playerName: '',
        stars: 0,
        currentLevel: 0,
        npcsHelped: [],
        gameComplete: false,
        playerX: 0,
        playerY: 0,
        playerDirection: 'down',
        playerFrame: 0,
        isWalking: false,
        inSecretWoods: false,
        hasCrown: false,
        isAlenaMode: false,
        skinColor: '#ffdbac',
        hairColor: '#8b4513',
        hairStyle: 'short',
        shirtColor: '#3b82f6',
        pantsColor: '#1e40af'
    };
    elements.completeScreen.style.display = 'none';
    elements.startScreen.style.display = 'flex';
    elements.newGameBtn.style.display = 'block';
    elements.continueBtn.style.display = 'none';
    elements.nameContainer.style.display = 'none';
    elements.customizeContainer.style.display = 'none';
}

// ===== GAME START =====
function startNewGame() {
    resetGame();
    elements.newGameBtn.style.display = 'none';
    elements.continueBtn.style.display = 'none';
    elements.nameContainer.style.display = 'block';
    elements.playerNameInput.focus();
}

function continueGame() {
    elements.startScreen.style.display = 'none';
    elements.gameScreen.style.display = 'flex';
    loadLevel(gameState.currentLevel);
    updateHUD();
    requestAnimationFrame(gameLoop);
}

function beginAdventure() {
    const name = elements.playerNameInput.value.trim();
    if (!name) {
        elements.playerNameInput.style.borderColor = '#ff6b35';
        return;
    }
    
    gameState.playerName = name;
    gameState.playerX = 7 * SCALED_TILE;
    gameState.playerY = 20 * SCALED_TILE;
    
    // Secret cheat: If name is "Alena", enable special mode
    if (name.toLowerCase() === 'alena') {
        gameState.hasCrown = true;
        // Unlock all NPCs in all stages
        gameState.npcsHelped = [
            // Forest stage
            'deer', 'frog', 'swan', 'hedgehog', 'alena',
            // Desert stage
            'snake', 'scorpion', 'lizard', 'phoenix',
            // Snow stage
            'penguin', 'polarbear', 'seal', 'yeti',
            // Underwater stage
            'octopus', 'turtle', 'dolphin', 'mermaid'
        ];
        gameState.isAlenaMode = true;
        // Set Alena's look
        gameState.skinColor = '#ffdbac';
        gameState.hairColor = '#8b4513';
        gameState.hairStyle = 'long';
        gameState.shirtColor = '#9333ea'; // Purple dress color
        gameState.pantsColor = '#9333ea';
    }
    
    saveGame();
    
    elements.startScreen.style.display = 'none';
    elements.gameScreen.style.display = 'flex';
    
    loadLevel(gameState.currentLevel);
    updateHUD();
    requestAnimationFrame(gameLoop);
}

// ===== CUSTOMIZATION =====
function initCustomization() {
    createColorButtons(elements.skinOptions, skinColors, 'skin');
    createColorButtons(elements.hairOptions, hairColors, 'hair');
    createStyleButtons(elements.hairstyleOptions, hairStyles, 'hairstyle');
    createColorButtons(elements.shirtOptions, shirtColors, 'shirt');
    createColorButtons(elements.pantsOptions, pantsColors, 'pants');
}

function createColorButtons(container, colors, type) {
    if (!container) return;
    container.innerHTML = '';
    
    colors.forEach((color, index) => {
        const btn = document.createElement('button');
        btn.className = 'color-btn';
        btn.style.backgroundColor = color;
        btn.dataset.color = color;
        btn.dataset.type = type;
        if (index === 0) btn.classList.add('selected');
        btn.addEventListener('click', () => selectColor(type, color, btn));
        container.appendChild(btn);
    });
}

function createStyleButtons(container, styles, type) {
    if (!container) return;
    container.innerHTML = '';
    
    const styleNames = {
        'short': 'Short',
        'medium': 'Medium',
        'long': 'Long',
        'spiky': 'Spiky',
        'curly': 'Curly',
        'ponytail': 'Ponytail',
        'pigtails': 'Pigtails',
        'mohawk': 'Mohawk'
    };
    
    styles.forEach((style, index) => {
        const btn = document.createElement('button');
        btn.className = 'style-btn';
        btn.textContent = styleNames[style] || style;
        btn.dataset.style = style;
        btn.dataset.type = type;
        if (index === 0) btn.classList.add('selected');
        btn.addEventListener('click', () => selectStyle(type, style, btn));
        container.appendChild(btn);
    });
}

function selectStyle(type, style, btn) {
    if (type === 'hairstyle') {
        gameState.hairStyle = style;
    }
    
    const container = btn.parentElement;
    container.querySelectorAll('.style-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    
    updateCharacterPreview();
}

function selectColor(type, color, btn) {
    switch (type) {
        case 'skin': gameState.skinColor = color; break;
        case 'hair': gameState.hairColor = color; break;
        case 'shirt': gameState.shirtColor = color; break;
        case 'pants': gameState.pantsColor = color; break;
    }
    
    const container = btn.parentElement;
    container.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    
    updateCharacterPreview();
}

function showCustomization() {
    const name = elements.playerNameInput.value.trim();
    if (!name) {
        elements.playerNameInput.style.borderColor = '#ff6b35';
        return;
    }
    
    gameState.playerName = name;
    
    // If name is Alena, skip customization and start directly
    if (name.toLowerCase() === 'alena') {
        beginAdventure();
        return;
    }
    
    elements.nameContainer.style.display = 'none';
    elements.customizeContainer.style.display = 'block';
    
    // Reset color selections to match gameState
    updateColorSelections();
    updateCharacterPreview();
}

function updateColorSelections() {
    // Update skin color selection
    if (elements.skinOptions) {
        elements.skinOptions.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.color === gameState.skinColor);
        });
    }
    // Update hair color selection
    if (elements.hairOptions) {
        elements.hairOptions.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.color === gameState.hairColor);
        });
    }
    // Update hair style selection
    if (elements.hairstyleOptions) {
        elements.hairstyleOptions.querySelectorAll('.style-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.style === gameState.hairStyle);
        });
    }
    // Update shirt color selection
    if (elements.shirtOptions) {
        elements.shirtOptions.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.color === gameState.shirtColor);
        });
    }
    // Update pants color selection
    if (elements.pantsOptions) {
        elements.pantsOptions.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.color === gameState.pantsColor);
        });
    }
}

function updateCharacterPreview() {
    const canvas = elements.previewCanvas;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, 64, 80);
    
    const x = 16, y = 14;
    
    // Draw hair behind head for long styles
    ctx.fillStyle = gameState.hairColor;
    if (gameState.hairStyle === 'long') {
        ctx.fillRect(x - 2, y + 4, 36, 50);
    } else if (gameState.hairStyle === 'ponytail') {
        ctx.fillRect(x + 28, y + 8, 8, 30);
    } else if (gameState.hairStyle === 'pigtails') {
        ctx.fillRect(x - 6, y + 8, 8, 28);
        ctx.fillRect(x + 30, y + 8, 8, 28);
    }
    
    // Legs
    ctx.fillStyle = gameState.pantsColor;
    ctx.fillRect(x + 4, y + 48, 10, 16);
    ctx.fillRect(x + 18, y + 48, 10, 16);
    
    // Body
    ctx.fillStyle = gameState.shirtColor;
    ctx.fillRect(x + 2, y + 26, 28, 24);
    
    // Arms
    ctx.fillStyle = gameState.skinColor;
    ctx.fillRect(x - 4, y + 28, 10, 18);
    ctx.fillRect(x + 26, y + 28, 10, 18);
    
    // Head
    ctx.fillStyle = gameState.skinColor;
    ctx.fillRect(x + 2, y + 4, 28, 24);
    
    // Hair based on style
    ctx.fillStyle = gameState.hairColor;
    switch (gameState.hairStyle) {
        case 'short':
            ctx.fillRect(x + 2, y, 28, 12);
            ctx.fillRect(x - 2, y + 6, 6, 10);
            ctx.fillRect(x + 28, y + 6, 6, 10);
            break;
        case 'medium':
            ctx.fillRect(x + 2, y - 2, 28, 14);
            ctx.fillRect(x - 4, y + 4, 8, 18);
            ctx.fillRect(x + 28, y + 4, 8, 18);
            break;
        case 'long':
            ctx.fillRect(x, y - 2, 32, 16);
            ctx.fillRect(x - 4, y + 4, 8, 24);
            ctx.fillRect(x + 28, y + 4, 8, 24);
            break;
        case 'spiky':
            ctx.fillRect(x + 2, y + 2, 28, 10);
            ctx.fillRect(x + 4, y - 6, 6, 12);
            ctx.fillRect(x + 12, y - 10, 8, 16);
            ctx.fillRect(x + 22, y - 6, 6, 12);
            ctx.fillRect(x - 2, y + 6, 6, 8);
            ctx.fillRect(x + 28, y + 6, 6, 8);
            break;
        case 'curly':
            ctx.fillRect(x, y - 2, 32, 14);
            ctx.fillRect(x - 4, y + 2, 8, 18);
            ctx.fillRect(x + 28, y + 2, 8, 18);
            // Curly bumps
            ctx.fillRect(x - 6, y + 6, 6, 6);
            ctx.fillRect(x + 32, y + 6, 6, 6);
            ctx.fillRect(x - 4, y + 14, 6, 6);
            ctx.fillRect(x + 30, y + 14, 6, 6);
            ctx.fillRect(x + 4, y - 6, 6, 6);
            ctx.fillRect(x + 22, y - 6, 6, 6);
            break;
        case 'ponytail':
            ctx.fillRect(x + 2, y, 28, 12);
            ctx.fillRect(x - 2, y + 6, 6, 10);
            ctx.fillRect(x + 28, y + 6, 6, 10);
            // Ponytail
            ctx.fillRect(x + 26, y + 4, 10, 8);
            break;
        case 'pigtails':
            ctx.fillRect(x + 2, y, 28, 12);
            ctx.fillRect(x - 2, y + 6, 6, 10);
            ctx.fillRect(x + 28, y + 6, 6, 10);
            // Pigtail ties
            ctx.fillRect(x - 8, y + 4, 10, 8);
            ctx.fillRect(x + 30, y + 4, 10, 8);
            break;
        case 'mohawk':
            ctx.fillRect(x + 12, y - 10, 8, 22);
            ctx.fillRect(x + 10, y - 6, 12, 4);
            ctx.fillRect(x + 8, y, 16, 8);
            break;
    }
    
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 8, y + 14, 5, 5);
    ctx.fillRect(x + 19, y + 14, 5, 5);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 9, y + 15, 2, 2);
    ctx.fillRect(x + 20, y + 15, 2, 2);
    
    // Crown if player has it
    if (gameState.hasCrown) {
        const crownY = (gameState.hairStyle === 'spiky' || gameState.hairStyle === 'mohawk') ? y - 16 : y - 8;
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(x, crownY, 32, 8);
        ctx.fillRect(x + 2, crownY - 6, 8, 8);
        ctx.fillRect(x + 12, crownY - 10, 8, 12);
        ctx.fillRect(x + 22, crownY - 6, 8, 8);
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(x + 14, crownY - 6, 4, 4);
    }
}

// ===== LEVEL MANAGEMENT =====
function loadLevel(levelIndex) {
    gameState.currentLevel = levelIndex;
    gameState.inSecretWoods = false;
    
    const level = levels[levelIndex];
    
    // Initialize tiles
    tiles = [];
    for (let y = 0; y < MAP_HEIGHT; y++) {
        tiles[y] = [];
        for (let x = 0; x < MAP_WIDTH; x++) {
            tiles[y][x] = TILES.GRASS;
        }
    }
    
    // Generate level
    level.generate(tiles);
    
    // Set gate state
    if (level.gateY >= 0) {
        const npcHelped = level.npc && gameState.npcsHelped.includes(level.npc.id);
        tiles[level.gateY][7] = npcHelped ? TILES.GATE_OPEN : TILES.GATE_CLOSED;
    }
    
    // Set bridge state for levels with bridgeY (Swan Lake, Lava Fields, Blizzard Pass, Sunken Ship)
    if (level.bridgeY !== undefined) {
        const npcHelped = level.npc && gameState.npcsHelped.includes(level.npc.id);
        if (npcHelped) {
            // Determine bridge tile type based on stage
            let bridgeTile = TILES.BRIDGE;
            if (level.stage === 'snow') {
                bridgeTile = TILES.ICE_BRIDGE;
            }
            // Build bridge across the hazard
            for (let by = 4; by < 14; by++) {
                tiles[by][7] = bridgeTile;
            }
        }
    }
    
    // Set current NPC or party NPCs
    if (level.isParty && level.partyNPCs) {
        currentNPC = null;
        partyNPCs = level.partyNPCs.map(npc => ({
            ...npc,
            pixelX: npc.x * SCALED_TILE,
            pixelY: npc.y * SCALED_TILE
        }));
    } else {
        partyNPCs = [];
        currentNPC = level.npc ? {
            ...level.npc,
            pixelX: level.npc.x * SCALED_TILE,
            pixelY: level.npc.y * SCALED_TILE
        } : null;
    }
    
    elements.currentAreaDisplay.textContent = level.name;
    saveGame();
}

function loadSecretWoods() {
    gameState.inSecretWoods = true;
    
    // Initialize tiles
    tiles = [];
    for (let y = 0; y < MAP_HEIGHT; y++) {
        tiles[y] = [];
        for (let x = 0; x < MAP_WIDTH; x++) {
            tiles[y][x] = TILES.GRASS;
        }
    }
    
    // Generate secret woods
    secretWoods.generate(tiles);
    
    // Set current NPC (the owl)
    currentNPC = secretWoods.npc ? {
        ...secretWoods.npc,
        pixelX: secretWoods.npc.x * SCALED_TILE,
        pixelY: secretWoods.npc.y * SCALED_TILE
    } : null;
    
    elements.currentAreaDisplay.textContent = secretWoods.name;
    saveGame();
}

function goToNextLevel() {
    if (gameState.currentLevel >= levels.length - 1) {
        // Game complete!
        gameState.gameComplete = true;
        saveGame();
        showGameComplete();
        return;
    }
    
    gameState.currentLevel++;
    gameState.playerY = (MAP_HEIGHT - 3) * SCALED_TILE;
    loadLevel(gameState.currentLevel);
    saveGame();
}

// ===== INPUT HANDLING =====
function handleKeyDown(e) {
    // Don't intercept when typing
    if (document.activeElement.tagName === 'INPUT') {
        if (e.key === 'Enter') {
            e.preventDefault();
            showCustomization();
        }
        return;
    }
    
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { keys.up = true; e.preventDefault(); }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { keys.down = true; e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; e.preventDefault(); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; e.preventDefault(); }
    
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleInteract();
    }
    
}

function handleKeyUp(e) {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
}

function handleInteract() {
    if (feedbackActive) {
        closeFeedback();
        return;
    }
    
    if (challengeActive) return;
    
    if (dialogueActive) {
        advanceDialogue();
        return;
    }
    
    // Check for party NPCs first
    const nearbyPartyNPC = getNearbyPartyNPC();
    if (nearbyPartyNPC) {
        startPartyDialogue(nearbyPartyNPC);
        return;
    }
    
    // Check for NPC
    if (currentNPC && isNearNPC()) {
        startDialogue();
    }
}

function startPartyDialogue(npc) {
    activeNPC = npc;
    const data = npcData[npc.id];
    
    // Use special crown dialogue if player has the crown
    if (gameState.hasCrown && data.dialoguePartyCrown) {
        currentDialogue = data.dialoguePartyCrown;
    } else {
        currentDialogue = data.dialogueParty || ["Congratulations!"];
    }
    dialogueIndex = 0;
    dialogueActive = true;
    
    renderPortrait(npc.id, elements.dialoguePortrait);
    showDialogueBox(data.name, currentDialogue[0]);
}


// ===== NPC INTERACTION =====
function isNearNPC() {
    if (!currentNPC) return false;
    
    const playerCenterX = gameState.playerX + SCALED_TILE / 2;
    const playerCenterY = gameState.playerY + SCALED_TILE / 2;
    const npcCenterX = currentNPC.pixelX + SCALED_TILE / 2;
    const npcCenterY = currentNPC.pixelY + SCALED_TILE / 2;
    
    const dist = Math.sqrt(
        Math.pow(playerCenterX - npcCenterX, 2) + 
        Math.pow(playerCenterY - npcCenterY, 2)
    );
    
    return dist < SCALED_TILE * 2;
}

function getNearbyPartyNPC() {
    if (partyNPCs.length === 0) return null;
    
    const playerCenterX = gameState.playerX + SCALED_TILE / 2;
    const playerCenterY = gameState.playerY + SCALED_TILE / 2;
    
    for (const npc of partyNPCs) {
        const npcCenterX = npc.pixelX + SCALED_TILE / 2;
        const npcCenterY = npc.pixelY + SCALED_TILE / 2;
        
        const dist = Math.sqrt(
            Math.pow(playerCenterX - npcCenterX, 2) + 
            Math.pow(playerCenterY - npcCenterY, 2)
        );
        
        if (dist < SCALED_TILE * 2) {
            return npc;
        }
    }
    return null;
}

function startDialogue() {
    activeNPC = currentNPC;
    const data = npcData[currentNPC.id];
    const helped = gameState.npcsHelped.includes(currentNPC.id);
    
    currentDialogue = helped ? data.dialogueHelped : data.dialogueNotHelped;
    dialogueIndex = 0;
    dialogueActive = true;
    
    renderPortrait(currentNPC.id, elements.dialoguePortrait);
    showDialogueBox(data.name, currentDialogue[0]);
}

function showDialogueBox(speaker, text) {
    elements.dialogueSpeaker.textContent = speaker;
    elements.dialogueText.textContent = text;
    elements.dialogueBox.style.display = 'flex';
}

function advanceDialogue() {
    dialogueIndex++;
    
    if (dialogueIndex >= currentDialogue.length) {
        elements.dialogueBox.style.display = 'none';
        dialogueActive = false;
        
        // Check if this is a party NPC (no challenges, just dialogue)
        const isPartyNPC = partyNPCs.some(npc => npc.id === activeNPC?.id);
        if (isPartyNPC) {
            activeNPC = null;
            return;
        }
        
        if (activeNPC && !gameState.npcsHelped.includes(activeNPC.id)) {
            const data = npcData[activeNPC.id];
            
            currentChallengeIndex = 0;
            startChallenge();
        } else {
            activeNPC = null;
        }
        return;
    }
    
    const data = npcData[activeNPC.id];
    showDialogueBox(data.name, currentDialogue[dialogueIndex]);
}

// ===== CHALLENGES =====
function startChallenge() {
    const data = npcData[activeNPC.id];
    secondChanceUsed = false; // Reset second chance for each new question
    
    if (currentChallengeIndex >= data.challenges.length) {
        // All challenges complete!
        gameState.npcsHelped.push(activeNPC.id);
        
        // Special case: Alena gives crown instead of opening gate
        if (activeNPC.id === 'alena') {
            gameState.hasCrown = true;
            saveGame();
            updateHUDPortrait();
            
            currentDialogue = data.dialogueHelped;
            dialogueIndex = 0;
            dialogueActive = true;
            renderPortrait(activeNPC.id, elements.dialoguePortrait);
            showDialogueBox(data.name, currentDialogue[0]);
            return;
        }
        
        // Open the gate or build bridge
        const level = levels[gameState.currentLevel];
        if (level.gateY >= 0) {
            tiles[level.gateY][7] = TILES.GATE_OPEN;
        }
        
        // Build bridge for levels with bridgeY
        if (level.bridgeY !== undefined) {
            // Determine bridge tile type based on stage
            let bridgeTile = TILES.BRIDGE;
            if (level.stage === 'snow') {
                bridgeTile = TILES.ICE_BRIDGE;
            }
            for (let by = 4; by < 14; by++) {
                tiles[by][7] = bridgeTile;
            }
        }
        
        saveGame();
        
        currentDialogue = data.dialogueHelped;
        dialogueIndex = 0;
        dialogueActive = true;
        renderPortrait(activeNPC.id, elements.dialoguePortrait);
        showDialogueBox(data.name, currentDialogue[0]);
        return;
    }
    
    const challenge = data.challenges[currentChallengeIndex];
    challengeActive = true;
    
    renderPortrait(activeNPC.id, elements.challengePortrait);
    elements.challengeSpeaker.textContent = data.name;
    elements.challengeQuestion.textContent = challenge.question;
    elements.challengeTarget.style.display = 'none';
    
    elements.challengeOptions.innerHTML = '';
    challenge.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'challenge-option';
        btn.textContent = option;
        btn.addEventListener('click', () => handleChallengeAnswer(index, challenge.correct));
        elements.challengeOptions.appendChild(btn);
    });
    
    elements.challengeBox.style.display = 'block';
}

function handleChallengeAnswer(selected, correct) {
    const buttons = elements.challengeOptions.querySelectorAll('.challenge-option');
    
    // If correct is -1, all answers are correct (used for Alena's fun question)
    const isCorrect = correct === -1 || selected === correct;
    
    // If wrong and haven't used second chance yet, give another try
    if (!isCorrect && !secondChanceUsed) {
        secondChanceUsed = true;
        buttons[selected].classList.add('incorrect');
        buttons[selected].classList.add('disabled');
        
        // Show "Try Again" feedback briefly
        showSecondChanceFeedback();
        return;
    }
    
    // Disable all buttons
    buttons.forEach(btn => btn.classList.add('disabled'));
    
    buttons[selected].classList.add(isCorrect ? 'correct' : 'incorrect');
    if (!isCorrect && correct >= 0) buttons[correct].classList.add('correct');
    
    // Check if this is the last challenge for Alena (crown reward)
    const isAlenaFinal = activeNPC && activeNPC.id === 'alena' && 
                         isCorrect && 
                         currentChallengeIndex >= npcData.alena.challenges.length - 1;
    
    if (isCorrect && !isAlenaFinal) {
        gameState.stars++;
        updateHUD();
        saveGame();
    }
    
    // Reset second chance for next question
    secondChanceUsed = false;
    
    // Show green/red highlight, then show feedback, then auto-advance
    setTimeout(() => {
        elements.challengeBox.style.display = 'none';
        challengeActive = false;
        showFeedback(isCorrect, isAlenaFinal);
        
        // Auto-advance after showing feedback (faster for correct answers)
        setTimeout(() => {
            if (feedbackActive) {
                closeFeedback();
            }
        }, isCorrect ? 500 : 1200);
    }, isCorrect ? 400 : 800);
}

function showSecondChanceFeedback() {
    // Brief "Try Again" message that doesn't block the challenge
    const tryAgainDiv = document.createElement('div');
    tryAgainDiv.id = 'try-again-message';
    tryAgainDiv.innerHTML = '<span style="color: #ffd700; font-size: 18px;">Try Again!</span>';
    tryAgainDiv.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); padding: 15px 25px; border-radius: 10px; border: 3px solid #ffd700; z-index: 1000;';
    elements.challengeBox.appendChild(tryAgainDiv);
    
    setTimeout(() => {
        if (tryAgainDiv.parentNode) {
            tryAgainDiv.parentNode.removeChild(tryAgainDiv);
        }
    }, 800);
}

function showFeedback(success, isAlenaReward = false) {
    feedbackActive = true;
    
    if (isAlenaReward) {
        // Show pixel art crown
        elements.feedbackIcon.innerHTML = '';
        const crownCanvas = document.createElement('canvas');
        crownCanvas.width = 32;
        crownCanvas.height = 24;
        crownCanvas.style.imageRendering = 'pixelated';
        crownCanvas.style.width = '64px';
        crownCanvas.style.height = '48px';
        const cCtx = crownCanvas.getContext('2d');
        cCtx.imageSmoothingEnabled = false;
        // Draw pixel crown
        cCtx.fillStyle = '#ffd700';
        cCtx.fillRect(2, 12, 28, 10);
        cCtx.fillRect(4, 4, 8, 12);
        cCtx.fillRect(12, 0, 8, 16);
        cCtx.fillRect(20, 4, 8, 12);
        // Jewels
        cCtx.fillStyle = '#ff0000';
        cCtx.fillRect(14, 6, 4, 4);
        cCtx.fillStyle = '#00bfff';
        cCtx.fillRect(6, 8, 4, 4);
        cCtx.fillRect(22, 8, 4, 4);
        elements.feedbackIcon.appendChild(crownCanvas);
        elements.feedbackMessage.textContent = 'You got a Crown!';
        elements.feedbackReward.textContent = 'A royal reward!';
    } else if (success) {
        elements.feedbackIcon.innerHTML = '';
        elements.feedbackIcon.textContent = '★';
        elements.feedbackIcon.style.color = '#ffd700';
        elements.feedbackMessage.textContent = ['Great job!', 'Correct!', 'Well done!', 'Excellent!'][Math.floor(Math.random() * 4)];
        elements.feedbackReward.textContent = '+1 Star';
    } else {
        elements.feedbackIcon.innerHTML = '';
        elements.feedbackIcon.textContent = '♥';
        elements.feedbackIcon.style.color = '#ff6b6b';
        elements.feedbackMessage.textContent = ['Keep trying!', 'Almost!', 'Good effort!'][Math.floor(Math.random() * 3)];
        elements.feedbackReward.textContent = '';
    }
    
    elements.feedbackBox.style.display = 'block';
}

function closeFeedback() {
    elements.feedbackBox.style.display = 'none';
    feedbackActive = false;
    currentChallengeIndex++;
    startChallenge();
}

// ===== GAME COMPLETION =====
function showGameComplete() {
    elements.gameScreen.style.display = 'none';
    elements.completeScreen.style.display = 'flex';
    elements.winnerName.textContent = gameState.playerName;
    elements.finalStars.textContent = gameState.stars;
    elements.certificateName.textContent = gameState.playerName;
}

// ===== UPDATE HUD =====
function updateHUD() {
    elements.playerNameDisplay.textContent = gameState.playerName;
    elements.starCount.textContent = gameState.stars;
    updateHUDPortrait();
    
    // Hide time display (not using time system anymore)
    if (elements.timeDisplay) elements.timeDisplay.style.display = 'none';
    if (elements.dayDisplay) elements.dayDisplay.style.display = 'none';
}

function updateHUDPortrait() {
    const container = elements.hudPortrait;
    if (!container) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 24;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    const isTallHair = gameState.hairStyle === 'spiky' || gameState.hairStyle === 'mohawk';
    const yOffset = gameState.hasCrown ? (isTallHair ? 8 : 5) : (isTallHair ? 4 : 0);
    const xOffset = 2;
    
    // Hair behind for long styles
    ctx.fillStyle = gameState.hairColor;
    if (gameState.hairStyle === 'long') {
        ctx.fillRect(xOffset, 4 + yOffset, 16, 16);
    } else if (gameState.hairStyle === 'pigtails') {
        ctx.fillRect(xOffset - 2, 4 + yOffset, 4, 12);
        ctx.fillRect(xOffset + 14, 4 + yOffset, 4, 12);
    }
    
    // Face
    ctx.fillStyle = gameState.skinColor;
    ctx.fillRect(xOffset + 2, 4 + yOffset, 12, 10);
    
    // Hair based on style
    ctx.fillStyle = gameState.hairColor;
    switch (gameState.hairStyle) {
        case 'short':
            ctx.fillRect(xOffset + 2, 1 + yOffset, 12, 5);
            ctx.fillRect(xOffset, 4 + yOffset, 3, 4);
            ctx.fillRect(xOffset + 13, 4 + yOffset, 3, 4);
            break;
        case 'medium':
            ctx.fillRect(xOffset + 1, yOffset, 14, 6);
            ctx.fillRect(xOffset - 1, 3 + yOffset, 4, 8);
            ctx.fillRect(xOffset + 13, 3 + yOffset, 4, 8);
            break;
        case 'long':
            ctx.fillRect(xOffset + 1, yOffset, 14, 6);
            ctx.fillRect(xOffset - 1, 3 + yOffset, 4, 12);
            ctx.fillRect(xOffset + 13, 3 + yOffset, 4, 12);
            break;
        case 'spiky':
            ctx.fillRect(xOffset + 2, 2 + yOffset, 12, 4);
            ctx.fillRect(xOffset + 4, yOffset - 2, 3, 5);
            ctx.fillRect(xOffset + 7, yOffset - 4, 3, 7);
            ctx.fillRect(xOffset + 10, yOffset - 2, 3, 5);
            break;
        case 'curly':
            ctx.fillRect(xOffset + 1, yOffset, 14, 6);
            ctx.fillRect(xOffset - 2, 2 + yOffset, 4, 8);
            ctx.fillRect(xOffset + 14, 2 + yOffset, 4, 8);
            ctx.fillRect(xOffset, 8 + yOffset, 3, 3);
            ctx.fillRect(xOffset + 13, 8 + yOffset, 3, 3);
            break;
        case 'ponytail':
            ctx.fillRect(xOffset + 2, 1 + yOffset, 12, 5);
            ctx.fillRect(xOffset, 4 + yOffset, 3, 4);
            ctx.fillRect(xOffset + 13, 4 + yOffset, 5, 10);
            break;
        case 'pigtails':
            ctx.fillRect(xOffset + 2, 1 + yOffset, 12, 5);
            ctx.fillRect(xOffset - 2, 3 + yOffset, 5, 4);
            ctx.fillRect(xOffset + 13, 3 + yOffset, 5, 4);
            break;
        case 'mohawk':
            ctx.fillRect(xOffset + 6, yOffset - 3, 4, 10);
            ctx.fillRect(xOffset + 5, yOffset + 2, 6, 4);
            break;
    }
    
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(xOffset + 4, 8 + yOffset, 2, 2);
    ctx.fillRect(xOffset + 10, 8 + yOffset, 2, 2);
    
    // Shirt
    ctx.fillStyle = gameState.shirtColor;
    ctx.fillRect(xOffset + 2, 13 + yOffset, 12, 4);
    
    // Crown if player has it
    if (gameState.hasCrown) {
        const crownY = isTallHair ? yOffset - 6 : yOffset - 3;
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(xOffset + 1, crownY, 14, 3);
        ctx.fillRect(xOffset + 2, crownY - 2, 3, 4);
        ctx.fillRect(xOffset + 7, crownY - 3, 3, 5);
        ctx.fillRect(xOffset + 11, crownY - 2, 3, 4);
    }
    
    container.innerHTML = '';
    container.appendChild(canvas);
}

// ===== PORTRAIT RENDERING =====
function renderPortrait(npcId, targetElement) {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 64;
    pCanvas.height = 64;
    pCanvas.style.imageRendering = 'pixelated';
    const pCtx = pCanvas.getContext('2d');
    pCtx.imageSmoothingEnabled = false;
    
    const data = npcData[npcId];
    
    pCtx.fillStyle = '#1a1a2e';
    pCtx.fillRect(0, 0, 64, 64);
    
    switch (npcId) {
        case 'deer':
            pCtx.fillStyle = data.color;
            pCtx.fillRect(16, 20, 32, 28);
            pCtx.fillRect(10, 16, 10, 14);
            pCtx.fillRect(44, 16, 10, 14);
            pCtx.fillStyle = '#ffdbac';
            pCtx.fillRect(13, 20, 4, 8);
            pCtx.fillRect(47, 20, 4, 8);
            pCtx.fillStyle = '#8b6914';
            pCtx.fillRect(8, 4, 6, 16);
            pCtx.fillRect(50, 4, 6, 16);
            pCtx.fillRect(2, 2, 6, 6);
            pCtx.fillRect(56, 2, 6, 6);
            pCtx.fillStyle = '#000';
            pCtx.fillRect(22, 30, 6, 6);
            pCtx.fillRect(36, 30, 6, 6);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(23, 31, 2, 2);
            pCtx.fillRect(37, 31, 2, 2);
            pCtx.fillStyle = '#5c3d2e';
            pCtx.fillRect(28, 40, 8, 6);
            break;
            
        case 'frog':
            pCtx.fillStyle = data.color;
            pCtx.fillRect(12, 24, 40, 32);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(10, 10, 18, 18);
            pCtx.fillRect(36, 10, 18, 18);
            pCtx.fillStyle = '#000';
            pCtx.fillRect(18, 14, 8, 10);
            pCtx.fillRect(42, 14, 8, 10);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(20, 15, 3, 3);
            pCtx.fillRect(44, 15, 3, 3);
            pCtx.fillStyle = '#166534';
            pCtx.fillRect(20, 46, 24, 4);
            break;
            
        case 'swan':
            pCtx.fillStyle = data.color;
            pCtx.fillRect(26, 28, 12, 32);
            pCtx.fillRect(18, 16, 28, 20);
            pCtx.fillStyle = '#ff8c00';
            pCtx.fillRect(8, 22, 14, 10);
            pCtx.fillStyle = '#000';
            pCtx.fillRect(32, 24, 6, 6);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(34, 25, 2, 2);
            break;
            
        case 'hedgehog':
            // Spiky back
            pCtx.fillStyle = '#4a3728';
            pCtx.fillRect(8, 8, 48, 28);
            pCtx.fillStyle = '#3a2718';
            for (let i = 0; i < 5; i++) {
                pCtx.fillRect(12 + i * 10, 2, 6, 10);
            }
            // Face
            pCtx.fillStyle = '#ffdbac';
            pCtx.fillRect(16, 32, 32, 26);
            // Eyes (centered, both eyes)
            pCtx.fillStyle = '#000';
            pCtx.fillRect(24, 38, 6, 6);
            pCtx.fillRect(34, 38, 6, 6);
            // Eye shine
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(25, 39, 2, 2);
            pCtx.fillRect(35, 39, 2, 2);
            // Nose (centered)
            pCtx.fillStyle = '#000';
            pCtx.fillRect(29, 48, 6, 5);
            break;
            
        case 'alena':
            // Medium brown hair (behind) - shoulder length
            pCtx.fillStyle = '#8b4513';
            pCtx.fillRect(10, 10, 44, 38);
            // Face
            pCtx.fillStyle = '#ffdbac';
            pCtx.fillRect(16, 18, 32, 28);
            // Hair on top
            pCtx.fillStyle = '#8b4513';
            pCtx.fillRect(14, 6, 36, 18);
            // Hair sides (shoulder length)
            pCtx.fillRect(8, 14, 10, 30);
            pCtx.fillRect(46, 14, 10, 30);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(22, 28, 6, 6);
            pCtx.fillRect(36, 28, 6, 6);
            // Eye shine
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(23, 29, 2, 2);
            pCtx.fillRect(37, 29, 2, 2);
            // Smile
            pCtx.fillStyle = '#d4a574';
            pCtx.fillRect(26, 38, 12, 4);
            // Blush
            pCtx.fillStyle = '#ffb6c1';
            pCtx.fillRect(18, 34, 6, 4);
            pCtx.fillRect(40, 34, 6, 4);
            // Dress top
            pCtx.fillStyle = '#9333ea';
            pCtx.fillRect(20, 48, 24, 12);
            break;
            
        // ===== DESERT NPCs =====
        case 'snake':
            // Coiled body
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(12, 36, 40, 16);
            pCtx.fillRect(16, 28, 32, 12);
            pCtx.fillRect(20, 22, 24, 10);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(8, 14, 20, 16);
            // Pattern on body
            pCtx.fillStyle = '#1a6b1a';
            pCtx.fillRect(18, 38, 8, 8);
            pCtx.fillRect(34, 38, 8, 8);
            pCtx.fillRect(26, 30, 8, 6);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(12, 18, 5, 5);
            pCtx.fillRect(20, 18, 5, 5);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(13, 19, 2, 2);
            pCtx.fillRect(21, 19, 2, 2);
            // Tongue
            pCtx.fillStyle = '#ff0000';
            pCtx.fillRect(4, 24, 8, 2);
            pCtx.fillRect(2, 22, 4, 2);
            pCtx.fillRect(2, 26, 4, 2);
            break;
            
        case 'scorpion':
            // Side view scorpion
            // Tail curving up and over (from back to front)
            pCtx.fillStyle = data.color;
            pCtx.fillRect(44, 40, 10, 8); // tail base
            pCtx.fillRect(48, 32, 10, 12); // tail mid
            pCtx.fillRect(50, 22, 10, 14); // tail upper
            pCtx.fillRect(46, 14, 12, 12); // tail curl
            pCtx.fillRect(38, 10, 12, 10); // tail tip section
            // Stinger
            pCtx.fillStyle = '#000';
            pCtx.fillRect(36, 8, 6, 8);
            pCtx.fillRect(34, 12, 4, 4);
            // Body
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(16, 36, 32, 16);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(6, 34, 16, 14);
            // Pincer arm
            pCtx.fillRect(4, 28, 12, 10);
            // Pincer claw (open)
            pCtx.fillRect(2, 24, 6, 8);
            pCtx.fillRect(10, 24, 6, 8);
            // Legs (3 visible from side)
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(18, 50, 4, 10);
            pCtx.fillRect(28, 50, 4, 10);
            pCtx.fillRect(38, 50, 4, 10);
            // Eye
            pCtx.fillStyle = '#000';
            pCtx.fillRect(8, 38, 5, 5);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(9, 39, 2, 2);
            break;
            
        case 'lizard':
            // Body
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(16, 28, 32, 20);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(8, 22, 24, 18);
            // Tail
            pCtx.fillRect(44, 32, 16, 8);
            pCtx.fillRect(56, 34, 6, 6);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(12, 28, 5, 5);
            pCtx.fillRect(22, 28, 5, 5);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(13, 29, 2, 2);
            pCtx.fillRect(23, 29, 2, 2);
            // Tongue
            pCtx.fillStyle = '#ff69b4';
            pCtx.fillRect(4, 34, 8, 2);
            break;
            
        case 'phoenix':
            // Fiery wings
            pCtx.fillStyle = '#ff6347';
            pCtx.fillRect(4, 16, 16, 32);
            pCtx.fillRect(44, 16, 16, 32);
            pCtx.fillStyle = '#ff4500';
            pCtx.fillRect(8, 12, 12, 28);
            pCtx.fillRect(44, 12, 12, 28);
            // Body
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(20, 24, 24, 28);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(22, 12, 20, 18);
            // Beak
            pCtx.fillStyle = '#ffd700';
            pCtx.fillRect(18, 20, 8, 6);
            // Crown flames
            pCtx.fillStyle = '#ffd700';
            pCtx.fillRect(24, 4, 6, 12);
            pCtx.fillRect(30, 2, 6, 14);
            pCtx.fillRect(36, 6, 6, 10);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(28, 18, 4, 4);
            break;
            
        // ===== SNOW NPCs =====
        case 'penguin':
            // Body (white belly)
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(20, 28, 24, 28);
            // Black back
            pCtx.fillStyle = data.color;
            pCtx.fillRect(16, 20, 32, 34);
            // White belly
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(22, 28, 20, 24);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(18, 10, 28, 22);
            // White face
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(22, 16, 20, 12);
            // Beak
            pCtx.fillStyle = '#ff8c00';
            pCtx.fillRect(28, 26, 8, 6);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(24, 18, 4, 4);
            pCtx.fillRect(36, 18, 4, 4);
            // Feet
            pCtx.fillStyle = '#ff8c00';
            pCtx.fillRect(22, 52, 8, 6);
            pCtx.fillRect(34, 52, 8, 6);
            break;
            
        case 'polarbear':
            // Body
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(12, 28, 40, 28);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(16, 12, 32, 24);
            // Ears
            pCtx.fillRect(14, 8, 10, 10);
            pCtx.fillRect(40, 8, 10, 10);
            // Snout
            pCtx.fillRect(24, 26, 16, 10);
            // Nose
            pCtx.fillStyle = '#000';
            pCtx.fillRect(30, 28, 6, 4);
            // Eyes
            pCtx.fillRect(22, 18, 5, 5);
            pCtx.fillRect(38, 18, 5, 5);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(23, 19, 2, 2);
            pCtx.fillRect(39, 19, 2, 2);
            break;
            
        case 'seal':
            // Body
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(8, 32, 48, 20);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(16, 18, 28, 20);
            // Flippers
            pCtx.fillRect(4, 38, 12, 10);
            pCtx.fillRect(48, 38, 12, 10);
            // Tail
            pCtx.fillRect(52, 36, 10, 12);
            // Nose
            pCtx.fillStyle = '#000';
            pCtx.fillRect(28, 30, 6, 4);
            // Eyes
            pCtx.fillRect(22, 24, 5, 5);
            pCtx.fillRect(36, 24, 5, 5);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(23, 25, 2, 2);
            pCtx.fillRect(37, 25, 2, 2);
            // Whiskers
            pCtx.fillStyle = '#000';
            pCtx.fillRect(18, 32, 8, 1);
            pCtx.fillRect(38, 32, 8, 1);
            break;
            
        case 'yeti':
            // Body (big and fluffy)
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(10, 24, 44, 36);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(14, 8, 36, 24);
            // Fluffy top
            pCtx.fillRect(18, 4, 28, 10);
            // Arms
            pCtx.fillRect(4, 28, 12, 20);
            pCtx.fillRect(48, 28, 12, 20);
            // Face
            pCtx.fillStyle = '#b8c5d0';
            pCtx.fillRect(22, 16, 20, 14);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(24, 20, 6, 6);
            pCtx.fillRect(36, 20, 6, 6);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(26, 21, 2, 2);
            pCtx.fillRect(38, 21, 2, 2);
            // Mouth
            pCtx.fillStyle = '#8b4513';
            pCtx.fillRect(28, 28, 10, 4);
            break;
            
        // ===== UNDERWATER NPCs =====
        case 'octopus':
            // Tentacles
            pCtx.fillStyle = data.bodyColor;
            for (let i = 0; i < 4; i++) {
                pCtx.fillRect(6 + i * 14, 38, 10, 22);
            }
            // Body
            pCtx.fillStyle = data.color;
            pCtx.fillRect(14, 20, 36, 24);
            // Head dome
            pCtx.fillRect(18, 8, 28, 18);
            // Eyes
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(20, 22, 10, 10);
            pCtx.fillRect(36, 22, 10, 10);
            pCtx.fillStyle = '#000';
            pCtx.fillRect(24, 26, 5, 5);
            pCtx.fillRect(40, 26, 5, 5);
            break;
            
        case 'turtle':
            // Flippers behind body
            pCtx.fillStyle = data.color;
            pCtx.fillRect(4, 28, 14, 8); // front left flipper
            pCtx.fillRect(46, 28, 14, 8); // front right flipper
            pCtx.fillRect(8, 48, 12, 10); // back left flipper
            pCtx.fillRect(44, 48, 12, 10); // back right flipper
            // Shell (oval shaped)
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(14, 22, 36, 28);
            pCtx.fillRect(18, 18, 28, 6);
            pCtx.fillRect(18, 48, 28, 6);
            // Shell pattern (hexagonal-ish)
            pCtx.fillStyle = '#0d4a2a';
            pCtx.fillRect(20, 26, 10, 8);
            pCtx.fillRect(34, 26, 10, 8);
            pCtx.fillRect(27, 24, 10, 8);
            pCtx.fillRect(20, 38, 10, 8);
            pCtx.fillRect(34, 38, 10, 8);
            pCtx.fillRect(27, 36, 10, 8);
            // Shell edge pattern
            pCtx.fillStyle = '#1a6b3a';
            pCtx.fillRect(16, 30, 4, 12);
            pCtx.fillRect(44, 30, 4, 12);
            // Head
            pCtx.fillStyle = data.color;
            pCtx.fillRect(24, 8, 16, 14);
            pCtx.fillRect(28, 4, 8, 8);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(26, 10, 5, 5);
            pCtx.fillRect(34, 10, 5, 5);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(27, 11, 2, 2);
            pCtx.fillRect(35, 11, 2, 2);
            // Beak/mouth
            pCtx.fillStyle = '#c4956a';
            pCtx.fillRect(30, 16, 6, 4);
            break;
            
        case 'dolphin':
            // Tail flukes (horizontal like real dolphins)
            pCtx.fillStyle = data.color;
            pCtx.fillRect(50, 32, 12, 6);
            pCtx.fillRect(54, 28, 8, 6);
            pCtx.fillRect(54, 36, 8, 6);
            // Curved body (sleek dolphin shape)
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(14, 28, 40, 16);
            pCtx.fillRect(10, 30, 8, 12);
            pCtx.fillRect(48, 30, 8, 10);
            // Back curve
            pCtx.fillStyle = data.color;
            pCtx.fillRect(16, 24, 32, 8);
            pCtx.fillRect(20, 22, 24, 6);
            // Dorsal fin (curved)
            pCtx.fillRect(28, 10, 10, 16);
            pCtx.fillRect(30, 6, 8, 8);
            pCtx.fillRect(34, 4, 6, 6);
            // Head/melon (rounded forehead)
            pCtx.fillRect(4, 26, 16, 16);
            pCtx.fillRect(6, 24, 12, 6);
            // Rostrum/beak (long snout)
            pCtx.fillRect(2, 32, 8, 8);
            pCtx.fillRect(0, 34, 6, 4);
            // Smile line
            pCtx.fillStyle = '#4080b0';
            pCtx.fillRect(2, 38, 10, 2);
            // Eye
            pCtx.fillStyle = '#000';
            pCtx.fillRect(10, 30, 6, 6);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(11, 31, 3, 3);
            // Belly (lighter underside)
            pCtx.fillStyle = '#e0f4ff';
            pCtx.fillRect(12, 40, 36, 6);
            pCtx.fillRect(6, 38, 10, 6);
            // Pectoral fin
            pCtx.fillStyle = data.color;
            pCtx.fillRect(18, 42, 12, 8);
            pCtx.fillRect(16, 46, 8, 6);
            break;
            
        case 'mermaid':
            // Hair
            pCtx.fillStyle = '#00ced1';
            pCtx.fillRect(12, 4, 40, 32);
            // Tail
            pCtx.fillStyle = data.bodyColor;
            pCtx.fillRect(20, 40, 24, 20);
            pCtx.fillRect(16, 54, 32, 8);
            // Tail fin
            pCtx.fillRect(12, 56, 12, 6);
            pCtx.fillRect(40, 56, 12, 6);
            // Face
            pCtx.fillStyle = '#ffdbac';
            pCtx.fillRect(18, 14, 28, 24);
            // Hair on top
            pCtx.fillStyle = '#00ced1';
            pCtx.fillRect(16, 4, 32, 16);
            pCtx.fillRect(10, 10, 10, 20);
            pCtx.fillRect(44, 10, 10, 20);
            // Eyes
            pCtx.fillStyle = '#000';
            pCtx.fillRect(24, 22, 5, 5);
            pCtx.fillRect(38, 22, 5, 5);
            pCtx.fillStyle = '#fff';
            pCtx.fillRect(25, 23, 2, 2);
            pCtx.fillRect(39, 23, 2, 2);
            // Smile
            pCtx.fillStyle = '#d4a574';
            pCtx.fillRect(28, 32, 10, 3);
            // Shell top
            pCtx.fillStyle = '#ff69b4';
            pCtx.fillRect(22, 36, 8, 6);
            pCtx.fillRect(36, 36, 8, 6);
            break;
    }
    
    targetElement.innerHTML = '';
    targetElement.appendChild(pCanvas);
}

// ===== PLAYER MOVEMENT =====
function updatePlayer(deltaTime) {
    if (dialogueActive || challengeActive || feedbackActive) {
        gameState.isWalking = false;
        return;
    }
    
    let dx = 0, dy = 0;
    
    if (keys.up) { dy = -PLAYER_SPEED; gameState.playerDirection = 'up'; }
    if (keys.down) { dy = PLAYER_SPEED; gameState.playerDirection = 'down'; }
    if (keys.left) { dx = -PLAYER_SPEED; gameState.playerDirection = 'left'; }
    if (keys.right) { dx = PLAYER_SPEED; gameState.playerDirection = 'right'; }
    
    gameState.isWalking = dx !== 0 || dy !== 0;
    
    const newX = gameState.playerX + dx;
    const newY = gameState.playerY + dy;
    
    if (canMoveTo(newX, newY)) {
        gameState.playerX = newX;
        gameState.playerY = newY;
    } else if (canMoveTo(newX, gameState.playerY)) {
        gameState.playerX = newX;
    } else if (canMoveTo(gameState.playerX, newY)) {
        gameState.playerY = newY;
    }
    
    // Animation
    if (gameState.isWalking) {
        animationTimer += deltaTime;
        if (animationTimer >= FRAME_DURATION) {
            gameState.playerFrame = (gameState.playerFrame + 1) % 4;
            animationTimer = 0;
        }
    } else {
        gameState.playerFrame = 0;
    }
    
    // Check if reached top (next level)
    checkLevelExit();
}

function canMoveTo(x, y) {
    const padding = 8;
    const points = [
        { x: x + padding, y: y + padding },
        { x: x + SCALED_TILE - padding, y: y + padding },
        { x: x + padding, y: y + SCALED_TILE - padding },
        { x: x + SCALED_TILE - padding, y: y + SCALED_TILE - padding }
    ];
    
    for (const point of points) {
        const tileX = Math.floor(point.x / SCALED_TILE);
        const tileY = Math.floor(point.y / SCALED_TILE);
        
        if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
            return false;
        }
        
        const tile = tiles[tileY][tileX];
        const blocked = [TILES.TREE, TILES.WATER, TILES.ROCK, TILES.FENCE, TILES.BUSH, TILES.GATE_CLOSED, TILES.LAVA, TILES.SNOWMAN];
        if (blocked.includes(tile)) {
            return false;
        }
    }
    
    // NPC collision - solid, no overlap allowed
    const allNPCs = currentNPC ? [currentNPC, ...partyNPCs] : partyNPCs;
    
    for (const npc of allNPCs) {
        const npcLeft = npc.pixelX;
        const npcRight = npc.pixelX + SCALED_TILE;
        const npcTop = npc.pixelY;
        const npcBottom = npc.pixelY + SCALED_TILE;
        
        const playerLeft = x + 8;
        const playerRight = x + SCALED_TILE - 8;
        const playerTop = y + 8;
        const playerBottom = y + SCALED_TILE - 4;
        
        if (playerRight > npcLeft && playerLeft < npcRight &&
            playerBottom > npcTop && playerTop < npcBottom) {
            return false;
        }
    }
    
    return true;
}

function checkLevelExit() {
    const playerTileY = Math.floor((gameState.playerY + SCALED_TILE/2) / SCALED_TILE);
    
    // If in secret woods and reach top, go back to clearing
    if (gameState.inSecretWoods) {
        if (playerTileY <= 1) {
            // Return to The Clearing
            gameState.playerY = (MAP_HEIGHT - 4) * SCALED_TILE;
            loadLevel(0);
        }
        return;
    }
    
    // Check for secret exit at bottom of The Clearing (level 0)
    // Not available in Alena mode
    if (gameState.currentLevel === 0 && playerTileY >= MAP_HEIGHT - 2 && !gameState.isAlenaMode) {
        // Enter secret woods!
        gameState.playerY = 2 * SCALED_TILE;
        loadSecretWoods();
        return;
    }
    
    // If player reaches top of map, go to next level
    if (playerTileY <= 1) {
        goToNextLevel();
    }
}

// ===== RENDERING =====
function render() {
    // Background
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Camera (vertical scrolling)
    const cameraY = Math.max(0, Math.min(
        gameState.playerY - CANVAS_HEIGHT/2 + SCALED_TILE/2,
        MAP_HEIGHT * SCALED_TILE - CANVAS_HEIGHT
    ));
    
    ctx.save();
    ctx.translate(0, -cameraY);
    
    // Draw tiles
    const startTileY = Math.floor(cameraY / SCALED_TILE);
    const endTileY = Math.min(startTileY + Math.ceil(CANVAS_HEIGHT / SCALED_TILE) + 2, MAP_HEIGHT);
    
    for (let y = startTileY; y < endTileY; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            if (y >= 0 && y < MAP_HEIGHT) {
                drawTile(x * SCALED_TILE, y * SCALED_TILE, tiles[y][x], x, y);
            }
        }
    }
    
    // Draw NPC
    if (currentNPC) {
        drawNPC(currentNPC);
    }
    
    // Draw party NPCs
    for (const npc of partyNPCs) {
        drawNPC(npc);
    }
    
    // Draw player
    drawPlayer();
    
    // Interaction prompt for party NPCs
    const nearbyPartyNPC = getNearbyPartyNPC();
    if (nearbyPartyNPC && !dialogueActive && !challengeActive && !feedbackActive) {
        drawPartyInteractionPrompt(nearbyPartyNPC);
    }
    
    // Interaction prompt
    if (currentNPC && isNearNPC() && !dialogueActive && !challengeActive && !feedbackActive) {
        drawInteractionPrompt();
    }
    
    ctx.restore();
}

function drawTile(x, y, tile, tileX, tileY) {
    const variation = (tileX + tileY) % 2;
    
    switch (tile) {
        case TILES.GRASS:
            ctx.fillStyle = variation ? PALETTE.grass1 : PALETTE.grass2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            break;
            
        case TILES.GRASS_TALL:
            ctx.fillStyle = variation ? PALETTE.grass1 : PALETTE.grass2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            ctx.fillStyle = PALETTE.grass3;
            ctx.fillRect(x + 8, y + 16, 6, 16);
            ctx.fillRect(x + 24, y + 20, 6, 12);
            break;
            
        case TILES.DIRT:
            ctx.fillStyle = variation ? PALETTE.dirt1 : PALETTE.dirt2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            break;
            
        case TILES.WATER:
            ctx.fillStyle = variation ? PALETTE.water1 : PALETTE.water2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            ctx.fillStyle = PALETTE.waterLight;
            const wave = (Date.now() / 500) % 2;
            ctx.fillRect(x + 10 + wave * 4, y + 14, 10, 4);
            break;
            
        case TILES.TREE:
            ctx.fillStyle = PALETTE.grass2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            ctx.fillStyle = PALETTE.treeTrunk;
            ctx.fillRect(x + 18, y + 28, 12, 20);
            ctx.fillStyle = PALETTE.treeLeaves3;
            ctx.fillRect(x + 4, y + 8, 40, 24);
            ctx.fillStyle = PALETTE.treeLeaves2;
            ctx.fillRect(x + 8, y + 4, 32, 20);
            ctx.fillStyle = PALETTE.treeLeaves1;
            ctx.fillRect(x + 12, y, 24, 16);
            break;
            
        case TILES.BUSH:
            ctx.fillStyle = PALETTE.grass2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            ctx.fillStyle = PALETTE.treeLeaves2;
            ctx.fillRect(x + 8, y + 20, 32, 20);
            ctx.fillStyle = PALETTE.treeLeaves1;
            ctx.fillRect(x + 12, y + 16, 24, 16);
            break;
            
        case TILES.FLOWER_RED:
        case TILES.FLOWER_YELLOW:
        case TILES.FLOWER_PINK:
            ctx.fillStyle = PALETTE.grass1;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            const flowerColor = tile === TILES.FLOWER_RED ? PALETTE.flowerRed :
                               tile === TILES.FLOWER_YELLOW ? PALETTE.flowerYellow : PALETTE.flowerPink;
            ctx.fillStyle = '#228b22';
            ctx.fillRect(x + 22, y + 24, 4, 16);
            ctx.fillStyle = flowerColor;
            ctx.fillRect(x + 16, y + 12, 16, 16);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(x + 20, y + 16, 8, 8);
            break;
            
        case TILES.ROCK:
            ctx.fillStyle = PALETTE.grass2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            ctx.fillStyle = PALETTE.stone;
            ctx.fillRect(x + 8, y + 16, 32, 24);
            ctx.fillRect(x + 12, y + 12, 24, 12);
            break;
            
        case TILES.FENCE:
            // Draw ground based on current level's stage
            const level = levels[gameState.currentLevel];
            const stage = level ? level.stage : null;
            if (stage === 'desert') {
                ctx.fillStyle = PALETTE.sand1;
            } else if (stage === 'snow') {
                ctx.fillStyle = PALETTE.snow1;
            } else if (stage === 'underwater') {
                ctx.fillStyle = PALETTE.sandOcean;
            } else {
                ctx.fillStyle = PALETTE.grass1;
            }
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            ctx.fillStyle = PALETTE.fence;
            ctx.fillRect(x + 4, y + 12, 8, 28);
            ctx.fillRect(x + 36, y + 12, 8, 28);
            ctx.fillRect(x, y + 16, SCALED_TILE, 6);
            ctx.fillRect(x, y + 28, SCALED_TILE, 6);
            break;
            
        case TILES.BRIDGE:
            // Draw liquid/hazard underneath based on current level's stage
            const levelBridge = levels[gameState.currentLevel];
            const stageBridge = levelBridge ? levelBridge.stage : null;
            if (stageBridge === 'desert') {
                // Lava underneath
                ctx.fillStyle = PALETTE.lava2;
                ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
                ctx.fillStyle = PALETTE.lavaGlow;
                ctx.fillRect(x + 10, y + 12, 8, 6);
            } else if (stageBridge === 'underwater') {
                // Deep water underneath
                ctx.fillStyle = PALETTE.deepWater1;
                ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            } else {
                // Regular water underneath
                ctx.fillStyle = PALETTE.water2;
                ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            }
            ctx.fillStyle = PALETTE.wood;
            ctx.fillRect(x, y + 4, SCALED_TILE, SCALED_TILE - 8);
            ctx.fillStyle = PALETTE.woodDark;
            for (let i = 0; i < 4; i++) {
                ctx.fillRect(x + i * 12, y + 8, 10, 4);
            }
            break;
            
        case TILES.GATE_CLOSED:
            // Draw ground based on current level's stage
            const levelClosed = levels[gameState.currentLevel];
            const stageClosed = levelClosed ? levelClosed.stage : null;
            if (stageClosed === 'desert') {
                ctx.fillStyle = PALETTE.sand1;
            } else if (stageClosed === 'snow') {
                ctx.fillStyle = PALETTE.snow1;
            } else if (stageClosed === 'underwater') {
                ctx.fillStyle = PALETTE.sandOcean;
            } else {
                ctx.fillStyle = PALETTE.grass1;
            }
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Closed gate (red tint)
            ctx.fillStyle = '#8b0000';
            ctx.fillRect(x + 4, y + 8, 8, 32);
            ctx.fillRect(x + 36, y + 8, 8, 32);
            ctx.fillRect(x, y + 12, SCALED_TILE, 8);
            ctx.fillRect(x, y + 26, SCALED_TILE, 8);
            // Lock
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(x + 20, y + 18, 8, 8);
            break;
            
        case TILES.GATE_OPEN:
            // Draw ground based on current level's stage
            const levelOpen = levels[gameState.currentLevel];
            const stageOpen = levelOpen ? levelOpen.stage : null;
            if (stageOpen === 'desert') {
                ctx.fillStyle = PALETTE.sandDark;
            } else if (stageOpen === 'snow') {
                ctx.fillStyle = PALETTE.ice1;
            } else if (stageOpen === 'underwater') {
                ctx.fillStyle = PALETTE.sandOcean;
            } else {
                ctx.fillStyle = PALETTE.dirt1;
            }
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Open gate posts on sides
            ctx.fillStyle = '#228b22';
            ctx.fillRect(x, y + 8, 8, 32);
            ctx.fillRect(x + SCALED_TILE - 8, y + 8, 8, 32);
            break;
            
        // ===== DESERT TILES =====
        case TILES.SAND:
            ctx.fillStyle = variation ? PALETTE.sand1 : PALETTE.sand2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            break;
            
        case TILES.SAND_DARK:
            ctx.fillStyle = PALETTE.sandDark;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Sand pattern
            ctx.fillStyle = PALETTE.sand2;
            ctx.fillRect(x + 10, y + 20, 8, 4);
            ctx.fillRect(x + 28, y + 12, 6, 4);
            break;
            
        case TILES.CACTUS:
            ctx.fillStyle = PALETTE.sand1;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Cactus body
            ctx.fillStyle = PALETTE.cactus1;
            ctx.fillRect(x + 18, y + 12, 12, 32);
            // Arms
            ctx.fillRect(x + 8, y + 16, 12, 8);
            ctx.fillRect(x + 8, y + 16, 8, 16);
            ctx.fillRect(x + 28, y + 20, 12, 8);
            ctx.fillRect(x + 32, y + 12, 8, 16);
            // Darker shade
            ctx.fillStyle = PALETTE.cactus2;
            ctx.fillRect(x + 20, y + 14, 4, 28);
            break;
            
        case TILES.PALM_TREE:
            ctx.fillStyle = PALETTE.sand1;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Trunk
            ctx.fillStyle = PALETTE.palmTrunk;
            ctx.fillRect(x + 18, y + 24, 12, 24);
            // Leaves
            ctx.fillStyle = PALETTE.palmLeaves;
            ctx.fillRect(x + 4, y + 8, 40, 8);
            ctx.fillRect(x + 8, y + 4, 32, 8);
            ctx.fillRect(x + 16, y, 16, 8);
            ctx.fillRect(x + 2, y + 12, 12, 12);
            ctx.fillRect(x + 34, y + 12, 12, 12);
            break;
            
        case TILES.OASIS:
            ctx.fillStyle = PALETTE.oasis;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Shimmer effect
            ctx.fillStyle = '#7fffd4';
            const oasisWave = (Date.now() / 500) % 2;
            ctx.fillRect(x + 8 + oasisWave * 4, y + 14, 12, 4);
            break;
            
        case TILES.LAVA:
            ctx.fillStyle = variation ? PALETTE.lava1 : PALETTE.lava2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Lava glow/bubbles
            ctx.fillStyle = PALETTE.lavaGlow;
            const lavaTime = Date.now() / 300;
            ctx.fillRect(x + 10 + Math.sin(lavaTime) * 4, y + 12, 8, 6);
            ctx.fillRect(x + 28 + Math.cos(lavaTime) * 4, y + 24, 6, 6);
            break;
            
        case TILES.VOLCANO_ROCK:
            ctx.fillStyle = PALETTE.volcanoRock;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Rocky texture
            ctx.fillStyle = '#3a3a3a';
            ctx.fillRect(x + 8, y + 16, 12, 8);
            ctx.fillRect(x + 28, y + 24, 10, 10);
            break;
            
        case TILES.DESERT_ROCK:
            ctx.fillStyle = PALETTE.sand2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            ctx.fillStyle = PALETTE.desertRock;
            ctx.fillRect(x + 8, y + 16, 32, 24);
            ctx.fillRect(x + 12, y + 12, 24, 12);
            break;
            
        // ===== SNOW TILES =====
        case TILES.SNOW:
            ctx.fillStyle = variation ? PALETTE.snow1 : PALETTE.snow2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            break;
            
        case TILES.SNOW_DEEP:
            ctx.fillStyle = PALETTE.snowDeep;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Snow mounds
            ctx.fillStyle = PALETTE.snow1;
            ctx.fillRect(x + 8, y + 20, 16, 12);
            ctx.fillRect(x + 28, y + 16, 12, 16);
            break;
            
        case TILES.ICE:
            ctx.fillStyle = variation ? PALETTE.ice1 : PALETTE.ice2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Ice shine
            ctx.fillStyle = PALETTE.iceShine;
            ctx.fillRect(x + 12, y + 8, 8, 4);
            ctx.fillRect(x + 28, y + 20, 6, 4);
            break;
            
        case TILES.PINE_TREE:
            ctx.fillStyle = PALETTE.snow2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Trunk
            ctx.fillStyle = PALETTE.treeTrunk;
            ctx.fillRect(x + 18, y + 32, 12, 16);
            // Snow-covered pine shape
            ctx.fillStyle = PALETTE.pineGreen;
            ctx.fillRect(x + 8, y + 24, 32, 12);
            ctx.fillRect(x + 12, y + 16, 24, 12);
            ctx.fillRect(x + 16, y + 8, 16, 12);
            ctx.fillRect(x + 20, y, 8, 10);
            // Snow on branches
            ctx.fillStyle = PALETTE.snow1;
            ctx.fillRect(x + 10, y + 24, 8, 4);
            ctx.fillRect(x + 30, y + 24, 8, 4);
            ctx.fillRect(x + 14, y + 16, 6, 4);
            ctx.fillRect(x + 28, y + 16, 6, 4);
            break;
            
        case TILES.SNOWMAN:
            ctx.fillStyle = PALETTE.snow2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Snowman body (3 balls stacked)
            ctx.fillStyle = PALETTE.snow1;
            // Bottom ball (biggest)
            ctx.fillRect(x + 8, y + 30, 32, 18);
            ctx.fillRect(x + 12, y + 28, 24, 4);
            // Middle ball
            ctx.fillRect(x + 12, y + 18, 24, 14);
            ctx.fillRect(x + 14, y + 16, 20, 4);
            // Head (smallest)
            ctx.fillRect(x + 16, y + 6, 16, 12);
            ctx.fillRect(x + 18, y + 4, 12, 4);
            // Shadow/outline for depth
            ctx.fillStyle = '#d0d0d0';
            ctx.fillRect(x + 8, y + 44, 32, 4);
            ctx.fillRect(x + 32, y + 32, 4, 12);
            ctx.fillRect(x + 30, y + 20, 4, 10);
            // Eyes (coal)
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 18, y + 8, 5, 5);
            ctx.fillRect(x + 26, y + 8, 5, 5);
            // Carrot nose
            ctx.fillStyle = '#ff7f50';
            ctx.fillRect(x + 22, y + 13, 10, 4);
            ctx.fillRect(x + 30, y + 14, 4, 2);
            // Smile (coal pieces)
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 18, y + 16, 3, 3);
            ctx.fillRect(x + 22, y + 17, 3, 3);
            ctx.fillRect(x + 26, y + 16, 3, 3);
            // Buttons
            ctx.fillRect(x + 22, y + 22, 4, 4);
            ctx.fillRect(x + 22, y + 28, 4, 4);
            // Stick arms
            ctx.fillStyle = '#5c3317';
            ctx.fillRect(x + 2, y + 20, 12, 3);
            ctx.fillRect(x + 34, y + 20, 12, 3);
            // Hat
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(x + 14, y, 20, 6);
            ctx.fillRect(x + 18, y - 8, 12, 10);
            break;
            
        case TILES.FROZEN_WATER:
            ctx.fillStyle = PALETTE.frozen;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Ice cracks
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + 6, y + 10, 20, 2);
            ctx.fillRect(x + 16, y + 8, 2, 14);
            ctx.fillRect(x + 28, y + 20, 12, 2);
            break;
            
        case TILES.MOUNTAIN_ROCK:
            ctx.fillStyle = PALETTE.mountainRock;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Rock texture
            ctx.fillStyle = '#5a5a5a';
            ctx.fillRect(x + 4, y + 8, 16, 20);
            ctx.fillRect(x + 24, y + 16, 18, 16);
            // Snow on top
            ctx.fillStyle = PALETTE.snow1;
            ctx.fillRect(x + 4, y + 4, 16, 8);
            ctx.fillRect(x + 24, y + 12, 18, 8);
            break;
            
        case TILES.ICE_BRIDGE:
            ctx.fillStyle = PALETTE.frozen;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Ice bridge planks
            ctx.fillStyle = PALETTE.ice1;
            ctx.fillRect(x, y + 4, SCALED_TILE, SCALED_TILE - 8);
            ctx.fillStyle = PALETTE.iceShine;
            for (let i = 0; i < 4; i++) {
                ctx.fillRect(x + i * 12, y + 8, 10, 4);
            }
            break;
            
        // ===== UNDERWATER TILES =====
        case TILES.SAND_OCEAN:
            // Ocean water on top
            ctx.fillStyle = '#1e5a8f';
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Sandy ocean floor
            ctx.fillStyle = PALETTE.sandOcean;
            ctx.fillRect(x, y + 20, SCALED_TILE, 28);
            // Water caustics (light patterns)
            ctx.fillStyle = 'rgba(100, 200, 255, 0.3)';
            const caustic1 = Math.sin(Date.now() / 400 + tileX * 2) * 4;
            const caustic2 = Math.cos(Date.now() / 500 + tileY * 2) * 4;
            ctx.fillRect(x + 8 + caustic1, y + 6, 12, 4);
            ctx.fillRect(x + 28 + caustic2, y + 12, 10, 4);
            // Ripple patterns on sand
            ctx.fillStyle = '#e8d4a8';
            ctx.fillRect(x + 6, y + 28, 14, 3);
            ctx.fillRect(x + 24, y + 36, 16, 3);
            break;
            
        case TILES.CORAL_PINK:
            // Deep water background
            ctx.fillStyle = PALETTE.deepWater1;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Light rays
            ctx.fillStyle = 'rgba(60, 140, 200, 0.2)';
            ctx.fillRect(x + 24, y, 4, SCALED_TILE);
            // Coral base
            ctx.fillStyle = '#cc5588';
            ctx.fillRect(x + 4, y + 38, 40, 10);
            // Coral branches (branching coral)
            ctx.fillStyle = PALETTE.coralPink;
            // Branch 1
            ctx.fillRect(x + 6, y + 18, 10, 22);
            ctx.fillRect(x + 4, y + 14, 6, 8);
            ctx.fillRect(x + 12, y + 12, 6, 10);
            // Branch 2
            ctx.fillRect(x + 20, y + 14, 8, 26);
            ctx.fillRect(x + 18, y + 8, 6, 10);
            ctx.fillRect(x + 26, y + 10, 6, 8);
            // Branch 3
            ctx.fillRect(x + 32, y + 20, 10, 20);
            ctx.fillRect(x + 30, y + 16, 6, 8);
            ctx.fillRect(x + 38, y + 14, 6, 10);
            // Coral tips (lighter)
            ctx.fillStyle = '#ffb0d0';
            ctx.fillRect(x + 4, y + 12, 4, 4);
            ctx.fillRect(x + 12, y + 10, 4, 4);
            ctx.fillRect(x + 18, y + 6, 4, 4);
            ctx.fillRect(x + 26, y + 8, 4, 4);
            ctx.fillRect(x + 30, y + 14, 4, 4);
            ctx.fillRect(x + 38, y + 12, 4, 4);
            break;
            
        case TILES.CORAL_ORANGE:
            // Deep water background
            ctx.fillStyle = PALETTE.deepWater1;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Light rays
            ctx.fillStyle = 'rgba(60, 140, 200, 0.2)';
            ctx.fillRect(x + 12, y, 4, SCALED_TILE);
            // Coral base
            ctx.fillStyle = '#cc6633';
            ctx.fillRect(x + 4, y + 38, 40, 10);
            // Tube/brain coral shapes
            ctx.fillStyle = PALETTE.coralOrange;
            // Tube 1
            ctx.fillRect(x + 4, y + 20, 12, 20);
            ctx.fillRect(x + 6, y + 14, 8, 10);
            // Tube 2
            ctx.fillRect(x + 18, y + 16, 10, 24);
            ctx.fillRect(x + 20, y + 10, 6, 10);
            // Tube 3
            ctx.fillRect(x + 32, y + 18, 12, 22);
            ctx.fillRect(x + 34, y + 12, 8, 10);
            // Coral openings (darker centers)
            ctx.fillStyle = '#994422';
            ctx.fillRect(x + 8, y + 16, 4, 4);
            ctx.fillRect(x + 22, y + 12, 4, 4);
            ctx.fillRect(x + 36, y + 14, 4, 4);
            // Highlights
            ctx.fillStyle = '#ffaa77';
            ctx.fillRect(x + 4, y + 22, 3, 6);
            ctx.fillRect(x + 18, y + 18, 3, 6);
            ctx.fillRect(x + 32, y + 20, 3, 6);
            break;
            
        case TILES.SEAWEED:
            // Deep water background
            ctx.fillStyle = PALETTE.deepWater2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Light rays
            ctx.fillStyle = 'rgba(60, 140, 200, 0.2)';
            ctx.fillRect(x + 20, y, 5, SCALED_TILE);
            // Seaweed strands (swaying)
            const seaweedWave = Math.sin(Date.now() / 400 + tileX) * 3;
            const seaweedWave2 = Math.sin(Date.now() / 350 + tileX + 1) * 3;
            const seaweedWave3 = Math.sin(Date.now() / 450 + tileX + 2) * 3;
            // Strand 1
            ctx.fillStyle = PALETTE.seaweed;
            ctx.fillRect(x + 8 + seaweedWave, y + 10, 6, 38);
            ctx.fillRect(x + 6 + seaweedWave * 1.2, y + 6, 6, 8);
            // Strand 2
            ctx.fillRect(x + 22 - seaweedWave2, y + 14, 5, 34);
            ctx.fillRect(x + 20 - seaweedWave2 * 1.2, y + 10, 5, 8);
            // Strand 3
            ctx.fillRect(x + 36 + seaweedWave3, y + 8, 5, 40);
            ctx.fillRect(x + 34 + seaweedWave3 * 1.2, y + 4, 5, 8);
            // Darker edges for depth
            ctx.fillStyle = PALETTE.seaweedDark;
            ctx.fillRect(x + 10 + seaweedWave, y + 12, 2, 34);
            ctx.fillRect(x + 24 - seaweedWave2, y + 16, 2, 30);
            ctx.fillRect(x + 38 + seaweedWave3, y + 10, 2, 36);
            break;
            
        case TILES.SHELL:
            // Ocean water on top
            ctx.fillStyle = '#1e5a8f';
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Sandy floor
            ctx.fillStyle = PALETTE.sandOcean;
            ctx.fillRect(x, y + 24, SCALED_TILE, 24);
            // Water caustics
            ctx.fillStyle = 'rgba(100, 200, 255, 0.3)';
            const shellCaustic = Math.sin(Date.now() / 450 + tileX * 2) * 3;
            ctx.fillRect(x + 10 + shellCaustic, y + 8, 10, 4);
            // Scallop shell
            ctx.fillStyle = PALETTE.shellPink;
            ctx.fillRect(x + 10, y + 28, 28, 16);
            ctx.fillRect(x + 14, y + 24, 20, 6);
            ctx.fillRect(x + 18, y + 22, 12, 4);
            // Shell ridges
            ctx.fillStyle = '#ff9db5';
            ctx.fillRect(x + 14, y + 30, 3, 12);
            ctx.fillRect(x + 20, y + 28, 3, 14);
            ctx.fillRect(x + 26, y + 28, 3, 14);
            ctx.fillRect(x + 32, y + 30, 3, 12);
            // Shell highlight
            ctx.fillStyle = PALETTE.shellWhite;
            ctx.fillRect(x + 18, y + 24, 6, 4);
            // Pearl inside
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x + 24, y + 36, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffe4e8';
            ctx.beginPath();
            ctx.arc(x + 23, y + 35, 1.5, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case TILES.DEEP_WATER:
            ctx.fillStyle = variation ? PALETTE.deepWater1 : PALETTE.deepWater2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Underwater light rays
            ctx.fillStyle = 'rgba(60, 140, 200, 0.25)';
            const rayOffset = Math.sin(Date.now() / 800 + tileX) * 3;
            ctx.fillRect(x + 10 + rayOffset, y, 6, SCALED_TILE);
            ctx.fillRect(x + 32 - rayOffset, y, 4, SCALED_TILE);
            // Underwater shimmer/caustics
            ctx.fillStyle = 'rgba(100, 180, 220, 0.3)';
            const deepWave = Math.sin(Date.now() / 500 + tileY * 1.5) * 4;
            ctx.fillRect(x + 6 + deepWave, y + 12, 14, 4);
            ctx.fillRect(x + 24 - deepWave, y + 28, 12, 4);
            // Small bubbles occasionally
            if ((tileX + tileY) % 4 === 0) {
                ctx.fillStyle = 'rgba(180, 220, 255, 0.5)';
                const bubbleY = (Date.now() / 300 + tileX * 50) % 40;
                ctx.beginPath();
                ctx.arc(x + 20, y + 40 - bubbleY, 3, 0, Math.PI * 2);
                ctx.fill();
            }
            break;
            
        case TILES.BUBBLE:
            // Deep water background
            ctx.fillStyle = PALETTE.deepWater1;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Light rays
            ctx.fillStyle = 'rgba(60, 140, 200, 0.25)';
            ctx.fillRect(x + 22, y, 5, SCALED_TILE);
            // Rising bubbles (multiple sizes, different speeds)
            const bubbleY1 = (Date.now() / 200 + tileX * 100) % 50;
            const bubbleY2 = (Date.now() / 280 + tileX * 80) % 50;
            const bubbleY3 = (Date.now() / 180 + tileX * 120) % 50;
            const bubbleY4 = (Date.now() / 240 + tileX * 90) % 50;
            // Bubble with shine
            ctx.fillStyle = 'rgba(180, 230, 255, 0.6)';
            ctx.beginPath();
            ctx.arc(x + 14, y + 48 - bubbleY1, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 30, y + 48 - bubbleY2 * 0.8, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 10, y + 48 - bubbleY3 * 1.1, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 36, y + 48 - bubbleY4 * 0.9, 3, 0, Math.PI * 2);
            ctx.fill();
            // Bubble shine
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.beginPath();
            ctx.arc(x + 12, y + 46 - bubbleY1, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 28, y + 46 - bubbleY2 * 0.8, 1.5, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case TILES.SHIPWRECK:
            ctx.fillStyle = PALETTE.deepWater2;
            ctx.fillRect(x, y, SCALED_TILE, SCALED_TILE);
            // Ship debris
            ctx.fillStyle = PALETTE.shipwreck;
            ctx.fillRect(x + 4, y + 8, 40, 32);
            ctx.fillRect(x + 8, y + 4, 32, 12);
            // Wood grain
            ctx.fillStyle = '#4a3525';
            ctx.fillRect(x + 8, y + 16, 32, 4);
            ctx.fillRect(x + 8, y + 28, 32, 4);
            // Broken planks
            ctx.fillStyle = PALETTE.deepWater1;
            ctx.fillRect(x + 20, y + 8, 8, 12);
            break;
    }
}

function drawNPC(npc) {
    const data = npcData[npc.id];
    const helped = gameState.npcsHelped.includes(npc.id);
    const x = npc.pixelX;
    const y = npc.pixelY;
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x + SCALED_TILE/2, y + SCALED_TILE - 4, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = data.bodyColor;
    
    switch (npc.id) {
        case 'deer':
            ctx.fillRect(x + 10, y + 22, 28, 18);
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 14, y + 10, 20, 16);
            ctx.fillStyle = '#8b6914';
            ctx.fillRect(x + 12, y + 2, 6, 12);
            ctx.fillRect(x + 30, y + 2, 6, 12);
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 14, y + 38, 6, 10);
            ctx.fillRect(x + 28, y + 38, 6, 10);
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 18, y + 14, 4, 4);
            ctx.fillRect(x + 28, y + 14, 4, 4);
            break;
            
        case 'frog':
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 8, y + 20, 32, 22);
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + 10, y + 10, 12, 12);
            ctx.fillRect(x + 26, y + 10, 12, 12);
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 16, y + 14, 5, 5);
            ctx.fillRect(x + 30, y + 14, 5, 5);
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 4, y + 36, 14, 12);
            ctx.fillRect(x + 30, y + 36, 14, 12);
            break;
            
        case 'swan':
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 12, y + 24, 28, 18);
            ctx.fillStyle = '#e8e8e8';
            ctx.fillRect(x + 18, y + 22, 18, 14);
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 8, y + 10, 10, 20);
            ctx.fillRect(x + 4, y + 6, 16, 12);
            ctx.fillStyle = '#ff8c00';
            ctx.fillRect(x, y + 10, 8, 6);
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 12, y + 10, 3, 3);
            break;
            
        case 'hedgehog':
            // Spiky back
            ctx.fillStyle = '#4a3728';
            ctx.fillRect(x + 8, y + 8, 32, 24);
            // Body
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 10, y + 24, 28, 18);
            // Face (centered)
            ctx.fillStyle = '#ffdbac';
            ctx.fillRect(x + 14, y + 26, 20, 14);
            // Eyes (both, centered)
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 18, y + 30, 4, 4);
            ctx.fillRect(x + 26, y + 30, 4, 4);
            // Nose (centered)
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 22, y + 36, 4, 3);
            // Feet
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 12, y + 40, 8, 8);
            ctx.fillRect(x + 28, y + 40, 8, 8);
            break;
            
        case 'alena':
            // Medium brown hair (behind body) - shoulder length
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(x + 8, y + 6, 32, 28);
            // Dress
            ctx.fillStyle = '#9333ea';
            ctx.fillRect(x + 12, y + 28, 24, 18);
            // Face
            ctx.fillStyle = '#ffdbac';
            ctx.fillRect(x + 14, y + 8, 20, 18);
            // Hair on top
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(x + 12, y + 2, 24, 12);
            // Hair sides (shoulder length)
            ctx.fillRect(x + 8, y + 8, 8, 22);
            ctx.fillRect(x + 32, y + 8, 8, 22);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 18, y + 14, 4, 4);
            ctx.fillRect(x + 28, y + 14, 4, 4);
            // Blush
            ctx.fillStyle = '#ffb6c1';
            ctx.fillRect(x + 16, y + 20, 4, 3);
            ctx.fillRect(x + 30, y + 20, 4, 3);
            // Legs
            ctx.fillStyle = '#ffdbac';
            ctx.fillRect(x + 16, y + 44, 6, 6);
            ctx.fillRect(x + 26, y + 44, 6, 6);
            break;
            
        // ===== DESERT NPCs =====
        case 'snake':
            // Coiled body
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 10, y + 28, 28, 12);
            ctx.fillRect(x + 14, y + 22, 20, 10);
            ctx.fillRect(x + 18, y + 16, 12, 8);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 6, y + 10, 14, 12);
            // Pattern on body
            ctx.fillStyle = '#1a6b1a';
            ctx.fillRect(x + 14, y + 30, 6, 6);
            ctx.fillRect(x + 28, y + 30, 6, 6);
            ctx.fillRect(x + 20, y + 24, 6, 4);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 10, y + 14, 3, 3);
            ctx.fillRect(x + 16, y + 14, 3, 3);
            // Tongue
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(x + 2, y + 18, 6, 2);
            ctx.fillRect(x, y + 16, 3, 2);
            ctx.fillRect(x, y + 20, 3, 2);
            break;
            
        case 'scorpion':
            // Side view scorpion
            // Tail curving up and over
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 34, y + 30, 8, 6); // tail base
            ctx.fillRect(x + 38, y + 24, 8, 10); // tail mid
            ctx.fillRect(x + 40, y + 16, 8, 12); // tail upper
            ctx.fillRect(x + 36, y + 10, 10, 10); // tail curl
            ctx.fillRect(x + 28, y + 6, 10, 8); // tail tip section
            // Stinger
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 26, y + 4, 4, 6);
            ctx.fillRect(x + 24, y + 8, 3, 3);
            // Body
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 12, y + 28, 24, 12);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 4, y + 26, 12, 10);
            // Pincer arm
            ctx.fillRect(x + 2, y + 22, 8, 8);
            // Pincer claw (open)
            ctx.fillRect(x, y + 18, 4, 6);
            ctx.fillRect(x + 6, y + 18, 4, 6);
            // Legs (3 visible from side)
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 14, y + 38, 3, 8);
            ctx.fillRect(x + 22, y + 38, 3, 8);
            ctx.fillRect(x + 30, y + 38, 3, 8);
            // Eye
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 6, y + 30, 4, 4);
            break;
            
        case 'lizard':
            // Body
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 12, y + 22, 24, 14);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 6, y + 18, 16, 12);
            // Tail
            ctx.fillRect(x + 34, y + 26, 12, 6);
            ctx.fillRect(x + 44, y + 28, 4, 4);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 10, y + 22, 3, 3);
            ctx.fillRect(x + 18, y + 22, 3, 3);
            // Tongue
            ctx.fillStyle = '#ff69b4';
            ctx.fillRect(x + 2, y + 26, 6, 2);
            // Legs
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 14, y + 34, 6, 10);
            ctx.fillRect(x + 28, y + 34, 6, 10);
            break;
            
        case 'phoenix':
            // Fiery wings
            ctx.fillStyle = '#ff6347';
            ctx.fillRect(x + 2, y + 12, 12, 24);
            ctx.fillRect(x + 34, y + 12, 12, 24);
            ctx.fillStyle = '#ff4500';
            ctx.fillRect(x + 6, y + 8, 8, 20);
            ctx.fillRect(x + 34, y + 8, 8, 20);
            // Body
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 16, y + 20, 16, 20);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 18, y + 8, 14, 14);
            // Beak
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(x + 14, y + 14, 6, 4);
            // Crown flames
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(x + 20, y, 4, 10);
            ctx.fillRect(x + 24, y - 2, 4, 12);
            ctx.fillRect(x + 28, y + 2, 4, 8);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 22, y + 12, 3, 3);
            // Legs
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(x + 18, y + 38, 4, 8);
            ctx.fillRect(x + 26, y + 38, 4, 8);
            break;
            
        // ===== SNOW NPCs =====
        case 'penguin':
            // Body (black)
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 12, y + 16, 24, 26);
            // White belly
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + 16, y + 22, 16, 18);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 14, y + 6, 20, 16);
            // White face
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + 18, y + 10, 12, 8);
            // Beak
            ctx.fillStyle = '#ff8c00';
            ctx.fillRect(x + 22, y + 18, 6, 4);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 18, y + 12, 3, 3);
            ctx.fillRect(x + 26, y + 12, 3, 3);
            // Feet
            ctx.fillStyle = '#ff8c00';
            ctx.fillRect(x + 16, y + 40, 6, 6);
            ctx.fillRect(x + 26, y + 40, 6, 6);
            break;
            
        case 'polarbear':
            // Body
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 10, y + 22, 28, 18);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 14, y + 8, 20, 18);
            // Ears
            ctx.fillRect(x + 12, y + 4, 8, 8);
            ctx.fillRect(x + 28, y + 4, 8, 8);
            // Snout
            ctx.fillRect(x + 20, y + 20, 10, 6);
            // Nose
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 24, y + 22, 4, 3);
            // Eyes
            ctx.fillRect(x + 18, y + 14, 4, 4);
            ctx.fillRect(x + 28, y + 14, 4, 4);
            // Legs
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 14, y + 38, 6, 10);
            ctx.fillRect(x + 28, y + 38, 6, 10);
            break;
            
        case 'seal':
            // Body
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 8, y + 24, 32, 14);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 14, y + 14, 20, 14);
            // Flippers
            ctx.fillRect(x + 4, y + 30, 8, 8);
            ctx.fillRect(x + 36, y + 30, 8, 8);
            // Tail
            ctx.fillRect(x + 38, y + 28, 8, 8);
            // Nose
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 22, y + 24, 4, 3);
            // Eyes
            ctx.fillRect(x + 18, y + 18, 3, 3);
            ctx.fillRect(x + 28, y + 18, 3, 3);
            break;
            
        case 'yeti':
            // Body (big and fluffy)
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 8, y + 18, 32, 26);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 12, y + 4, 24, 18);
            // Fluffy top
            ctx.fillRect(x + 16, y, 18, 8);
            // Arms
            ctx.fillRect(x + 2, y + 20, 10, 14);
            ctx.fillRect(x + 36, y + 20, 10, 14);
            // Face
            ctx.fillStyle = '#b8c5d0';
            ctx.fillRect(x + 18, y + 10, 14, 10);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 20, y + 12, 4, 4);
            ctx.fillRect(x + 28, y + 12, 4, 4);
            // Mouth
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(x + 22, y + 18, 8, 3);
            // Feet
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 12, y + 42, 8, 8);
            ctx.fillRect(x + 28, y + 42, 8, 8);
            break;
            
        // ===== UNDERWATER NPCs =====
        case 'octopus':
            // Tentacles
            ctx.fillStyle = data.bodyColor;
            for (let i = 0; i < 4; i++) {
                ctx.fillRect(x + 6 + i * 10, y + 30, 8, 16);
            }
            // Body
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 12, y + 16, 24, 18);
            // Head dome
            ctx.fillRect(x + 16, y + 6, 18, 14);
            // Eyes
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + 16, y + 18, 8, 8);
            ctx.fillRect(x + 28, y + 18, 8, 8);
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 20, y + 22, 3, 3);
            ctx.fillRect(x + 32, y + 22, 3, 3);
            break;
            
        case 'turtle':
            // Flippers (swimming pose)
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 2, y + 22, 10, 6); // front left flipper
            ctx.fillRect(x + 36, y + 22, 10, 6); // front right flipper
            ctx.fillRect(x + 6, y + 38, 8, 8); // back left flipper
            ctx.fillRect(x + 34, y + 38, 8, 8); // back right flipper
            // Shell (oval shaped)
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 10, y + 16, 28, 22);
            ctx.fillRect(x + 14, y + 12, 20, 6);
            ctx.fillRect(x + 14, y + 36, 20, 4);
            // Shell pattern (hexagonal-ish)
            ctx.fillStyle = '#0d4a2a';
            ctx.fillRect(x + 14, y + 18, 8, 6);
            ctx.fillRect(x + 26, y + 18, 8, 6);
            ctx.fillRect(x + 20, y + 16, 8, 6);
            ctx.fillRect(x + 14, y + 28, 8, 6);
            ctx.fillRect(x + 26, y + 28, 8, 6);
            ctx.fillRect(x + 20, y + 26, 8, 6);
            // Shell edge
            ctx.fillStyle = '#1a6b3a';
            ctx.fillRect(x + 10, y + 22, 4, 10);
            ctx.fillRect(x + 34, y + 22, 4, 10);
            // Head
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 18, y + 4, 12, 12);
            ctx.fillRect(x + 22, y, 6, 6);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 20, y + 6, 4, 4);
            ctx.fillRect(x + 26, y + 6, 4, 4);
            // Beak
            ctx.fillStyle = '#c4956a';
            ctx.fillRect(x + 23, y + 12, 4, 3);
            break;
            
        case 'dolphin':
            // Tail flukes (horizontal)
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 38, y + 24, 10, 5);
            ctx.fillRect(x + 42, y + 20, 6, 5);
            ctx.fillRect(x + 42, y + 28, 6, 5);
            // Curved body
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 10, y + 20, 30, 12);
            ctx.fillRect(x + 6, y + 22, 8, 8);
            ctx.fillRect(x + 36, y + 22, 6, 8);
            // Back curve
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 12, y + 16, 24, 6);
            ctx.fillRect(x + 16, y + 14, 16, 4);
            // Dorsal fin
            ctx.fillRect(x + 22, y + 6, 8, 12);
            ctx.fillRect(x + 24, y + 2, 6, 6);
            ctx.fillRect(x + 27, y, 4, 4);
            // Head/melon
            ctx.fillRect(x + 2, y + 18, 12, 12);
            ctx.fillRect(x + 4, y + 16, 8, 4);
            // Rostrum/beak
            ctx.fillRect(x, y + 22, 6, 6);
            // Smile line
            ctx.fillStyle = '#4080b0';
            ctx.fillRect(x, y + 28, 8, 1);
            // Eye
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 8, y + 22, 4, 4);
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + 9, y + 23, 2, 2);
            // Belly
            ctx.fillStyle = '#e0f4ff';
            ctx.fillRect(x + 10, y + 30, 26, 4);
            ctx.fillRect(x + 4, y + 28, 8, 4);
            // Pectoral fin
            ctx.fillStyle = data.color;
            ctx.fillRect(x + 14, y + 32, 8, 6);
            ctx.fillRect(x + 12, y + 36, 6, 4);
            break;
            
        case 'mermaid':
            // Hair
            ctx.fillStyle = '#00ced1';
            ctx.fillRect(x + 10, y + 4, 28, 24);
            // Tail
            ctx.fillStyle = data.bodyColor;
            ctx.fillRect(x + 16, y + 32, 16, 14);
            ctx.fillRect(x + 12, y + 42, 24, 6);
            // Tail fin
            ctx.fillRect(x + 10, y + 44, 8, 4);
            ctx.fillRect(x + 30, y + 44, 8, 4);
            // Face
            ctx.fillStyle = '#ffdbac';
            ctx.fillRect(x + 14, y + 10, 20, 18);
            // Hair on top
            ctx.fillStyle = '#00ced1';
            ctx.fillRect(x + 12, y + 4, 24, 12);
            ctx.fillRect(x + 8, y + 8, 8, 16);
            ctx.fillRect(x + 32, y + 8, 8, 16);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 18, y + 16, 4, 4);
            ctx.fillRect(x + 28, y + 16, 4, 4);
            // Smile
            ctx.fillStyle = '#d4a574';
            ctx.fillRect(x + 22, y + 24, 6, 2);
            // Shell top
            ctx.fillStyle = '#ff69b4';
            ctx.fillRect(x + 16, y + 28, 6, 4);
            ctx.fillRect(x + 26, y + 28, 6, 4);
            break;
    }
    
    // Star if helped
    if (helped) {
        ctx.fillStyle = '#ffd700';
        ctx.font = '16px sans-serif';
        ctx.fillText('★', x + 18, y - 4);
    }
}

function drawPlayer() {
    const x = gameState.playerX;
    const y = gameState.playerY;
    
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x + SCALED_TILE/2, y + SCALED_TILE - 2, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    const walkOffset = gameState.isWalking ? Math.sin(gameState.playerFrame * Math.PI / 2) * 2 : 0;
    const legOffset = gameState.isWalking ? (gameState.playerFrame % 2) * 4 - 2 : 0;
    
    // Draw hair behind for long styles
    ctx.fillStyle = gameState.hairColor;
    if (gameState.hairStyle === 'long') {
        ctx.fillRect(x + 8, y + 6 - walkOffset, 32, 34);
    } else if (gameState.hairStyle === 'ponytail') {
        ctx.fillRect(x + 32, y + 8 - walkOffset, 6, 20);
    } else if (gameState.hairStyle === 'pigtails') {
        ctx.fillRect(x + 4, y + 8 - walkOffset, 6, 18);
        ctx.fillRect(x + 38, y + 8 - walkOffset, 6, 18);
    }
    
    ctx.fillStyle = gameState.pantsColor;
    ctx.fillRect(x + 14 - legOffset, y + 36 - walkOffset, 8, 12);
    ctx.fillRect(x + 26 + legOffset, y + 36 - walkOffset, 8, 12);
    
    ctx.fillStyle = gameState.shirtColor;
    ctx.fillRect(x + 12, y + 20 - walkOffset, 24, 18);
    
    ctx.fillStyle = gameState.skinColor;
    const armSwing = gameState.isWalking ? Math.sin(gameState.playerFrame * Math.PI / 2) * 3 : 0;
    ctx.fillRect(x + 6, y + 22 - walkOffset + armSwing, 8, 12);
    ctx.fillRect(x + 34, y + 22 - walkOffset - armSwing, 8, 12);
    
    ctx.fillStyle = gameState.skinColor;
    ctx.fillRect(x + 12, y + 6 - walkOffset, 24, 18);
    
    // Draw hair based on style and direction
    ctx.fillStyle = gameState.hairColor;
    
    if (gameState.playerDirection === 'up') {
        // Facing up - show back of head covered in hair
        switch (gameState.hairStyle) {
            case 'short':
                ctx.fillRect(x + 10, y + 2 - walkOffset, 28, 18);
                break;
            case 'medium':
                ctx.fillRect(x + 8, y - walkOffset, 32, 24);
                break;
            case 'long':
                ctx.fillRect(x + 6, y - walkOffset, 36, 28);
                break;
            case 'spiky':
                ctx.fillRect(x + 10, y + 2 - walkOffset, 28, 18);
                ctx.fillRect(x + 14, y - 4 - walkOffset, 6, 10);
                ctx.fillRect(x + 21, y - 8 - walkOffset, 6, 14);
                ctx.fillRect(x + 28, y - 4 - walkOffset, 6, 10);
                break;
            case 'curly':
                ctx.fillRect(x + 6, y - 2 - walkOffset, 36, 24);
                ctx.fillRect(x + 4, y + 6 - walkOffset, 4, 8);
                ctx.fillRect(x + 40, y + 6 - walkOffset, 4, 8);
                ctx.fillRect(x + 14, y - 6 - walkOffset, 4, 6);
                ctx.fillRect(x + 30, y - 6 - walkOffset, 4, 6);
                break;
            case 'ponytail':
                ctx.fillRect(x + 10, y + 2 - walkOffset, 28, 18);
                // Ponytail going down the back
                ctx.fillRect(x + 18, y + 18 - walkOffset, 12, 20);
                ctx.fillRect(x + 20, y + 36 - walkOffset, 8, 6);
                break;
            case 'pigtails':
                ctx.fillRect(x + 10, y + 2 - walkOffset, 28, 18);
                // Pigtails going down the back
                ctx.fillRect(x + 4, y + 8 - walkOffset, 10, 24);
                ctx.fillRect(x + 34, y + 8 - walkOffset, 10, 24);
                break;
            case 'mohawk':
                ctx.fillRect(x + 12, y + 2 - walkOffset, 24, 18);
                ctx.fillRect(x + 20, y - 6 - walkOffset, 8, 12);
                ctx.fillRect(x + 18, y - 2 - walkOffset, 12, 4);
                break;
        }
    } else {
        // Facing down, left, or right - normal hair
        switch (gameState.hairStyle) {
            case 'short':
                ctx.fillRect(x + 12, y + 2 - walkOffset, 24, 10);
                ctx.fillRect(x + 10, y + 6 - walkOffset, 4, 8);
                ctx.fillRect(x + 34, y + 6 - walkOffset, 4, 8);
                break;
            case 'medium':
                ctx.fillRect(x + 10, y - walkOffset, 28, 12);
                ctx.fillRect(x + 6, y + 6 - walkOffset, 6, 14);
                ctx.fillRect(x + 36, y + 6 - walkOffset, 6, 14);
                break;
            case 'long':
                ctx.fillRect(x + 10, y - walkOffset, 28, 12);
                ctx.fillRect(x + 6, y + 6 - walkOffset, 6, 18);
                ctx.fillRect(x + 36, y + 6 - walkOffset, 6, 18);
                break;
            case 'spiky':
                ctx.fillRect(x + 12, y + 4 - walkOffset, 24, 8);
                ctx.fillRect(x + 14, y - 4 - walkOffset, 6, 10);
                ctx.fillRect(x + 21, y - 8 - walkOffset, 6, 14);
                ctx.fillRect(x + 28, y - 4 - walkOffset, 6, 10);
                ctx.fillRect(x + 10, y + 6 - walkOffset, 4, 6);
                ctx.fillRect(x + 34, y + 6 - walkOffset, 4, 6);
                break;
            case 'curly':
                ctx.fillRect(x + 10, y - walkOffset, 28, 12);
                ctx.fillRect(x + 6, y + 4 - walkOffset, 8, 14);
                ctx.fillRect(x + 34, y + 4 - walkOffset, 8, 14);
                // Curly bumps
                ctx.fillRect(x + 4, y + 8 - walkOffset, 4, 4);
                ctx.fillRect(x + 40, y + 8 - walkOffset, 4, 4);
                ctx.fillRect(x + 6, y + 14 - walkOffset, 4, 4);
                ctx.fillRect(x + 38, y + 14 - walkOffset, 4, 4);
                ctx.fillRect(x + 14, y - 4 - walkOffset, 4, 4);
                ctx.fillRect(x + 30, y - 4 - walkOffset, 4, 4);
                break;
            case 'ponytail':
                ctx.fillRect(x + 12, y + 2 - walkOffset, 24, 10);
                ctx.fillRect(x + 10, y + 6 - walkOffset, 4, 8);
                ctx.fillRect(x + 34, y + 6 - walkOffset, 4, 8);
                // Ponytail holder
                ctx.fillRect(x + 34, y + 6 - walkOffset, 8, 6);
                break;
            case 'pigtails':
                ctx.fillRect(x + 12, y + 2 - walkOffset, 24, 10);
                ctx.fillRect(x + 10, y + 6 - walkOffset, 4, 8);
                ctx.fillRect(x + 34, y + 6 - walkOffset, 4, 8);
                // Pigtail holders
                ctx.fillRect(x + 4, y + 6 - walkOffset, 8, 6);
                ctx.fillRect(x + 36, y + 6 - walkOffset, 8, 6);
                break;
            case 'mohawk':
                ctx.fillRect(x + 20, y - 6 - walkOffset, 8, 18);
                ctx.fillRect(x + 18, y - 2 - walkOffset, 12, 4);
                ctx.fillRect(x + 16, y + 4 - walkOffset, 16, 8);
                break;
        }
    }
    
    // Draw crown if player has it
    if (gameState.hasCrown) {
        const crownY = (gameState.hairStyle === 'spiky' || gameState.hairStyle === 'mohawk') ? y - 14 : y - 4;
        ctx.fillStyle = '#ffd700'; // Gold
        // Crown base
        ctx.fillRect(x + 10, crownY - walkOffset, 28, 6);
        // Crown points
        ctx.fillRect(x + 12, crownY - 6 - walkOffset, 6, 8);
        ctx.fillRect(x + 21, crownY - 8 - walkOffset, 6, 10);
        ctx.fillRect(x + 30, crownY - 6 - walkOffset, 6, 8);
        // Jewels
        ctx.fillStyle = '#ff0000'; // Red jewel
        ctx.fillRect(x + 22, crownY - 4 - walkOffset, 4, 4);
        ctx.fillStyle = '#00bfff'; // Blue jewels
        ctx.fillRect(x + 13, crownY - 2 - walkOffset, 3, 3);
        ctx.fillRect(x + 32, crownY - 2 - walkOffset, 3, 3);
    }
    
    ctx.fillStyle = '#000';
    if (gameState.playerDirection !== 'up') {
        const eyeX = gameState.playerDirection === 'left' ? -3 : gameState.playerDirection === 'right' ? 3 : 0;
        ctx.fillRect(x + 16 + eyeX, y + 14 - walkOffset, 4, 4);
        ctx.fillRect(x + 28 + eyeX, y + 14 - walkOffset, 4, 4);
    }
}

function drawInteractionPrompt() {
    const x = currentNPC.pixelX + SCALED_TILE / 2 - 30;
    const y = currentNPC.pixelY - 24;
    const bounce = Math.sin(Date.now() / 200) * 3;
    
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(x - 4, y - 4 + bounce, 68, 22);
    ctx.fillStyle = '#ffd700';
    ctx.font = '10px "Press Start 2P"';
    ctx.fillText('SPACE', x + 4, y + 12 + bounce);
}

function drawPartyInteractionPrompt(npc) {
    const x = npc.pixelX + SCALED_TILE / 2 - 30;
    const y = npc.pixelY - 24;
    const bounce = Math.sin(Date.now() / 200) * 3;
    
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(x - 4, y - 4 + bounce, 68, 22);
    ctx.fillStyle = '#ffd700';
    ctx.font = '10px "Press Start 2P"';
    ctx.fillText('TALK', x + 10, y + 12 + bounce);
}

// ===== GAME LOOP =====
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    
    updatePlayer(deltaTime);
    render();
    
    requestAnimationFrame(gameLoop);
}

// ===== START =====
document.addEventListener('DOMContentLoaded', init);
