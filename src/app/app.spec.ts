import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { App } from './app';
import { STAT_OPTIONS } from './game/game.logic';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('ULTIMATE');
  });

  it('updates the live round-win score when a player wins', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const app = fixture.componentInstance;
    const playerCard = { ...app.allWrestlers[0], rank: 1 };
    const aiCard = { ...app.allWrestlers[1], rank: 100 };
    app.view.set('battle');
    app.playerDeck.set([playerCard, playerCard]);
    app.aiDeck.set([aiCard, aiCard]);
    vi.useFakeTimers();

    app.resolveRound(STAT_OPTIONS.find((option) => option.key === 'rank')!);

    expect(app.playerRoundScore()).toBe(1);
    expect(app.aiRoundScore()).toBe(0);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.active-score strong')?.textContent.replace(/\s/g, '')).toContain('1—0');
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });
});
