export interface ResumeDto {
  id: string;
  title: string;
  status: string;
  sourceType: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeSectionDto {
  id: string;
  type: string;
  order: number;
  data: unknown;
}

export interface ResumeDetailDto extends ResumeDto {
  originalFileName: string | null;
  sections: ResumeSectionDto[];
}

export interface ResumePaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ResumeListDto {
  data: ResumeDto[];
  pagination: ResumePaginationDto;
}
