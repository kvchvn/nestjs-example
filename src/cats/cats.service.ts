import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Connection, Repository } from 'typeorm';
import { CreateCatDto } from './dto/create-cat.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { UpdateCatDto } from './dto/update-cat.dto';
import { Action } from './entities/action.entity';
import { Cat } from './entities/cat.entity';
import { Event } from './entities/event.entity';

@Injectable()
export class CatsService {
  constructor(
    @InjectRepository(Cat)
    private readonly catRepository: Repository<Cat>,
    @InjectRepository(Action)
    private readonly actionRepository: Repository<Action>,
    private readonly connection: Connection,
  ) {}

  async create(createCatDto: CreateCatDto) {
    const actions = await Promise.all(
      createCatDto.schedule.map(
        async (action) => await this.preloadActionByName(action),
      ),
    );

    const cat = this.catRepository.create({
      ...createCatDto,
      schedule: actions,
    });
    return await this.catRepository.save(cat);
  }

  async findAll(paginationQuery: PaginationQueryDto) {
    const { limit, offset } = paginationQuery;
    return await this.catRepository.find({
      relations: ['schedule'],
      take: limit,
      skip: offset,
    });
  }

  async findAllActions() {
    return await this.actionRepository.find();
  }

  async findOne(id: number) {
    const cat = await this.catRepository.findOne({
      where: { id },
      relations: ['schedule'],
    });

    if (!cat) {
      throw new NotFoundException(`Cat #${id} doesn't exist`);
    }

    return cat;
  }

  async update(id: number, updateCatDto: UpdateCatDto) {
    const actions =
      updateCatDto.schedule &&
      (await Promise.all(
        updateCatDto.schedule.map(
          async (action) => await this.preloadActionByName(action),
        ),
      ));

    const cat = await this.catRepository.preload({
      id,
      ...updateCatDto,
      schedule: actions,
    });

    if (!cat) {
      throw new NotFoundException(`Cat #${id} doesn't exist`);
    }

    return await this.catRepository.save(cat);
  }

  async remove(id: number) {
    const cat = await this.findOne(id);

    return await this.catRepository.remove(cat);
  }

  private async preloadActionByName(name: string) {
    const existingAction = await this.actionRepository.findOne({
      where: { name },
    });

    if (existingAction) {
      return existingAction;
    }

    return this.actionRepository.create({ name });
  }

  async touchCat(id: number) {
    const cat = await this.findOne(id);

    const queryRunner = this.connection.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      cat.touchesByPeople++;

      const touchEvent = new Event();
      touchEvent.name = 'touch_cat';
      touchEvent.type = 'cat';
      touchEvent.payload = { catId: cat.id };

      await queryRunner.manager.save(cat);
      await queryRunner.manager.save(touchEvent);

      await queryRunner.commitTransaction();
    } catch {
      await queryRunner.rollbackTransaction();
    } finally {
      await queryRunner.release();

      return cat;
    }
  }
}
