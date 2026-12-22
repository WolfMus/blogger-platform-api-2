import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import type { EntityTarget, ObjectLiteral, Repository } from 'typeorm';

@Injectable()
export abstract class BaseRepository<T extends ObjectLiteral> {
  constructor(
    protected readonly entity: EntityTarget<T>,
    protected readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    protected readonly defaultRepo: Repository<T>,
  ) {}

  protected get repo(): Repository<T> {
    const manager = this.txHost.tx;
    return manager ? manager.getRepository(this.entity) : this.defaultRepo;
  }
}
