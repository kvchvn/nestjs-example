import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Action } from './action.entity';

@Entity()
export class Cat {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  age: number;

  @Column({ default: 0 })
  touchesByPeople: number;

  @JoinTable()
  @ManyToMany((type) => Action, (action) => action.name, { cascade: true })
  schedule: Action[];
}
