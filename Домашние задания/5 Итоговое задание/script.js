let battleLog = [];

function addLog(message) {
  battleLog.push(message);
}

class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    this.durability -= damage;

    if (this.durability < 0) {
      this.durability = 0;
    }
  }

  getDamage() {
    if (this.durability === 0) {
      return 0;
    }

    if (this.durability >= this.initDurability * 0.3) {
      return this.attack;
    }

    return this.attack / 2;
  }

  isBroken() {
    return this.durability === 0;
  }
}

class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }
}

class Bow extends Weapon {
  constructor() {
    super('Лук', 10, 200, 3);
  }
}

class Sword extends Weapon {
  constructor() {
    super('Меч', 25, 500, 1);
  }
}

class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}

class Staff extends Weapon {
  constructor() {
    super('Посох', 8, 300, 2);
  }
}

class LongBow extends Bow {
  constructor() {
    super();
    this.name = 'Длинный лук';
    this.attack = 15;
    this.range = 4;
  }
}

class Axe extends Sword {
  constructor() {
    super();
    this.name = 'Секира';
    this.attack = 27;
    this.durability = 800;
    this.initDurability = 800;
  }
}

class StormStaff extends Staff {
  constructor() {
    super();
    this.name = 'Посох Бури';
    this.attack = 10;
    this.range = 3;
  }
}

class Player {
  constructor(position, name) {
    this.name = name;
    this.position = position;
    this.life = 100;
    this.initLife = this.life;
    this.magic = 20;
    this.initMagic = this.magic;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
  }

  getLuck() {
    let randomNumber = Math.random() * 100;

    return (randomNumber + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life -= damage;

    if (this.life < 0) {
      this.life = 0;
    }
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    let moveDistance = Math.min(distance, this.speed);
    this.position -= moveDistance;

    if (moveDistance > 0) {
      addLog(`${this.name} переместился влево на ${moveDistance}`);
    }
  }

  moveRight(distance) {
    let moveDistance = Math.min(distance, this.speed);
    this.position += moveDistance;

    if (moveDistance > 0) {
      addLog(`${this.name} переместился вправо на ${moveDistance}`);
    }
  }

  move(distance) {
    if (distance > 0) {
      this.moveRight(distance);
    } else if (distance < 0) {
      this.moveLeft(Math.abs(distance));
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      addLog(`${this.name} заблокировал атаку оружием ${this.weapon.name}`);
      this.checkWeapon();
    } else if (this.dodged()) {
      addLog(`${this.name} уклонился от атаки`);
    } else {
      this.takeDamage(damage);
      addLog(`${this.name} получил ${damage.toFixed(2)} урона. Осталось здоровья: ${this.life.toFixed(2)}`);

      if (this.isDead()) {
        addLog(`${this.name} погиб!`);
      }
    }
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    let brokenWeapon = this.weapon.name;

    if (this.weapon instanceof Axe ||
        this.weapon instanceof LongBow ||
        this.weapon instanceof StormStaff ||
        this.weapon instanceof Sword ||
        this.weapon instanceof Bow ||
        this.weapon instanceof Staff) {
      this.weapon = new Knife();
    } else if (this.weapon instanceof Knife) {
      this.weapon = new Arm();
    }

    addLog(`${this.name}: оружие «${brokenWeapon}» сломалось. Теперь используется «${this.weapon.name}»`);
  }

  chooseEnemy(players) {
    let enemies = players.filter((player) => {
      return player !== this && !player.isDead();
    });

    if (enemies.length === 0) {
      return null;
    }

    return enemies.reduce((weakestEnemy, enemy) => {
      if (enemy.life < weakestEnemy.life) {
        return enemy;
      }

      return weakestEnemy;
    });
  }

  moveToEnemy(enemy) {
    let distance = enemy.position - this.position;
    this.move(distance);
  }

  tryAttack(enemy) {
    let distance = Math.abs(enemy.position - this.position);
    let samePosition = distance === 0;

    if (distance > this.weapon.range) {
      addLog(`${this.name} не может атаковать ${enemy.name}: противник слишком далеко`);
      return;
    }

    if (samePosition) {
      enemy.position += 1;
      distance = 1;
      addLog(`${this.name} и ${enemy.name} находились на одной позиции. ${enemy.name} отступил на 1`);
    }

    let weaponName = this.weapon.name;

    this.weapon.takeDamage(10 * this.getLuck());

    let damage = this.getDamage(distance);

    if (samePosition) {
      damage *= 2;
    }

    addLog(`${this.name} атакует ${enemy.name} оружием «${weaponName}». Расчётный урон: ${damage.toFixed(2)}`);

    enemy.takeAttack(damage);
    this.checkWeapon();
  }

  turn(players) {
    let enemy = this.chooseEnemy(players);

    if (enemy === null) {
      return;
    }

    addLog(`${this.name} (${this.description}) выбрал противника: ${enemy.name}`);

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.initLife = this.life;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (this.life < this.initLife * 0.5 && this.getLuck() > 0.8 && this.magic > 0) {
      this.magic -= damage;

      if (this.magic < 0) {
        this.life += this.magic;
        this.magic = 0;
      }
    } else {
      this.life -= damage;
    }

    if (this.life < 0) {
      this.life = 0;
    }
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.initLife = this.life;
    this.magic = 35;
    this.initMagic = this.magic;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.initLife = this.life;
    this.magic = 100;
    this.initMagic = this.magic;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (this.magic > this.initMagic * 0.5) {
      this.life -= damage / 2;
      this.magic -= 12;
    } else {
      this.life -= damage;
    }

    if (this.life < 0) {
      this.life = 0;
    }
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.initLife = this.life;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }

  takeDamage(damage) {
    this.hitCount++;

    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      damage /= 2;
    }

    this.life -= damage;

    if (this.life < 0) {
      this.life = 0;
    }
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.initLife = this.life;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.initLife = this.life;
    this.magic = 120;
    this.initMagic = this.magic;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    let damage = super.getDamage(distance);

    if (this.magic > 0 && this.getLuck() > 0.6) {
      damage *= 1.5;
    }

    return damage;
  }
}

