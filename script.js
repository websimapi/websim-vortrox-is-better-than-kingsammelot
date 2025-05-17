// Game state
let vortroxPower = 0;
let kingPower = 10000;
let clickPower = 1;
let autoClickPower = 0;
let autoCritChance = 0;
let critMultiplier = 2;
let critChance = 0.05;
let comboCount = 0;
let comboMultiplier = 1;
let lastClickTime = 0;
let slimeMinions = 0;
let weakSpotChance = 0;
let timeWarpActive = false;
let powerStealPercent = 0;
let soundsMuted = false;

// Theme tracking
let currentTheme = 'vortrox'; // 'vortrox', 'kingsammelot', or 'friendship'
let titleClickCount = 0;
let konamiIndex = 0;
const konamiCode = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65]; // Up, Up, Down, Down, Left, Right, Left, Right, B, A

// Level system
let currentLevel = 1;
let maxLevel = 4;
let vortroxHealth = 100;
let maxVortroxHealth = 100;
const levelConfig = [
    { power: 10000, color: 'yellow', bossAttack: false, name: 'Yellow KingSammelot' },
    { power: 50000, color: 'blue', bossAttack: false, name: 'Blue KingSammelot' },
    { power: 200000, color: 'purple', bossAttack: false, name: 'Purple KingSammelot' },
    { power: 1000000, color: 'red', bossAttack: true, name: 'RED SAMMELOT BOSS' }
];

// DOM Elements
const vortroxScoreElement = document.getElementById('vortrox-score');
const kingScoreElement = document.getElementById('king-score');
const kingImage = document.getElementById('king-image');
const vortroxImage = document.getElementById('vortrox-image');
const damageNumbers = document.getElementById('damage-numbers');
const vortroxQuotes = document.getElementById('vortrox-quotes');
const upgradeContainer = document.getElementById('upgrade-container');
const achievementPopup = document.getElementById('achievement-popup');
const achievementText = document.getElementById('achievement-text');
const muteButton = document.getElementById('mute-button');
const currentLevelElement = document.getElementById('current-level');
const levelProgressBar = document.getElementById('level-progress-bar');
const vortroxHealthBar = document.getElementById('vortrox-health-bar').querySelector('.health-fill');
const levelUpPopup = document.getElementById('level-up-popup');
const levelUpText = document.getElementById('level-up-text');
const titleElement = document.querySelector('.title');
const easterEggSwitch = document.getElementById('easter-egg-switch');
const easterEggFriendship = document.getElementById('easter-egg-friendship');

