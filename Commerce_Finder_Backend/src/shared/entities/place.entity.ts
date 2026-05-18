import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Target } from './target.entity';

@Entity('places')
export class Place {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  google_place_id!: string;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  address!: string | null;

  @Column({ type: 'text', nullable: true })
  phone!: string | null;

  @Column({ type: 'text', nullable: true })
  website!: string | null;

  @Column('float', { nullable: true })
  rating!: number | null;

  @Column('int', { nullable: true })
  review_count!: number | null;

  @Column('float', { nullable: true })
  score!: number | null;

  @Column({ type: 'text', nullable: true })
  zone!: string | null;

  @Column({ type: 'text', nullable: true })
  category!: string | null;

  @Column('float', { nullable: true })
  lat!: number | null;

  @Column('float', { nullable: true })
  lng!: number | null;

  @Column({ type: 'text', nullable: true })
  google_maps_url!: string | null;

  @Column('int', { nullable: true })
  photos_count!: number | null;

  @CreateDateColumn()
  created_at!: Date;

  @OneToMany(() => Target, target => target.place)
  targets!: Target[];
}