function play(players) {
  battleLog = [];

  addLog('Бой начинается!');

  players.forEach((player) => {
    addLog(`${player.name} — ${player.description}. Здоровье: ${player.life}`);
  });

  let alivePlayers = players.filter((player) => {
    return !player.isDead();
  });

  while (alivePlayers.length > 1) {
    for (let player of alivePlayers) {
      if (!player.isDead()) {
        player.turn(alivePlayers);
      }
    }

    alivePlayers = players.filter((player) => {
      return !player.isDead();
    });
  }

  let winner = alivePlayers[0] || null;

  if (winner) {
    addLog(`Бой окончен! Победитель: ${winner.name}`);
  } else {
    addLog('Бой окончен! Победителей нет.');
  }

  return winner;
}

let startButton = document.getElementById('start-battle');
let playersContainer = document.getElementById('players');
let battleLogContainer = document.getElementById('battle-log');
let winnerContainer = document.getElementById('winner');

startButton.addEventListener('click', () => {
  let players = [
    new Warrior(0, 'Алёша Попович'),
    new Archer(2, 'Леголас'),
    new Mage(4, 'Гендальф'),
    new Dwarf(6, 'Добрыня Никитич'),
    new Crossbowman(8, 'Робин Гуд'),
    new Demiurge(10, 'Мерлин')
  ];
  playersContainer.innerHTML = '';

  players.forEach((player) => {
    let playerInfo = document.createElement('p');
    playerInfo.textContent = `${player.name} — ${player.description}. Здоровье: ${player.life}`;
    playersContainer.append(playerInfo);
  });

  winnerContainer.textContent = '';

  let winner = play(players);

  if (winner) {
    winnerContainer.textContent = `Победитель: ${winner.name}`;
  }

  battleLogContainer.innerHTML = '';

  battleLog.forEach((message) => {
    let logEntry = document.createElement('p');
    logEntry.textContent = message;
    battleLogContainer.append(logEntry);
  });
});