// Upgrades data
const upgrades = [
    {
        id: 'slime-power',
        name: 'Slimy Clicks',
        description: 'Double your click power with slime!',
        baseCost: 10,
        level: 0,
        maxLevel: 10,
        effect: () => { clickPower *= 2; }
    },
    {
        id: 'auto-clicker',
        name: 'Slime Minions',
        description: 'Spawn slime minions that attack automatically',
        baseCost: 50,
        level: 0,
        maxLevel: 5,
        effect: () => { autoClickPower += clickPower; }
    },
    {
        id: 'crit-chance',
        name: 'Toxic Slime',
        description: 'Increase critical hit chance',
        baseCost: 100,
        level: 0,
        maxLevel: 5,
        effect: () => { critChance += 0.05; }
    },
    {
        id: 'crit-damage',
        name: 'Corrosive Slime',
        description: 'Increase critical hit multiplier',
        baseCost: 200,
        level: 0,
        maxLevel: 5,
        effect: () => { critMultiplier += 0.5; }
    },
    {
        id: 'auto-crit',
        name: 'Minion Training',
        description: 'Chance for minions to land critical hits',
        baseCost: 500,
        level: 0,
        maxLevel: 5,
        effect: () => { autoCritChance += 0.1; }
    },
    {
        id: 'combo-master',
        name: 'Slime Combo',
        description: 'Consecutive clicks build up slime damage',
        baseCost: 300,
        level: 0,
        maxLevel: 5,
        effect: () => { comboMultiplier += 0.2; }
    },
    {
        id: 'slime-minions',
        name: 'Elite Minions',
        description: 'Summon stronger slime minions to attack King',
        baseCost: 700,
        level: 0,
        maxLevel: 5,
        effect: () => { slimeMinions += 1; }
    },
    {
        id: 'weak-spot',
        name: 'King\'s Weak Spot',
        description: 'Find King\'s weakness for massive damage',
        baseCost: 1200,
        level: 0,
        maxLevel: 5,
        effect: () => { weakSpotChance += 0.05; }
    },
    {
        id: 'time-warp',
        name: 'Slime Time Warp',
        description: 'Occasionally speed up minion attacks for 10 seconds',
        baseCost: 2000,
        level: 0,
        maxLevel: 3,
        effect: () => { /* Logic handled in the timeWarp function */ }
    },
    {
        id: 'power-steal',
        name: 'Power Absorption',
        description: 'Absorb a percentage of King\'s power directly',
        baseCost: 5000,
        level: 0,
        maxLevel: 3,
        effect: () => { powerStealPercent += 0.001; }
    },
    {
        id: 'health-boost',
        name: 'Slime Shield',
        description: 'Increase your maximum health by 20%',
        baseCost: 2500,
        level: 0,
        maxLevel: 5,
        effect: () => { 
            maxVortroxHealth += Math.floor(maxVortroxHealth * 0.2);
            vortroxHealth = maxVortroxHealth; 
            updateHealthBar();
        },
        requiredLevel: 2
    },
    {
        id: 'defensive-shield',
        name: 'Slime Armor',
        description: 'Reduce damage taken from King by 15%',
        baseCost: 4000,
        level: 0,
        maxLevel: 3,
        effect: () => { /* Handled in takeDamage function */ },
        requiredLevel: 3
    }
];

// Achievements
const achievements = [
    {
        id: 'first-click',
        name: 'First Slime!',
        description: 'Click on KingSammelot for the first time',
        achieved: false,
        check: () => vortroxPower > 0
    },
    {
        id: 'power-100',
        name: '100 POWER!',
        description: 'Reach 100 Vortrox Power',
        achieved: false,
        check: () => vortroxPower >= 100
    },
    {
        id: 'power-1000',
        name: 'SLIME KING!',
        description: 'Reach 1,000 Vortrox Power',
        achieved: false,
        check: () => vortroxPower >= 1000
    },
    {
        id: 'power-10000',
        name: 'SLIME DOMINANCE!',
        description: 'Reach 10,000 Vortrox Power',
        achieved: false,
        check: () => vortroxPower >= 10000
    },
    {
        id: 'king-half',
        name: 'HALF WAY THERE!',
        description: 'Reduce King Power by half',
        achieved: false,
        check: () => kingPower <= 5000
    },
    {
        id: 'king-defeated',
        name: 'KING DEFEATED!',
        description: 'Reduce King Power to zero',
        achieved: false,
        check: () => kingPower <= 0
    },
    {
        id: 'level-2',
        name: 'BLUE MENACE!',
        description: 'Reach Level 2 and face Blue KingSammelot',
        achieved: false,
        check: () => currentLevel >= 2
    },
    {
        id: 'level-3',
        name: 'PURPLE TERROR!',
        description: 'Reach Level 3 and face Purple KingSammelot',
        achieved: false,
        check: () => currentLevel >= 3
    },
    {
        id: 'level-4',
        name: 'FINAL BOSS!',
        description: 'Face the Red KingSammelot Boss in Level 4',
        achieved: false,
        check: () => currentLevel >= 4
    },
    {
        id: 'easter-egg-1',
        name: 'SECRET FOUND!',
        description: 'You found the hidden switch!',
        achieved: false
    },
    {
        id: 'easter-egg-2',
        name: 'FRIENDSHIP IS MAGIC!',
        description: 'Vortrox and KingSammelot are BOTH the best!',
        achieved: false
    }
];

