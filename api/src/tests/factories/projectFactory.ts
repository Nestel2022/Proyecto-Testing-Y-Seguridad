import ProjectModel, { IProjectsModel } from '@/components/Projects/model';

type PartialProject = Partial<Pick<IProjectsModel, 'title' | 'description' | 'version' | 'link' | 'tag' | 'timestamp'>>;

let seq = 0;

export function resetProjectFactory(): void {
  seq = 0;
}

function nextSeq(): number {
  seq += 1;
  return seq;
}

export function buildProject(overrides: PartialProject = {}): PartialProject {
  const n = nextSeq();
  const base = {
    title: `Proyecto ${n}`,
    description: `Descripción ${n}`,
    version: `1.${n}.0`,
    link: `https://example.com/${n}`,
    tag: n % 2 === 0 ? 'even' : 'odd',
    timestamp: n
  };
  return { ...base, ...overrides };
}

export function buildProjects(count: number): PartialProject[] {
  return Array.from({ length: count }, () => buildProject());
}

export async function createProject(overrides: PartialProject = {}): Promise<IProjectsModel> {
  const data = buildProject(overrides) as any;
  const doc = await ProjectModel.create(data);
  return doc;
}

export async function createManyProjects(list: Array<PartialProject> = []): Promise<IProjectsModel[]> {
  const payloads = list.length ? list.map((o) => buildProject(o)) : buildProjects(3);
  const docs = await ProjectModel.insertMany(payloads as any);
  return docs as unknown as IProjectsModel[];
}
