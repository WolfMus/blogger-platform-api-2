import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QuizGameService } from '../quiz-game.service';

@Processor('game-finish-timeout')
export class GameFinishTimeOutConsumer extends WorkerHost {
  constructor(private gameService: QuizGameService) {
    super();
  }
  async process(job: Job<{ gameId: string }>): Promise<any> {
    const gameId = job.data.gameId;
    console.log('game finishing consumer');
    console.log('job: ', gameId);
    await this.gameService.finishGameIfStillActive(gameId);
  }
}