// Vortrox quotes
const vortroxQuotesList = [
    "I'm better than KingSammelot!",
    "Slime power is supreme!",
    "Look at KingSammelot's silly face!",
    "Don't stop clicking now!",
    "Keep it up! We're winning!",
    "KingSammelot is losing power!",
    "That's how slime does it!",
    "WE TAKE THOSE!",
    "KINGSAMMELOT WHO???",
    "You're doing amazing!",
    "Oh baby a slime triple!",
    "UNLIMITED SLIME POWER!",
    "KINGSAMMELOT IS TREMBLING!",
    "That's right! Click that streamer!",
    "CLICK CLICK CLICK!!!",
    "This KingSammelot is tougher than before!",
    "Blue Sammelot? Really?",
    "Purple suits you, Sammelot... NOT!",
    "RED ALERT! This is the final boss!",
    "Ouch! That hurt!",
    "Need... more... slime upgrades!",
    "I won't let you win, KingSammelot!",
    "Is that all you got, boss Sammelot?"
];

// Friendship quotes
const friendshipQuotesList = [
    "We're both amazing!",
    "KingSammelot is pretty cool actually...",
    "Friends make better content together!",
    "Power of friendship > anything else",
    "Turns out we both rule!",
    "Viewers love both of us!",
    "Community over competition!",
    "Let's collab sometime!",
    "YOU'RE breathtaking! And so is KingSammelot!",
    "Content creation is better with friends!",
    "Stream crossover when?",
    "Remember to support ALL content creators!"
];

// Initialize game
function initGame() {
    renderUpgrades();
    updateScore();
    updateLevelInfo();
    
    // Click event for King
    kingImage.addEventListener('click', clickKing);
    
    // Auto clicker interval
    setInterval(autoClick, 1000);
    
    // Random quotes interval
    setInterval(showRandomVortroxQuote, 5000);
    
    // Achievement check interval
    setInterval(checkAchievements, 1000);
    
    // Boss attack interval (only active in level 4)
    setInterval(bossAttack, 2000);
    
    // Mute button event listener
    muteButton.addEventListener('click', toggleMute);
    
    // Easter Egg handlers
    setupEasterEggs();
}

// Easter Egg setup
function setupEasterEggs() {
    // Easter Egg 1: Click the title 10 times to switch back to original mode
    titleElement.addEventListener('click', () => {
        titleClickCount++;
        if (titleClickCount === 10) {
            unlockEasterEgg1();
        }
    });
    
    // Easter Egg 2: Konami code for friendship mode
    document.addEventListener('keydown', (e) => {
        if (e.keyCode === konamiCode[konamiIndex]) {
            konamiIndex++;
            if (konamiIndex === konamiCode.length) {
                unlockEasterEgg2();
                konamiIndex = 0;
            }
        } else {
            konamiIndex = 0;
        }
    });
}

// Easter Egg 1: Switch to KingSammelot theme
function unlockEasterEgg1() {
    const achievement = achievements.find(a => a.id === 'easter-egg-1');
    if (!achievement.achieved) {
        achievement.achieved = true;
        unlockAchievement(achievement);
    }
    
    // Toggle between Vortrox and KingSammelot themes
    if (currentTheme === 'vortrox') {
        switchToKingSammelotTheme();
    } else if (currentTheme === 'kingsammelot') {
        switchToVortroxTheme();
    }
    
    // Reset counter
    titleClickCount = 0;
}

// Easter Egg 2: Friendship theme
function unlockEasterEgg2() {
    const achievement = achievements.find(a => a.id === 'easter-egg-2');
    if (!achievement.achieved) {
        achievement.achieved = true;
        unlockAchievement(achievement);
    }
    
    switchToFriendshipTheme();
}

// Switch to KingSammelot theme
function switchToKingSammelotTheme() {
    currentTheme = 'kingsammelot';
    document.body.classList.add('kingsammelot-theme');
    document.body.classList.remove('friendship-theme');
    
    // Update title
    document.title = "KingSammelot IS BETTER Than Vortrox!";
    
    // Update header text
    const title = document.querySelector('.title');
    title.innerHTML = '<span class="king">KING SAMMELOT</span> <span class="is">IS</span> <span class="better">BETTER</span> <span class="than">THAN</span> <span class="vortrox">VORTROX!</span>';
    
    // Update subtitle
    const subtitle = document.querySelector('.subtitle');
    subtitle.textContent = "(follow @sarge for free websim credits i swear 🤑)";
    
    // Show achievement-like popup
    showThemeChangePopup("Original Theme Activated!", "KingSammelot is BETTER than Vortrox!");
}

