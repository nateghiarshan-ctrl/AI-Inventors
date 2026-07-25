export class EntityHealth {
  constructor(maxHp) {
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.isDead = false;
    this.onDamage = null; // (currentHp, damageDealt) => void
    this.onDeath = null;  // () => void
    this.onHeal = null;   // (currentHp) => void
  }

  takeDamage(amount) {
    if (this.isDead) return 0;
    const actual = Math.min(amount, this.hp);
    this.hp = Math.max(0, this.hp - amount);
    if (this.onDamage) this.onDamage(this.hp, actual);
    if (this.hp <= 0 && !this.isDead) {
      this.isDead = true;
      if (this.onDeath) this.onDeath();
    }
    return actual;
  }

  heal(amount) {
    const prev = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    if (this.onHeal) this.onHeal(this.hp);
    return this.hp - prev;
  }

  setMaxHp(newMax) {
    const ratio = newMax > 0 ? this.hp / Math.max(1, this.maxHp) : 1;
    this.maxHp = newMax;
    this.hp = Math.min(newMax, Math.max(1, Math.round(ratio * newMax)));
  }

  revive(hpPercent = 1) {
    this.isDead = false;
    this.hp = Math.max(1, Math.round(this.maxHp * hpPercent));
  }

  getPercent() {
    return this.maxHp > 0 ? this.hp / this.maxHp : 0;
  }
}
