import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatsController } from './cats.controller';
import { CatsService } from './cats.service';
import { Action } from './entities/action.entity';
import { Cat } from './entities/cat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cat, Action, Event])],
  controllers: [CatsController],
  providers: [CatsService],
})
export class CatsModule {}