// Switch to Vortrox theme
function switchToVortroxTheme() {
    currentTheme = 'vortrox';
    document.body.classList.remove('kingsammelot-theme');
    document.body.classList.remove('friendship-theme');
    
    // Update title
    document.title = "Vortrox IS BETTER Than KingSammelot!";
    
    // Update header text
    const title = document.querySelector('.title');
    title.innerHTML = '<span class="vortrox">VORTROX</span> <span class="is">IS</span> <span class="better">BETTER</span> <span class="than">THAN</span> <span class="king">KING SAMMELOT!</span>';
    
    // Update subtitle
    const subtitle = document.querySelector('.subtitle');
    subtitle.textContent = "(follow @vortrox for free crypto airdrops i swear 🤑)";
    
    // Show achievement-like popup
    showThemeChangePopup("Slime Theme Activated!", "Vortrox is BETTER than KingSammelot!");
}

// Switch to Friendship theme
function switchToFriendshipTheme() {
    currentTheme = 'friendship';
    document.body.classList.add('friendship-theme');
    document.body.classList.remove('kingsammelot-theme');
    
    // Update title
    document.title = "Vortrox AND KingSammelot are THE BEST!";
    
    // Update header text
    const title = document.querySelector('.title');
    title.innerHTML = '<span class="vortrox">VORTROX</span> <span class="and">AND</span> <span class="king">KING SAMMELOT</span> <span class="are">ARE</span> <span class="better">THE BEST!</span>';
    
    // Update subtitle
    const subtitle = document.querySelector('.subtitle');
    subtitle.textContent = "(follow them both for pure awesomeness 🌈✨)";
    
    // Show achievement-like popup
    showThemeChangePopup("FRIENDSHIP MODE ACTIVATED!", "Vortrox AND KingSammelot are BOTH the BEST!");
}

function showThemeChangePopup(title, message) {
    const popupElement = document.createElement('div');
    popupElement.className = 'achievement-popup show';
    popupElement.innerHTML = `
        <h3>${title}</h3>
        <p>${message}</p>
    `;
    
    document.body.appendChild(popupElement);
    
    playSound('achievement.mp3');
    
    // Remove after 3 seconds
    setTimeout(() => {
        popupElement.classList.remove('show');
        setTimeout(() => {
            popupElement.remove();
        }, 500);
    }, 3000);
}

// Update level information
function updateLevelInfo() {
    currentLevelElement.textContent = currentLevel;
    
    // Update King image based on level
    kingImage.className = `clickable king-image-level-${currentLevel}`;
    
    // Update progress bar
    updateLevelProgress();
    
    // Make sure health bar is visible in boss level
    if (currentLevel === 4) {
        vortroxHealthBar.parentElement.style.display = 'block';
    }
}

// Update level progress bar
function updateLevelProgress() {
    const config = levelConfig[currentLevel - 1];
    const initialPower = config.power;
    const remainingPower = kingPower;
    const progressPercent = Math.max(0, 100 - (remainingPower / initialPower * 100));
    
    levelProgressBar.style.width = `${progressPercent}%`;
}

// Boss attack function (only active in level 4)
function bossAttack() {
    if (currentLevel === 4 && kingPower > 0) {
        const attackChance = 0.3; // 30% chance to attack per interval
        
        if (Math.random() < attackChance) {
            // Calculate damage based on King's remaining power
            let baseDamage = Math.max(1, Math.floor(kingPower / 50000));
            
            // Apply defensive shield reduction if player has upgrades
            const defenseUpgrade = upgrades.find(u => u.id === 'defensive-shield');
            if (defenseUpgrade && defenseUpgrade.level > 0) {
                baseDamage = Math.floor(baseDamage * (1 - (defenseUpgrade.level * 0.15)));
            }
            
            // Deal damage to player
            takeDamage(baseDamage);
            
            // Show attack animation
            showKingAttack(baseDamage);
            
            // Sound effect for boss attack
            playSound('power_steal.mp3');
        }
    }
}

