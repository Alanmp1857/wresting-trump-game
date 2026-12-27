import { CommonModule } from '@angular/common';
import { Component, OnDestroy, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Wrestler, validateDatabase, wrestlers } from './data/wrestlers';
import { AppImageComponent } from './shared/app-image.component';
import {
  STAT_OPTIONS,
  StatKey,
  StatOption,
  availableStats,
  chooseAiStat,
  compareStats,
  shuffleDeck,
} from './game/game.logic';

type View = 'home' | 'battle' | 'collection' | 'how' | 'settings' | 'stats' | 'gameover';
type BattleMode = 'Classic Battle' | 'Random Battle' | 'Legends Battle' | 'Era Battle' | 'Championship Challenge';
type Difficulty = 'Easy' | 'Medium' | 'Hard';

@Component({
  selector: 'app-root',
  imports: [AppImageComponent, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnDestroy {
  readonly allWrestlers = wrestlers;
  readonly report = validateDatabase(wrestlers);
  readonly statOptions = STAT_OPTIONS;
  readonly eraOptions = [
    'All eras',
    'Golden Era',
    'New Generation Era',
    'Attitude Era',
    'Ruthless Aggression Era',
    'PG Era',
    '2005–2018 Collection',
    'Modern WWE',
    'WWE Legends',
  ];

  view = signal<View>('home');
  searchTerm = signal('');
  eraFilter = signal('All eras');
  rarityFilter = signal('All rarities');
  sortBy = signal('name');
  selectedWrestler = signal<Wrestler | null>(null);

  difficulty = signal<Difficulty>('Medium');
  soundEnabled = signal(true);
  reducedMotion = signal(false);
  playerName = signal('THE CHAMP');
  battleMode = signal<BattleMode>('Classic Battle');

  playerDeck = signal<Wrestler[]>([]);
  aiDeck = signal<Wrestler[]>([]);
  tiePot = signal<Wrestler[]>([]);
  roundNumber = signal(0);
  playerRoundScore = signal(0);
  aiRoundScore = signal(0);
  roundStatus = signal('Choose your strongest stat');
  selectorTurn = signal<'player' | 'ai'>('player');
  selectedStat = signal<StatOption | null>(null);
  battleStarted = signal(false);
  paused = signal(false);
  revealed = signal(false);
  winner = signal<'player' | 'ai' | null>(null);
  startedAt = 0;
  elapsed = signal('00:00');
  private elapsedTimer: ReturnType<typeof setInterval> | null = null;
  private aiTimer: ReturnType<typeof setTimeout> | null = null;

  gameHistory = signal<{ result: 'win' | 'loss'; rounds: number; date: string }[]>(
    this.readHistory(),
  );

  filteredWrestlers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const rarity = this.rarityFilter();
    const era = this.eraFilter();
    const collection = this.allWrestlers.filter((wrestler) => {
      const searchable = [wrestler.name, ...wrestler.aliases].join(' ').toLowerCase();
      return (!term || searchable.includes(term))
        && (rarity === 'All rarities' || wrestler.rarity === rarity)
        && (era === 'All eras' || wrestler.categories.includes(era as never));
    });
    return [...collection].sort((a, b) => {
      if (this.sortBy() === 'height') return (b.heightCm ?? -1) - (a.heightCm ?? -1);
      if (this.sortBy() === 'weight') return (b.weightKg ?? -1) - (a.weightKg ?? -1);
      if (this.sortBy() === 'rank') return a.rank - b.rank;
      if (this.sortBy() === 'matchCount') return (b.matchCount ?? -1) - (a.matchCount ?? -1);
      return a.name.localeCompare(b.name);
    });
  });

  unlockedCount = computed(() => this.allWrestlers.filter((wrestler) => wrestler.imageUrl).length);
  completion = computed(() =>
    this.allWrestlers.length ? Math.round((this.unlockedCount() / this.allWrestlers.length) * 100) : 0,
  );
  wins = computed(() => this.gameHistory().filter((game) => game.result === 'win').length);
  losses = computed(() => this.gameHistory().filter((game) => game.result === 'loss').length);
  winRate = computed(() =>
    this.gameHistory().length ? Math.round((this.wins() / this.gameHistory().length) * 100) : 0,
  );

  ngOnDestroy(): void {
    if (this.elapsedTimer) clearInterval(this.elapsedTimer);
    if (this.aiTimer) clearTimeout(this.aiTimer);
  }

  navigate(view: View): void {
    this.view.set(view);
  }

  startBattle(mode: BattleMode | string = this.battleMode(), era = 'Modern WWE'): void {
    let pool = [...this.allWrestlers];
    if (mode === 'Legends Battle') {
      pool = pool.filter((wrestler) => wrestler.categories.includes('WWE Legends'));
    } else if (mode === 'Era Battle') {
      pool = pool.filter((wrestler) => wrestler.categories.includes(era as never));
    } else if (mode === 'Championship Challenge') {
      pool = pool
        .filter((wrestler) => wrestler.rarity === 'Legendary' || wrestler.rarity === 'Elite')
        .slice(0, 40);
    } else if (mode === 'Random Battle') {
      pool = shuffleDeck(pool).slice(0, 40);
    }

    if (pool.length % 2 !== 0) pool = pool.slice(0, -1);
    pool = shuffleDeck(pool);
    const midpoint = pool.length / 2;
    this.playerDeck.set(pool.slice(0, midpoint));
    this.aiDeck.set(pool.slice(midpoint));
    this.tiePot.set([]);
    this.battleMode.set(mode as BattleMode);
    this.roundNumber.set(1);
    this.playerRoundScore.set(0);
    this.aiRoundScore.set(0);
    this.selectedStat.set(null);
    this.revealed.set(false);
    this.winner.set(null);
    this.paused.set(false);
    this.battleStarted.set(true);
    this.selectorTurn.set('player');
    this.roundStatus.set('Choose your strongest stat');
    this.startedAt = Date.now();
    this.elapsed.set('00:00');
    this.startElapsedTimer();
    this.view.set('battle');
  }

  selectStat(option: StatOption): void {
    if (!this.battleStarted() || this.paused() || this.selectorTurn() !== 'player' || this.revealed()) return;
    const playerCard = this.playerDeck()[0];
    const aiCard = this.aiDeck()[0];
    if (!playerCard || !aiCard) return;
    const available = availableStats(playerCard, aiCard).some((item) => item.key === option.key);
    if (!available) {
      this.roundStatus.set(`${option.label} is unavailable — choose another stat`);
      return;
    }
    this.resolveRound(option);
  }

  resolveRound(option: StatOption): void {
    const playerCard = this.playerDeck()[0];
    const aiCard = this.aiDeck()[0];
    if (!playerCard || !aiCard) return;
    this.selectedStat.set(option);
    this.revealed.set(true);
    this.playTone('select');
    const outcome = compareStats(playerCard, aiCard, option.key);
    const pot = this.tiePot().length;

    if (outcome === 'tie') {
      const roundCards = [playerCard, aiCard];
      this.tiePot.update((cards) => [...cards, ...roundCards]);
      this.playerDeck.update((deck) => deck.slice(1));
      this.aiDeck.update((deck) => deck.slice(1));
      this.roundStatus.set(pot ? 'Consecutive tie — cards remain in the pot' : 'Tie — both cards enter the tie pot');
      this.playTone('tie');
      window.setTimeout(() => this.prepareNextRound(), 1300);
      return;
    }

    const potCards = this.tiePot();
    const roundCards = [playerCard, aiCard];
    if (outcome === 'player') {
      this.playerRoundScore.update((score) => score + 1);
      this.playerDeck.update((deck) => {
        const remaining = deck.slice(1);
        return [...remaining, ...roundCards, ...potCards];
      });
      this.aiDeck.update((deck) => deck.slice(1));
      this.roundStatus.set(`Player wins round ${this.roundNumber()} — +${potCards.length + 2} cards`);
      this.playTone('win');
      this.selectorTurn.set('player');
    } else {
      this.aiRoundScore.update((score) => score + 1);
      this.aiDeck.update((deck) => {
        const remaining = deck.slice(1);
        return [...remaining, ...roundCards, ...potCards];
      });
      this.playerDeck.update((deck) => deck.slice(1));
      this.roundStatus.set(`AI wins round ${this.roundNumber()} — +${potCards.length + 2} cards`);
      this.playTone('lose');
      this.selectorTurn.set('ai');
    }
    this.tiePot.set([]);
    window.setTimeout(() => this.checkGameEnd(outcome), 900);
  }

  checkGameEnd(outcome: 'player' | 'ai'): void {
    if (!this.playerDeck().length) {
      this.finishGame('ai');
    } else if (!this.aiDeck().length) {
      this.finishGame('player');
    } else {
      this.prepareNextRound();
    }
  }

  prepareNextRound(): void {
    this.roundNumber.update((round) => round + 1);
    this.selectedStat.set(null);
    this.revealed.set(false);
    if (this.tiePot().length) {
      if (!this.playerDeck().length) {
        this.aiDeck.update((deck) => [...deck, ...this.tiePot()]);
        this.tiePot.set([]);
        this.finishGame('ai');
        return;
      }
      if (!this.aiDeck().length) {
        this.playerDeck.update((deck) => [...deck, ...this.tiePot()]);
        this.tiePot.set([]);
        this.finishGame('player');
        return;
      }
    }
    if (!this.playerDeck().length || !this.aiDeck().length) {
      this.finishGame(this.playerDeck().length ? 'player' : 'ai');
      return;
    }
    if (this.selectorTurn() === 'ai') {
      this.roundStatus.set('AI is choosing a stat');
      this.aiTimer = window.setTimeout(() => this.runAiTurn(), 850);
    } else {
      this.roundStatus.set('Choose your strongest stat');
    }
  }

  runAiTurn(): void {
    if (this.paused() || this.view() !== 'battle') return;
    const playerCard = this.playerDeck()[0];
    const aiCard = this.aiDeck()[0];
    if (!playerCard || !aiCard) return;
    const option = chooseAiStat(aiCard, playerCard, this.difficulty());
    if (option) this.resolveRound(option);
  }

  togglePause(): void {
    this.paused.update((paused) => !paused);
  }

  restartBattle(): void {
    this.startBattle(this.battleMode());
  }

  finishGame(champion: 'player' | 'ai'): void {
    this.winner.set(champion);
    this.battleStarted.set(false);
    if (this.elapsedTimer) clearInterval(this.elapsedTimer);
    const game = {
      result: champion === 'player' ? ('win' as const) : ('loss' as const),
      rounds: this.roundNumber(),
      date: new Date().toISOString(),
    };
    this.gameHistory.update((history) => [game, ...history].slice(0, 20));
    localStorage.setItem('wwe-top-trumps-history', JSON.stringify(this.gameHistory()));
    this.playTone('victory');
    this.view.set('gameover');
  }

  setPlayerName(): void {
    const name = this.playerName().trim();
    if (name) localStorage.setItem('wwe-top-trumps-player', name);
  }

  saveSettings(): void {
    localStorage.setItem('wwe-top-trumps-settings', JSON.stringify({
      difficulty: this.difficulty(),
      soundEnabled: this.soundEnabled(),
      reducedMotion: this.reducedMotion(),
      playerName: this.playerName(),
    }));
  }

  openWrestler(wrestler: Wrestler): void {
    this.selectedWrestler.set(wrestler);
  }

  closeWrestler(): void {
    this.selectedWrestler.set(null);
  }

  formatStat(wrestler: Wrestler, key: StatKey): string {
    const value = wrestler[key];
    if (typeof value !== 'number') return 'N/A';
    const option = STAT_OPTIONS.find((item) => item.key === key);
    const approximation = key === 'rank' ? '' : '≈ ';
    return `${approximation}${value}${option?.unit ? ` ${option.unit}` : ''}`;
  }

  statValue(wrestler: Wrestler | undefined, key: StatKey): string {
    return wrestler ? this.formatStat(wrestler, key) : 'N/A';
  }

  statAvailable(wrestler: Wrestler | undefined, key: StatKey): boolean {
    if (!wrestler) return false;
    return typeof wrestler[key] === 'number';
  }

  getStatLabel(key: StatKey): string {
    return STAT_OPTIONS.find((option) => option.key === key)?.label ?? key;
  }

  private startElapsedTimer(): void {
    if (this.elapsedTimer) clearInterval(this.elapsedTimer);
    this.elapsedTimer = setInterval(() => {
      if (this.paused()) return;
      const seconds = Math.floor((Date.now() - this.startedAt) / 1000);
      const minutes = Math.floor(seconds / 60);
      const remainder = seconds % 60;
      this.elapsed.set(`${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`);
    }, 1000);
  }

  private readHistory(): { result: 'win' | 'loss'; rounds: number; date: string }[] {
    try {
      return JSON.parse(localStorage.getItem('wwe-top-trumps-history') ?? '[]');
    } catch {
      return [];
    }
  }

  private playTone(type: 'select' | 'tie' | 'win' | 'lose' | 'victory'): void {
    if (!this.soundEnabled()) return;
    try {
      const AudioContextClass = window.AudioContext;
      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const frequencies = { select: 330, tie: 220, win: 520, lose: 150, victory: 660 };
      oscillator.frequency.value = frequencies[type];
      oscillator.type = type === 'victory' ? 'triangle' : 'square';
      gain.gain.value = 0.035;
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + (type === 'victory' ? 0.45 : 0.14));
    } catch {
      // Browsers may block audio until a user gesture; gameplay remains unaffected.
    }
  }

  constructor() {
    try {
      const settings = JSON.parse(localStorage.getItem('wwe-top-trumps-settings') ?? '{}');
      if (settings.difficulty) this.difficulty.set(settings.difficulty);
      if (typeof settings.soundEnabled === 'boolean') this.soundEnabled.set(settings.soundEnabled);
      if (typeof settings.reducedMotion === 'boolean') this.reducedMotion.set(settings.reducedMotion);
      if (settings.playerName) this.playerName.set(settings.playerName);
    } catch {
      // Keep safe defaults when stored settings are malformed.
    }
  }
}
