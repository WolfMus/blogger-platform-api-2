import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { GamePlayerAnswers } from '../../domain/game-answers.entity';
import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { BaseRepository } from '../../../../core/db/base.repository';

@Injectable()
export class GamePlayerAnswersRepository extends BaseRepository<GamePlayerAnswers> {
  constructor(
    @InjectRepository(GamePlayerAnswers)
    private playerAnswersRepo: Repository<GamePlayerAnswers>,
    txHost: TransactionHost<TransactionalAdapterTypeOrm>,
  ) {
    super(GamePlayerAnswers, txHost, playerAnswersRepo);
  }

  async findById(id: string): Promise<GamePlayerAnswers | null> {
    const player = await this.repo.findOne({
      where: { id },
      relations: {
        question: true,
        gamePlayer: true,
      },
    });
    if (!player) return null;
    return player;
  }

  async save(playerAnswer: GamePlayerAnswers): Promise<GamePlayerAnswers> {
    const saved = await this.repo.save(playerAnswer);
    return saved;
  }

  async saveArray(answers: GamePlayerAnswers[]): Promise<GamePlayerAnswers[]> {
    const saved = await this.repo.save(answers);
    return saved;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.repo.delete({ id: id });
    return deleted.affected === 1;
  }
}