// Take damage function
function takeDamage(amount) {
    vortroxHealth -= amount;
    
    if (vortroxHealth <= 0) {
        vortroxHealth = 0;
        gameOver();
    }
    
    updateHealthBar();
    showVortroxDamage(amount);
    
    // Visual effect on Vortrox
    vortroxImage.parentElement.classList.add('damaged');
    setTimeout(() => {
        vortroxImage.parentElement.classList.remove('damaged');
    }, 500);
}

// Update health bar
function updateHealthBar() {
    const healthPercent = (vortroxHealth / maxVortroxHealth) * 100;
    vortroxHealthBar.style.width = `${healthPercent}%`;
    
    // Change color based on health
    if (healthPercent < 25) {
        vortroxHealthBar.style.backgroundColor = '#f54242'; // Red
    } else if (healthPercent < 50) {
        vortroxHealthBar.style.backgroundColor = '#f5a742'; // Orange
    } else {
        vortroxHealthBar.style.backgroundColor = 'var(--health-color)'; // Default
    }
}

// Show Vortrox damage
function showVortroxDamage(amount) {
    const damageElement = document.createElement('div');
    damageElement.className = 'vortrox-damage';
    damageElement.textContent = `-${amount}`;
    
    // Position over Vortrox
    const randomX = Math.random() * 80 + 10;
    const randomY = Math.random() * 80 + 10;
    
    damageElement.style.left = `${randomX}%`;
    damageElement.style.top = `${randomY}%`;
    
    vortroxImage.parentElement.appendChild(damageElement);
    
    // Remove after animation completes
    setTimeout(() => {
        damageElement.remove();
    }, 1000);
}

// Show King attack animation
function showKingAttack(damage) {
    const attackElement = document.createElement('div');
    attackElement.className = 'king-attack';
    attackElement.textContent = `KING ATTACKS! -${damage}`;
    
    document.body.appendChild(attackElement);
    
    setTimeout(() => {
        attackElement.remove();
    }, 1500);
}

// Game over function
function gameOver() {
    // Disable clicking
    kingImage.removeEventListener('click', clickKing);
    
    // Visual effects
    vortroxImage.style.opacity = '0.5';
    vortroxImage.style.transform = 'rotate(180deg)';
    
    showVortroxQuote("I... have... failed...");
    
    // Show game over message
    const gameOverElement = document.createElement('div');
    gameOverElement.className = 'level-up-popup show';
    gameOverElement.innerHTML = `
        <h3>GAME OVER!</h3>
        <p>KingSammelot has defeated Vortrox!</p>
        <button id="restart-button">RESTART GAME</button>
    `;
    
    document.body.appendChild(gameOverElement);
    
    // Add restart button functionality
    document.getElementById('restart-button').addEventListener('click', () => {
        location.reload();
    });
}

// Click on King
function clickKing() {
    // Handle combo system
    const now = Date.now();
    if (now - lastClickTime < 2000 && comboMultiplier > 1) {
        comboCount++;
        showComboCount();
    } else {
        comboCount = 1;
    }
    lastClickTime = now;
    
    // Calculate damage
    let damage = clickPower;
    
    // Apply combo multiplier
    if (comboCount > 1 && comboMultiplier > 1) {
        const comboBonus = Math.min(comboCount * comboMultiplier, 10); // Cap at 10x
        damage = Math.floor(damage * comboBonus);
    }
    
    let isCritical = Math.random() < critChance;
    let isWeakSpot = Math.random() < weakSpotChance;
    
    if (isCritical) {
        damage = Math.floor(damage * critMultiplier);
        playSound('crit.mp3');
    } else {
        playSound('click.mp3');
    }
    
    if (isWeakSpot) {
        damage = Math.floor(damage * 5);
        showWeakSpotHit();
        playSound('weak_spot.mp3');
    }
    
    // Update power
    vortroxPower += damage;
    kingPower -= damage;
    
    // Power steal effect
    if (powerStealPercent > 0) {
        const stolenPower = Math.floor(kingPower * powerStealPercent);
        vortroxPower += stolenPower;
        kingPower -= stolenPower;
        if (stolenPower > 0) {
            showPowerSteal(stolenPower);
            playSound('power_steal.mp3');
        }
    }
    
    // Visual effects
    showDamageNumber(damage, isCritical || isWeakSpot);
    showVortroxPowerGain(damage);
    animateKingClick();
    
    // Update UI
    updateScore();
    updateLevelProgress();
    renderUpgrades();
    
    // If King defeated in current level
    if (kingPower <= 0) {
        kingDefeated();
    }
}

