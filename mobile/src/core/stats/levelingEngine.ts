/**
 * HUSS Athletic RPG Leveling & Gamification Engine
 * Rewards athlete consistency, tonnage, mileage, and hydration with XP,
 * level progression, and milestone badges.
 */

export interface AthleteRankTier {
  title: string;
  badge: string;
  tier: 'rookie' | 'grinder' | 'savage' | 'beast';
  minLevel: number;
}

export interface LevelProgress {
  currentLevel: number;
  currentXp: number;
  xpForNextLevel: number;
  progressPct: number;
  rankTitle: string;
  rankBadge: string;
  rankTier: 'rookie' | 'grinder' | 'savage' | 'beast';
}

export class LevelingEngine {
  /**
   * Rank tiers by level threshold
   */
  public static readonly TIERS: AthleteRankTier[] = [
    { title: 'HUSS Beast', badge: '👑', tier: 'beast', minLevel: 50 },
    { title: 'Savage', badge: '🥇', tier: 'savage', minLevel: 25 },
    { title: 'Grinder', badge: '🥈', tier: 'grinder', minLevel: 10 },
    { title: 'Rookie Athlete', badge: '🥉', tier: 'rookie', minLevel: 1 }
  ];

  /**
   * Calculates total XP required to complete a given level.
   * Formula: 500 * (level ^ 1.2)
   */
  public static xpRequiredForLevel(level: number): number {
    if (level <= 1) return 500;
    return Math.round(500 * Math.pow(level, 1.2));
  }

  /**
   * Computes athlete level and progress bar percentage from total cumulative XP.
   */
  public static computeLevelFromTotalXp(totalXp: number): LevelProgress {
    let level = 1;
    let accumulatedXp = 0;

    while (true) {
      const neededForThisLevel = this.xpRequiredForLevel(level);
      if (totalXp < accumulatedXp + neededForThisLevel) {
        const xpInCurrentLevel = totalXp - accumulatedXp;
        const progressPct = Math.min(100, Math.round((xpInCurrentLevel / neededForThisLevel) * 100));
        const rank = this.getRankTier(level);

        return {
          currentLevel: level,
          currentXp: xpInCurrentLevel,
          xpForNextLevel: neededForThisLevel,
          progressPct,
          rankTitle: rank.title,
          rankBadge: rank.badge,
          rankTier: rank.tier
        };
      }
      accumulatedXp += neededForThisLevel;
      level++;
    }
  }

  /**
   * Returns rank tier metadata for a given level.
   */
  public static getRankTier(level: number): AthleteRankTier {
    for (const tier of this.TIERS) {
      if (level >= tier.minLevel) {
        return tier;
      }
    }
    return this.TIERS[this.TIERS.length - 1];
  }

  /**
   * Calculates XP earned from various athletic actions.
   */
  public static calculateXpGain(action: {
    gymSetsLogged?: number;
    distanceRunKm?: number;
    swimLapsCompleted?: number;
    waterMlLogged?: number;
    workoutsFinished?: number;
    activeStreakDays?: number;
  }): number {
    let xp = 0;

    if (action.gymSetsLogged) {
      xp += action.gymSetsLogged * 50; // +50 XP per set
    }
    if (action.distanceRunKm) {
      xp += Math.round(action.distanceRunKm * 100); // +100 XP per km
    }
    if (action.swimLapsCompleted) {
      xp += action.swimLapsCompleted * 25; // +25 XP per lap
    }
    if (action.waterMlLogged) {
      xp += Math.round((action.waterMlLogged / 250) * 20); // +20 XP per 250ml
    }
    if (action.workoutsFinished) {
      xp += action.workoutsFinished * 150; // +150 XP per session finished
    }
    if (action.activeStreakDays) {
      xp += action.activeStreakDays * 20; // +20 XP per streak day bonus
    }

    return xp;
  }
}
