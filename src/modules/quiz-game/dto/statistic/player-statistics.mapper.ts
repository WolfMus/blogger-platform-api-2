import { PlayerStatistic } from '../../domain/player-statistics.entity';
import { PlayerStatisticResponseDto } from '../player-statistic/dto/statistic-response.dto';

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
}