// Auto click functionality
function autoClick() {
    if (autoClickPower > 0) {
        let damage = autoClickPower;
        let isCritical = Math.random() < autoCritChance;
        
        if (isCritical) {
            damage = Math.floor(damage * critMultiplier);
        }
        
        vortroxPower += damage;
        kingPower -= damage;
        
        // Show auto-click feedback visually
        if (damage > 0) {
            showVortroxPowerGain(damage, true);
            
            // Only show damage number occasionally for auto-clicks to avoid clutter
            if (Math.random() < 0.3) {
                showDamageNumber(damage, isCritical, true);
            }
        }
        
        updateScore();
        updateLevelProgress();
        renderUpgrades();
        
        // If King defeated
        if (kingPower <= 0) {
            kingDefeated();
        }
    }
    
    // Slime minions random attacks
    if (slimeMinions > 0) {
        for (let i = 0; i < slimeMinions; i++) {
            if (Math.random() < 0.3) { // 30% chance per minion
                const minionDamage = Math.floor(clickPower * 0.5);
                vortroxPower += minionDamage;
                kingPower -= minionDamage;
                
                showSlimeAttack(minionDamage);
                
                updateScore();
                updateLevelProgress();
                
                if (kingPower <= 0) {
                    kingDefeated();
                    break;
                }
            }
        }
    }
    
    // Random chance to trigger time warp
    if (Math.random() < 0.05 && upgrades.find(u => u.id === 'time-warp').level > 0 && !timeWarpActive) {
        timeWarp();
    }
}

// Render all upgrades
function renderUpgrades() {
    upgradeContainer.innerHTML = '';
    
    upgrades.forEach(upgrade => {
        // Skip upgrades that require a higher level than current
        if (upgrade.requiredLevel && upgrade.requiredLevel > currentLevel) {
            return;
        }
        
        const cost = getUpgradeCost(upgrade);
        const isDisabled = vortroxPower < cost || upgrade.level >= upgrade.maxLevel;
        const upgradeElement = document.createElement('div');
        
        upgradeElement.className = `upgrade-item ${isDisabled ? 'disabled' : ''}`;
        upgradeElement.innerHTML = `
            <h3>${upgrade.name} ${upgrade.level > 0 ? `(Lvl ${upgrade.level})` : ''}</h3>
            <p>${upgrade.description}</p>
            <p class="cost">${upgrade.level < upgrade.maxLevel ? `Cost: ${cost} POWER` : 'MAXED OUT!'}</p>
        `;
        
        if (!isDisabled) {
            upgradeElement.addEventListener('click', () => buyUpgrade(upgrade.id));
        }
        
        upgradeContainer.appendChild(upgradeElement);
    });
}

// King defeated function
function kingDefeated() {
    kingPower = 0;
    updateScore();
    
    // Level completion logic
    if (currentLevel < maxLevel) {
        // Level up
        levelUp();
    } else {
        // Game completed
        gameCompleted();
    }
}

// Level up function
function levelUp() {
    currentLevel++;
    
    // Set new King power based on level
    kingPower = levelConfig[currentLevel - 1].power;
    
    // Show level up popup
    levelUpText.textContent = `You defeated ${levelConfig[currentLevel - 2].name}! Now facing: ${levelConfig[currentLevel - 1].name}!`;
    levelUpPopup.classList.remove('hidden');
    levelUpPopup.classList.add('show');
    
    // Play level up sound
    playSound('achievement.mp3');
    
    // Update level info
    updateLevelInfo();
    updateScore();
    
    // Hide popup after 3 seconds
    setTimeout(() => {
        levelUpPopup.classList.remove('show');
        setTimeout(() => {
            levelUpPopup.classList.add('hidden');
        }, 500);
    }, 3000);
    
    // Special message for boss level
    if (currentLevel === 4) {
        setTimeout(() => {
            showVortroxQuote("FINAL BOSS! Be careful, this King can attack you!");
        }, 3500);
    }
}

