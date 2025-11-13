import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCatDto } from './dto/create-cat.dto';
import { UpdateCatDto } from './dto/update-cat.dto';
import { Cat } from './entities/cat.entity';

@Injectable()
export class CatsService {
  private cats: Cat[] = [
    {
      id: '0',
      name: 'Willy',
      age: 3,
      schedule: ['eat', 'sleep', 'play'],
    },
  ];

  create(createCatDto: CreateCatDto) {
    const id = String(Math.round(Math.random() * 1000));
    const cat: Cat = {
      id,
      ...createCatDto,
    };

    this.cats.push(cat);

    return cat;
  }

  findAll() {
    return this.cats;
  }

  findOne(id: string) {
    const cat = this.cats.find((c) => c.id === id);

    if (!cat) {
      throw new NotFoundException(`Cat #${id} doesn't exist`);
    }

    return cat;
  }

  update(id: string, updateCatDto: UpdateCatDto) {
    const catIndex = this.cats.findIndex((c) => c.id === id);

    if (catIndex === -1) {
      throw new NotFoundException(`Cat #${id} doesn't exist`);
    }

    const cat = this.cats[catIndex];
    this.cats[catIndex] = { ...cat, ...updateCatDto };

    return this.cats[catIndex];
  }

  remove(id: string) {
    this.cats = this.cats.filter((c) => c.id !== id);

    return null;
  }
}
