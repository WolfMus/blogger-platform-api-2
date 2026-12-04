import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { QuizLeaderboardPaginationInput } from '../../dto/statistic/leaderboard.pagination.input';
import { PlayerStatisticRepository } from '../../infrastructure/player-statistic.repository';

export class FindLeaderboardCommand {
  constructor(public paginationInput: QuizLeaderboardPaginationInput) {}
}

@CommandHandler(FindLeaderboardCommand)
export class FindLeaderboardUseCase implements ICommandHandler<FindLeaderboardCommand> {
  constructor(private statsQueryRepo: PlayerStatisticRepository) {}
  async execute(command: FindLeaderboardCommand): Promise<any> {
    const paginationInput = command.paginationInput;
    await this.statsQueryRepo.findTopUsersWithPagination(paginationInput);
    return;
  }
}