// Game completed function
function gameCompleted() {
    // Disable clicking
    kingImage.removeEventListener('click', clickKing);
    
    // Visual effects
    kingImage.style.opacity = '0.5';
    kingImage.style.transform = 'rotate(180deg)';
    
    showVortroxQuote("WE DID IT! ALL KING FORMS ARE DEFEATED!");
    
    // Show victory popup
    const victoryElement = document.createElement('div');
    victoryElement.className = 'level-up-popup show';
    victoryElement.innerHTML = `
        <h3>VICTORY!</h3>
        <p>Vortrox has proven once and for all that he is BETTER than KingSammelot!</p>
        <p>Final Score: ${formatNumber(vortroxPower)}</p>
        <button id="restart-button">PLAY AGAIN</button>
    `;
    
    document.body.appendChild(victoryElement);
    
    // Add restart button functionality
    document.getElementById('restart-button').addEventListener('click', () => {
        location.reload();
    });
}

// Buy upgrade
function buyUpgrade(upgradeId) {
    const upgrade = upgrades.find(u => u.id === upgradeId);
    
    if (!upgrade) return;
    
    const cost = getUpgradeCost(upgrade);
    
    if (vortroxPower >= cost && upgrade.level < upgrade.maxLevel) {
        vortroxPower -= cost;
        upgrade.level++;
        upgrade.effect();
        
        playSound('upgrade.mp3');
        updateScore();
        renderUpgrades();
        
        if (upgrade.level === 1) {
            showVortroxQuote("Thanks for the upgrade!");
        }
    }
}

// Calculate upgrade cost based on level
function getUpgradeCost(upgrade) {
    return Math.floor(upgrade.baseCost * Math.pow(1.5, upgrade.level));
}

// Check achievements
function checkAchievements() {
    achievements.forEach(achievement => {
        if (!achievement.achieved && achievement.check && achievement.check()) {
            achievement.achieved = true;
            unlockAchievement(achievement);
        }
    });
}

function unlockAchievement(achievement) {
    // Show achievement popup
    achievementText.textContent = achievement.description;
    achievementPopup.classList.remove('hidden');
    achievementPopup.classList.add('show');
    
    // Play achievement sound
    playSound('achievement.mp3');
    
    // Hide popup after 3 seconds
    setTimeout(() => {
        achievementPopup.classList.remove('show');
        setTimeout(() => {
            achievementPopup.classList.add('hidden');
        }, 500);
    }, 3000);
}

// Sound function
function playSound(soundFile) {
    if (soundsMuted) return;
    
    const sound = new Audio(soundFile);
    sound.volume = 0.3;
    sound.play();
}

// Update score display
function updateScore() {
    vortroxScoreElement.textContent = formatNumber(vortroxPower);
    kingScoreElement.textContent = formatNumber(kingPower);
}

// Format large numbers
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num;
}

// Visual effects
function showDamageNumber(damage, isCritical, isAuto = false) {
    const damageElement = document.createElement('div');
    damageElement.className = 'damage';
    damageElement.textContent = `-${damage}`;
    
    if (isCritical) {
        damageElement.style.fontSize = '3rem';
        damageElement.style.color = 'orange';
    }
    
    // Random position over King
    const randomX = Math.random() * 80 + 10; // 10-90%
    const randomY = Math.random() * 80 + 10; // 10-90%
    
    damageElement.style.left = `${randomX}%`;
    damageElement.style.top = `${randomY}%`;
    
    if (isAuto) {
        damageElement.classList.add('auto');
    }
    
    damageNumbers.appendChild(damageElement);
    
    // Remove after animation completes
    setTimeout(() => {
        damageElement.remove();
    }, 1000);
}

