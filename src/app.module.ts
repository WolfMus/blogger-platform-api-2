import { ConfigModule } from '@nestjs/config';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BloggerPlatformModule } from './modules/blogger-platform/blogger-platform.module';
import { TestingModule } from './testing/testing.module';
import { UserAccountsModule } from './modules/user-accounts/user-accounts.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './core/exceptions/filters/http-exception.filter';
import { DomainExceptionFilter } from './core/exceptions/filters/domain-exception.filter';
import { CqrsModule } from '@nestjs/cqrs';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizGameModule } from './modules/quiz-game/quiz-game.module';
import { ClsModule } from 'nestjs-cls';
import { ClsPluginTransactional } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { DataSource } from 'typeorm';
import { BullModule } from '@nestjs/bullmq';
import { LoggerMiddleware } from './core/middleware/logger.midleware';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'severe',
      database: 'BloggerPlatformAPII',
      synchronize: false,
      autoLoadEntities: true,
      logging: false,
    }),
    ConfigModule.forRoot({ isGlobal: true }),
    CqrsModule.forRoot(),
    MongooseModule.forRoot(
      process.env.MONGODB_URI ||
        'mongodb://MrSevere:qwertyadmin@ac-4suh2hg-shard-00-00.rtpcxjn.mongodb.net:27017,ac-4suh2hg-shard-00-01.rtpcxjn.mongodb.net:27017,ac-4suh2hg-shard-00-02.rtpcxjn.mongodb.net:27017/bloger-platform?ssl=true&replicaSet=atlas-sa4lbn-shard-0&authSource=admin&appName=Cluster0',
    ),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 10000,
          limit: 50,
        },
      ],
    }),
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
      plugins: [
        new ClsPluginTransactional({
          imports: [TypeOrmModule],
          adapter: new TransactionalAdapterTypeOrm({
            dataSourceToken: DataSource,
          }),
        }),
      ],
    }),
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
        password: 'severe',
      },
    }),
    BullModule.registerQueue({ name: 'game-finish-timeout' }),
    BloggerPlatformModule,
    TestingModule,
    UserAccountsModule,
    NotificationsModule,
    QuizGameModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: DomainExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
