import {
  Column, CreateDateColumn, Entity, ManyToOne,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Directory } from './directory.entity';
import { Place } from './place.entity';

export enum TargetStatus {
  IDENTIFIED       = 'identificado',
  DEMO_IN_PROGRESS = 'demo_en_progreso',
  CONTACTED        = 'contactado',
  NEGOTIATING      = 'en_negociacion',
  WON              = 'cerrado_ganado',
  LOST             = 'cerrado_perdido',
  PAUSED           = 'pausado',
}

@Entity('targets')
export class Target {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Directory, directory => directory.targets, { onDelete: 'CASCADE' })
  directory!: Directory;

  @Column()
  directory_id!: string;

  @ManyToOne(() => Place, place => place.targets, { nullable: true, onDelete: 'SET NULL' })
  place!: Place | null;

  @Column({ type: 'text', nullable: true })
  place_id!: string | null;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  address!: string | null;

  @Column({ type: 'text', nullable: true })
  phone!: string | null;

  @Column({ type: 'text', nullable: true })
  zone!: string | null;

  @Column({ type: 'text', nullable: true })
  category!: string | null;

  @Column('float', { nullable: true })
  rating!: number | null;

  @Column('int', { nullable: true })
  review_count!: number | null;

  @Column({ type: 'text', nullable: true })
  google_maps_url!: string | null;

  @Column('float', { nullable: true })
  score!: number | null;

  @Column({ type: 'enum', enum: TargetStatus, default: TargetStatus.IDENTIFIED })
  status!: TargetStatus;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column('decimal', { nullable: true, precision: 10, scale: 2 })
  agreed_amount!: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  contacted_at!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  closed_at!: Date | null;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
