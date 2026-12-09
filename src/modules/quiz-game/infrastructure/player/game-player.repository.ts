import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { GamePlayer } from '../../domain/game-players.entity';
import { GamePlayerRoleEnum } from '../../types/player-role.enum';
import { BaseRepository } from '../../../../core/db/base.repository';
import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';

@Injectable()
export class GamePlayerRepository extends BaseRepository<GamePlayer> {
  constructor(
    @InjectRepository(GamePlayer)
    private gamePlayerRepo: Repository<GamePlayer>,
    txHost: TransactionHost<TransactionalAdapterTypeOrm>,
  ) {
    super(GamePlayer, txHost, gamePlayerRepo);
  }

  async findById(id: string): Promise<GamePlayer | null> {
    const player = await this.repo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!player) return null;
    return player;
  }

  async findByUserId(userId: string): Promise<GamePlayer | null> {
    const player = await this.repo.findOne({
      where: { userId: userId },
      relations: { user: true },
    });
    if (!player) return null;
    return player;
  }

  async findByGameIdAndRole(
    gameId: string,
    role: GamePlayerRoleEnum,
  ): Promise<GamePlayer | null> {
    const player = await this.repo.findOne({
      where: { quizGameId: gameId, role: role },
      relations: { user: true },
    });
    if (!player) return null;
    return player;
  }

  async findByUserIdAndGameId(
    userId: string,
    gameId: string,
  ): Promise<GamePlayer | null> {
    const player = await this.repo.findOne({
      where: { userId, quizGameId: gameId },
      relations: { gamePlayerAnswers: true },
    });
    if (!player) return null;
    return player;
  }

  async save(player: GamePlayer): Promise<GamePlayer> {
    const saved = await this.repo.save(player);
    return saved;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.repo.delete({ id: id });
    return deleted.affected === 1;
  }
}
