import { PlayerStatistic } from '../../domain/player-statistics.entity';
import { QuizLeaderboardPaginationInput } from '../statistic/leaderboard.pagination.input';
import { LeaderboardRaw } from '../statistic/leaderboard.raw';
import { LeaderboardResponseDto } from '../statistic/leaderboard.response';
import { PlayerStatisticResponseDto } from '../statistic/statistic-response.dto';

export class PlayerStatisticMapper {
  static toViewModel(stats: PlayerStatistic): PlayerStatisticResponseDto {
    return {
      sumScore: stats.sumScore,
      avgScores: Number(stats.avgScores),
      gamesCount: stats.gamesCount,
      winsCount: stats.winsCount,
      lossesCount: stats.lossesCount,
      drawsCount: stats.drawsCount,
    };
  }

  static mapToLeaderboardView(
    stats: LeaderboardRaw[],
  ): LeaderboardResponseDto[] {
    return stats.map((s) => this.toLeaderboardView(s));
  }

  static toLeaderboardView(stat: LeaderboardRaw): LeaderboardResponseDto {
    return {
      sumScore: stat.sumScore,
      avgScores: Number(stat.avgScores),
      gamesCount: stat.gamesCount,
      winsCount: stat.winsCount,
      lossesCount: stat.lossesCount,
      drawsCount: stat.drawsCount,
      player: {
        id: stat.userId,
        login: stat.userLogin,
      },
    };
  }

  static mapToPaginatedView(
    stats: LeaderboardResponseDto[],
    totalCount: number,
    paginationInput: QuizLeaderboardPaginationInput,
  ) {
    const pageNumber = paginationInput.pageNumber ?? 1;
    const pageSize = paginationInput.pageSize ?? 10;
    return {
      pagesCount: Math.ceil(totalCount / pageSize),
      page: +pageNumber,
      pageSize: +pageSize,
      totalCount: totalCount,
      items: stats,
    };
  }
}
