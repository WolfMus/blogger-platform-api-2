import { PlayerStatisticResponseDto } from './statistic-response.dto';

export class LeaderboardResponseDto extends PlayerStatisticResponseDto {
  player: {
    id: string;
    login: string;
  };
}