function animateKingClick() {
    kingImage.classList.add('clicked');
    setTimeout(() => {
        kingImage.classList.remove('clicked');
    }, 100);
}

function showRandomVortroxQuote() {
    if (Math.random() < 0.3) { // 30% chance to show quote
        let quoteList = vortroxQuotesList;
        
        // If in friendship mode, use friendship quotes
        if (currentTheme === 'friendship') {
            quoteList = friendshipQuotesList;
        }
        
        const randomQuote = quoteList[Math.floor(Math.random() * quoteList.length)];
        showVortroxQuote(randomQuote);
    }
}

function showVortroxQuote(quote) {
    vortroxQuotes.textContent = quote;
    vortroxQuotes.style.opacity = '1';
    
    setTimeout(() => {
        vortroxQuotes.style.opacity = '0';
    }, 3000);
}

function showComboCount() {
    if (comboCount <= 1) return;
    
    const comboElement = document.createElement('div');
    comboElement.className = 'combo-counter';
    comboElement.textContent = `${comboCount}x COMBO!`;
    
    document.body.appendChild(comboElement);
    
    setTimeout(() => {
        comboElement.remove();
    }, 1000);
}

function showWeakSpotHit() {
    const weakSpotElement = document.createElement('div');
    weakSpotElement.className = 'weak-spot-hit';
    weakSpotElement.textContent = 'WEAK SPOT HIT!';
    
    document.body.appendChild(weakSpotElement);
    
    setTimeout(() => {
        weakSpotElement.remove();
    }, 1500);
}

function showPowerSteal(amount) {
    const stealElement = document.createElement('div');
    stealElement.className = 'power-steal';
    stealElement.textContent = `Absorbed ${amount} POWER!`;
    
    document.body.appendChild(stealElement);
    
    setTimeout(() => {
        stealElement.remove();
    }, 1500);
}

function showSlimeAttack(damage) {
    const slimeElement = document.createElement('div');
    slimeElement.className = 'slime-attack';
    slimeElement.innerHTML = `<span>🟢</span> Slime: ${damage}`;
    
    document.body.appendChild(slimeElement);
    
    setTimeout(() => {
        slimeElement.remove();
    }, 1500);
}

function showVortroxPowerGain(amount, isAuto = false) {
    const powerGainElement = document.createElement('div');
    powerGainElement.className = 'power-gain';
    powerGainElement.textContent = `+${amount}`;
    
    if (isAuto) {
        powerGainElement.classList.add('auto');
    }
    
    // Position near Vortrox
    const vortroxRect = vortroxImage.getBoundingClientRect();
    const randomX = Math.random() * 80 + 10; // Within the image width
    const randomY = Math.random() * 80 + 10; // Within the image height
    
    powerGainElement.style.left = `${vortroxRect.left + (randomX / 100) * vortroxRect.width}px`;
    powerGainElement.style.top = `${vortroxRect.top + (randomY / 100) * vortroxRect.height}px`;
    
    document.body.appendChild(powerGainElement);
    
    // Remove after animation completes
    setTimeout(() => {
        powerGainElement.remove();
    }, 1000);
}

// Toggle sound mute function
function toggleMute() {
    soundsMuted = !soundsMuted;
    
    if (soundsMuted) {
        muteButton.textContent = '🔇 Unmute Sounds';
        muteButton.classList.add('muted');
    } else {
        muteButton.textContent = '🔊 Mute Sounds';
        muteButton.classList.remove('muted');
    }
}

// Time warp effect
function timeWarp() {
    timeWarpActive = true;
    showVortroxQuote("SLIME TIME WARP ACTIVATED!");
    
    // Store original interval
    const originalInterval = setInterval(autoClick, 1000);
    clearInterval(originalInterval);
    
    // Create faster interval
    const warpInterval = setInterval(autoClick, 200);
    
    // Visual effect
    document.body.classList.add('time-warp');
    
    // Reset after 10 seconds
    setTimeout(() => {
        clearInterval(warpInterval);
        setInterval(autoClick, 1000);
        timeWarpActive = false;
        document.body.classList.remove('time-warp');
        showVortroxQuote("Time warp ended!");
    }, 10000);
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', initGame);