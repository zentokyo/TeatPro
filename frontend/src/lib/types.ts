export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
  rights: string[];
}

export interface VoiceType {
  id: number;
  description: string;
}

export interface Rank {
  id: number;
  name: string;
  description?: string;
}

export interface EmployeeRank {
  employeeId: number;
  rankId: number;
  awardDate: string;
  certificateNumber: string;
  rank: Rank;
}

export interface EducationInstitution {
  id: number;
  name: string;
  city: string;
  country: string;
}

export interface EmployeeEducation {
  employeeId: number;
  institutionId: number;
  gradYear: number;
  diplomaNumber: string;
  institution: EducationInstitution;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface Specialty {
  id: number;
  categoryId: number;
  name: string;
  description?: string;
  category?: Category;
}

export interface EmployeeSpecialty {
  employeeId: number;
  specialtyId: number;
  startDate: string;
  specialty: Specialty;
}

export interface ActorProfile {
  employeeId: number;
  voiceTypeId: number;
  height: number;
  specialNotes?: string;
  voiceType?: VoiceType;
}

export interface DirectorProfile {
  employeeId: number;
  directedPlaysCount: number;
  preferredStyle?: string;
}

export interface LightProfile {
  employeeId: number;
  consoleType?: string;
  experienceYears: number;
}

export interface Employee {
  id: number;
  lastName: string;
  firstName: string;
  middleName?: string;
  gender: string;
  birthDate: string;
  phone: string;
  hireDate: string;
  status: string;
  actorProfile?: ActorProfile | null;
  directorProfile?: DirectorProfile | null;
  lightProfile?: LightProfile | null;
  ranks?: EmployeeRank[];
  educations?: EmployeeEducation[];
  specialties?: EmployeeSpecialty[];
  assignments?: ActorAssignment[];
  productionGroups?: ProductionGroupAssignment[];
}

export interface Genre {
  id: number;
  name: string;
  description?: string;
}

export interface Audience {
  id: number;
  name: string;
  description?: string;
  priceCoefficient: number;
}

export interface PerformanceRole {
  id: number;
  performanceId: number;
  roleName: string;
  characterType: string;
  assignments?: ActorAssignment[];
  performance?: Performance;
}

export interface Performance {
  id: number;
  audienceId: number;
  genreId: number;
  name: string;
  description?: string;
  duration: number;
  basePrice: number | string;
  audience: Audience;
  genre: Genre;
  roles?: PerformanceRole[];
}

export interface PerformanceStatus {
  id: number;
  name: string;
  description?: string;
  priceCoefficient: number;
}

export interface Hall {
  id: number;
  name: string;
  description?: string;
}

export interface Show {
  id: number;
  performanceId: number;
  statusId: number;
  hallId: number;
  showDate: string;
  startTime: string;
  performance: Performance;
  hall: Hall;
  status: PerformanceStatus;
}

export interface SeatType {
  name: string;
  priceCoefficient: number;
}

export interface SeatInHall {
  rowId: number;
  hallId: number;
  seatNumber: number;
  seatType: SeatType;
  isBooked: boolean;
}

export interface ActorAssignment {
  employeeId: number;
  roleId: number;
  assignmentDate: string;
  employee?: Employee;
  role?: PerformanceRole;
}

export interface ProductionGroupAssignment {
  employeeId: number;
  specialtyId: number;
  performanceId: number;
  assignmentDate: string;
  employee?: Employee;
  performance?: Performance;
  employeeSpecialty?: EmployeeSpecialty;
}

export interface Ticket {
  showId: number;
  rowId: number;
  hallId: number;
  seatNumber: number;
  uuid: string;
  purchaseDate: string;
  price: number | string;
  show?: Show;
}
