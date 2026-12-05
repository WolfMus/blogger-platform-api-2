import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { QuizLeaderboardPaginationInput } from '../../dto/statistic/leaderboard.pagination.input';
import { PlayerStatisticRepository } from '../../infrastructure/player-statistic.repository';
import { PlayerStatisticMapper } from '../../dto/mapper/player-statistics.mapper';

export class FindLeaderboardCommand {
  constructor(public paginationInput: QuizLeaderboardPaginationInput) {}
}

@CommandHandler(FindLeaderboardCommand)
export class FindLeaderboardUseCase implements ICommandHandler<FindLeaderboardCommand> {
  constructor(private statsQueryRepo: PlayerStatisticRepository) {}
  async execute(command: FindLeaderboardCommand): Promise<any> {
    const paginationInput = command.paginationInput;
    const { stats, totalCount } =
      await this.statsQueryRepo.findTopUsersWithPagination(paginationInput);
    return PlayerStatisticMapper.mapToPaginatedView(
      stats,
      totalCount,
      paginationInput,
    );
  }
}
