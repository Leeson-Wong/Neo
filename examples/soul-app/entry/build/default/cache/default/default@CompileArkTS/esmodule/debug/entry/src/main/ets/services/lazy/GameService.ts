import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
import type { Game, GameSession, UserProfile } from '../../data/Models';
import { MOCK_GAMES } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class GameService extends Service {
    override tag = 'GameService';
    constructor() { super([]); }
    private gamesObs = new Observable<Game[]>([]);
    private sessionsObs = new Observable<GameSession[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.gamesObs.setValue(MOCK_GAMES);
        return true;
    }
    async getGames(): Promise<Game[]> {
        return this.gamesObs.getValue();
    }
    async startSession(gameId: string, players: UserProfile[]): Promise<GameSession> {
        await MockApi.delay(300);
        const game = this.gamesObs.getValue().find(g => g.id === gameId);
        if (!game)
            throw new Error('Game not found');
        const session: GameSession = {
            id: MockApi.generateId(),
            game,
            players,
            status: 'waiting',
            scores: new Map<string, number>(),
            startedAt: Date.now(),
        };
        const current = this.sessionsObs.getValue();
        this.sessionsObs.setValue([...current, session]);
        return session;
    }
    async joinSession(sessionId: string, player: UserProfile): Promise<void> {
        await MockApi.delay(200);
        const sessions = this.sessionsObs.getValue().map((s: GameSession): GameSession => {
            if (s.id === sessionId) {
                const updated: GameSession = {
                    id: s.id, game: s.game, players: [...s.players, player],
                    status: s.status, scores: s.scores, startedAt: s.startedAt,
                };
                return updated;
            }
            return s;
        });
        this.sessionsObs.setValue(sessions);
    }
    getGamesObservable(): Observable<Game[]> {
        return this.gamesObs;
    }
}
