import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { QuizGame } from '../../domain/quiz-game.entity';
import { QuizGameStatusesEnum } from '../../types/quiz-game-status.enum';
import { BaseRepository } from '../../../../core/db/base.repository';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { TransactionHost } from '@nestjs-cls/transactional';

@Injectable()
export class GameRepository extends BaseRepository<QuizGame> {
  constructor(
    @InjectRepository(QuizGame)
    private gameRepo: Repository<QuizGame>,
    txHost: TransactionHost<TransactionalAdapterTypeOrm>,
  ) {
    super(QuizGame, txHost, gameRepo);
  }

  async findById(id: string): Promise<QuizGame | null> {
    const game = await this.repo.findOne({
      where: { id },
      relations: { gamePlayer: true },
    });
    if (!game) return null;
    return game;
  }

  async findByIdWithPlayersAndAnswers(id: string): Promise<QuizGame | null> {
    const game = await this.repo
      .createQueryBuilder('game')
      .innerJoinAndSelect('game.gamePlayer', 'player')
      .innerJoinAndSelect('player.gamePlayerAnswers', 'answers')
      .where('game.id = :id', { id })
      .setLock('pessimistic_write', undefined, ['game', 'player', 'answers'])
      .getOne();

    // const game = await this.repo.findOne({
    //   where: { id },
    //   relations: { gamePlayer: { gamePlayerAnswers: true } },
    //   lock: { mode: 'pessimistic_write' },
    // });
    if (!game) return null;
    return game;
  }

  async findCurrentGameWithPlayersAndAnswers(
    userId: string,
  ): Promise<QuizGame | null> {
    const game = await this.repo
      .createQueryBuilder('game')
      .innerJoin(
        'game.gamePlayer',
        'currentPlayer',
        'currentPlayer.userId = :userId',
        { userId },
      )
      .leftJoinAndSelect('game.gamePlayer', 'player')
      .leftJoinAndSelect('player.user', 'user')
      .leftJoinAndSelect('player.gamePlayerAnswers', 'answer')
      .where('game.status != :finished', {
        finished: QuizGameStatusesEnum.Finished,
      })
      .setLock('pessimistic_write', undefined, ['game'])
      .getOne();

    if (!game) return null;
    return game;
  }

  async findPendingGame(): Promise<QuizGame | null> {
    const game = await this.repo.findOne({
      where: {
        status: QuizGameStatusesEnum.PendingSecondPlayer,
      },
      order: {
        pairCreatedDate: 'DESC',
      },
      relations: { gamePlayer: true },
    });
    return game ? game : null;
  }

  async isActiveGameExist(userId: string): Promise<boolean> {
    const game = await this.repo.findOne({
      where: {
        gamePlayer: { userId: userId },
        status: In([
          QuizGameStatusesEnum.Active,
          QuizGameStatusesEnum.PendingSecondPlayer,
        ]),
      },
    });
    return game ? true : false;
  }

  async save(game: QuizGame): Promise<QuizGame> {
    const saved = await this.repo.save(game);
    return saved;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.repo.delete({ id: id });
    return deleted.affected === 1;
  }
}
