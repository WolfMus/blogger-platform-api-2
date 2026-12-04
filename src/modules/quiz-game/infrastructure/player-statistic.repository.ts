import { InjectRepository } from '@nestjs/typeorm';
import { PlayerStatistic } from '../domain/player-statistics.entity';
import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { QuizLeaderboardPaginationInput } from '../dto/statistic/leaderboard.pagination.input';
import { SortDirection } from '../../../core/dto/pagination.request.dto';

@Injectable()
export class PlayerStatisticRepository {
  constructor(
    @InjectRepository(PlayerStatistic)
    private statsRepo: Repository<PlayerStatistic>,
  ) {}

  async findTopUsersWithPagination(
    pagination: QuizLeaderboardPaginationInput,
  ): Promise<void> {
    const pageNumber = pagination.pageNumber ?? 1;
    const pageSize = pagination.pageSize ?? 10;
    const offset = (pageNumber - 1) * pageSize;
    const sortBy = pagination.sort;

    const queryBuilder = this.statsRepo
      .createQueryBuilder('stats')
      .innerJoin('stats.user', 'u')
      .select([
        'stats.id AS "id"',
        'stats.sumScore AS "sumScore"',
        'stats.avgScores AS "avgScores"',
        'stats.gamesCount AS "gamesCount"',
        'stats.winsCount AS "winsCount"',
        'stats.lossesCount AS "lossesCount"',
        'stats.drawsCount AS "drawsCount"',
        'u.id AS "userId"',
        'u.login AS "userLogin"',
      ]);

    sortBy.forEach((sort, index) => {
      const sortDirection =
        sort.direction === SortDirection.Asc ? 'ASC' : 'DESC';
      if (index === 0) {
        queryBuilder.orderBy(`stats.${sort.field}`, sortDirection);
      } else {
        queryBuilder.addOrderBy(`stats.${sort.field}`, sortDirection);
      }
    });

    queryBuilder.skip(offset).take(pageSize);
    const stats = await queryBuilder.getRawMany();
    console.log('stats: ', stats);
    console.log('total count: ', stats.length);

    return;
  }

  // [field, direction], [field, direction], [field, direction]

  async findByUserId(userId: string): Promise<PlayerStatistic | null> {
    const statistic = await this.statsRepo.findOne({
      where: { userId: userId },
      relations: { user: true },
    });
    return statistic ? statistic : null;
  }

  async incrementStats(
    userId: string,
    score: number,
    gameResult: 'win' | 'loss' | 'draw',
  ): Promise<void> {
    const updateResult = await this.statsRepo
      .createQueryBuilder()
      .update(PlayerStatistic)
      .set({
        sumScore: () => `"sumScore" + ${score}`,
        gamesCount: () => '"gamesCount" + 1',
        avgScores: () =>
          `("sumScore" + ${score}):: numeric / ("gamesCount" + 1)`,
        winsCount:
          gameResult === 'win' ? () => '"winsCount" + 1' : () => '"winsCount"',
        lossesCount:
          gameResult === 'loss'
            ? () => '"lossesCount" + 1'
            : () => '"lossesCount"',
        drawsCount:
          gameResult === 'draw'
            ? () => '"drawsCount" + 1'
            : () => '"drawsCount"',
      })
      .where('userId = :userId', { userId })
      .execute();

    if (updateResult.affected === 0) {
      const playerStats = PlayerStatistic.createInstance({
        userId,
        sumScore: score,
        avgScores: score,
        gamesCount: 1,
        winsCount: gameResult === 'win' ? 1 : 0,
        lossesCount: gameResult === 'loss' ? 1 : 0,
        drawsCount: gameResult === 'draw' ? 1 : 0,
      });
      await this.statsRepo.save(playerStats);
    }
  }
}
