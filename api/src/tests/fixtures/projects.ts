import { IProjectsModel } from '@/components/Projects/model';

export const validProject: Omit<IProjectsModel, 'id'> = {
  title: 'Proyecto Demo',
  description: 'Descripción breve del proyecto',
  version: '1.0.0',
  link: 'https://example.com/demo',
  tag: 'demo',
  timestamp: 1700000000
} as any;

export const invalidProjects = {
  sinTitle: {
    description: 'Desc',
    version: '1.0.0',
    link: 'https://example.com',
    tag: 'tag',
    timestamp: 1
  },
  sinDescription: {
    title: 'Sin desc',
    version: '1.0.0',
    link: 'https://example.com',
    tag: 'tag',
    timestamp: 1
  },
  sinVersion: {
    title: 'Sin version',
    description: 'Desc',
    link: 'https://example.com',
    tag: 'tag',
    timestamp: 1
  },
  sinLink: {
    title: 'Sin link',
    description: 'Desc',
    version: '1.0.0',
    tag: 'tag',
    timestamp: 1
  },
  sinTag: {
    title: 'Sin tag',
    description: 'Desc',
    version: '1.0.0',
    link: 'https://example.com',
    timestamp: 1
  },
  sinTimestamp: {
    title: 'Sin timestamp',
    description: 'Desc',
    version: '1.0.0',
    link: 'https://example.com',
    tag: 'tag'
  }
};

export const sampleProjects: Array<Omit<IProjectsModel, 'id'>> = [
  {
    title: 'Proyecto A',
    description: 'A desc',
    version: '0.1.0',
    link: 'https://a.example.com',
    tag: 'alpha',
    timestamp: 1
  } as any,
  {
    title: 'Proyecto B',
    description: 'B desc',
    version: '0.2.0',
    link: 'https://b.example.com',
    tag: 'beta',
    timestamp: 10
  } as any,
  {
    title: 'Proyecto C',
    description: 'C desc',
    version: '1.0.0',
    link: 'https://c.example.com',
    tag: 'stable',
    timestamp: 5
  } as any,
  {
    title: 'Proyecto D',
    description: 'D desc',
    version: '1.1.0',
    link: 'https://d.example.com',
    tag: 'stable',
    timestamp: 7
  } as any,
];
